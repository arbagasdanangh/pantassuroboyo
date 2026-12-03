/* Pantas Suroboyo v3.37 — LAPORAN WARGA
   Warga melaporkan genangan / saluran tersumbat / kerusakan (lokasi + foto), mendapat kode untuk memantau status,
   dan laporan yang sudah diverifikasi admin tampil sebagai lapisan di peta. Server: api/laporan.js */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const J={banjir:['Genangan / banjir','bi-water','#2563eb'],tersumbat:['Saluran tersumbat','bi-sign-stop','#d97706'],rusak:['Kerusakan saluran / pompa','bi-tools','#dc2626'],lain:['Lainnya','bi-chat-left-text','#64748b']};
const SL={baru:['Menunggu verifikasi','#64748b'],diverifikasi:['Terverifikasi','#d97706'],diproses:['Sedang ditangani','#2563eb'],selesai:['Selesai ditangani','#16a34a'],ditolak:['Tidak dapat diproses','#dc2626']};
const tgl=s=>{try{return new Date(s).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
const SAVED=()=>{try{return JSON.parse(ls('pantas-lapor')||'[]').filter(x=>x&&x.kode)}catch(e){return[]}};
const simpan=a=>ls('pantas-lapor',JSON.stringify(a.slice(0,30)));
const chip=s=>{const [l,c]=SL[s]||SL.baru;return `<span class="wg-st" style="background:${c}">${esc(l)}</span>`};
const toast=m=>{const t=document.createElement('div');t.className='wg-toast';t.setAttribute('role','status');t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),6000)};

const dlg=document.createElement('dialog');dlg.className='kp wg';dlg.setAttribute('aria-label','Laporan warga');document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
let mini=null,pin=null,foto=null,pos=null,mode='buat';
dlg.addEventListener('close',()=>{if(mini){mini.remove();mini=null;pin=null}});

