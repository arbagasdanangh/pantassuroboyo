/* Monitoring kondisi lapangan.
   GET ?publik=1  -> (publik) ringkasan terbaru per proyek, 30 hari terakhir: {pid,tgl,cuaca,pekerja,kondisi}; tanpa data sensitif
   GET            -> (admin) semua laporan dalam wilayah
   GET ?foto=<id> -> (admin, dalam wilayah) foto bukti lapangan
   POST           -> (admin) {foto?,pid,nama,kecamatan,tgl,cuaca,pekerja,material,alat,k3,kondisi,kendala}
   DELETE ?id=    -> (admin) hapus laporan
   Data di lapangan.json (maks 3000, yang tertua dibuang). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson, readBin, writeBin, delBin } = require('../_store');
const FILE = 'lapangan.json', MAXN = 3000, MAXFOTO = 900 * 1024;
const E = { cuaca: ['cerah', 'mendung', 'hujan'], material: ['cukup', 'menipis', 'habis'], alat: ['baik', 'rusak'], k3: ['sesuai', 'pelanggaran'], kondisi: ['lancar', 'terhambat', 'berhenti'] };
const TGL = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const valid = d => TGL.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);
const sniff = b => {
  if (!b || b.length < 16) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png';
  if (b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
};
const hariIni = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); // WIB

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const q = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET' && q.get('publik') === '1') {
      const all = await readJson(FILE, [], false);
      const batas = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), last = {};
      all.forEach(k => { if (k.tgl >= batas && (!last[k.pid] || last[k.pid].tgl < k.tgl || (last[k.pid].tgl === k.tgl && k.dibuat > last[k.pid].dibuat))) last[k.pid] = k; });
      return res.json(Object.values(last).map(k => ({ pid: k.pid, tgl: k.tgl, cuaca: k.cuaca, pekerja: k.pekerja, kondisi: k.kondisi })));
    }
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {};
    if (req.method === 'GET' && q.has('foto')) {
      const id = String(q.get('foto'));
      if (!ID.test(id)) return res.status(400).end();
      const r = (await readJson(FILE, [], false)).find(x => x.id === id);
      if (!r || !r.foto || !dalam(ses, r.kecamatan)) return res.status(404).end();
      const buf = await readBin('lapangan/' + id), type = sniff(buf);
      if (!type) return res.status(404).end();
      res.setHeader('Content-Type', type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).end(buf);
    }
    if (req.method === 'GET') {
      const all = await readJson(FILE, [], false);
      return res.json(all.filter(k => dalam(ses, k.kecamatan)));
    }
    const out = await lock(async () => {
      let all = await readJson(FILE, [], true);
      if (req.method === 'POST') {
        const p = { id: bersih(b.pid, 40), nama: bersih(b.nama, 120), kecamatan: bersih(b.kecamatan, 60) };
        if (!p.id || !p.nama || !p.kecamatan) return { s: 400, j: { error: 'Proyek wajib dipilih.' } };
        if (!dalam(ses, p.kecamatan)) return { s: 403, j: { error: 'Proyek di luar wilayah Anda.' } };
        const tgl = b.tgl ? String(b.tgl) : hariIni();
        if (!valid(tgl) || tgl > hariIni()) return { s: 400, j: { error: 'Tanggal tidak valid (tidak boleh di masa depan).' } };
        for (const k of Object.keys(E)) if (!E[k].includes(b[k])) return { s: 400, j: { error: 'Isian "' + k + '" tidak valid.' } };
        const pk = Number(b.pekerja);
        if (!Number.isInteger(pk) || pk < 0 || pk > 999) return { s: 400, j: { error: 'Jumlah pekerja harus 0–999.' } };
        let fotoBuf = null, fotoType = null;
        if (b.foto) {
          const m = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.foto));
          if (!m) return { s: 400, j: { error: 'Format foto tidak didukung.' } };
          fotoBuf = Buffer.from(m[1], 'base64');
          if (fotoBuf.length > MAXFOTO) return { s: 413, j: { error: 'Foto terlalu besar (maks. 900 KB).' } };
          fotoType = sniff(fotoBuf);
          if (!fotoType) return { s: 400, j: { error: 'Berkas bukan gambar yang valid.' } };
        }
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, nama: p.nama, kecamatan: p.kecamatan, tgl, cuaca: b.cuaca, pekerja: pk, material: b.material, alat: b.alat, k3: b.k3, kondisi: b.kondisi, kendala: bersih(b.kendala, 300), foto: !!fotoBuf, dibuat: new Date().toISOString(), oleh: ses.u };
        if (fotoBuf) await writeBin('lapangan/' + o.id, fotoBuf, fotoType);
        all.push(o); let buang = [];
        if (all.length > MAXN) { buang = all.slice(0, all.length - MAXN); all = all.slice(all.length - MAXN); }
        await writeJson(FILE, all);
        await Promise.all(buang.filter(x => x.foto).map(x => delBin('lapangan/' + x.id).catch(() => {})));
        await appendLog({ u: ses.u, r: ses.r, aksi: 'lapangan', ringkas: `Laporan lapangan: ${o.nama} (${o.kondisi})`, detail: [o.tgl] });
        return { s: 200, j: { ok: true, laporan: o } };
      }
      if (req.method === 'DELETE') {
        const id = String(q.get('id') || ''), i = all.findIndex(x => x.id === id);
        if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Laporan tidak ditemukan.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
        if (o.foto) await delBin('lapangan/' + o.id).catch(() => {});
        await appendLog({ u: ses.u, r: ses.r, aksi: 'lapangan', ringkas: `Hapus laporan lapangan: ${o.nama}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('lapangan error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
};
