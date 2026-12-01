/* Pantas Suroboyo v3.30 — PINDAI PROGRES: cek progres fisik dengan kamera HP.
   • Ukur TINGGI bangunan (rumah pompa), SEGMEN saluran (bidik) atau panjang total saluran lewat SUSUR GPS (berjalan menyusuri saluran) — trigonometri sensor kemiringan + kompas / jarak GPS, tanpa AI/server.
   • Dibandingkan dengan progres yang dilaporkan → "Sesuai / Perlu ditinjau".
   • Foto bukti bercap (GPS, jarak ke titik proyek, waktu WIB, hasil ukur) + pembanding foto sebelumnya (geser & peta panas perubahan).
   • Pindai QR papan proyek untuk memilih proyek. Semua berjalan di peramban; tidak ada data dikirim ke server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const R=Math.PI/180,EM=6371000;
const jar=(a,b,c,d)=>{const dl=(c-a)*R,dn=(d-b)*R,h=Math.sin(dl/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin(dn/2)**2;return 2*EM*Math.asin(Math.sqrt(h))};
const fj=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1).replace('.',',')+' km';
const n1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const da=(a,b)=>((a-b+540)%360)-180;
const ARAH=['U','TL','T','TG','S','BD','B','BL'];
const arah=h=>ARAH[Math.round(h/45)%8];
const comp=(a,b,g)=>{a*=R;b*=R;g*=R;const cA=Math.cos(a),sA=Math.sin(a),sB=Math.sin(b),cB=Math.cos(b),cG=Math.cos(g),sG=Math.sin(g);const rA=-cA*sG-sA*sB*cG,rB=-sA*sG+cA*sB*cG;let h=Math.atan2(rA,rB);if(h<0)h+=2*Math.PI;return h/R};
const COL={selesai:'#2563eb',berjalan:'#16a34a',perhatian:'#eab308',terlambat:'#dc2626'};
const ls={g(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const wib=d=>new Date(d).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(/\./g,':')+' WIB';
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};

/* ---------- penyimpanan foto pembanding (IndexedDB, di perangkat) ---------- */
const idb=()=>new Promise((ok,no)=>{try{const r=indexedDB.open('pantas-pindai',1);r.onupgradeneeded=()=>r.result.createObjectStore('ref');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const refGet=async id=>{try{const d=await idb();return await new Promise(ok=>{const r=d.transaction('ref').objectStore('ref').get(String(id));r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){return null}};
const refPut=async(id,v)=>{try{const d=await idb();await new Promise(ok=>{const t=d.transaction('ref','readwrite');t.objectStore('ref').put(v,String(id));t.oncomplete=ok;t.onerror=ok;t.onabort=ok})}catch(e){}};

/* ---------- aturan perbandingan dengan data laporan ---------- */
const refTinggi=p=>{const t=(p.tahap||[]).find(x=>/struktur atas|bangunan/i.test(x.k));return t?{v:Math.round(t.s),l:'tahap “'+t.k+'”'}:{v:Math.round(p.progres),l:'progres total — indikatif saja'}};
const refPanjang=p=>{if(p.vol&&p.vol.t)return{v:Math.round(p.vol.s/p.vol.t*100),l:'panjang terpasang di data'};const t=(p.tahap||[]).find(x=>/pasang|u-ditch|culvert|saluran/i.test(x.k));return t?{v:Math.round(t.s),l:'tahap “'+t.k+'”'}:{v:Math.round(p.progres),l:'progres total — indikatif saja'}};
const vonis=(pct,ref)=>{const d=pct-ref;return Math.abs(d)<=10?{c:'v-ok',t:'✅ Sesuai laporan',d}:d<0?{c:'v-lo',t:'⚠️ Lebih rendah dari laporan — perlu ditinjau di lapangan',d}:{c:'v-in',t:'ℹ️ Lebih tinggi dari laporan — progres mungkin belum diperbarui',d}};

/* ---------- hitungan geometri ---------- */
const jarakTanah=(a,he)=>he/Math.tan(-a*R);                         /* a = sudut elevasi (negatif ke bawah) */
function hTinggi(a1,a2,he,dm){const d=dm||jarakTanah(a1,he);return{d,H:dm?(he+d*Math.tan(a2*R)):d*(Math.tan(a2*R)-Math.tan(a1*R))}}
function hPanjang(pts,he){const P=pts.map(p=>{const d=jarakTanah(p.a,he);return[d*Math.sin(p.h*R),d*Math.cos(p.h*R)]});let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L}
const galat=(f,vals)=>{const b=f(vals);let m=0;for(let i=0;i<vals.length;i++)for(const s of[-1,1]){const v=vals.slice();v[i]+=s;const r=f(v);if(isFinite(r))m=Math.max(m,Math.abs(r-b))}return m};

let S=null,jsqr=null;

async function buka(pre){
 if(S)return;
 let izin=true;
 try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function')izin=(await DeviceOrientationEvent.requestPermission())==='granted'}catch(e){izin=false}
 const el=document.createElement('div');el.className='pd';el.setAttribute('role','dialog');el.setAttribute('aria-label','Pindai Progres');
 el.innerHTML='<div class="pd-bg"></div><video playsinline muted autoplay></video><img class="pd-gh" alt="" hidden><canvas class="pd-cv"></canvas>'+
  '<div class="pd-top"><div><b>📐 Pindai Progres</b><small id="pds">Menyiapkan sensor…</small></div><button id="pdq" aria-label="Pindai QR papan proyek" title="Pindai QR papan proyek">▦</button><button id="pdx" aria-label="Tutup">✕</button></div>'+
  '<div class="pd-chips" id="pdc"></div><div class="pd-bot" id="pdb"></div><div class="pd-t" id="pdt" role="status"></div><div class="pd-sh" id="pdsh" hidden></div>';
 document.body.appendChild(el);document.body.classList.add('pd-on');
 S={el,p:null,mode:'tinggi',step:0,cfgOpen:false,base:null,top:null,pts:[],d:null,res:null,ev:0,h:0,hs:false,sim:!izin,t0:Date.now(),gps:null,stream:undefined,raf:0,watch:null,ghost:null,ghostOn:false,qr:false,last:0,auto:true};
 const vid=q('video',el);
 if(navigator.geolocation)S.watch=navigator.geolocation.watchPosition(p=>{S.gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};susurTitik(p.coords);
   if(S.auto&&!S.p){const L=D.filter(x=>+x.lat&&+x.lng).map(x=>({x,d:jar(S.gps.lat,S.gps.lng,+x.lat,+x.lng)})).sort((a,b)=>a.d-b.d);if(L[0]&&L[0].d<=300){pilih(L[0].x);toast('Terdeteksi di dekat: '+L[0].x.nama)}}
  },()=>{},{enableHighAccuracy:true,maximumAge:2000});
 const onO=e=>{if(!S)return;if(S.sim&&!S.forced&&e.beta!=null&&e.gamma!=null)S.sim=false;let h=null;if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null&&e.beta!=null)h=comp(e.alpha,e.beta,e.gamma||0);
  if(e.beta!=null&&e.gamma!=null&&!S.sim){const v=Math.asin(Math.max(-1,Math.min(1,-Math.cos(e.beta*R)*Math.cos(e.gamma*R))))/R;S.ev+=(v-S.ev)*.3;S.hs2=true}
  if(h!=null&&!S.sim){S.h=S.hs?(S.h+da(h,S.h)*.2+360)%360:h;S.hs=true}};
 addEventListener('deviceorientationabsolute',onO,true);addEventListener('deviceorientation',onO,true);S.onO=onO;
 let px=null,py=null;
 const pd=e=>{if(e.target.closest('.pd-bot,.pd-sh,.pd-top,.pd-chips'))return;px=e.clientX;py=e.clientY},
  pm=e=>{if(px==null||!S||!S.sim)return;const W=el.clientWidth,H=el.clientHeight;S.h=(S.h-(e.clientX-px)/(W/62)+360)%360;S.ev=Math.max(-70,Math.min(80,S.ev+(py-e.clientY)/(H/46)));px=e.clientX;py=e.clientY},
  pu=()=>{px=null};
 el.addEventListener('pointerdown',pd);el.addEventListener('pointermove',pm);addEventListener('pointerup',pu);S.pu=pu;
 const kd=e=>{if(!S||e.target.matches('input,textarea'))return;if(e.key==='Escape'){if(!q('#pdsh',el).hidden)sheet(null);else tutup()}else if(e.key==='ArrowLeft'){S.sim=S.forced=true;S.h=(S.h-3+360)%360}else if(e.key==='ArrowRight'){S.sim=S.forced=true;S.h=(S.h+3)%360}else if(e.key==='ArrowUp'){S.sim=S.forced=true;S.ev=Math.min(80,S.ev+1)}else if(e.key==='ArrowDown'){S.sim=S.forced=true;S.ev=Math.max(-70,S.ev-1)}else if(e.key==='Enter'&&!e.target.closest('button')&&S.p&&!S.cfgOpen&&!S.res&&q('#pdsh',el).hidden)kunci()};addEventListener('keydown',kd);S.kd=kd;
 q('#pdx',el).onclick=tutup;q('#pdq',el).onclick=()=>{S.qr=!S.qr;q('#pdq',el).classList.toggle('on',S.qr);if(S.qr){toast('Arahkan kamera ke kode QR di papan proyek');qrLoop()}else clearTimeout(S.qt)};
 q('#pdb',el).onclick=aksi;
 S.raf=requestAnimationFrame(frame);
 if(pre)pilih(pre);else{panel();daftar()}
 try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(!S){st.getTracks().forEach(t=>t.stop());return}S.stream=st;vid.srcObject=st}catch(e){if(S){vid.style.display='none';toast('Kamera tidak tersedia — memakai latar simulasi. Pengukuran tetap bisa lewat sensor/geser layar.')}}
}

/* ---------- pilih proyek ---------- */
const cfgAll=()=>ls.g('pantas-pd-cfg',{});
const cfgP=()=>({he:1.6,...(cfgAll()[S.p.id]||{})});
const cfgSet=o=>{const a=cfgAll();a[S.p.id]={...(a[S.p.id]||{}),...o};ls.s('pantas-pd-cfg',a)};
const target=()=>{const c=cfgP();return S.mode==='tinggi'?+c.hr||0:S.mode==='susur'?(+c.lr||(S.p.vol&&S.p.vol.t)||0):0};
const needCfg=()=>S.mode!=='panjang'&&!target();
async function pilih(p){
 S.p=p;S.auto=false;S.mode=/drain|saluran/i.test(p.jenis||'')?'susur':'tinggi';reset();S.cfgOpen=needCfg();
 S.ghost=null;S.ghostOn=false;const gi=q('.pd-gh',S.el);gi.hidden=true;
 sheet(null);panel();
 const r=await refGet(p.id);let g=null;
 if(r&&r.blob)g={url:URL.createObjectURL(r.blob),blob:r.blob,label:'foto Anda, '+wib(r.t)};
 else{const G=(p.galeri||[]).filter(x=>x&&x.f).slice().sort((a,b)=>String(a.t)<String(b.t)?-1:1),l=G[G.length-1];if(l)g={url:'/api/foto?f='+l.f,label:'foto admin'+(l.t?', '+wib(l.t):'')}}
 if(S&&S.p===p){S.ghost=g;if(g)gi.src=g.url;panel()}
}
function reset(){S.sus=null;S.step=0;S.base=null;S.top=null;S.pts=[];S.d=null;S.res=null}

/* ---------- penguncian titik & hasil ---------- */
function kunci(){
 if(!S.p||S.res||S.mode==='susur')return;const a=S.ev,h=S.h;
 if(S.mode==='tinggi'){
  if(S.step===0){if(a>-1.5)return toast('Bidik titik di tanah pada kaki bangunan: miringkan HP lebih ke bawah (sudut harus di bawah −1,5°).');
   S.base={a,h};S.d=jarakTanah(a,cfgP().he);if(S.d>80)toast('Jarak '+fj(S.d)+' — terlalu jauh, hasil kurang akurat. Dekatkan diri.');S.step=1}
  else{const b=S.base?S.base.a:-Math.atan(cfgP().he/S.d)/R;if(a<=b+2)return toast('Titik puncak harus lebih tinggi dari titik dasar — angkat HP ke atas.');S.top={a,h};hitung()}
 }else{
  if(a>-1.5)return toast('Bidik titik di tanah: miringkan HP lebih ke bawah (sudut harus di bawah −1,5°).');
  const d=jarakTanah(a,cfgP().he);if(d>40)toast('Titik '+fj(d)+' dari Anda — jauh, hasil kurang akurat.');S.pts.push({a,h});S.step=S.pts.length}
 panel()}
function hitung(){
 const he=cfgP().he,tg=target(),p=S.p;let val,err,rf=null;
 if(S.mode==='tinggi'){
  const dm=S.base?null:S.d,a1=S.base?S.base.a:null,a2=S.top.a;
  const f=dm?(v=>hTinggi(0,v[0],he,dm).H):(v=>hTinggi(v[0],v[1],he).H);
  val=dm?f([a2]):f([a1,a2]);err=dm?galat(f,[a2]):galat(f,[a1,a2]);rf=refTinggi(p)
 }else if(S.mode==='susur'){
  const A=S.sus.accs,aa=A.length?A.reduce((a,b)=>a+b,0)/A.length:10;val=S.sus.len;err=Math.max(5,val*.06)+aa*.5;rf=refPanjang(p)
 }else{
  const f=v=>hPanjang(S.pts.map((x,i)=>({a:v[i],h:x.h})),he);const vals=S.pts.map(x=>x.a);val=f(vals);err=galat(f,vals)}
 const pct=tg>0&&rf?Math.max(0,Math.round(val/tg*100)):null;
 S.res={mode:S.mode,val,err,tg,pct,ref:rf?rf.v:null,refL:rf?rf.l:'',vd:pct==null?null:vonis(pct,rf.v),t:Date.now()};
 const L=ls.g('pantas-pd-log',{});L[p.id]={t:S.res.t,pct,val,mode:S.mode};ls.s('pantas-pd-log',L)}
const metode=m=>m==='tinggi'?'Tinggi bangunan (klinometer)':m==='susur'?'Panjang saluran (susur GPS)':'Panjang segmen (bidik kamera)';
const lokasi=()=>{if(!S.gps||!S.p||!+S.p.lat)return null;const d=jar(S.gps.lat,S.gps.lng,+S.p.lat,+S.p.lng);return{d,ok:d<=Math.max(150,S.gps.acc||0)}};

/* ---------- susur GPS: panjang saluran dengan berjalan menyusurinya ---------- */
function susurTitik(c){const u=S&&S.sus;if(!u||!u.on)return;if(c.accuracy>25){u.skip++;return}
 const pt={lat:c.latitude,lng:c.longitude};if(!u.last){u.last=pt;u.trk.push(pt);return}
 const d=jar(u.last.lat,u.last.lng,pt.lat,pt.lng);if(d<Math.max(3,c.accuracy*.5))return;if(d>80){u.skip++;return}
 u.len+=d;u.last=pt;u.trk.push(pt);u.accs.push(c.accuracy)}

/* ---------- panel bawah ---------- */
function panel(){
 const b=q('#pdb',S.el),p=S.p;
 if(!p){b.innerHTML='<div class="pd-st"><b>Pilih proyek yang akan dipindai</b><small>Atau tekan ▦ untuk memindai QR di papan proyek.</small></div><div class="pd-row"><button class="pd-k" data-a="daftar">Pilih proyek</button></div>';return}
 const c=cfgP(),sg=window.skorProyek&&p.progres<100?window.skorProyek(p):null;
 const head=`<div class="pd-pj" style="border-color:${COL[st(p)]}"><div><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · dilaporkan ${p.progres}% (rencana ${p.rencana??'-'}%)${sg?' · skor '+sg.s:''}</small></div><button data-a="daftar" aria-label="Ganti proyek">⇄</button></div>`;
 const seg=`<div class="pd-seg"><button data-a="m:tinggi" class="${S.mode==='tinggi'?'on':''}">📏 Tinggi</button><button data-a="m:susur" class="${S.mode==='susur'?'on':''}">🚶 Susur GPS</button><button data-a="m:panjang" class="${S.mode==='panjang'?'on':''}">🎯 Segmen</button></div>`;
 const tools=`<div class="pd-mini"><button data-a="foto">📸 Foto bukti</button>${S.ghost?`<button data-a="ghost" class="${S.ghostOn?'on':''}">👻 Pembanding</button>`:''}<button data-a="cfg">⚙ Atur</button></div>`+(S.ghostOn?'<div class="pd-op"><small>Transparansi</small><input type="range" id="pdop" min="10" max="90" value="45" aria-label="Transparansi foto pembanding"></div>':'');
 if(S.cfgOpen){
  const T=S.mode!=='panjang',lab=S.mode==='tinggi'?'Tinggi rencana bangunan (m) — dari gambar kerja':'Panjang rencana total saluran (m) — dari gambar kerja',val=S.mode==='tinggi'?(c.hr||''):(c.lr||(p.vol&&p.vol.t)||'');
  b.innerHTML=head+seg+`<div class="pd-cf">${T?`<label>${lab}<input id="pdt1" type="number" inputmode="decimal" step="0.1" min="0.5" value="${val}" placeholder="${S.mode==='tinggi'?'mis. 6':'mis. 300'}"></label>`:''}${S.mode==='susur'?'':`<label>Tinggi HP dari tanah (m)<input id="pdhe" type="number" inputmode="decimal" step="0.05" min="0.8" max="2.2" value="${c.he}"></label>`}</div><div class="pd-row"><button class="pd-k" data-a="mulai">Mulai mengukur</button></div>`;return}
 if(S.res){const r=S.res,lk=lokasi(),nm=r.mode==='tinggi'?'tinggi terukur':r.mode==='susur'?'panjang terukur (jejak GPS)':'panjang segmen terukur';
  const top=r.pct==null?`<div class="pd-res"><div class="pd-rt"><b>${n1(r.val)} m</b> <span>±${n1(r.err)} m</span><small>${nm}</small><div class="pd-vd v-in">📏 Ukuran sampel — tidak dibandingkan dengan progres. Untuk panjang total saluran gunakan 🚶 Susur GPS.</div></div></div>`:
   `<div class="pd-res"><div class="pd-ring" style="--p:${Math.min(100,r.pct)};--c:${r.vd.c==='v-ok'?'#16a34a':r.vd.c==='v-lo'?'#dc2626':'#2563eb'}"><div><b>${r.pct}%</b><small>terbangun</small></div></div><div class="pd-rt"><b>${n1(r.val)} m</b> <span>±${n1(r.err)} m</span><small>${nm} dari rencana ${n1(r.tg)} m</small><div class="pd-vd ${r.vd.c}">${r.vd.t}</div></div></div>`+
   `<div class="pd-cm">Laporan: <b>${r.ref}%</b> <small>(${esc(r.refL)})</small> · selisih <b>${r.vd.d>=0?'+':''}${r.vd.d} poin</b></div>`;
  b.innerHTML=head+top+
   `<div class="pd-ck"><span class="${lk?(lk.ok?'g':'r'):''}">${lk?(lk.ok?'📍 Di lokasi ('+fj(lk.d)+')':'📍 Di luar lokasi ('+fj(lk.d)+')'):'📍 GPS belum ada'}</span><span class="g">📐 Terukur</span><span>${r.mode==='tinggi'?'Hanya satu indikator (struktur): progres total juga mencakup mekanikal & elektrikal':r.mode==='susur'?'Akurasi GPS ±5–10 m; susuri jalur yang sama dari ujung ke ujung':'Akurasi menurun pada jarak jauh'}</span></div>`+
   `<div class="pd-row3"><button data-a="foto" class="pd-k">📸 Foto bukti</button><button data-a="ulang">↺ Ukur ulang</button><button data-a="wa">↗ Bagikan</button></div>`;return}
 let teks,aksi,ekstra='',noPin=false;
 if(S.mode==='susur'){
  const u=S.sus;noPin=true;
  if(!u||!u.on){teks='Berdiri di <b>UJUNG AWAL</b> saluran yang sudah terpasang, tekan Mulai, lalu <b>berjalan menyusuri saluran</b> sampai ujung akhir yang terpasang.';aksi='▶ Mulai susur';
   ekstra=`<div class="pd-fn" style="margin:8px 0 0">Target: ${n1(target())} m${p.vol&&p.vol.t?' · tercatat terpasang '+n1(p.vol.s)+' m':''}. Berjalanlah (jangan berkendara) dan hindari area terlindung atap/gedung tinggi agar GPS akurat.</div>`}
  else{teks=`Menyusuri saluran… <b id="pdlive">${n1(u.len)} m</b> <small id="pdlv2">${u.trk.length} titik · GPS ±${S.gps?Math.round(S.gps.acc||0):'?'} m</small>`;aksi='■ Selesai — hitung';ekstra='<div class="pd-row"><button data-a="sbatal">✕ Batalkan susur</button></div>'}
 }else if(S.mode==='tinggi'){
  if(S.step===0){teks='Bidik <b>DASAR</b> bangunan (tanah di kaki bangunan), lalu kunci.';aksi='🔒 Kunci dasar';
   ekstra='<div class="pd-row2"><label>…atau jarak ke bangunan (m)<input id="pdj" type="number" inputmode="decimal" step="0.1" min="1" max="100" placeholder="mis. 12"></label><button data-a="jarak">Pakai jarak</button></div>'}
  else{teks=`Jarak ke bangunan <b>${fj(S.d)}</b>. Sekarang bidik <b>PUNCAK</b> bangunan, lalu kunci.`;aksi='🔒 Kunci puncak'}
 }else{
  teks=S.step<2?`Ukur <b>satu segmen</b> yang terlihat (≤ 40 m) — bidik titik di <b>tanah</b> sepanjang saluran terpasang: ${S.step===0?'<b>UJUNG AWAL</b>':'<b>UJUNG AKHIR</b>'}, lalu kunci.`:`<b>${S.pts.length} titik</b> terkunci (≈ ${n1(hPanjang(S.pts,c.he))} m). Tambah titik di tikungan, atau tekan <b>Selesai</b>.`;
  aksi='🔒 Kunci titik';ekstra=S.step>=2?'<div class="pd-row"><button data-a="selesai" class="pd-k ok">✔ Selesai — hitung</button></div>':''}
 b.innerHTML=head+seg+`<div class="pd-st"><span class="pd-n">${S.mode==='susur'?(S.sus&&S.sus.on?'●':'1'):S.step+1}</span><span class="pd-tx">${teks}</span></div><div class="pd-row"><button class="pd-k${S.mode==='susur'&&S.sus&&S.sus.on?' ok':''}" data-a="${S.mode==='susur'?(S.sus&&S.sus.on?'sselesai':'smulai'):'kunci'}">${aksi}</button>${S.mode!=='susur'&&S.step>0?'<button class="pd-u" data-a="undo" aria-label="Batal titik terakhir">↶</button>':''}</div>${ekstra}`+tools;
 const lg=ls.g('pantas-pd-log',{})[p.id];if(lg&&S.step===0&&!(S.sus&&S.sus.on))b.insertAdjacentHTML('beforeend',`<div class="pd-lg">Terakhir diukur ${wib(lg.t)}: ${lg.pct!=null?lg.pct+'% · ':''}${n1(lg.val)} m</div>`)}

function aksi(e){
 const t=e.target.closest('[data-a]');if(!t||!S)return;const a=t.dataset.a;
 if(a==='daftar')daftar();else if(a==='kunci')kunci();
 else if(a.startsWith('m:')){S.mode=a.slice(2);reset();S.cfgOpen=needCfg();panel()}
 else if(a==='cfg'){S.cfgOpen=true;reset();panel()}
 else if(a==='mulai'){const e1=q('#pdt1',S.el),e2=q('#pdhe',S.el),t1=e1?parseFloat(e1.value):0,he=e2?(parseFloat(e2.value)||1.6):cfgP().he;
  if(S.mode!=='panjang'&&!(t1>0))return toast('Isi '+(S.mode==='tinggi'?'tinggi rencana bangunan':'panjang rencana total saluran')+' terlebih dahulu.');
  cfgSet(S.mode==='tinggi'?{hr:t1,he}:S.mode==='susur'?{lr:t1}:{he});S.cfgOpen=false;reset();panel()}
 else if(a==='smulai'){if(!S.gps)return toast('GPS belum siap — tunggu sampai lokasi terdeteksi (di luar ruangan).');
  S.sus={on:true,len:0,trk:[],accs:[],last:null,skip:0,t:Date.now()};susurTitik({latitude:S.gps.lat,longitude:S.gps.lng,accuracy:S.gps.acc||0});panel()}
 else if(a==='sselesai'){const u=S.sus;if(!u||u.len<5)return toast('Jejak masih terlalu pendek (<5 m). Berjalanlah menyusuri saluran dulu.');u.on=false;hitung();panel()}
 else if(a==='sbatal'){S.sus=null;panel()}
 else if(a==='jarak'){const d=parseFloat(q('#pdj',S.el).value);if(!(d>=1&&d<=100))return toast('Isi jarak 1–100 m.');S.d=d;S.base=null;S.step=1;panel()}
 else if(a==='undo'){if(S.mode==='susur')return;if(S.mode==='tinggi'){S.step=0;S.base=null;S.d=null}else{S.pts.pop();S.step=S.pts.length}panel()}
 else if(a==='selesai'){if(S.pts.length<2)return;hitung();panel()}
 else if(a==='ulang'){reset();panel()}
 else if(a==='ghost'){S.ghostOn=!S.ghostOn;const g=q('.pd-gh',S.el);g.hidden=!S.ghostOn;g.style.opacity=.45;panel();const op=q('#pdop',S.el);if(op)op.oninput=()=>g.style.opacity=op.value/100}
 else if(a==='foto')foto();else if(a==='wa')bagikanTeks()}

/* ---------- pilih proyek (daftar) ---------- */
function daftar(){
 const g=S.gps;let L=D.filter(x=>x).map(x=>({x,d:g&&+x.lat?jar(g.lat,g.lng,+x.lat,+x.lng):null}));
 L.sort((a,b)=>a.d!=null&&b.d!=null?a.d-b.d:String(a.x.nama).localeCompare(b.x.nama));
 const row=o=>`<button class="pd-li" data-i="${o.x.id}" style="border-color:${COL[st(o.x)]}"><b>${esc(o.x.nama)}</b><small>${esc(o.x.jenis||'')} · Kec. ${esc(o.x.kecamatan)} · ${o.x.progres}%${o.d!=null?' · '+fj(o.d):''}</small></button>`;
 sheet(`<div class="pd-sh-h"><b>Pilih proyek</b><button data-s="x" aria-label="Tutup">✕</button></div><input id="pdf" class="pd-find" placeholder="Cari nama / kecamatan…" autocomplete="off"><div id="pdl" class="pd-ls">${L.length?L.map(row).join(''):'<p class="pd-em">Belum ada data proyek.</p>'}</div>`);
 const sh=q('#pdsh',S.el);
 const bind=()=>sh.querySelectorAll('.pd-li').forEach(b=>b.onclick=()=>{const p=D.find(x=>String(x.id)===b.dataset.i);if(p)pilih(p)});bind();
 q('#pdf',sh).oninput=e=>{const k=e.target.value.toLowerCase().trim();q('#pdl',sh).innerHTML=L.filter(o=>!k||(o.x.nama+' '+o.x.kecamatan).toLowerCase().includes(k)).map(row).join('')||'<p class="pd-em">Tidak ada yang cocok.</p>';bind()}}
function sheet(h){const s=q('#pdsh',S.el);if(h==null){s.hidden=true;s.innerHTML='';return}s.hidden=false;s.innerHTML=h;const x=q('[data-s="x"]',s);if(x)x.onclick=()=>sheet(null);s.scrollTop=0}

/* ---------- pemindai QR ---------- */
const muatQR=()=>new Promise((ok,no)=>{if(window.jsQR)return ok();const U=['https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'];let i=0;const t=()=>{if(i>=U.length)return no();const s=document.createElement('script');s.src=U[i++];s.onload=ok;s.onerror=t;document.head.appendChild(s)};t()});
async function qrLoop(){
 if(!S||!S.qr)return;const v=q('video',S.el);let txt=null;
 if(v&&v.videoWidth){try{
  if('BarcodeDetector' in window){S.bd=S.bd||new BarcodeDetector({formats:['qr_code']});const r=await S.bd.detect(v);if(r[0])txt=r[0].rawValue}
  else{await muatQR();const c=S.qc||(S.qc=document.createElement('canvas')),w=Math.min(480,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,0,w,h);const r=window.jsQR(g.getImageData(0,0,w,h).data,w,h);if(r)txt=r.data}
 }catch(e){if(!S.qerr){S.qerr=1;toast('Pemindai QR tidak tersedia di peramban ini — pilih proyek dari daftar.')}}}
 if(txt){const m=String(txt).match(/#p(\d+)/),p=m&&D.find(x=>String(x.id)===m[1]);
  if(p){S.qr=false;q('#pdq',S.el).classList.remove('on');navigator.vibrate&&navigator.vibrate(60);pilih(p);toast('QR terbaca: '+p.nama);return}}
 if(S&&S.qr)S.qt=setTimeout(qrLoop,350)}

/* ---------- foto bukti ---------- */
function stempel(g,W,H,jam){
 const u=W/1080,p=S.p,lk=lokasi(),r=S.res,ac=st(p);
 g.save();
 const gr=g.createLinearGradient(0,H-330*u,0,H);gr.addColorStop(0,'#071a4700');gr.addColorStop(.35,'#071a47e6');gr.addColorStop(1,'#071a47f5');g.fillStyle=gr;g.fillRect(0,H-330*u,W,330*u);
 const gt=g.createLinearGradient(0,0,0,110*u);gt.addColorStop(0,'#000a');gt.addColorStop(1,'#0000');g.fillStyle=gt;g.fillRect(0,0,W,110*u);
 g.fillStyle='#fff';g.font=`800 ${30*u}px system-ui,sans-serif`;g.fillText('PANTAS SUROBOYO · BUKTI LAPANGAN',28*u,52*u);
 g.font=`800 ${44*u}px system-ui,sans-serif`;let nm=p.nama;while(g.measureText(nm).width>W-300*u&&nm.length>8)nm=nm.slice(0,-2);if(nm!==p.nama)nm=nm.trim()+'…';g.fillText(nm,28*u,H-262*u);
 g.font=`600 ${27*u}px system-ui,sans-serif`;g.fillStyle='#cfe0ff';
 const ln=[`${p.jenis||''} · Kec. ${p.kecamatan}`,jam,
  (S.gps?`GPS ${S.gps.lat.toFixed(5)}, ${S.gps.lng.toFixed(5)} (±${Math.round(S.gps.acc||0)} m)`:'GPS tidak tersedia')+(lk?` · ${lk.ok?'✔ di lokasi':'✖ di luar lokasi'} (${fj(lk.d)} dari titik proyek)`:'')+` · arah ${arah(S.h)} ${Math.round(S.h)}°`,
  r?(r.pct==null?`${metode(r.mode)}: ${n1(r.val)} m ±${n1(r.err)} (sampel, tanpa pembanding progres)`:`${metode(r.mode)}: ${n1(r.val)} m ±${n1(r.err)} dari rencana ${n1(r.tg)} m = ${r.pct}% · laporan ${r.ref}% (${r.vd.d>=0?'+':''}${r.vd.d} poin)`):`Progres dilaporkan ${p.progres}% (rencana ${p.rencana??'-'}%) · belum diukur`];
 ln.forEach((t,i)=>{let f=27*u;g.font=`600 ${f}px system-ui,sans-serif`;const mx=W-150*u;while(g.measureText(t).width>mx&&f>14*u){f-=u;g.font=`600 ${f}px system-ui,sans-serif`}g.fillText(t,28*u,H-208*u+i*38*u)});
 /* gauge */
 const val=r&&r.pct!=null?Math.min(100,r.pct):p.progres,gx=W-92*u,gy=H-310*u,gh=240*u;
 g.fillStyle='#ffffff2e';g.beginPath();g.roundRect(gx,gy,34*u,gh,17*u);g.fill();g.fillStyle=r&&r.vd?(r.vd.c==='v-ok'?'#22c55e':r.vd.c==='v-lo'?'#ef4444':'#38bdf8'):COL[ac];g.beginPath();g.roundRect(gx,gy+gh*(1-val/100),34*u,gh*val/100,17*u);g.fill();
 g.fillStyle='#fff';g.font=`800 ${30*u}px system-ui,sans-serif`;g.textAlign='center';g.fillText(val+'%',gx+17*u,gy-12*u);g.textAlign='left';
 g.restore()}
async function foto(){
 const v=q('video',S.el);let W,H,raw=document.createElement('canvas');
 if(v&&v.videoWidth){const sc=Math.min(1,1440/Math.max(v.videoWidth,v.videoHeight));W=Math.round(v.videoWidth*sc);H=Math.round(v.videoHeight*sc);raw.width=W;raw.height=H;raw.getContext('2d').drawImage(v,0,0,W,H)}
 else{W=1080;H=1440;raw.width=W;raw.height=H;const g=raw.getContext('2d'),gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1e4fa8');gr.addColorStop(.5,'#6b8fc9');gr.addColorStop(.52,'#3a4a35');gr.addColorStop(1,'#101a10');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffffffaa';g.font='600 34px system-ui';g.textAlign='center';g.fillText('Foto simulasi — kamera tidak tersedia',W/2,H/2);g.textAlign='left'}
 const jam=wib(Date.now()),out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');g.drawImage(raw,0,0);
 if(!S.p){toast('Pilih proyek dulu.');return daftar()}
 stempel(g,W,H,jam);
 navigator.vibrate&&navigator.vibrate(40);
 const bl=c=>new Promise(ok=>c.toBlob(ok,'image/jpeg',.9)),bp=c=>new Promise(ok=>c.toBlob(ok,'image/png'));
 const stamped=await bp(out);
 /* simpan mentah (≤960px) sebagai pembanding kunjungan berikutnya */
 const s2=Math.min(1,960/Math.max(W,H)),sm=document.createElement('canvas');sm.width=Math.round(W*s2);sm.height=Math.round(H*s2);sm.getContext('2d').drawImage(raw,0,0,sm.width,sm.height);
 const small=await bl(sm);
 const prev=S.ghost;
 bukti({stamped,raw:sm,prev,small,jam});
 refPut(S.p.id,{blob:small,t:Date.now()});
 S.ghost={url:URL.createObjectURL(small),blob:small,label:'foto Anda, '+jam};q('.pd-gh',S.el).src=S.ghost.url;panel()}
function bukti(o){
 const p=S.p,url=URL.createObjectURL(o.stamped);o.url=url;
 sheet(`<div class="pd-sh-h"><b>📸 Foto bukti</b><button data-s="x" aria-label="Tutup">✕</button></div>
 <div class="pd-tabs"><button class="on" data-t="f">Foto bercap</button>${o.prev?'<button data-t="b">Bandingkan dengan foto sebelumnya</button>':''}</div>
 <div id="pdv"><img class="pd-ph" src="${url}" alt="Foto bukti bercap"></div>
 <div class="pd-row3"><button class="pd-k" data-b="share">↗ Bagikan / Unduh</button><button data-b="buka">Detail proyek</button><button data-b="lagi">Kembali ke kamera</button></div>
 <p class="pd-fn">Foto mentah disimpan di perangkat ini sebagai pembanding kunjungan berikutnya. Tidak ada yang dikirim ke server.</p>`);
 const sh=q('#pdsh',S.el);
 sh.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sh.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));if(b.dataset.t==='f')q('#pdv',sh).innerHTML=`<img class="pd-ph" src="${url}" alt="Foto bukti bercap">`;else banding(o)});
 sh.querySelectorAll('[data-b]').forEach(b=>b.onclick=async()=>{const k=b.dataset.b;
  if(k==='lagi')sheet(null);else if(k==='buka'){tutup();go(p)}
  else{const f=new File([o.stamped],`pantas-bukti-${p.id}-${new Date().toLocaleDateString('sv')}.png`,{type:'image/png'});
   try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Bukti lapangan — '+p.nama,text:ringkas()});return}}catch(e){if(e&&e.name==='AbortError')return}
   const a=document.createElement('a');a.href=url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();toast('Foto diunduh.')}})}

