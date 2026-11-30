/* Penghitung pengunjung.
   POST {vid, baru} : denyut dari halaman publik (dipanggil saat dibuka dan tiap ~60 detik)
   GET              : hanya membaca angka
   Respons: {online, hariIni, total, hari:[{t,n}] 14 hari terakhir}
   Definisi: pengunjung = peramban unik (ID acak di localStorage); online = denyut ≤ 2 menit terakhir;
   hari dihitung menurut WIB. Data di visits.json (Vercel Blob privat / data/_runtime lokal). */
const { readJson, writeJson } = require('../_store');
const FILE = 'visits.json', ONLINE_MS = 120e3, SPAN = 14;
const wib = ms => new Date((ms == null ? Date.now() : ms) + 7 * 36e5).toISOString().slice(0, 10);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|uptime/i;
let chain = Promise.resolve();          /* serialkan baca-ubah-tulis dalam satu instance */
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };

const view = d => {
  const now = Date.now(), hari = [];
  for (let i = SPAN - 1; i >= 0; i--) {
    const t = wib(now - i * 864e5);
    hari.push({ t, n: t === d.today.d ? d.today.ids.length : (d.hist[t] || 0) });
  }
  return { online: Object.values(d.online).filter(ts => now - ts <= ONLINE_MS).length, hariIni: d.today.ids.length, total: d.total, hari };
};
async function load() {
  const d = await readJson(FILE, null, true) || {};
  d.total = +d.total || 0; d.hist = d.hist || {}; d.online = d.online || {};
  const hari = wib();
  d.today = d.today && Array.isArray(d.today.ids) ? d.today : { d: hari, ids: [] };
  if (d.today.d !== hari) {             /* ganti hari: ringkas kemarin jadi angka */
    d.hist[d.today.d] = d.today.ids.length; d.today = { d: hari, ids: [] };
    Object.keys(d.hist).sort().slice(0, -60).forEach(k => delete d.hist[k]);
  }
  return d;
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.json(view(await lock(load)));
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {}, vid = String(b.vid || '');
    if (!/^[a-z0-9]{8,24}$/.test(vid) || BOT.test(req.headers['user-agent'] || '')) return res.json(view(await lock(load)));
    const out = await lock(async () => {
      const d = await load(), now = Date.now();
      let ubah = false;
      if (!d.today.ids.includes(vid)) { d.today.ids.push(vid); ubah = true; }
      if (b.baru === true) { d.total++; ubah = true; }
      if (!(now - (d.online[vid] || 0) < 40e3)) { d.online[vid] = now; ubah = true; }   /* abaikan denyut ganda <40 dtk (mis. banyak tab) */
      Object.keys(d.online).forEach(k => { if (now - d.online[k] > ONLINE_MS * 3) delete d.online[k]; });
      if (ubah) await writeJson(FILE, d);
      return view(d);
    });
    return res.json(out);
  } catch (e) {
    console.error('visit error:', e);
    return res.status(500).json({ error: 'Gagal memproses pengunjung.' });
  }
};
