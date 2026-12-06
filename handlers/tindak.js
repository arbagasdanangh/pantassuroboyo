/* Tindak lanjut (daftar tugas) per proyek — khusus admin; tidak tampil di situs publik.
   GET                -> tugas dalam wilayah admin
   POST {pid,nama,kecamatan,judul,tenggat,penanggung} -> buat tugas
   PUT  {id,status}   -> 'buka' | 'selesai'
   DELETE ?id=<id>    -> hapus (pembuat atau superuser)
   Data di tindak.json (maks 2000; yang selesai paling lama dibuang lebih dulu). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'tindak.json', MAXN = 2000, ID = /^[a-f0-9]{12}$/, TGL = /^\d{4}-\d{2}-\d{2}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const valid = d => TGL.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {}, q = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET') {
      const all = await readJson(FILE, [], false);
      return res.json(all.filter(t => dalam(ses, t.kecamatan)));
    }
    const out = await lock(async () => {
      let all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const p = { id: bersih(b.pid, 40), nama: bersih(b.nama, 120), kecamatan: bersih(b.kecamatan, 60) }, judul = bersih(b.judul, 160);
        if (!p.id || !p.nama || !p.kecamatan) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
        if (!dalam(ses, p.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
        if (!judul) return { s: 400, j: { error: 'Judul tugas wajib diisi.' } };
        const tenggat = String(b.tenggat || ''); if (!valid(tenggat)) return { s: 400, j: { error: 'Tenggat tidak valid.' } };
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, nama: p.nama, kecamatan: p.kecamatan, judul, tenggat, penanggung: bersih(b.penanggung, 40) || ses.u, status: 'buka', dibuat: new Date().toISOString(), oleh: ses.u };
        all.push(o);
        if (all.length > MAXN) { const i = all.findIndex(x => x.status === 'selesai'); all.splice(i >= 0 ? i : 0, 1); }
        await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'tindak', ringkas: `Tugas baru: ${o.judul}`, detail: [o.nama, 'tenggat ' + o.tenggat] });
        return { s: 200, j: { ok: true, tugas: o } };
      }
      const id = String(q.get('id') || b.id || ''), i = all.findIndex(x => x.id === id);
      if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Tugas tidak ditemukan.' } };
      if (req.method === 'PUT') {
        if (!['buka', 'selesai'].includes(b.status)) return { s: 400, j: { error: 'Status tidak valid.' } };
        const o = { ...all[i], status: b.status };
        if (b.status === 'selesai') { o.selesaiPada = new Date().toISOString(); o.selesaiOleh = ses.u; } else { delete o.selesaiPada; delete o.selesaiOleh; }
        all[i] = o; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'tindak', ringkas: `Tugas ${o.status === 'selesai' ? 'selesai' : 'dibuka lagi'}: ${o.judul}`, detail: [o.nama] });
        return { s: 200, j: { ok: true, tugas: o } };
      }
      if (req.method === 'DELETE') {
        if (all[i].oleh !== ses.u && ses.r !== 'superuser') return { s: 403, j: { error: 'Hanya pembuat atau superuser yang dapat menghapus tugas.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'tindak', ringkas: `Hapus tugas: ${o.judul}`, detail: [o.nama] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('tindak error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
