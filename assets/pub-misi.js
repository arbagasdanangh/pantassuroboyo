/* Pantas Suroboyo v4.2 — MISI WARGA
   Gamifikasi ringan: level & XP dari aktivitas nyata (membuka proyek, memantau, mencatat, main kuis, melihat kecamatan lain, dll.), 
   10 misi bertahap dan lencana. Semua dihitung di perangkat dari penyimpanan lokal; tanpa akun/server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const K='pantas-misi';
const J=(k,d)=>{try{const o=JSON.parse(localStorage.getItem(k)||'null');return o==null?d:o}catch(e){return d}};
const S=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
const st0=()=>{const o=J(K,{});return{lihat:Array.isArray(o.lihat)?o.lihat.slice(0,300):[],kec:Array.isArray(o.kec)?o.kec.slice(0,60):[],hari:Array.isArray(o.hari)?o.hari.slice(-60):[],klaim:Array.isArray(o.klaim)?o.klaim:[]}};
/* pelacak: proyek dibuka + kecamatan + hari aktif */
function catat(p){
 const o=st0(),h=new Date().toLocaleDateString('sv');let u=false;
 if(p&&p.id!=null&&!o.lihat.includes(String(p.id))){o.lihat.push(String(p.id));u=true}
 if(p&&p.kecamatan&&!o.kec.includes(p.kecamatan)){o.kec.push(p.kecamatan);u=true}
 if(!o.hari.includes(h)){o.hari.push(h);u=true}
 if(u)S(o)}
const f=window.show;if(typeof f==='function')window.show=function(p){try{catat(p)}catch(e){}return f.apply(this,arguments)};
setTimeout(()=>{try{const o=st0(),h=new Date().toLocaleDateString('sv');if(!o.hari.includes(h)){o.hari.push(h);S(o)}}catch(e){}},500);

function beruntun(hari){const s=new Set(hari);let n=0,d=new Date();if(!s.has(d.toLocaleDateString('sv')))d=new Date(Date.now()-864e5);while(s.has(d.toLocaleDateString('sv'))){n++;d=new Date(d-864e5)}return n}
function metrik(){
 const o=st0(),kz=J('pantas-kuis',{}),ct=Object.keys(J('pantas-catatan',{})).length,pn=Object.keys(J('pantas-pantau',{})).length;
 return{lihat:o.lihat.length,kec:o.kec.length,hari:o.hari.length,streak:beruntun(o.hari),kuis:kz.main||0,best:kz.best||0,catatan:ct,pantau:pn,total:ok()?D.length:0,tema:(()=>{try{return localStorage.getItem('pantas-warna')?1:0}catch(e){return 0}})()}}
const MISI=[
 {id:'m1',t:'Penjelajah Pemula',d:'Buka detail 3 proyek berbeda',n:3,v:m=>m.lihat,xp:30,i:'bi-compass'},
 {id:'m2',t:'Pemantau Setia',d:'Pantau 2 proyek dengan bintang',n:2,v:m=>m.pantau,xp:40,i:'bi-star-fill'},
 {id:'m3',t:'Pencatat Rapi',d:'Tulis 1 catatan pribadi',n:1,v:m=>m.catatan,xp:30,i:'bi-journal-text'},
 {id:'m4',t:'Si Cerdas',d:'Selesaikan 1 kuis',n:1,v:m=>m.kuis,xp:30,i:'bi-patch-question-fill'},
 {id:'m5',t:'Juara Kuis',d:'Raih skor 5 atau lebih di kuis',n:5,v:m=>m.best,xp:60,i:'bi-trophy-fill'},
 {id:'m6',t:'Keliling Kota',d:'Lihat proyek di 3 kecamatan berbeda',n:3,v:m=>m.kec,xp:50,i:'bi-geo-alt-fill'},
 {id:'m7',t:'Rajin Berkunjung',d:'Aktif di 3 hari berbeda',n:3,v:m=>m.hari,xp:50,i:'bi-calendar-check'},
 {id:'m8',t:'Beruntun 3 Hari',d:'Buka aplikasi 3 hari berturut-turut',n:3,v:m=>m.streak,xp:80,i:'bi-fire'},
 {id:'m9',t:'Pengamat Sejati',d:'Buka 10 proyek berbeda',n:10,v:m=>m.lihat,xp:80,i:'bi-binoculars-fill'},
 {id:'m10',t:'Warna Favorit',d:'Pilih warna tampilan sendiri',n:1,v:m=>m.tema,xp:20,i:'bi-palette2'}];
