/* Realisasi anggaran / termin pembayaran per proyek (khusus admin; tidak tampil di situs publik).
   GET ?pid=<id>   -> termin dalam wilayah admin (opsional per proyek)
   POST {pid,nama,kecamatan,tgl,jumlah,ket} -> catat pembayaran (jumlah dalam Rp juta, > 0)
   DELETE ?id=<id> -> hapus (pencatat atau superuser)
   Data di anggaran.json (maks 3000). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'anggaran.json', MAXN = 3000, ID = /^[a-f0-9]{12}$/, TGL = /^\d{4}-\d{2}-\d{2}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const valid = d => TGL.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);
const wib = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);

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
        const p = { id: bersih(b.pid, 40), nama: bersih(b.nama, 120), kecamatan: bersih(b.kecamatan, 60) };
        if (!p.id || !p.nama || !p.kecamatan) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
        if (!dalam(ses, p.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
        const tgl = String(b.tgl || ''); if (!valid(tgl)) return { s: 400, j: { error: 'Tanggal tidak valid.' } };
        if (tgl > wib()) return { s: 400, j: { error: 'Tanggal pembayaran tidak boleh di masa depan.' } };
        const jumlah = Math.round(Number(b.jumlah) * 100) / 100;
        if (!isFinite(jumlah) || jumlah <= 0 || jumlah > 1e6) return { s: 400, j: { error: 'Jumlah harus lebih dari 0 (Rp juta).' } };
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, nama: p.nama, kecamatan: p.kecamatan, tgl, jumlah, ket: bersih(b.ket, 200), dibuat: new Date().toISOString(), oleh: ses.u };
        all.push(o); if (all.length > MAXN) all = all.slice(all.length - MAXN);
        await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'anggaran', ringkas: `Catat pembayaran: ${o.nama}`, detail: [`Rp ${o.jumlah} juta`, o.tgl] });
        return { s: 200, j: { ok: true, termin: o } };
      }
      const id = String(q.get('id') || b.id || ''), i = all.findIndex(x => x.id === id);
      if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Catatan tidak ditemukan.' } };
      if (req.method === 'DELETE') {
        if (all[i].oleh !== ses.u && ses.r !== 'superuser') return { s: 403, j: { error: 'Hanya pencatat atau superuser yang dapat menghapus.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'anggaran', ringkas: `Hapus catatan pembayaran: ${o.nama}`, detail: [`Rp ${o.jumlah} juta`] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('anggaran error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
