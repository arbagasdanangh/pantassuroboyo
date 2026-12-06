/* Router layanan: satu fungsi serverless untuk pompa, jadwal, info, kontak, ulasan, kunjungan, lapangan, memo, anggaran, serah, tindak.
   Paket Vercel Hobby dibatasi 12 fungsi per deployment, jadi handler dipindah ke /handlers dan dilayani lewat file ini.
   URL publik tidak berubah (/api/pompa dst.) karena di-rewrite oleh vercel.json ke /api/s?r=<nama>. */
const H = {
  pompa: require('../handlers/pompa'),
  jadwal: require('../handlers/jadwal'),
  info: require('../handlers/info'),
  kontak: require('../handlers/kontak'),
  ulasan: require('../handlers/ulasan'),
  kunjungan: require('../handlers/kunjungan'),
  lapangan: require('../handlers/lapangan'),
  memo: require('../handlers/memo'),
  anggaran: require('../handlers/anggaran'),
  serah: require('../handlers/serah'),
  tindak: require('../handlers/tindak'),
};
module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://x');
  /* nama dari ?r= (hasil rewrite) atau dari segmen terakhir path (bila URL asli dipertahankan) */
  let r = u.searchParams.get('r');
  if (!r) r = u.pathname.split('/').filter(Boolean).pop();
  if (!r || !Object.prototype.hasOwnProperty.call(H, r)) return res.status(404).json({ error: 'Tidak ditemukan.' });
  u.searchParams.delete('r');
  const qs = u.searchParams.toString();
  req.url = '/api/' + r + (qs ? '?' + qs : '');
  return H[r](req, res);
};
