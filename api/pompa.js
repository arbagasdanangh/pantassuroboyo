/* Status operasional rumah pompa.
   GET            -> {<idProyek>:{s,k,t,r:[{s,k,t}]}}        (publik)
   PUT {id,s,k}   -> ubah status satu rumah pompa             (admin; admin berwilayah hanya di kecamatannya)
   s: aktif | siaga | gangguan | mati.  Data di pompa.json (Blob privat / data/_runtime lokal). */
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const ST = ['aktif', 'siaga', 'gangguan', 'mati'];
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.json(await readJson('pompa.json', {}, false));
    if (req.method !== 'PUT') return res.status(405).end();
    const ses = await getSession(req);
    if (!ses) return res.status(401).json({ error: 'Sesi berakhir, silakan login kembali.' });
    const b = req.body || {}, id = Math.trunc(+b.id), s = String(b.s || '');
    if (!ST.includes(s)) return res.status(400).json({ error: 'Status tidak valid.' });
    const proyek = await readJson('proyek.json', [], false);
    const p = (Array.isArray(proyek) ? proyek : []).find(x => +x.id === id);
    if (!p || p.jenis !== 'Rumah Pompa') return res.status(404).json({ error: 'Rumah pompa tidak ditemukan.' });
    if (ses.r === 'admin' && (ses.wilayah || []).length && !ses.wilayah.includes(p.kecamatan)) return res.status(403).json({ error: 'Di luar wilayah Anda.' });
    const out = await lock(async () => {
      const all = await readJson('pompa.json', {}, true), cur = all[id] || { r: [] }, k = bersih(b.k, 160);
      if (cur.s === s && (cur.k || '') === k) return { ok: true, data: cur };
      const e = { s, k, t: new Date().toISOString() };
      all[id] = { ...e, r: [e, ...(cur.r || [])].slice(0, 10) };
      await writeJson('pompa.json', all);
      await appendLog({ u: ses.u, r: ses.r, aksi: 'pompa', ringkas: `Status pompa ${p.nama}: ${cur.s || '-'} → ${s}`, detail: k ? [k] : [] });
      return { ok: true, data: all[id] };
    });
    return res.json(out);
  } catch (e) {
    console.error('pompa error:', e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.', detail: e && e.message });
  }
};
