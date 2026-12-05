/* Penilaian & ulasan warga per proyek (dimoderasi admin).
   POST {proyekId,bintang,komentar,nama?,web?}  -> {ok}                 (publik; 1 ulasan/proyek/perangkat, maks. 8/hari)
   GET  ?proyek=<id>                            -> ulasan disetujui + rata-rata   (publik)
   GET  ?ringkas=1                              -> {<id>:{a,n}} rata-rata per proyek (publik)
   GET                                          -> semua ulasan sesuai wilayah    (admin)
   PATCH {id,status:'setuju'|'tolak'|'baru'}    -> moderasi                       (admin)
   DELETE ?id=…                                 -> hapus                          (admin)
   Hanya ulasan berstatus "setuju" yang tampil dan dihitung. Data: ulasan.json (Blob privat / data/_runtime lokal). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'ulasan.json', MAXN = 2000, ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const secret = () => process.env.SESSION_SECRET || 'dev-secret-ganti-di-production';
const ipHash = req => crypto.createHmac('sha256', secret()).update('ulasan|' + String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim()).digest('hex').slice(0, 16);
const inScope = (s, r) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(r.kec);
const pub = r => ({ id: r.id, b: r.b, k: r.k, n: r.n, t: r.t });
const rata = L => L.length ? Math.round(L.reduce((s, r) => s + r.b, 0) / L.length * 10) / 10 : 0;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const P = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET' && (P.has('proyek') || P.has('ringkas'))) {
      const ok = (await readJson(FILE, [], false)).filter(r => r.s === 'setuju');
      if (P.has('ringkas')) { const m = {}; ok.forEach(r => { (m[r.pid] = m[r.pid] || []).push(r); }); return res.json(Object.fromEntries(Object.entries(m).map(([k, L]) => [k, { a: rata(L), n: L.length }]))); }
      const L = ok.filter(r => String(r.pid) === String(P.get('proyek')));
      return res.json({ a: rata(L), n: L.length, ulasan: L.slice(0, 30).map(pub) });
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      if (b.web) return res.json({ ok: true });
      const pid = Math.trunc(+b.proyekId), bintang = Math.trunc(+b.bintang), k = bersih(b.komentar, 200);
      if (!(bintang >= 1 && bintang <= 5)) return res.status(400).json({ error: 'Pilih 1–5 bintang.' });
      if (bintang <= 2 && k.length < 10) return res.status(400).json({ error: 'Untuk nilai rendah, mohon tulis alasan minimal 10 karakter agar petugas dapat menindaklanjuti.' });
      const proyek = await readJson('proyek.json', [], false), p = (Array.isArray(proyek) ? proyek : []).find(x => +x.id === pid);
      if (!p) return res.status(404).json({ error: 'Proyek tidak ditemukan.' });
      const ip = ipHash(req);
      const out = await lock(async () => {
        const all = await readJson(FILE, [], true), now = Date.now(), mine = all.filter(r => r.ip === ip);
        if (mine.some(r => r.pid === pid)) return { s: 409, j: { error: 'Anda sudah memberi penilaian untuk proyek ini.' } };
        if (mine.filter(r => now - Date.parse(r.t) < 864e5).length >= 8) return { s: 429, j: { error: 'Terlalu banyak penilaian hari ini. Coba lagi besok.' } };
        all.unshift({ id: crypto.randomBytes(6).toString('hex'), pid, kec: p.kecamatan || '', pn: p.nama, b: bintang, k, n: bersih(b.nama, 30), s: 'baru', t: new Date().toISOString(), ip });
        all.splice(MAXN); await writeJson(FILE, all);
        return { s: 200, j: { ok: true } };
      });
      return res.status(out.s).json(out.j);
    }
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    if (req.method === 'GET') return res.json((await readJson(FILE, [], false)).filter(r => inScope(ses, r)).map(({ ip, ...r }) => r));
    const b = req.body || {}, id = P.get('id') || b.id || '';
    if (!ID.test(String(id))) return res.status(400).json({ error: 'ID tidak valid.' });
    const out = await lock(async () => {
      const all = await readJson(FILE, [], true), i = all.findIndex(x => x.id === id);
      if (i < 0 || !inScope(ses, all[i])) return { s: 404, j: { error: 'Ulasan tidak ditemukan.' } };
      const r = all[i];
      if (req.method === 'PATCH') {
        if (!['setuju', 'tolak', 'baru'].includes(b.status)) return { s: 400, j: { error: 'Status tidak valid.' } };
        r.s = b.status; r.oleh = ses.u; await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'ulasan', ringkas: `Ulasan ${b.status} — ${r.pn}`, detail: [`${r.b}★`] });
        return { s: 200, j: { ok: true } };
      }
      if (req.method === 'DELETE') {
        all.splice(i, 1); await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'ulasan', ringkas: `Hapus ulasan — ${r.pn}`, detail: [] });
        return { s: 200, j: { ok: true } };
      }
      return { s: 405, j: { error: 'Metode tidak didukung.' } };
    });
    return res.status(out.s).json(out.j);
  } catch (e) {
    console.error('ulasan error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
