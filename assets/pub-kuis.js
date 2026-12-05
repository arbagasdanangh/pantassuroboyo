/* Pantas Suroboyo v3.51 — KUIS PANTAS
   Kuis 6 soal: 3 dari data proyek yang sedang tampil (berubah mengikuti data) + 3 pengetahuan keselamatan banjir.
   Skor terbaik & beruntun harian tersimpan di perangkat. Tanpa server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length>=4;
const K='pantas-kuis';
const load=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
const hari=()=>new Date().toLocaleDateString('sv');

/* soal dari data: {t, o:[4 opsi], a:index benar, p:penjelasan} */
function soalData(){
 const S=[];
 /* 1. kecamatan dengan proyek terbanyak */
 const kc={};D.forEach(p=>kc[p.kecamatan]=(kc[p.kecamatan]||0)+1);
 const ks=Object.entries(kc).sort((a,b)=>b[1]-a[1]);
 if(ks.length>=4&&ks[0][1]>ks[1][1]){const o=shuf([ks[0][0],...pick(ks.slice(1).map(x=>x[0]),3)]);S.push({t:'Kecamatan mana yang saat ini memiliki proyek terbanyak?',o,a:o.indexOf(ks[0][0]),p:`${ks[0][0]} memiliki ${ks[0][1]} proyek.`})}
 /* 2. proyek dengan progres tertinggi yang belum selesai */
 const bj=D.filter(p=>p.progres<100).sort((a,b)=>b.progres-a.progres);
 if(bj.length>=4&&bj[0].progres>bj[1].progres){const o=shuf([bj[0],...pick(bj.slice(1),3)]);S.push({t:'Di antara proyek yang belum selesai, mana yang progresnya paling tinggi?',o:o.map(p=>p.nama),a:o.indexOf(bj[0]),p:`${bj[0].nama} sudah ${bj[0].progres}%.`})}
 /* 3. jumlah proyek terlambat */
 const n=D.filter(p=>st(p)==='terlambat').length;
 const c=new Set([n]);for(const d of shuf([1,2,3,-1,-2,4]))if(n+d>=0&&c.size<4)c.add(n+d);
 if(c.size===4){const o=shuf([...c]);S.push({t:'Berapa proyek yang berstatus Terlambat saat ini?',o:o.map(String),a:o.indexOf(n),p:`Saat ini ada ${n} proyek terlambat dari ${D.length}.`})}
 /* 4. rata-rata progres (dibulatkan ke 5%) */
 const r=Math.round(D.reduce((s,p)=>s+(+p.progres||0),0)/D.length),r5=Math.round(r/5)*5;
 const o=[...new Set([r5,r5+15,r5-15,r5+30].map(x=>Math.max(0,Math.min(100,x))))];
 if(o.length===4){const oo=shuf(o);S.push({t:'Rata-rata progres seluruh proyek paling mendekati…',o:oo.map(x=>x+'%'),a:oo.indexOf(r5),p:`Rata-rata sebenarnya ${r}%.`})}
 return S}
const SAFE=[
 {t:'Air genangan banjir sebaiknya…',o:['Dilewati dengan berjalan kaki bila dangkal','Dihindari, karena bisa ada arus kuat, lubang, dan kabel listrik','Dilewati dengan motor agar cepat','Dipakai bermain anak-anak'],a:1,p:'Air banjir bisa menyembunyikan lubang terbuka, arus, dan arus listrik. Hindari bila tidak terpaksa.'},
 {t:'Saat air mulai masuk rumah, langkah listrik yang tepat adalah…',o:['Membiarkan semua menyala','Mematikan aliran listrik dari MCB bila aman dijangkau','Menyentuh stop kontak untuk memeriksa','Mencabut kabel dengan tangan basah'],a:1,p:'Matikan listrik dari MCB bila aman, dan jangan menyentuh peralatan listrik dengan tangan basah.'},
 {t:'Mana yang termasuk penyebab saluran air tersumbat?',o:['Sampah plastik dan sedimen','Air hujan saja','Rumput hijau','Cahaya matahari'],a:0,p:'Sampah, terutama plastik, dan endapan lumpur adalah penyebab umum saluran tersumbat.'},
 {t:'Fungsi utama rumah pompa pada sistem drainase kota adalah…',o:['Menyimpan air minum','Memindahkan air genangan dari saluran ke badan air saat air tidak bisa mengalir sendiri','Menyaring udara','Menghasilkan listrik kota'],a:1,p:'Rumah pompa mengalirkan air dari saluran atau boezem ke sungai/laut ketika gravitasi saja tidak cukup.'},
 {t:'Dokumen penting sebaiknya disiapkan…',o:['Di lantai bawah tanpa pelindung','Dalam wadah tahan air dan mudah dibawa','Di dalam lemari pakaian paling bawah','Tidak perlu disiapkan'],a:0+1,p:'Simpan dokumen dalam plastik/wadah kedap air di tempat yang mudah dijangkau saat mengungsi.'}];
