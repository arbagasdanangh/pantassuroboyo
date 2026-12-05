/* Pengumuman resmi (info darurat, imbauan, pemberitahuan) yang tampil sebagai spanduk di situs publik.
   GET                -> pengumuman yang masih berlaku           (publik; ?semua=1 + login admin = termasuk kedaluwarsa)
   POST / PUT / DELETE ?id=…                                      (admin; admin berwilayah hanya untuk kecamatannya, bukan se-kota)
   Data di info.json (Blob privat / data/_runtime lokal). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'info.json', MAXN = 200, LEVEL = ['info', 'waspada', 'darurat'], ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const hidup = i => Date.parse(i.sampai) > Date.now();
const global = s => s.r === 'superuser' || !(s.wilayah || []).length;
const boleh = (s, i) => global(s) || (i.kecamatan && s.wilayah.includes(i.kecamatan));

function baca(b, lama) {
  const o = { ...(lama || {}) };
  if (!lama || 'judul' in b) o.judul = bersih(b.judul, 100);
  if (!lama || 'isi' in b) o.isi = bersih(b.isi, 500);
  if (!lama || 'kecamatan' in b) o.kecamatan = bersih(b.kecamatan, 60);
  if (!lama || 'level' in b) o.level = String(b.level || 'info');
  if (!lama || 'sampai' in b) o.sampai = b.sampai ? new Date(b.sampai).toISOString() : '';
  if (!o.judul) return { err: 'Judul wajib diisi.' };
  if (!LEVEL.includes(o.level)) return { err: 'Tingkat tidak valid.' };
  if (!o.sampai || isNaN(Date.parse(o.sampai))) return { err: 'Batas waktu tayang tidak valid.' };
  if (Date.parse(o.sampai) > Date.now() + 90 * 864e5) return { err: 'Maksimal tayang 90 hari.' };
  return { o };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const P = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET') {
      const all = await readJson(FILE, [], false);
      if (P.get('semua')) { const s = await getSession(req); if (s) return res.json(all.filter(i => boleh(s, i) || global(s))); }
      return res.json(all.filter(hidup).map(({ oleh, ...r }) => r));
    }
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {};
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const { o, err } = baca(b); if (err) return { s: 400, j: { error: err } };
        if (!boleh(ses, o)) return { s: 403, j: { error: 'Admin berwilayah hanya dapat membuat pengumuman untuk kecamatannya.' } };
        if (all.length >= MAXN) all.splice(MAXN - 1);
        o.id = crypto.randomBytes(6).toString('hex'); o.t = new Date().toISOString(); o.oleh = ses.u;
        all.unshift(o); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'info', ringkas: `Pengumuman (${o.level}): ${o.judul}`, detail: [o.kecamatan ? 'Kec. ' + o.kecamatan : 'Seluruh kota'] });
        return { s: 200, j: { ok: true, info: o } };
      }
      const id = P.get('id') || b.id || '', i = all.findIndex(x => x.id === id);
      if (!ID.test(String(id)) || i < 0 || !boleh(ses, all[i])) return { s: 404, j: { error: 'Pengumuman tidak ditemukan.' } };
      if (req.method === 'PUT') {
        const { o, err } = baca(b, all[i]); if (err) return { s: 400, j: { error: err } };
        if (!boleh(ses, o)) return { s: 403, j: { error: 'Di luar wilayah Anda.' } };
        o.oleh = ses.u; all[i] = o; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'info', ringkas: `Ubah pengumuman: ${o.judul}`, detail: [] });
        return { s: 200, j: { ok: true, info: o } };
      }
      if (req.method === 'DELETE') {
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'info', ringkas: `Hapus pengumuman: ${o.judul}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('info error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
