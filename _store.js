/* Penyimpanan JSON: Vercel Blob (produksi) atau data/_runtime (lokal). */
const fs = require('fs'), path = require('path');
const useBlob = () => !!(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);
const dir = path.join(process.cwd(), 'data', '_runtime');
const notFound = e => /not.?found|404/i.test((e && (e.name + ' ' + e.message)) || '');
/* strict=true: galat baca dilempar (agar data penting tidak tertimpa data kosong); "belum ada" tetap menghasilkan fallback */
exports.readJson = async (name, fallback, strict) => {
  try {
    if (useBlob()) {
      const { get } = require('@vercel/blob');
      const r = await get(name, { access: 'private' });
      if (!r || r.statusCode !== 200) return fallback;
      return JSON.parse(await new Response(r.stream).text());
    }
    return JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
  } catch (e) {
    if (e && e.code === 'ENOENT' || notFound(e)) return fallback;
    if (strict) throw e;
    console.error('read', name, e.message);
    return fallback;
  }
};
exports.writeJson = async (name, data) => {
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put } = require('@vercel/blob');
    await put(name, body, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), body);
};

/* ---- berkas biner (foto) ---- */
const safeName = n => /^foto\/[a-z0-9_]{10,30}\.jpg$/.test(n);
exports.putBlob = async (name, buf, type) => {
  if (!safeName(name)) throw new Error('nama berkas tidak valid');
  if (useBlob()) {
    const { put } = require('@vercel/blob');
    await put(name, buf, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: type, cacheControlMaxAge: 31536000 });
    return;
  }
  const f = path.join(dir, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf);
};
exports.getBlob = async name => {
  if (!safeName(name)) return null;
  try {
    if (useBlob()) {
      const { get } = require('@vercel/blob');
      const r = await get(name, { access: 'private' });
      if (!r || r.statusCode !== 200) return null;
      return Buffer.from(await new Response(r.stream).arrayBuffer());
    }
    return fs.readFileSync(path.join(dir, name));
  } catch (e) { return null; }
};
exports.delBlob = async name => {
  if (!safeName(name)) return;
  try {
    if (useBlob()) { const { del } = require('@vercel/blob'); await del(name); return; }
    fs.rmSync(path.join(dir, name), { force: true });
  } catch (e) { console.error('hapus berkas gagal:', name, e.message); }
};
