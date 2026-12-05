/* Agenda kunjungan lapangan (khusus admin).
   GET                 -> daftar kunjungan dalam wilayah admin
   POST   {pid,nama,kecamatan,tgl,tujuan}              -> rencanakan kunjungan
   PUT    {id,status,hasil,kondisi,tgl,tujuan} -> ubah / selesaikan
   DELETE ?id=<id>     -> hapus
   Superuser / admin tanpa wilayah melihat semua. Data di kunjungan.json. */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'kunjungan.json', MAXN = 1000;
const STATUS = ['rencana', 'selesai', 'batal'], KONDISI = ['baik', 'perlu', 'bermasalah'];
const TGL = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-f0-9]{12}$/;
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
      return res.json(all.filter(k => dalam(ses, k.kecamatan)));
    }
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const p = { id: bersih(b.pid, 40), nama: bersih(b.nama, 120), kecamatan: bersih(b.kecamatan, 60) };
        if (!p.id || !p.nama || !p.kecamatan) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
        if (!dalam(ses, p.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
        const tgl = String(b.tgl || ''); if (!valid(tgl)) return { s: 400, j: { error: 'Tanggal tidak valid.' } };
        if (all.length >= MAXN) return { s: 400, j: { error: 'Batas agenda tercapai. Hapus agenda lama.' } };
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: String(p.id).slice(0, 40), nama: bersih(p.nama, 120), kecamatan: bersih(p.kecamatan, 60), tgl, tujuan: bersih(b.tujuan, 200), status: 'rencana', hasil: '', kondisi: '', dibuat: new Date().toISOString(), oleh: ses.u };
        all.push(o); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kunjungan', ringkas: `Rencana kunjungan: ${o.nama}`, detail: [o.tgl] });
        return { s: 200, j: { ok: true, kunjungan: o } };
      }
      const id = String(q.get('id') || b.id || ''), i = all.findIndex(x => x.id === id);
      if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Agenda tidak ditemukan.' } };
      if (req.method === 'PUT') {
        const o = { ...all[i] };
        if ('tgl' in b) { if (!valid(String(b.tgl))) return { s: 400, j: { error: 'Tanggal tidak valid.' } }; o.tgl = String(b.tgl); }
        if ('tujuan' in b) o.tujuan = bersih(b.tujuan, 200);
        if ('status' in b) { if (!STATUS.includes(b.status)) return { s: 400, j: { error: 'Status tidak valid.' } }; o.status = b.status; }
        if ('hasil' in b) o.hasil = bersih(b.hasil, 500);
        if ('kondisi' in b) { if (b.kondisi && !KONDISI.includes(b.kondisi)) return { s: 400, j: { error: 'Kondisi tidak valid.' } }; o.kondisi = b.kondisi || ''; }
        if (o.status === 'selesai' && !o.kondisi) return { s: 400, j: { error: 'Pilih kondisi proyek saat menyelesaikan kunjungan.' } };
        if (o.status === 'selesai' && all[i].status !== 'selesai') o.selesaiPada = new Date().toISOString();
        o.oleh = ses.u; all[i] = o; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kunjungan', ringkas: `Kunjungan ${o.status}: ${o.nama}`, detail: [o.kondisi ? 'Kondisi ' + o.kondisi : ''].filter(Boolean) });
        return { s: 200, j: { ok: true, kunjungan: o } };
      }
      if (req.method === 'DELETE') {
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kunjungan', ringkas: `Hapus agenda kunjungan: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('kunjungan error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
