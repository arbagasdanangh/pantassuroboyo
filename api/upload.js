/* Unggah foto lokasi (admin). Klien mengirim JPEG hasil kompresi: ?id=<id>&v=f (penuh) | t (mini). */
const { getSession } = require('../_users');
const { putBlob, delBlob } = require('../_store');
const { readFileSync } = require('fs');
const ID = /^[a-z0-9]{10,24}$/;
const raw = req => new Promise((ok, no) => {
  if (Buffer.isBuffer(req.body)) return ok(req.body);
  const c = []; let n = 0;
  req.on('data', d => { n += d.length; if (n > 3e6) { no(new Error('terlalu besar')); req.destroy(); } else c.push(d); });
  req.on('end', () => ok(Buffer.concat(c))); req.on('error', no);
});
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const s = await getSession(req);
    if (!s) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const q = req.query || {}, id = String(q.id || '');
    if (!ID.test(id)) return res.status(400).json({ error: 'ID foto tidak valid.' });

    if (req.method === 'POST') {
      const thumb = q.v === 't', buf = await raw(req);
      if (!buf.length || buf.length > (thumb ? 300e3 : 2e6)) return res.status(413).json({ error: thumb ? 'Pratinjau terlalu besar.' : 'Foto terlalu besar (maks. 2 MB setelah dikompres).' });
      if (!(buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF)) return res.status(415).json({ error: 'Hanya berkas JPEG yang diterima.' });
      await putBlob(`foto/${id}${thumb ? '_t' : ''}.jpg`, buf, 'image/jpeg');
      return res.json({ ok: true });
    }
    if (req.method === 'DELETE') {            /* hanya foto yang belum dipakai proyek mana pun */
      const { readJson } = require('../_store');
      const data = await readJson('proyek.json', [], false);
      if ((Array.isArray(data) ? data : []).some(p => (p.fotos || []).some(f => f.id === id))) return res.status(409).json({ error: 'Foto masih dipakai proyek.' });
      await delBlob(`foto/${id}.jpg`); await delBlob(`foto/${id}_t.jpg`);
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    console.error('upload error:', e);
    res.status(500).json({ error: 'Gagal memproses foto.', detail: e && e.message });
  }
};