/* ---------- bandingkan: geser + peta panas perubahan ---------- */
const muatGbr=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const penuh=(g,im,w,h)=>{const s=Math.max(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;g.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh)};
async function banding(o){
 const box=q('#pdv',S.el);box.innerHTML='<p class="pd-em">Membandingkan…</p>';
 try{
  const [A,B]=await Promise.all([muatGbr(o.prev.url),muatGbr(URL.createObjectURL(o.small))]);
  const gw=64,gh=Math.max(8,Math.round(gw*B.height/B.width)),mk=im=>{const c=document.createElement('canvas');c.width=gw;c.height=gh;const g=c.getContext('2d',{willReadFrequently:true});penuh(g,im,gw,gh);const d=g.getImageData(0,0,gw,gh).data,L=new Float32Array(gw*gh);let m=0;for(let i=0;i<L.length;i++){L[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];m+=L[i]}m/=L.length;let v=0;for(let i=0;i<L.length;i++)v+=(L[i]-m)**2;const sd=Math.sqrt(v/L.length)||1;for(let i=0;i<L.length;i++)L[i]=(L[i]-m)/sd;return L};
  const a=mk(A),b=mk(B),df=new Float32Array(gw*gh);for(let i=0;i<df.length;i++)df[i]=Math.abs(a[i]-b[i]);
  const sm=new Float32Array(df.length);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let s=0,n=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const xx=x+k,yy=y+j;if(xx>=0&&yy>=0&&xx<gw&&yy<gh){s+=df[yy*gw+xx];n++}}sm[y*gw+x]=s/n}
  const T=.75;let ch=0;const hc=document.createElement('canvas');hc.width=gw;hc.height=gh;const hg=hc.getContext('2d'),im=hg.createImageData(gw,gh);
  for(let i=0;i<sm.length;i++){if(sm[i]>T){ch++;im.data[i*4]=255;im.data[i*4+1]=60;im.data[i*4+2]=40;im.data[i*4+3]=Math.min(200,90+(sm[i]-T)*150)}}
  hg.putImageData(im,0,0);const pc=Math.round(ch/sm.length*100);
  box.innerHTML=`<div class="pd-cmpbox" style="aspect-ratio:${B.width}/${B.height}"><img src="${o.prev.url}" alt="Sebelumnya"><div class="pd-after"><img src="${URL.createObjectURL(o.small)}" alt="Sekarang"></div><img class="pd-heat" alt="" hidden><i class="pd-hd"></i><span class="pd-lb l">Sebelumnya</span><span class="pd-lb r">Sekarang</span></div>
  <input type="range" class="pd-sl" min="0" max="100" value="50" aria-label="Geser untuk membandingkan">
  <label class="pd-ht"><input type="checkbox" id="pdh"> Tampilkan peta panas perubahan</label>
  <div class="pd-pc"><b>${pc}%</b> area tampak berubah <small>— pembanding: ${esc(o.prev.label)}</small></div>
  <p class="pd-fn">Indikatif saja: dihitung dari selisih kecerahan foto, sehingga peka terhadap sudut bidik, cahaya, bayangan, kendaraan atau orang yang lewat. Ambil foto dari titik berdiri yang sama (gunakan 👻 Pembanding) agar lebih bermakna. Bukan pengganti pengukuran dan pemeriksaan teknis.</p>`;
  const cb=q('.pd-cmpbox',box),af=q('.pd-after',cb),hd=q('.pd-hd',cb),sl=q('.pd-sl',box),ht=q('.pd-heat',cb);ht.src=hc.toDataURL();
  const set=v=>{af.style.clipPath=`inset(0 0 0 ${v}%)`;hd.style.left=v+'%'};set(50);sl.oninput=()=>set(sl.value);
  q('#pdh',box).onchange=e=>ht.hidden=!e.target.checked;
 }catch(e){box.innerHTML='<p class="pd-em">Foto pembanding tidak dapat dibaca (mungkin tidak ada jaringan).</p>'}}

