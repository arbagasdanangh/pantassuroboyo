/* Menyajikan foto lokasi (publik). Berkas disimpan privat di Blob, jadi dialirkan lewat endpoint ini. */
const { getBlob } = require('../_store');
module.exports = async (req, res) => {
  const q = req.query || {}, id = String(q.id || '');
  if (req.method !== 'GET') return res.status(405).end();
  if (!/^[a-z0-9]{10,24}$/.test(id)) return res.status(400).end();
  const buf = await getBlob(`foto/${id}${q.v === 't' ? '_t' : ''}.jpg`);
  if (!buf) return res.status(404).end();
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');   /* ID acak & tak pernah dipakai ulang */
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(buf);
};
