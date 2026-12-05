/* Monitoring kondisi lapangan.
   GET ?publik=1  -> (publik) ringkasan terbaru per proyek, 30 hari terakhir: {pid,tgl,cuaca,pekerja,kondisi}; tanpa data sensitif
   GET            -> (admin) semua laporan dalam wilayah
   POST           -> (admin) {pid,nama,kecamatan,tgl,cuaca,pekerja,material,alat,k3,kondisi,kendala}
   DELETE ?id=    -> (admin) hapus laporan
   Data di lapangan.json (maks 3000, yang tertua dibuang). */
const crypto = require('crypto');
const { getSession, appendLog } = require('../_users');
const { readJson, writeJson } = require('../_store');
const FILE = 'lapangan.json', MAXN = 3000;
const E = { cuaca: ['cerah', 'mendung', 'hujan'], material: ['cukup', 'menipis', 'habis'], alat: ['baik', 'rusak'], k3: ['sesuai', 'pelanggaran'], kondisi: ['lancar', 'terhambat', 'berhenti'] };
const TGL = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-f0-9]{12}$/;
let chain = Promise.resolve();
const lock = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
const bersih = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const valid = d => TGL.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const dalam = (s, kec) => s.r === 'superuser' || !(s.wilayah || []).length || s.wilayah.includes(kec);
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
        const o = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, nama: p.nama, kecamatan: p.kecamatan, tgl, cuaca: b.cuaca, pekerja: pk, material: b.material, alat: b.alat, k3: b.k3, kondisi: b.kondisi, kendala: bersih(b.kendala, 300), dibuat: new Date().toISOString(), oleh: ses.u };
        all.push(o); if (all.length > MAXN) all = all.slice(all.length - MAXN);
        await writeJson(FILE, all);
        await appendLog({ u: ses.u, r: ses.r, aksi: 'lapangan', ringkas: `Laporan lapangan: ${o.nama} (${o.kondisi})`, detail: [o.tgl] });
        return { s: 200, j: { ok: true, laporan: o } };
      }
      if (req.method === 'DELETE') {
        const id = String(q.get('id') || ''), i = all.findIndex(x => x.id === id);
        if (!ID.test(id) || i < 0 || !dalam(ses, all[i].kecamatan)) return { s: 404, j: { error: 'Laporan tidak ditemukan.' } };
        const [o] = all.splice(i, 1); await writeJson(FILE, all);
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
