/* Laporan Warga: warga melaporkan genangan, saluran tersumbat, atau kerusakan; admin memverifikasi dan menanggapi.
   POST   {jenis,uraian,lat,lng,kecamatan?,kontak?,foto?,proyekId?,web?}  -> {ok,kode}          (publik, dibatasi per IP)
   GET    ?kode=LP-XXXXXX      -> status satu laporan (tanpa kontak)                             (publik)
   GET    ?publik=1            -> laporan terverifikasi untuk peta (tanpa kontak/IP)             (publik)
   GET    ?foto=<id>           -> foto laporan; publik hanya bila laporan sudah diverifikasi      (publik/admin)
   GET                          -> daftar lengkap sesuai wilayah admin                            (admin)
   PATCH  {id,status,tanggapan}-> ubah status / tanggapan                                        (admin)
   DELETE ?id=<id>             -> hapus laporan beserta fotonya                                  (admin)
   Data di laporan.json + lapor/<id> (Vercel Blob privat / data/_runtime lokal). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson, readBin, writeBin, delBin } = require('../_store');
const FILE = 'laporan.json', MAXN = 1500, MAXFOTO = 900 * 1024;
const JENIS = { banjir: 'Genangan / banjir', tersumbat: 'Saluran tersumbat', rusak: 'Kerusakan saluran / rumah pompa', lain: 'Lainnya' };
const STATUS = ['baru', 'diverifikasi', 'diproses', 'selesai', 'ditolak'];
const PUBLIK = new Set(['diverifikasi', 'diproses', 'selesai']);
const BOX = { lat: [-7.45, -7.12], lng: [112.55, 112.9] };           /* sekitar Kota Surabaya */
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ID = /^[a-f0-9]{16}$/, KODE = /^LP-[A-Z0-9]{6}$/;
const BATAS_JAM = 3, BATAS_HARI = 8;

let chain = Promise.resolve();          /* serialkan baca-ubah-tulis dalam satu instance */
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };

