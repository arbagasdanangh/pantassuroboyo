/* Pantas Suroboyo v3.35 — empat fitur baru:
   1) Anggaran vs Progres (bobot nilai kontrak)  2) Pergerakan 30 Hari
   3) Pengingat Tenggat (notifikasi opsional)    4) Proyek di Sekitar Saya (lokasi, hanya saat diketuk) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
const sig=n=>n>0?'+'+n:''+n;
const row=(p,sub,right,cls)=>`<button type="button" class="pr" data-id="${p.id}"><span class="n"><b>${esc(p.nama)}</b><small>${sub}</small></span><span class="cd ${cls||''}">${right}</span></button>`;
const bind=el=>el.querySelectorAll('.pr').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p)go(p)});
const taruh=(box,el)=>{const g=q('.pgrid',box);g?box.insertBefore(el,g):box.append(el)};

/* ---------- 1. Anggaran vs Progres ---------- */
function pasangAnggaran(box){
 if(q('.ang',box))return;
 const T=D.reduce((s,p)=>s+(+p.nilai||0),0);if(!T)return;
 const re=D.reduce((s,p)=>s+(+p.nilai||0)*p.progres/100,0),rc=D.reduce((s,p)=>s+(+p.nilai||0)*p.rencana/100,0);
 const pr=Math.round(re/T*100),pc=Math.round(rc/T*100),d=pr-pc;
 const per=['selesai','berjalan','perhatian','terlambat'].map(k=>({k,v:D.filter(p=>st(p)===k).reduce((s,p)=>s+(+p.nilai||0),0),n:cnt(D,k)}));
 const TL=per.find(x=>x.k==='terlambat');
 const el=document.createElement('section');el.className='ang';
 el.innerHTML=`<h3><i class="bi bi-cash-coin"></i> Anggaran vs Progres</h3>
 <div class="ang-big"><b>${pr}%</b><span>fisik terealisasi, berbobot nilai kontrak<br>rencana ${pc}% · <em class="${d<0?'neg':'pos'}">selisih ${sig(d)} poin</em></span></div>
 <div class="ang-bar" role="img" aria-label="Sebaran nilai kontrak menurut status">${per.map(x=>x.v?`<i style="width:${(x.v/T*100).toFixed(1)}%;background:${COL[x.k]}" title="${esc(LBL[x.k])}: ${esc(rp(x.v))}"></i>`:'').join('')}</div>
 <div class="ang-lg">${per.filter(x=>x.n).map(x=>`<span><i style="background:${COL[x.k]}"></i>${esc(LBL[x.k])} <b>${esc(rp(x.v))}</b></span>`).join('')}</div>
 <div class="ang-t">Total nilai kontrak <b>${esc(rp(T))}</b>${TL.n?` · <span class="neg">${esc(rp(TL.v))} ada di ${TL.n} proyek terlambat</span>`:''}</div>
 <div class="ang-n">Ini progres fisik di lapangan dibobot nilai kontrak, bukan serapan anggaran keuangan.</div>`;
 taruh(box,el)}