/* ---------- ringkasan & bagikan ---------- */
function ringkas(){const p=S.p,r=S.res,lk=lokasi();
 return `📐 Pindai Progres — ${p.nama} (Kec. ${p.kecamatan})\n`+(r?(r.pct==null?`${metode(r.mode)}: ${n1(r.val)} m (±${n1(r.err)}) — ukuran sampel\n`:`${metode(r.mode)}: ${n1(r.val)} m (±${n1(r.err)}) dari rencana ${n1(r.tg)} m → ${r.pct}% terbangun\nLaporan resmi: ${r.ref}% (${r.refL}) → ${r.vd.t.replace(/^\S+\s/,'')}\n`):`Progres dilaporkan ${p.progres}%\n`)+(lk?(lk.ok?'📍 Terverifikasi di lokasi ('+fj(lk.d)+' dari titik proyek)\n':'📍 Di luar lokasi ('+fj(lk.d)+' dari titik proyek)\n'):'')+wib(Date.now())+'\n'+location.origin+location.pathname+'#p'+p.id}
async function bagikanTeks(){const t=ringkas();try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t);toast('Ringkasan disalin.')}catch(e){}open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}

/* ---------- toast ---------- */
function toast(m){if(!S)return;const t=q('#pdt',S.el);t.textContent=m;t.classList.add('on');clearTimeout(S.tt);S.tt=setTimeout(()=>t.classList.remove('on'),3800)}