/* ---------- foto: kompres di peramban ---------- */
function kompres(file){return new Promise((res,rej)=>{
 const img=new Image(),u=URL.createObjectURL(file);
 img.onload=()=>{URL.revokeObjectURL(u);
  let w=img.naturalWidth,h=img.naturalHeight,s=Math.min(1,1280/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);
  let qy=.78,d=c.toDataURL('image/jpeg',qy);while(d.length*.75>800*1024&&qy>.3){qy-=.1;d=c.toDataURL('image/jpeg',qy)}
  d.length*.75>880*1024?rej(new Error('Foto terlalu besar')):res(d)};
 img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Berkas bukan gambar'))};img.src=u})}

/* ---------- peta mini pemilih lokasi ---------- */
function setPin(lat,lng,geser){
 pos={lat:+lat,lng:+lng};
 const t=q('#wg-pos',dlg);if(t)t.textContent=`${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}`;
 if(!mini)return;
 if(pin)pin.setLatLng([lat,lng]);else{pin=L.marker([lat,lng],{draggable:true}).addTo(mini);pin.on('dragend',()=>{const p=pin.getLatLng();setPin(p.lat,p.lng,true)})}
 if(!geser)mini.setView([lat,lng],Math.max(mini.getZoom(),16))}
function pasangMini(){
 const el=q('#wg-map',dlg);if(!el)return;
 if(typeof L==='undefined'){el.innerHTML='<div class="wg-nomap">Peta tidak termuat. Gunakan tombol <b>Lokasi saya</b>.</div>';return}
 try{
  const c=pos?[pos.lat,pos.lng]:(typeof map!=='undefined'&&map?[map.getCenter().lat,map.getCenter().lng]:[-7.2756,112.7378]);
  mini=L.map(el,{zoomControl:true,attributionControl:false}).setView(c,pos?16:13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(mini);
  mini.on('click',e=>setPin(e.latlng.lat,e.latlng.lng,true));
  if(pos)setPin(pos.lat,pos.lng);
  setTimeout(()=>mini&&mini.invalidateSize(),120)}
 catch(e){el.innerHTML='<div class="wg-nomap">Peta tidak dapat dibuka.</div>'}}

/* ---------- tampilan ---------- */
function rangka(){
 dlg.innerHTML=`<div class="wg-h"><b><i class="bi bi-megaphone-fill"></i> Laporan Warga</b><button type="button" class="wg-x" aria-label="Tutup">✕</button></div>
 <div class="wg-t" role="tablist"><button data-m="buat" class="${mode==='buat'?'on':''}" role="tab">Buat laporan</button><button data-m="cek" class="${mode==='cek'?'on':''}" role="tab">Laporan saya${SAVED().length?` <i>${SAVED().length}</i>`:''}</button></div><div class="wg-b"></div>`;
 q('.wg-x',dlg).onclick=()=>dlg.close();
 dlg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;rangka()});
 mode==='buat'?formulir():cek()}

function formulir(){
 const b=q('.wg-b',dlg),Ks=ok()?[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort((a,c)=>a.localeCompare(c)):[];
 b.innerHTML=`<form novalidate>
  <div class="wg-l">Apa yang terjadi?</div>
  <div class="wg-j">${Object.entries(J).map(([k,[l,ic,c]],i)=>`<label><input type="radio" name="jenis" value="${k}" ${i===0?'checked':''}><span style="--c:${c}"><i class="bi ${ic}"></i>${esc(l)}</span></label>`).join('')}</div>
  <label class="wg-l" for="wg-u">Ceritakan singkat <small>(min. 10 karakter)</small></label>
  <textarea id="wg-u" name="uraian" rows="3" maxlength="500" placeholder="Contoh: Air setinggi lutut di depan pasar sejak pukul 15.00, saluran tampak tersumbat sampah." required></textarea>
  <div class="wg-l">Lokasi kejadian <small>(ketuk peta atau geser penanda)</small></div>
  <div id="wg-map"></div>
  <div class="wg-r"><button type="button" class="wg-s" id="wg-gps"><i class="bi bi-crosshair"></i> Lokasi saya</button><span id="wg-pos" class="wg-m">Belum dipilih</span></div>
  <label class="wg-l" for="wg-k">Kecamatan <small>(opsional, terisi otomatis dari lokasi)</small></label>
  <select id="wg-k" name="kecamatan"><option value="">— otomatis —</option>${Ks.map(k=>`<option>${esc(k)}</option>`).join('')}</select>
  <div class="wg-l">Foto <small>(opsional)</small></div>
  <div class="wg-r"><label class="wg-s"><i class="bi bi-camera"></i> Ambil / pilih foto<input type="file" id="wg-f" accept="image/*" capture="environment" hidden></label><span id="wg-fi" class="wg-m"></span></div>
  <img id="wg-fp" alt="Pratinjau foto" hidden>
  <label class="wg-l" for="wg-c">Kontak <small>(opsional; hanya dilihat petugas, tidak ditampilkan di situs)</small></label>
  <input id="wg-c" name="kontak" maxlength="60" autocomplete="off" placeholder="Nomor WhatsApp / email">
  <input name="web" class="wg-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <div class="wg-e" role="alert" hidden></div>
  <button class="wg-go" type="submit"><i class="bi bi-send-fill"></i> Kirim laporan</button>
  <div class="wg-n">Untuk keadaan darurat yang mengancam jiwa hubungi <b>112</b>. Laporan ditinjau petugas sebelum tampil di peta publik.</div></form>`;
 const f=q('form',b),err=q('.wg-e',b);
 const salah=m=>{err.textContent=m;err.hidden=!m;if(m)err.scrollIntoView({block:'nearest'})};
 pasangMini();
 q('#wg-gps',b).onclick=()=>{
  if(!navigator.geolocation)return salah('Peramban tidak mendukung lokasi. Ketuk peta untuk memilih.');
  const bt=q('#wg-gps',b);bt.disabled=true;
  navigator.geolocation.getCurrentPosition(p=>{bt.disabled=false;salah('');setPin(p.coords.latitude,p.coords.longitude)},()=>{bt.disabled=false;salah('Lokasi tidak diizinkan. Ketuk peta untuk memilih manual.')},{enableHighAccuracy:true,timeout:12000})};
 q('#wg-f',b).onchange=async e=>{
  const fl=e.target.files[0];if(!fl)return;q('#wg-fi',b).textContent='Memproses…';
  try{foto=await kompres(fl);const im=q('#wg-fp',b);im.src=foto;im.hidden=false;q('#wg-fi',b).textContent=Math.round(foto.length*.75/1024)+' KB'}
  catch(x){foto=null;q('#wg-fi',b).textContent='';q('#wg-fp',b).hidden=true;salah(x.message+'. Coba foto lain.')}};
 f.onsubmit=async e=>{e.preventDefault();salah('');
  const v=Object.fromEntries(new FormData(f));
  if(String(v.uraian||'').trim().length<10)return salah('Uraian minimal 10 karakter.');
  if(!pos)return salah('Pilih lokasi kejadian di peta atau tekan “Lokasi saya”.');
  const go=q('.wg-go',b);go.disabled=true;go.innerHTML='<i class="bi bi-hourglass-split"></i> Mengirim…';
  try{
   const r=await fetch('/api/laporan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jenis:v.jenis,uraian:v.uraian,lat:pos.lat,lng:pos.lng,kecamatan:v.kecamatan,kontak:v.kontak,web:v.web,foto})});
   const j=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(j.error||'Gagal mengirim laporan.');
   const a=SAVED();a.unshift({kode:j.kode,jenis:v.jenis,t:new Date().toISOString(),s:'baru'});simpan(a);
   foto=null;sukses(j.kode)}
  catch(x){salah(x.message==='Failed to fetch'?'Tidak ada koneksi. Coba lagi.':x.message);go.disabled=false;go.innerHTML='<i class="bi bi-send-fill"></i> Kirim laporan'}}}

function sukses(kode){
 if(mini){mini.remove();mini=null;pin=null}pos=null;
 q('.wg-b',dlg).innerHTML=`<div class="wg-ok"><i class="bi bi-check-circle-fill"></i><h3>Laporan terkirim</h3><p>Terima kasih. Simpan kode ini untuk memantau status laporan Anda:</p><div class="wg-kode">${esc(kode)}</div>
 <div class="wg-r" style="justify-content:center"><button class="wg-s" id="wg-cp"><i class="bi bi-clipboard"></i> Salin kode</button><button class="wg-s" id="wg-lh">Lihat laporan saya</button></div></div>`;
 q('#wg-cp',dlg).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(kode).then(()=>{q('#wg-cp',dlg).innerHTML='<i class="bi bi-check2"></i> Tersalin'})};
 q('#wg-lh',dlg).onclick=()=>{mode='cek';rangka()}}

async function ambil(kode){
 const r=await fetch('/api/laporan?kode='+encodeURIComponent(kode));
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'Tidak ditemukan');return r.json()}
const kartu=r=>`<div class="wg-c"><div class="wg-ch"><b><i class="bi ${(J[r.jenis]||J.lain)[1]}"></i> ${esc((J[r.jenis]||J.lain)[0])}</b>${chip(r.status)}</div>
 <div class="wg-m">${esc(r.kode)} · ${esc(tgl(r.t))}${r.kec?' · Kec. '+esc(r.kec):''}</div><p>${esc(r.uraian)}</p>
 ${r.tanggapan?`<div class="wg-tg"><b>Tanggapan petugas</b>${esc(r.tanggapan)}</div>`:''}</div>`;
async function cek(){
 const b=q('.wg-b',dlg);
 b.innerHTML=lencana()+`<form class="wg-r wg-cf" novalidate><input id="wg-kd" placeholder="Masukkan kode, mis. LP-AB12CD" maxlength="9" autocapitalize="characters" aria-label="Kode laporan"><button class="wg-s">Cek</button></form><div class="wg-e" role="alert" hidden></div><div id="wg-ls"></div>`;
 const out=q('#wg-ls',b),err=q('.wg-e',b);
 q('.wg-cf',b).onsubmit=async e=>{e.preventDefault();err.hidden=true;
  const k=q('#wg-kd',b).value.trim().toUpperCase();
  try{const r=await ambil(k);out.insertAdjacentHTML('afterbegin',kartu(r));const a=SAVED();if(!a.some(x=>x.kode===k)){a.unshift({kode:k,jenis:r.jenis,t:r.t,s:r.status});simpan(a)}}
  catch(x){err.textContent=x.message;err.hidden=false}};
 const a=SAVED();
 if(!a.length){out.innerHTML='<div class="wg-em">Belum ada laporan di perangkat ini. Laporan yang Anda kirim akan tercatat di sini.</div>';return}
 out.innerHTML='<div class="wg-em">Memuat…</div>';
 const R=await Promise.all(a.map(x=>ambil(x.kode).catch(()=>null)));
 out.innerHTML=R.map((r,i)=>r?kartu(r):`<div class="wg-c"><div class="wg-m">${esc(a[i].kode)} — belum dapat dimuat.</div></div>`).join('');
 simpan(a.map((x,i)=>R[i]?{...x,s:R[i].status,u:R[i].tanggapan}:x))}

/* ---------- konfirmasi "saya juga terdampak" + lencana ---------- */
const KON=()=>{try{return JSON.parse(ls('pantas-kon')||'[]')}catch(e){return[]}};
function pasangKon(b,r){
 if(KON().includes(r.id)){b.disabled=true;b.classList.add('on');b.firstElementChild.nextSibling&&0}
 b.onclick=async()=>{b.disabled=true;
  try{const x=await fetch('/api/laporan?konfirmasi='+encodeURIComponent(r.id),{method:'POST'}),j=await x.json();
   if(x.ok){r.kon=j.kon;b.querySelector('span').textContent=j.kon;b.classList.add('on');const a=KON();if(!a.includes(r.id)){a.push(r.id);ls('pantas-kon',JSON.stringify(a.slice(-200)))}}
   else{b.disabled=false;toast(j.error||'Gagal mengirim.')}}
  catch(e){b.disabled=false;toast('Tidak ada koneksi.')}}}
const LV=[[0,'Warga Pemula','bi-seedling'],[3,'Pengamat Saluran','bi-binoculars-fill'],[9,'Penjaga Kota','bi-shield-fill-check'],[20,'Pahlawan Banjir','bi-trophy-fill']];
function lencana(){
 const poin=SAVED().length*3+KON().length;let k=0;LV.forEach((l,i)=>{if(poin>=l[0])k=i});
 const n=LV[k+1],pct=n?Math.round((poin-LV[k][0])/(n[0]-LV[k][0])*100):100;
 return `<div class="wg-bd"><span class="wg-bi"><i class="bi ${LV[k][2]}"></i></span><div><b>${esc(LV[k][1])}</b><small>${poin} poin · laporan +3, dukungan +1</small><div class="wg-pb"><i style="width:${pct}%"></i></div><small>${n?`${n[0]-poin} poin lagi menuju ${esc(n[1])}`:'Level tertinggi tercapai. Terima kasih!'}</small></div></div>`}

/* ---------- lapisan peta: laporan terverifikasi ---------- */
let lay=null,data=null,aktif=false,btn=null;
async function muatPublik(){
 if(data)return data;
 try{const r=await fetch('/api/laporan?publik=1');data=r.ok?await r.json():[]}catch(e){data=[]}
 return data}
function gambarLay(){
 if(!lay)return;lay.clearLayers();
 (data||[]).forEach(r=>{
  const [l,ic,c]=J[r.jenis]||J.lain,[sl,sc]=SL[r.status]||SL.baru;
  const m=L.marker([r.lat,r.lng],{icon:L.divIcon({className:'wg-pin',html:`<span style="background:${c};${r.status==='selesai'?'opacity:.55':''}"><i class="bi ${ic}"></i></span>`,iconSize:[30,30],iconAnchor:[15,15]})});
  m.bindPopup(`<div class="wg-pop"><b>${esc(l)}</b><span class="wg-st" style="background:${sc}">${esc(sl)}</span><div class="wg-m">${esc(tgl(r.t))}${r.kec?' · Kec. '+esc(r.kec):''}</div>${r.foto?`<img src="/api/laporan?foto=${encodeURIComponent(r.id)}" alt="Foto laporan" loading="lazy">`:''}<p>${esc(r.uraian)}</p>${r.tanggapan?`<p class="wg-tg"><b>Tanggapan</b>${esc(r.tanggapan)}</p>`:''}${r.status!=='selesai'?`<button type="button" class="wg-kon" data-id="${esc(r.id)}"><i class="bi bi-hand-thumbs-up-fill"></i> Saya juga terdampak <span>${+r.kon||0}</span></button>`:`<div class="wg-m">${+r.kon||0} warga melaporkan dampak ini</div>`}</div>`,{maxWidth:260});
  m.on('popupopen',e=>{const b=e.popup.getElement().querySelector('.wg-kon');if(b)pasangKon(b,r)});
  m.addTo(lay)})}
async function toggle(on){
 if(typeof map==='undefined'||!map||typeof L==='undefined')return;
 aktif=on===undefined?!aktif:on;
 btn&&(btn.classList.toggle('on',aktif),btn.setAttribute('aria-pressed',aktif));
 if(!aktif){lay&&map.removeLayer(lay);return}
 if(!lay)lay=L.layerGroup();
 await muatPublik();gambarLay();lay.addTo(map);
 if(!(data||[]).length)toast('Belum ada laporan warga yang terverifikasi.')}

/* ---------- pemasangan ---------- */
function buka(m){mode=m||'buat';rangka();dlg.showModal()}
window.PANTAS_WARGA={buka,toggle};
function pasangTombol(){
 const box=q('#plus');
 if(box&&ok()&&!q('.wgb',box)){
  const b=document.createElement('button');b.className='btn wgb';b.innerHTML='<i class="bi bi-megaphone-fill"></i> Lapor Warga <small id="wgn"></small>';b.onclick=()=>buka('buat');
  const a=q('.calbtn',box)||q('.wgt',box)||q('.pgrid',box);a?a.after(b):box.append(b)}
 const bt=q('.map-btns');
 if(bt&&!q('#wgmap')){btn=document.createElement('button');btn.className='mbtn';btn.id='wgmap';btn.title='Laporan warga';btn.setAttribute('aria-label','Laporan warga di peta');btn.setAttribute('aria-pressed','false');btn.innerHTML='<i class="bi bi-megaphone"></i>';btn.onclick=()=>toggle();bt.appendChild(btn)}}
setInterval(()=>{try{pasangTombol()}catch(e){}},1000);

/* lencana jumlah + pemberitahuan perubahan status laporan sendiri (sekali per muat) */
let cekAwal=false;
async function awal(){
 if(cekAwal||!ok())return;cekAwal=true;
 const d=await muatPublik(),n=q('#wgn');
 if(n&&d.length)n.textContent='· '+d.length+' di peta';
 const a=SAVED();if(!a.length)return;
 let ubah=0;const baru=await Promise.all(a.map(async x=>{try{const r=await ambil(x.kode);if(x.s&&r.status!==x.s)ubah++;return{...x,s:r.status}}catch(e){return x}}));
 simpan(baru);
 if(ubah){const m=document.createElement('div');m.className='wg-toast';m.innerHTML=`<i class="bi bi-bell-fill"></i> ${ubah} laporan Anda ada perubahan status. <button type="button">Lihat</button>`;m.querySelector('button').onclick=()=>{m.remove();buka('cek')};document.body.appendChild(m);setTimeout(()=>m.remove(),10000)}}
setInterval(()=>{if(!cekAwal&&ok())awal().catch(()=>{})},1500);
/* /?lapor=1 langsung membuka formulir (untuk kode QR / tautan bersama) */
if(new URLSearchParams(location.search).get('lapor')==='1'){const t=setInterval(()=>{if(ok()){clearInterval(t);buka('buat')}},500)}
})();
