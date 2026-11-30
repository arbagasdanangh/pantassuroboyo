/* Foto lokasi proyek: diunggah admin, dilihat publik.
   POST   {data:"data:image/jpeg;base64,..."} -> {ok,f}   (admin)
   GET    ?f=<id>                              -> gambar   (publik)
   DELETE ?f=<id>                              -> hapus foto yang belum dipakai proyek tersimpan (admin) */
const crypto = require('crypto');
const { getSession } = require('../_users');
const { readJson, readBin, writeBin, delBin } = require('../_store');
const MAX = 3 * 1024 * 1024;            /* batas Vercel untuk body fungsi 4,5 MB (base64 +33%) */
const ID = /^[a-f0-9]{24}$/;
const sniff = b => {
  if (!b || b.length < 16) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png';
  if (b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;                          /* SVG/HTML sengaja ditolak */
};
const qid = req => new URL(req.url, 'http://x').searchParams.get('f') || '';

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const f = qid(req);
      if (!ID.test(f)) return res.status(400).end();
      const buf = await readBin('foto/' + f), type = sniff(buf);
      if (!type) return res.status(404).end();
      res.setHeader('Content-Type', type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');   /* id unik per unggahan */
      return res.status(200).end(buf);
    }
    res.setHeader('Cache-Control', 'no-store');
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });

    if (req.method === 'POST') {
      const m = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String((req.body && req.body.data) || ''));
      if (!m) return res.status(400).json({ error: 'Format gambar tidak didukung (gunakan JPG, PNG, atau WebP).' });
      const buf = Buffer.from(m[1], 'base64');
      if (buf.length > MAX) return res.status(413).json({ error: 'Foto terlalu besar (maks. 3 MB).' });
      const type = sniff(buf);
      if (!type) return res.status(400).json({ error: 'Berkas bukan gambar yang valid.' });
      const f = crypto.randomBytes(12).toString('hex');
      await writeBin('foto/' + f, buf, type);
      return res.json({ ok: true, f });
    }

    if (req.method === 'DELETE') {
      const f = qid(req);
      if (!ID.test(f)) return res.status(400).json({ error: 'ID foto tidak valid.' });
      const all = await readJson('proyek.json', [], true);
      if ((Array.isArray(all) ? all : []).some(p => (p.galeri || []).some(g => g && g.f === f)))
        return res.status(409).json({ error: 'Foto masih dipakai proyek. Hapus dari proyek lalu Simpan ke Server.' });
      await delBin('foto/' + f);
      return res.json({ ok: true });
    }
    return res.status(405).end();
  } catch (e) {
    console.error('foto error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