/* ---------- lukisan AR (kanvas) ---------- */
function frame(){
 if(!S)return;const el=S.el,cv=q('.pd-cv',el),W=el.clientWidth,H=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(!S.hs2&&!S.sim&&S.stream!==null&&Date.now()-S.t0>2200)S.sim=true;
 const pxV=H/46,pxH=W/62,cy=H/2,cx=W/2,Y=a=>cy-(a-S.ev)*pxV,X=h=>cx+da(h,S.h)*pxH;
 g.font='600 12px system-ui,sans-serif';
 if(S.mode==='susur'){susurGambar(g,W,H)}else{
 /* horizon */
 const yh=Y(0);g.strokeStyle='#ffffff77';g.lineWidth=1.5;g.setLineDash([10,7]);g.beginPath();g.moveTo(0,yh);g.lineTo(W,yh);g.stroke();g.setLineDash([]);g.fillStyle='#fff';g.fillText('horizon 0°',10,yh-6);
 /* penggaris sudut (kanan) */
 g.textAlign='right';for(let d=Math.floor(S.ev/5)*5-25;d<=S.ev+25;d+=5){const y=Y(d);if(y<80||y>H-60)continue;g.strokeStyle=d===0?'#fff':'#ffffffaa';g.lineWidth=d%10===0?2:1;g.beginPath();g.moveTo(W-(d%10===0?26:16),y);g.lineTo(W-6,y);g.stroke();if(d%10===0){g.fillStyle='#fff';g.fillText((d>0?'+':'')+d+'°',W-30,y+4)}}g.textAlign='left';
 /* titik terkunci */
 const pin=(h,a,c,t)=>{const x=X(h),y=Y(a);g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.stroke();if(t){g.font='700 13px system-ui,sans-serif';const w=g.measureText(t).width+14;g.fillStyle='#071a47e6';g.beginPath();g.roundRect(x+12,y-13,w,24,8);g.fill();g.fillStyle='#fff';g.fillText(t,x+19,y+4)}return[x,y]};
 if(S.mode==='tinggi'){
  const he=S.p?cfgP().he:1.6;let b=null,t=null;
  if(S.base)b=pin(S.base.h,S.base.a,'#f59e0b','dasar'+(S.d?' · '+n1(S.d)+' m':''));
  if(S.top)t=pin(S.top.h,S.top.a,'#22c55e','puncak'+(S.res?' · '+n1(S.res.val)+' m':''));
  if(b&&t){g.strokeStyle='#fde047';g.lineWidth=3;g.setLineDash([2,6]);g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(t[0],t[1]);g.stroke();g.setLineDash([])}
  else if(b&&!S.top&&S.p){/* garis ketinggian "layar" saat membidik puncak: perkiraan tinggi sementara */
   const dd=S.d,Hn=S.ev>S.base.a+1?dd*(Math.tan(S.ev*R)-Math.tan(S.base.a*R)):null;if(Hn){g.fillStyle='#fde047';g.font='800 18px system-ui,sans-serif';g.textAlign='center';g.fillText('≈ '+n1(Hn)+' m',cx,cy-34);g.textAlign='left'}}
 }else{
  const P=S.pts.map((p,i)=>pin(p.h,p.a,i?'#22c55e':'#f59e0b',i===0?'awal':null));
  if(P.length>1){g.strokeStyle='#fde047';g.lineWidth=3;g.setLineDash([2,6]);g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.setLineDash([]);
   const m=P[P.length-1];g.font='800 15px system-ui,sans-serif';g.fillStyle='#fde047';g.fillText(n1(hPanjang(S.pts,cfgP().he))+' m',m[0]+14,m[1]-20)}
  if(S.ev<-1.5&&S.p){g.fillStyle='#fde047';g.font='800 18px system-ui,sans-serif';g.textAlign='center';g.fillText('titik ini ≈ '+n1(jarakTanah(S.ev,cfgP().he))+' m',cx,cy-34);g.textAlign='left'}}
 /* bidik */
 g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(cx,cy,22,0,7);g.moveTo(cx-34,cy);g.lineTo(cx-12,cy);g.moveTo(cx+12,cy);g.lineTo(cx+34,cy);g.moveTo(cx,cy-34);g.lineTo(cx,cy-12);g.moveTo(cx,cy+12);g.lineTo(cx,cy+34);g.stroke();
 g.fillStyle='#000a';g.beginPath();g.roundRect(cx-34,cy+40,68,24,10);g.fill();g.fillStyle='#fff';g.font='800 14px system-ui,sans-serif';g.textAlign='center';g.fillText((S.ev>=0?'+':'')+S.ev.toFixed(1).replace('.',',')+'°',cx,cy+57);g.textAlign='left';
 }
 /* status */
 const now=Date.now();if(now-S.last>250){S.last=now;if(S.mode==='susur'&&S.sus&&S.sus.on){const a=q('#pdlive',el),b2=q('#pdlv2',el);if(a)a.textContent=n1(S.sus.len)+' m';if(b2)b2.textContent=S.sus.trk.length+' titik · GPS ±'+(S.gps?Math.round(S.gps.acc||0):'?')+' m'}
  q('#pds',el).textContent=`${arah(S.h)} ${Math.round(S.h)}° · ${S.sim?'simulasi: geser layar / tombol panah':'sensor aktif'}`;
  const lk=lokasi(),c=q('#pdc',el),h=S.gps?(lk?(lk.ok?`<span class="g">📍 Di lokasi proyek · ${fj(lk.d)}</span>`:`<span class="r">📍 ${fj(lk.d)} dari titik proyek</span>`):`<span>📍 GPS ±${Math.round(S.gps.acc||0)} m</span>`):'<span>📍 Mencari GPS…</span>';
  const k=h+(S.gps&&lk?`<span>GPS ±${Math.round(S.gps.acc||0)} m</span>`:'');if(c.innerHTML!==k)c.innerHTML=k}
 S.raf=requestAnimationFrame(frame)}

