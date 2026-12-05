/* Direktori kontak layanan (UPT, pos pompa, kecamatan, darurat) dengan tombol telepon/WhatsApp di situs publik.
   GET -> daftar (publik). POST/PUT/DELETE -> admin (admin berwilayah hanya untuk kecamatannya; "seluruh kota" untuk superuser/admin tanpa batas).
   Data di kontak.json (Blob privat / data/_runtime lokal). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'kontak.json', MAXN = 300, JENIS = ['darurat', 'upt', 'pos', 'kecamatan', 'lain'], ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const tel = s => { const t = String(s || '').replace(/[^\d+]/g, ''); return /^\+?\d{3,16}$/.test(t) ? t : ''; };
const global = s => s.r === 'superuser' || !(s.wilayah || []).length;
const boleh = (s, k) => global(s) || (k.kecamatan && s.wilayah.includes(k.kecamatan));
function baca(b, lama) {
  const o = { ...(lama || {}) }, f = (k, v) => { if (!lama || k in b) o[k] = v; };
  f('nama', bersih(b.nama, 100)); f('jenis', String(b.jenis || (lama && lama.jenis) || 'lain')); f('kecamatan', bersih(b.kecamatan, 60));
  f('telp', tel(b.telp)); f('wa', tel(b.wa)); f('jam', bersih(b.jam, 60)); f('cat', bersih(b.cat, 200));
  if (!o.nama) return { err: 'Nama kontak wajib diisi.' };
  if (!JENIS.includes(o.jenis)) return { err: 'Jenis tidak valid.' };
  if (!o.telp && !o.wa) return { err: 'Isi minimal satu nomor telepon atau WhatsApp yang valid (angka, boleh diawali +).' };
  return { o };
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.json((await readJson(FILE, [], false)).map(({ oleh, ...r }) => r));
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {}, P = new URL(req.url, 'http://x').searchParams;
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const { o, err } = baca(b); if (err) return { s: 400, j: { error: err } };
        if (!boleh(ses, o)) return { s: 403, j: { error: 'Admin berwilayah hanya dapat menambah kontak untuk kecamatannya.' } };
        if (all.length >= MAXN) return { s: 400, j: { error: 'Batas kontak tercapai.' } };
        o.id = crypto.randomBytes(6).toString('hex'); o.oleh = ses.u; all.push(o); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kontak', ringkas: `Tambah kontak: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true, kontak: o } };
      }
      const id = P.get('id') || b.id || '', i = all.findIndex(x => x.id === id);
      if (!ID.test(String(id)) || i < 0 || !boleh(ses, all[i])) return { s: 404, j: { error: 'Kontak tidak ditemukan.' } };
      if (req.method === 'PUT') {
        const { o, err } = baca(b, all[i]); if (err) return { s: 400, j: { error: err } };
        if (!boleh(ses, o)) return { s: 403, j: { error: 'Di luar wilayah Anda.' } };
        o.oleh = ses.u; all[i] = o; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kontak', ringkas: `Ubah kontak: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true, kontak: o } };
      }
      if (req.method === 'DELETE') {
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'kontak', ringkas: `Hapus kontak: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('kontak error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
