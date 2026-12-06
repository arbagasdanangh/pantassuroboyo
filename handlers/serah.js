/* Daftar periksa serah terima (PHO/FHO) per proyek — khusus admin; tidak tampil di situs publik.
   GET                      -> daftar periksa proyek dalam wilayah admin
   PUT {pid,nama,kecamatan,item,ok} -> centang / lepas satu butir (item harus salah satu butir baku)
   Data di serah.json: [{pid,nama,kecamatan,items:{<butir>:{tgl,oleh}}}]. */
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'serah.json', MAXN = 3000;
const BUTIR = { fungsi: 'Uji fungsi / uji coba operasi', asbuilt: 'Dokumen gambar as-built', foto: 'Foto dokumentasi 100%', lapak: 'Laporan akhir pekerjaan', pho: 'Berita acara PHO (serah terima pertama)', pelihara: 'Masa pemeliharaan berjalan', fho: 'Berita acara FHO (serah terima akhir)' };
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);
const wib = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {};
    if (req.method === 'GET') {
      const all = await readJson(FILE, [], false);
      return res.json({ butir: BUTIR, data: all.filter(x => dalam(ses, x.kecamatan)) });
    }
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Metode tidak didukung.' });
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true);
      const pid = bersih(b.pid, 40), nama = bersih(b.nama, 120), kec = bersih(b.kecamatan, 60), item = String(b.item || '');
      if (!pid || !nama || !kec) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
      if (!dalam(ses, kec)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
      if (!Object.prototype.hasOwnProperty.call(BUTIR, item)) return { s: 400, j: { error: 'Butir tidak dikenal.' } };
      let r = all.find(x => x.pid === pid);
      if (!r) { if (all.length >= MAXN) return { s: 400, j: { error: 'Batas data tercapai.' } }; r = { pid, nama, kecamatan: kec, items: {} }; all.push(r); }
      if (r.kecamatan !== kec && !dalam(ses, r.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
      r.nama = nama; r.kecamatan = kec;
      if (b.ok) r.items[item] = { tgl: wib(), oleh: ses.u }; else delete r.items[item];
      await writeJson(FILE, all);
      await appendLog({ u: ses.u, r: ses.r, aksi: 'serah', ringkas: `${b.ok ? 'Centang' : 'Lepas'} serah terima: ${nama}`, detail: [BUTIR[item]] });
      return { s: 200, j: { ok: true, data: r } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('serah error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
