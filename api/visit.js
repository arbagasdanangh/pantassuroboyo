/* Penghitung pengunjung: online sekarang, unik hari ini, total unik. Anonim: hanya ID acak dari peramban, tanpa IP. */
const { readJson, writeJson } = require('../_store');
const { getSession } = require('../_users');
const FILE = 'visit.json', WINDOW = 150e3;              /* dianggap online bila terlihat ≤ 150 dtk lalu */
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios|node-fetch/i;
const hariWIB = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
let cache = null, cacheAt = 0;
const load = async () => { if (cache && Date.now() - cacheAt < 8000) return cache; cache = await readJson(FILE, { total: 0, hari: {}, ids: [], idHari: '', online: {} }, false); cacheAt = Date.now(); return cache; };
const hitung = d => { const now = Date.now(); return { online: Object.values(d.online || {}).filter(t => now - t <= WINDOW).length, hariIni: (d.hari || {})[hariWIB()] || 0, total: d.total || 0 }; };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const d = await load(), out = hitung(d);
      if (req.query && req.query.detail) {                      /* rincian harian: khusus admin */
        if (!(await getSession(req))) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
        const seri = []; for (let i = 13; i >= 0; i--) { const k = hariWIB(Date.now() - i * 864e5); seri.push({ t: k, n: (d.hari || {})[k] || 0 }); }
        out.seri = seri;
      }
      return res.json(out);
    }
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {}, vid = String(b.vid || '');
    if (!/^[a-z0-9]{10,32}$/.test(vid) || BOT.test(req.headers['user-agent'] || '')) return res.json(hitung(await load()));

    const d = await readJson(FILE, { total: 0, hari: {}, ids: [], idHari: '', online: {} }, false), now = Date.now(), hari = hariWIB(), k = vid.slice(0, 14);
    d.hari = d.hari || {}; d.ids = d.ids || []; d.online = d.online || {};
    let ubah = false;
    if (d.idHari !== hari) { d.ids = []; d.idHari = hari; ubah = true; }
    if (!d.ids.includes(k)) {                                     /* kunjungan unik pertama hari ini */
      d.ids.push(k); d.hari[hari] = (d.hari[hari] || 0) + 1; if (b.baru) d.total = (d.total || 0) + 1; ubah = true;
      const kunci = Object.keys(d.hari).sort(); while (kunci.length > 90) delete d.hari[kunci.shift()];
    }
    if (!d.online[k] || now - d.online[k] > 45e3) { d.online[k] = now; ubah = true; }
    for (const x of Object.keys(d.online)) if (now - d.online[x] > WINDOW) { delete d.online[x]; ubah = true; }
    if (ubah) await writeJson(FILE, d);
    cache = d; cacheAt = now;
    res.json(hitung(d));
  } catch (e) {
    console.error('visit error:', e);
    res.status(200).json({ online: 0, hariIni: 0, total: 0, galat: true });
  }
};
