const V='pantas-v3-21',SHELL=['/','/assets/pub.css','/assets/pub-plus.css','/assets/pub-plus.js','/assets/pub-more.js','/assets/pub-bot.js','/assets/pub-extra.js','/assets/pub-cal.js','/assets/pub-map.js','/assets/pub-rute.js','/assets/pub-tahap.js','/assets/pub-mandek.js','/assets/pub-lapor.js','/assets/pub-lapor.css','/assets/pub-mandek.css','/assets/pub-tahap.css','/assets/pub-rute.css','/assets/pub-map.css','/assets/pub-cal.css','/assets/pub-extra.css','/assets/pub-bot.css','/assets/pub-more.css','/assets/admin-plus.css','/assets/admin-plus.js','/assets/app.css','/assets/common.js','/assets/tour.js','/icon.svg','/icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='api.open-meteo.com')return;
 if(u.pathname.startsWith('/api/auth')||u.pathname.startsWith('/api/visit')||u.pathname==='/admin'||u.pathname==='/admin.html')return;
 /* file milik sendiri: jaringan dulu, cache hanya saat offline */
 if(u.origin===location.origin){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r,c))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('/'))));return}
 /* pustaka CDN: ambil ulang dengan CORS agar hanya respons sukses (ok) yang disimpan; respons gagal/opaque tidak pernah di-cache */
 e.respondWith(caches.match(r.url).then(m=>m||fetch(new Request(r.url,{mode:'cors',credentials:'omit'})).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(h=>h.put(r.url,c))}return x}).catch(()=>fetch(r))))});
