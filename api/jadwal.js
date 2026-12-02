/* Jadwal pemeliharaan saluran & rumah pompa (pengerukan, perbaikan, uji coba, dll.).
   GET                -> daftar jadwal                         (publik)
   POST   {…}         -> tambah                                (admin)
   PUT    {id,…}      -> ubah                                  (admin)
   DELETE ?id=<id>    -> hapus                                 (admin)
   Admin berwilayah hanya mengelola jadwal di kecamatannya. Data di jadwal.json (Blob privat / lokal). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'jadwal.json', MAXN = 600;
const JENIS = ['keruk', 'perbaikan', 'uji', 'lain'], STATUS = ['rencana', 'berlangsung', 'selesai', 'batal'];
const TGL = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const valid = d => !isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);

function baca(b, lama) {
  const o = { ...(lama || {}) };
  const f = (k, v) => { if (k in b || !lama) o[k] = v; };
  f('judul', bersih(b.judul, 120)); f('kecamatan', bersih(b.kecamatan, 60)); f('lokasi', bersih(b.lokasi, 160)); f('cat', bersih(b.cat, 300));
  f('jenis', String(b.jenis || (lama && lama.jenis) || 'keruk')); f('status', String(b.status || (lama && lama.status) || 'rencana'));
  f('tgl', String(b.tgl || (lama && lama.tgl) || '')); f('tglSelesai', String(b.tglSelesai || ''));
  if (!o.judul) return { err: 'Judul wajib diisi.' };
  if (!o.kecamatan) return { err: 'Kecamatan wajib diisi.' };
  if (!JENIS.includes(o.jenis)) return { err: 'Jenis tidak valid.' };
  if (!STATUS.includes(o.status)) return { err: 'Status tidak valid.' };
  if (!TGL.test(o.tgl) || !valid(o.tgl)) return { err: 'Tanggal mulai tidak valid.' };
  if (o.tglSelesai && (!TGL.test(o.tglSelesai) || !valid(o.tglSelesai) || o.tglSelesai < o.tgl)) return { err: 'Tanggal selesai tidak valid atau lebih awal dari tanggal mulai.' };
  return { o };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.json(await readJson(FILE, [], false));
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {}, q = new URL(req.url, 'http://x').searchParams;
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const { o, err } = baca(b); if (err) return { s: 400, j: { error: err } };
        if (!dalam(ses, o.kecamatan)) return { s: 403, j: { error: 'Kecamatan di luar wilayah Anda.' } };
        if (all.length >= MAXN) return { s: 400, j: { error: 'Batas jadwal tercapai. Hapus jadwal lama.' } };
        o.id = crypto.randomBytes(6).toString('hex'); o.dibuat = new Date().toISOString(); o.oleh = ses.u;
        all.push(o); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'jadwal', ringkas: `Tambah jadwal: ${o.judul}`, detail: [`${o.kecamatan} · ${o.tgl}`] });
        return { s: 200, j: { ok: true, jadwal: o } };
      }
      if (req.method === 'PUT') {
        const i = all.findIndex(x => x.id === b.id);
        if (!ID.test(String(b.id || '')) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Jadwal tidak ditemukan.' } };
        const { o, err } = baca(b, all[i]); if (err) return { s: 400, j: { error: err } };
        if (!dalam(ses, o.kecamatan)) return { s: 403, j: { error: 'Kecamatan di luar wilayah Anda.' } };
        o.oleh = ses.u; all[i] = o; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'jadwal', ringkas: `Ubah jadwal: ${o.judul}`, detail: [`Status ${o.status} · ${o.tgl}`] });
        return { s: 200, j: { ok: true, jadwal: o } };
      }
      if (req.method === 'DELETE') {
        const id = q.get('id') || b.id || '', i = all.findIndex(x => x.id === id);
        if (!ID.test(String(id)) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Jadwal tidak ditemukan.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'jadwal', ringkas: `Hapus jadwal: ${o.judul}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('jadwal error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