const LV=[[0,'Warga Baru'],[60,'Warga Peduli'],[150,'Warga Siaga'],[260,'Pengawas Warga'],[400,'Duta Drainase'],[560,'Pahlawan Banjir']];
function level(xp){let i=0;LV.forEach((l,k)=>{if(xp>=l[0])i=k});const a=LV[i][0],b=LV[i+1]?LV[i+1][0]:null;return{i,nama:LV[i][1],a,b,p:b==null?100:Math.round((xp-a)/(b-a)*100)}}
function hitung(){
 const m=metrik(),o=st0();
 const L=MISI.map(x=>{const v=Math.min(x.v(m),x.n);return{...x,cur:v,done:v>=x.n}});
 /* klaim XP sekali saja */
 let u=false;L.forEach(x=>{if(x.done&&!o.klaim.includes(x.id)){o.klaim.push(x.id);u=true;x.baru=true}});if(u){S(o)}
 const xp=L.filter(x=>o.klaim.includes(x.id)).reduce((s,x)=>s+x.xp,0);
 return{m,L,xp,lv:level(xp),baru:L.filter(x=>x.baru)}}
let dlg,toast;
const msg=t=>{try{if(!toast){toast=document.createElement('div');toast.className='ms-toast';toast.setAttribute('role','status');document.body.appendChild(toast)}toast.innerHTML=t;toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),3200)}catch(e){}};
function cincin(p,xp){const r=46,c=2*Math.PI*r;return`<svg viewBox="0 0 110 110" class="ms-r" aria-hidden="true"><circle cx="55" cy="55" r="${r}" class="ms-r0"/><circle cx="55" cy="55" r="${r}" class="ms-r1" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}" transform="rotate(-90 55 55)"/><text x="55" y="52" text-anchor="middle" class="ms-xp">${xp}</text><text x="55" y="70" text-anchor="middle" class="ms-xl">XP</text></svg>`}
function gambar(){
 const H=hitung(),{lv,L,xp}=H,sel=L.filter(x=>x.done).length;
 q('.ms-b',dlg).innerHTML=`<div class="ms-hero"><div class="ms-ring">${cincin(lv.p,xp)}</div><div class="ms-t"><small>Level ${lv.i+1}</small><b>${e2(lv.nama)}</b><span>${lv.b==null?'Level tertinggi! 🎉':`${lv.b-xp} XP lagi menuju ${e2(LV[lv.i+1][1])}`}</span><div class="ms-sm"><em>🔥 ${H.m.streak} hari</em><em>✅ ${sel}/${L.length} misi</em></div></div></div>
 <h3 class="ms-h">Misi</h3><div class="ms-l">${L.map(x=>`<div class="ms-i${x.done?' done':''}"><span class="ms-ic"><i class="bi ${x.done?'bi-check-lg':x.i}"></i></span><div class="ms-tx"><b>${e2(x.t)}</b><small>${e2(x.d)}</small><div class="ms-pb"><i style="width:${x.cur/x.n*100}%"></i></div></div><span class="ms-pt">${x.done?'+'+x.xp:x.cur+'/'+x.n}<small>${x.done?'XP':''}</small></span></div>`).join('')}</div>
 <h3 class="ms-h">Lencana</h3><div class="ms-bd">${L.map(x=>`<div class="ms-ba${x.done?' on':''}" title="${e2(x.t)}"><span><i class="bi ${x.i}"></i></span><small>${e2(x.t)}</small></div>`).join('')}</div>`}
function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp ms-dlg';dlg.setAttribute('aria-label','Misi warga');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML='<div class="ms-hd"><b><i class="bi bi-rocket-takeoff-fill"></i> Misi Warga</b><button type="button" class="ms-x" aria-label="Tutup">✕</button></div><div class="ms-b"></div>';
 q('.ms-x',dlg).onclick=()=>dlg.close();gambar();if(!dlg.open)dlg.showModal()}
function tile(){
 const box=q('#plus');if(!box||!ok())return;
 let b=q('.msbtn',box);if(!b){b=document.createElement('button');b.type='button';b.className='msbtn';b.onclick=buka;box.append(b)}
 const H=hitung();H.baru.forEach(x=>msg(`🎉 Misi selesai: <b>${e2(x.t)}</b> +${x.xp} XP`));
 const h=`<i class="bi bi-rocket-takeoff-fill"></i><span><b>Misi Warga</b><small>Level ${H.lv.i+1} · ${e2(H.lv.nama)}</small></span>`;if(b.dataset.s!==h){b.dataset.s=h;b.innerHTML=h}}
setInterval(()=>{try{tile()}catch(e){}},1500);
window.PANTAS_MISI={buka,hitung};
})();