/* ---------- 2. Pergerakan 30 hari ---------- */
function dasar(p,batas){
 const r=(p.riwayat||[]).filter(x=>x&&x.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(!r.length)return null;
 let b=null;r.forEach(x=>{if(x.t<=batas)b=x});return (b||r[0]).p}
function pasangGerak(box){
 if(q('.mov',box))return;
 const N=30,d=new Date(today()+'T00:00:00');d.setDate(d.getDate()-N);const batas=d.toLocaleDateString('sv');
 const X=D.map(p=>{const b=dasar(p,batas);return b==null?null:{p,g:Math.max(0,p.progres-b)}}).filter(Boolean);
 const el=document.createElement('section');el.className='mov';
 if(!X.length){el.innerHTML=`<h3><i class="bi bi-activity"></i> Pergerakan ${N} Hari</h3><div class="empty2">Belum ada riwayat progres untuk dibandingkan.</div>`;taruh(box,el);return}
 const rata=Math.round(X.reduce((s,x)=>s+x.g,0)/X.length*10)/10,aktif=X.filter(x=>x.p.progres<100),diam=aktif.filter(x=>x.g===0).length;
 const top=X.filter(x=>x.g>0).sort((a,b)=>b.g-a.g).slice(0,3);
 el.innerHTML=`<h3><i class="bi bi-activity"></i> Pergerakan ${N} Hari</h3>
 <div class="mov-s"><div><b>${rata}</b><small>poin rata-rata naik</small></div><div><b class="${diam?'neg':''}">${diam}</b><small>proyek aktif tanpa kenaikan</small></div><div><b>${top.length?top[0].g:0}</b><small>kenaikan tertinggi</small></div></div>`+
 (top.length?'<div class="mov-t">Naik paling cepat</div>'+top.map(x=>row(x.p,'Kec. '+esc(x.p.kecamatan)+' · kini '+x.p.progres+'%','+'+x.g+'<small>poin</small>','good')).join(''):'<div class="empty2">Belum ada kenaikan progres tercatat dalam 30 hari terakhir.</div>')+
 `<div class="mov-n">Dibandingkan dengan progres tercatat sebelum ${esc(tgl(batas))}.</div>`;
 taruh(box,el);bind(el)}

/* ---------- 3. Pengingat tenggat ---------- */
const NK='pantasNotif';
const adaNotif=()=>'Notification' in window;
async function tampil(judul,isi){
 try{const r=await (navigator.serviceWorker&&navigator.serviceWorker.getRegistration());if(r&&r.showNotification){await r.showNotification(judul,{body:isi,icon:'/icons/icon-192.png',tag:'pantas-tenggat'});return}}catch(e){}
 try{new Notification(judul,{body:isi,icon:'/icons/icon-192.png'})}catch(e){}}
const dekat=h=>D.filter(p=>{const s=sisa(p);return s!=null&&s<=h}).sort((a,b)=>sisa(a)-sisa(b));
function cekNotif(){
 if(!adaNotif()||Notification.permission!=='granted'||ls(NK)!=='1'||ls(NK+'Hari')===today())return;
 const L=dekat(7);if(!L.length)return;ls(NK+'Hari',today());
 tampil('Tenggat proyek Surabaya',`${L.length} proyek jatuh tempo ≤ 7 hari atau sudah lewat. Terdekat: ${L[0].nama} (${sisaTxt(L[0])}).`)}
function labelNotif(b){
 if(!adaNotif()){b.disabled=true;b.textContent='Peramban ini belum mendukung notifikasi';return}
 if(Notification.permission==='denied'){b.disabled=true;b.textContent='Notifikasi diblokir — aktifkan di pengaturan situs';return}
 const on=Notification.permission==='granted'&&ls(NK)==='1';b.classList.toggle('on',on);b.innerHTML=on?'<i class="bi bi-bell-slash"></i> Matikan pengingat harian':'<i class="bi bi-bell"></i> Aktifkan pengingat harian'}
function pasangPengingat(box){
 if(q('.rmd',box))return;
 const L=dekat(14),el=document.createElement('section');el.className='rmd';
 el.innerHTML=`<h3><i class="bi bi-bell-fill"></i> Pengingat Tenggat</h3>`+
 (L.length?`<div class="rmd-s">Jatuh tempo ≤ 14 hari atau sudah lewat</div>`+L.slice(0,4).map(p=>{const s=sisa(p);return row(p,'Kec. '+esc(p.kecamatan)+' · '+p.progres+'%',Math.abs(s)+`<small>${s<0?'hari lewat':'hari lagi'}</small>`,s<0?'late':'soon')}).join(''):'<div class="empty2">Tidak ada tenggat dalam 14 hari ke depan.</div>')+
 `<button type="button" class="rmd-b"></button><div class="rmd-n">Maksimal satu pemberitahuan per hari, saat Anda membuka aplikasi. Tanpa akun; pengaturan tersimpan di perangkat ini.</div>`;
 taruh(box,el);bind(el);
 const b=q('.rmd-b',el);labelNotif(b);
 b.onclick=async()=>{
  if(ls(NK)==='1'&&Notification.permission==='granted'){ls(NK,'0');labelNotif(b);return}
  try{const r=Notification.permission==='granted'?'granted':await Notification.requestPermission();if(r==='granted'){ls(NK,'1');ls(NK+'Hari','');tampil('Pengingat aktif','Anda akan diingatkan bila ada proyek yang jatuh tempo ≤ 7 hari.')}}catch(e){}
  labelNotif(b)}}

/* ---------- 4. Proyek di sekitar saya ---------- */
function pasangSekitar(box){
 if(q('.syk',box))return;
 const el=document.createElement('section');el.className='syk';
 el.innerHTML=`<h3><i class="bi bi-geo-alt-fill"></i> Proyek di Sekitar Saya</h3><div class="syk-b"><div class="empty2">Lihat tiga proyek terdekat dari lokasi Anda. Lokasi hanya dipakai saat tombol diketuk dan tidak disimpan.</div><button type="button" class="syk-go"><i class="bi bi-crosshair"></i> Cari di sekitar saya</button></div>`;
 taruh(box,el);
 const out=q('.syk-b',el);
 const mulai=()=>{
  if(!navigator.geolocation){out.innerHTML='<div class="empty2">Peramban ini tidak mendukung lokasi.</div>';return}
  out.innerHTML='<div class="empty2">Mencari lokasi…</div>';
  navigator.geolocation.getCurrentPosition(g=>{
   const L=D.filter(p=>+p.lat&&+p.lng).map(p=>({p,k:jarak(g.coords.latitude,g.coords.longitude,+p.lat,+p.lng)})).sort((a,b)=>a.k-b.k).slice(0,3);
   out.innerHTML=(L.length?L.map(x=>row(x.p,esc(LBL[st(x.p)])+' · '+x.p.progres+'%',(x.k<10?x.k.toFixed(1):Math.round(x.k))+'<small>km</small>')).join(''):'<div class="empty2">Belum ada proyek dengan koordinat.</div>')+'<button type="button" class="syk-go"><i class="bi bi-arrow-repeat"></i> Perbarui lokasi</button>';
   bind(out);q('.syk-go',out).onclick=mulai},
   ()=>{out.innerHTML='<div class="empty2">Izin lokasi ditolak. Aktifkan izin lokasi di peramban lalu coba lagi.</div><button type="button" class="syk-go"><i class="bi bi-crosshair"></i> Coba lagi</button>';q('.syk-go',out).onclick=mulai},{timeout:9000})};
 q('.syk-go',el).onclick=mulai}

let sudah=false;
setInterval(()=>{const box=q('#plus');if(!box||!ok())return;
 try{pasangAnggaran(box);pasangGerak(box);pasangPengingat(box);pasangSekitar(box);if(!sudah){sudah=true;cekNotif()}}catch(e){console.warn('pub-baru2',e)}},1200);
})();
