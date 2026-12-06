/* Memo internal per proyek (khusus admin; TIDAK pernah tampil di situs publik).
   GET ?pid=<id>   -> memo dalam wilayah admin (opsional per proyek)
   POST {pid,nama,kecamatan,teks}  -> tambah memo
   PUT  {id,pin}   -> sematkan / lepas sematan
   DELETE ?id=<id> -> hapus (penulis atau superuser)
   Data di memo.json (maks 2000, yang terlama dibuang). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'memo.json', MAXN = 2000, ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {}, q = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET') {
      const pid = q.get('pid'), all = await readJson(FILE, [], false);
      return res.json(all.filter(m => dalam(ses, m.kecamatan) && (!pid || m.pid === String(pid))));
    }
    const out = await lock(async () => {
      let all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const p = { id: bersih(b.pid, 40), nama: bersih(b.nama, 120), kecamatan: bersih(b.kecamatan, 60) }, teks = bersih(b.teks, 500);
        if (!p.id || !p.nama || !p.kecamatan) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
        if (!dalam(ses, p.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
        if (!teks) return { s: 400, j: { error: 'Isi memo tidak boleh kosong.' } };
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, nama: p.nama, kecamatan: p.kecamatan, teks, pin: false, dibuat: new Date().toISOString(), oleh: ses.u };
        all.push(o); if (all.length > MAXN) all = all.slice(all.length - MAXN);
        await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'memo', ringkas: `Memo internal: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true, memo: o } };
      }
      const id = String(q.get('id') || b.id || ''), i = all.findIndex(x => x.id === id);
      if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Memo tidak ditemukan.' } };
      if (req.method === 'PUT') {
        all[i] = { ...all[i], pin: !!b.pin }; await writeJson(FILE, all);
        return { s: 200, j: { ok: true, memo: all[i] } };
      }
      if (req.method === 'DELETE') {
        if (all[i].oleh !== ses.u && ses.r !== 'superuser') return { s: 403, j: { error: 'Hanya penulis atau superuser yang dapat menghapus memo.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'memo', ringkas: `Hapus memo: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('memo error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