function susun(){
 const A=pick(soalData(),3),B=pick(SAFE,6-A.length);
 return shuf([...A,...B]).map(s=>{/* acak opsi, jaga indeks benar */const b=s.o[s.a],o=shuf(s.o);return{...s,o,a:o.indexOf(b)}})}

let dlg,Q,i,skor,jwb;
const gelar=s=>s>=6?['🏆','Juara Banjir!','Pengetahuan Anda sangat baik.']:s>=4?['🌟','Warga Siaga','Hampir sempurna, terus pelajari.']:s>=2?['💧','Cukup Baik','Coba lagi untuk skor lebih tinggi.']:['📘','Masih belajar','Baca info proyek lalu coba lagi.'];
function tampil(){
 const b=q('.kz-b',dlg);
 if(i>=Q.length){
  const s=load(),g=gelar(skor);s.best=Math.max(s.best||0,skor);s.main=(s.main||0)+1;
  const h=hari();if(s.last!==h){const k=new Date(Date.now()-864e5).toLocaleDateString('sv');s.streak=s.last===k?(s.streak||0)+1:1;s.last=h}
  save(s);
  b.innerHTML=`<div class="kz-end"><div class="kz-em" aria-hidden="true">${g[0]}</div><h3>${e2(g[1])}</h3><div class="kz-sk">${skor}<small>/${Q.length}</small></div><p>${e2(g[2])}</p><div class="kz-st"><span>Terbaik <b>${s.best}</b></span><span>Main <b>${s.main}</b></span><span>Beruntun <b>${s.streak||1} hari</b></span></div><button type="button" class="kz-go">Main lagi</button></div>`;
  q('.kz-go',b).onclick=mulai;return}
 const s=Q[i];
 b.innerHTML=`<div class="kz-p"><i style="width:${i/Q.length*100}%"></i></div><div class="kz-n">Soal ${i+1} dari ${Q.length}</div><h3 class="kz-q">${e2(s.t)}</h3><div class="kz-o" role="group">${s.o.map((x,k)=>`<button type="button" data-k="${k}">${e2(x)}</button>`).join('')}</div><div class="kz-f" aria-live="polite"></div>`;
 b.querySelectorAll('.kz-o button').forEach(x=>x.onclick=()=>jawab(+x.dataset.k))}
function jawab(k){
 const s=Q[i],b=q('.kz-b',dlg),btn=[...b.querySelectorAll('.kz-o button')];if(btn[0].disabled)return;
 btn.forEach((x,j)=>{x.disabled=true;if(j===s.a)x.classList.add('ok');else if(j===k)x.classList.add('no')});
 if(k===s.a)skor++;
 q('.kz-f',b).innerHTML=`<div class="kz-x ${k===s.a?'ok':'no'}"><b>${k===s.a?'Benar!':'Kurang tepat.'}</b> ${e2(s.p)}</div><button type="button" class="kz-nx">${i+1>=Q.length?'Lihat hasil':'Lanjut'}</button>`;
 const nx=q('.kz-nx',b);nx.onclick=()=>{i++;tampil()};nx.focus()}
function mulai(){Q=susun();i=0;skor=0;tampil()}
function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp kz-dlg';dlg.setAttribute('aria-label','Kuis Pantas');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 const s=load();
 dlg.innerHTML=`<div class="kz-h"><b><i class="bi bi-patch-question-fill"></i> Kuis Pantas</b><button type="button" class="kz-x2" aria-label="Tutup">✕</button></div><div class="kz-b"></div>`;
 q('.kz-x2',dlg).onclick=()=>dlg.close();
 q('.kz-b',dlg).innerHTML=`<div class="kz-end"><div class="kz-em" aria-hidden="true">🧠</div><h3>Seberapa paham Anda?</h3><p>6 soal tentang proyek drainase Surabaya dan keselamatan banjir. Sebagian soal diambil dari data terbaru.</p>${s.best!=null?`<div class="kz-st"><span>Terbaik <b>${s.best}</b></span><span>Main <b>${s.main||0}</b></span><span>Beruntun <b>${s.streak||0} hari</b></span></div>`:''}<button type="button" class="kz-go">Mulai</button></div>`;
 q('.kz-go',dlg).onclick=mulai;if(!dlg.open)dlg.showModal()}
function kartu(){
 const box=q('#plus');if(!box||!ok()||q('.kzbtn',box))return;
 const b=document.createElement('button');b.type='button';b.className='kzbtn';b.innerHTML='<i class="bi bi-patch-question-fill"></i><span><b>Kuis Pantas</b><small>Uji pengetahuan banjir &amp; proyek</small></span>';b.onclick=buka;box.append(b)}
setInterval(()=>{try{kartu()}catch(e){}},1500);
window.PANTAS_KUIS={buka,susun};
})();