const secret = () => process.env.SESSION_SECRET || 'dev-secret-ganti-di-production';
const ipHash = req => {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  return crypto.createHmac('sha256', secret()).update('lapor|' + ip).digest('hex').slice(0, 16);
};
const sniff = b => {
  if (!b || b.length < 16) return null;
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png';
  if (b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
};
const kodeBaru = pakai => { for (;;) { const b = crypto.randomBytes(6); const k = 'LP-' + [...b].map(x => ABC[x % ABC.length]).join(''); if (!pakai.has(k)) return k; } };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const km = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dg = r(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

const forPublic = r => ({ kon: (r.kon || []).length, id: r.id, jenis: r.jenis, lat: +r.lat.toFixed(4), lng: +r.lng.toFixed(4), kec: r.kecamatan, uraian: r.uraian.slice(0, 200), status: r.status, t: r.t, upd: r.upd, foto: !!r.foto, tanggapan: r.tanggapan || '' });
const forKode = r => ({ kode: r.kode, jenis: r.jenis, kec: r.kecamatan, uraian: r.uraian.slice(0, 200), status: r.status, t: r.t, upd: r.upd, tanggapan: r.tanggapan || '' });
const forAdmin = r => ({ kon: (r.kon || []).length, id: r.id, kode: r.kode, jenis: r.jenis, lat: r.lat, lng: r.lng, kecamatan: r.kecamatan, uraian: r.uraian, kontak: r.kontak || '', foto: r.foto || '', status: r.status, tanggapan: r.tanggapan || '', t: r.t, upd: r.upd, oleh: r.oleh || '', proyekId: r.proyekId || null });
const inScope = (s, r) => s.r === 'superuser' || !(s.wilayah || []).length || (s.wilayah || []).includes(r.kecamatan);

module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), P = url.searchParams;

    /* ---------- foto ---------- */
    if (req.method === 'GET' && P.has('foto')) {
      const id = P.get('foto');
      if (!ID.test(id)) return res.status(400).end();
      const r = (await readJson(FILE, [], false)).find(x => x.id === id);
      if (!r || !r.foto) return res.status(404).end();
      if (!PUBLIK.has(r.status)) { const s = await getSession(req); if (!s || !inScope(s, r)) return res.status(404).end(); }
      const buf = await readBin('lapor/' + id), type = sniff(buf);
      if (!type) return res.status(404).end();
      res.setHeader('Content-Type', type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', PUBLIK.has(r.status) ? 'public, max-age=3600' : 'private, no-store');
      return res.status(200).end(buf);
    }

    res.setHeader('Cache-Control', 'no-store');

    /* ---------- publik ---------- */
    if (req.method === 'GET' && P.has('kode')) {
      const k = String(P.get('kode') || '').trim().toUpperCase();
      if (!KODE.test(k)) return res.status(400).json({ error: 'Format kode: LP-XXXXXX.' });
      const r = (await readJson(FILE, [], false)).find(x => x.kode === k);
      return r ? res.json(forKode(r)) : res.status(404).json({ error: 'Kode laporan tidak ditemukan.' });
    }
    if (req.method === 'GET' && P.get('publik')) {
      const now = Date.now();
      const L = (await readJson(FILE, [], false)).filter(r => PUBLIK.has(r.status) &&
        now - Date.parse(r.upd || r.t) < (r.status === 'selesai' ? 14 : 60) * 864e5).slice(0, 300);
      return res.json(L.map(forPublic));
    }
    if (req.method === 'POST' && P.has('konfirmasi')) {          /* "Saya juga terdampak": satu suara per perangkat per laporan */
      const id = P.get('konfirmasi');
      if (!ID.test(id)) return res.status(400).json({ error: 'ID tidak valid.' });
      const ip = ipHash(req).slice(0, 10);
      const out = await lock(async () => {
        const all = await readJson(FILE, [], true), r = all.find(x => x.id === id);
        if (!r || r.status === 'selesai' || !PUBLIK.has(r.status)) return { s: 404, j: { error: 'Laporan tidak ditemukan atau sudah selesai.' } };
        r.kon = r.kon || [];
        if (!r.kon.includes(ip) && r.kon.length < 1000) { r.kon.push(ip); await writeJson(FILE, all); }
        return { s: 200, j: { ok: true, kon: r.kon.length } };
      });
      return res.status(out.s).json(out.j);
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      if (b.web) return res.json({ ok: true, kode: 'LP-' + 'A2B3C4' });                    /* honeypot: pura-pura berhasil */
      const jenis = String(b.jenis || ''), uraian = bersih(b.uraian, 500), lat = +b.lat, lng = +b.lng;
      if (!JENIS[jenis]) return res.status(400).json({ error: 'Pilih jenis laporan.' });
      if (uraian.length < 10) return res.status(400).json({ error: 'Uraian minimal 10 karakter.' });
      if (!(lat > BOX.lat[0] && lat < BOX.lat[1] && lng > BOX.lng[0] && lng < BOX.lng[1])) return res.status(400).json({ error: 'Lokasi harus berada di wilayah Kota Surabaya.' });
      let fotoBuf = null, fotoType = null;
      if (b.foto) {
        const m = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.foto));
        if (!m) return res.status(400).json({ error: 'Format foto tidak didukung.' });
        fotoBuf = Buffer.from(m[1], 'base64');
        if (fotoBuf.length > MAXFOTO) return res.status(413).json({ error: 'Foto terlalu besar (maks. 900 KB).' });
        fotoType = sniff(fotoBuf);
        if (!fotoType) return res.status(400).json({ error: 'Berkas bukan gambar yang valid.' });
      }
      const ip = ipHash(req);
      const out = await lock(async () => {
        const all = await readJson(FILE, [], true), now = Date.now();
        const mine = all.filter(r => r.ip === ip);
        if (mine.filter(r => now - Date.parse(r.t) < 3600e3).length >= BATAS_JAM || mine.filter(r => now - Date.parse(r.t) < 864e5).length >= BATAS_HARI)
          return { s: 429, j: { error: 'Terlalu banyak laporan dari perangkat ini. Coba lagi nanti.' } };
        if (mine.some(r => r.uraian === uraian && now - Date.parse(r.t) < 864e5)) return { s: 409, j: { error: 'Laporan yang sama sudah terkirim.' } };
        const proyek = await readJson('proyek.json', [], false);
        let kec = bersih(b.kecamatan, 60), pid = null, best = 3;
        (Array.isArray(proyek) ? proyek : []).forEach(p => { const d = km(lat, lng, +p.lat, +p.lng); if (+p.lat && d < best) { best = d; pid = p.id; if (!kec) kec = p.kecamatan || ''; } });
        const id = crypto.randomBytes(8).toString('hex'), kode = kodeBaru(new Set(all.map(r => r.kode)));
        if (fotoBuf) await writeBin('lapor/' + id, fotoBuf, fotoType);
        const r = { id, kode, jenis, lat: +lat.toFixed(6), lng: +lng.toFixed(6), kecamatan: kec, uraian, kontak: bersih(b.kontak, 60), foto: !!fotoBuf, status: 'baru', tanggapan: '', t: new Date().toISOString(), upd: new Date().toISOString(), oleh: '', proyekId: pid, ip };
        all.unshift(r);
        const buang = all.splice(MAXN);
        await writeJson(FILE, all);
        await Promise.all(buang.filter(x => x.foto).map(x => delBin('lapor/' + x.id)));
        return { s: 200, j: { ok: true, kode } };
      });
      return res.status(out.s).json(out.j);
    }

    /* ---------- admin ---------- */
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });

    if (req.method === 'GET') return res.json((await readJson(FILE, [], false)).filter(r => inScope(ses, r)).map(forAdmin));

    if (req.method === 'PATCH') {
      const b = req.body || {};
      if (!ID.test(String(b.id || ''))) return res.status(400).json({ error: 'ID tidak valid.' });
      if (b.status != null && !STATUS.includes(b.status)) return res.status(400).json({ error: 'Status tidak valid.' });
      const out = await lock(async () => {
        const all = await readJson(FILE, [], true), r = all.find(x => x.id === b.id);
        if (!r || !inScope(ses, r)) return { s: 404, j: { error: 'Laporan tidak ditemukan.' } };
        const d = [];
        if (b.status != null && b.status !== r.status) { d.push(`${r.status} → ${b.status}`); r.status = b.status; }
        if (b.tanggapan != null) { const t = bersih(b.tanggapan, 300); if (t !== r.tanggapan) { r.tanggapan = t; d.push('Tanggapan diperbarui'); } }
        if (!d.length) return { s: 200, j: { ok: true, laporan: forAdmin(r) } };
        r.upd = new Date().toISOString(); r.oleh = ses.u;
        await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'laporan', ringkas: `Laporan ${r.kode} (${r.kecamatan || '-'})`, detail: d });
        return { s: 200, j: { ok: true, laporan: forAdmin(r) } };
      });
      return res.status(out.s).json(out.j);
    }

    if (req.method === 'DELETE') {
      const id = P.get('id') || (req.body && req.body.id) || '';
      if (!ID.test(id)) return res.status(400).json({ error: 'ID tidak valid.' });
      const out = await lock(async () => {
        const all = await readJson(FILE, [], true), i = all.findIndex(x => x.id === id);
        if (i < 0 || !inScope(ses, all[i])) return { s: 404, j: { error: 'Laporan tidak ditemukan.' } };
        const [r] = all.splice(i, 1);
        await writeJson(FILE, all);
        if (r.foto) await delBin('lapor/' + r.id);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'laporan', ringkas: `Menghapus laporan ${r.kode}`, detail: [] });
        return { s: 200, j: { ok: true } };
      });
      return res.status(out.s).json(out.j);
    }
    return res.status(405).end();
  } catch (e) {
    console.error('laporan error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