function susurGambar(g,W,H){
 const u=S.sus;const bx=W-148,by=110,bs=132;g.fillStyle='#071a47cc';g.beginPath();g.roundRect(bx,by,bs,bs+22,12);g.fill();
 g.font='700 11px system-ui,sans-serif';g.fillStyle='#fff';g.fillText('jejak susur',bx+8,by+15);
 if(!u||u.trk.length<1){g.fillStyle='#ffffff99';g.fillText('belum dimulai',bx+8,by+bs/2+10);return}
 const la=u.trk.map(p=>p.lat),ln=u.trk.map(p=>p.lng),mnA=Math.min(...la),mxA=Math.max(...la),mnN=Math.min(...ln),mxN=Math.max(...ln);
 const cs=Math.cos(mnA*R),w=Math.max((mxN-mnN)*cs,1e-6),h=Math.max(mxA-mnA,1e-6),sc=(bs-24)/Math.max(w,h);
 const P=u.trk.map(p=>[bx+12+(p.lng-mnN)*cs*sc+((bs-24)-w*sc)/2,by+bs-4-(p.lat-mnA)*sc-((bs-24)-h*sc)/2]);
 g.strokeStyle='#fde047';g.lineWidth=3;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
 g.fillStyle='#f59e0b';g.beginPath();g.arc(P[0][0],P[0][1],4,0,7);g.fill();g.fillStyle='#22c55e';g.beginPath();g.arc(P[P.length-1][0],P[P.length-1][1],5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();
 if(u.on){g.fillStyle='#fde047';g.font='800 18px system-ui,sans-serif';g.textAlign='center';g.fillText(n1(u.len)+' m',W/2,H*.32);g.textAlign='left'}}
function tutup(){if(!S)return;cancelAnimationFrame(S.raf);clearTimeout(S.qt);clearTimeout(S.tt);if(S.watch!=null&&navigator.geolocation)navigator.geolocation.clearWatch(S.watch);if(S.stream)S.stream.getTracks().forEach(t=>t.stop());removeEventListener('deviceorientationabsolute',S.onO,true);removeEventListener('deviceorientation',S.onO,true);removeEventListener('pointerup',S.pu);removeEventListener('keydown',S.kd);S.el.remove();document.body.classList.remove('pd-on');S=null}

window.pantasPindai=buka;
/* tombol di Beranda + buka langsung lewat ?pindai=1 */
let auto=/[?&]pindai=1/.test(location.search);
setInterval(()=>{if(typeof D==='undefined'||!D||!D.length)return;
 if(auto){auto=false;setTimeout(()=>buka(),400)}
 const box=q('#plus');if(!box||q('.pdbtn',box))return;
 const b=document.createElement('button');b.className='pdbtn';b.innerHTML='📐 Pindai Progres<small>Ukur tinggi bangunan / panjang saluran dengan kamera — cek kebenaran laporan</small>';b.onclick=()=>buka();
 const a=q('.arbtn',box)||q('.demobtn',box)||q('.pgrid',box);a?a.before(b):box.append(b)},1700);
})();
