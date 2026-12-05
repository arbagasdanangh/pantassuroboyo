/* Pantas Suroboyo v3.50 — RAPOR PELAKSANA
   Peringkat kontraktor/pelaksana berdasarkan ketepatan terhadap rencana: rata-rata deviasi, jumlah proyek, selesai, terlambat, nilai kontrak, dan nilai A–D.
   Dihitung dari data proyek yang sudah ada; tanpa server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const go=p=>{try{q('dialog.rpr-dlg').close()}catch(e){}tab(wide()?'map':'list');setTimeout(()=>show(p),80)};
let dlg,urut='dev';
function nilai(a){/* skor 0-100: deviasi rata-rata (utama) dikurangi penalti terlambat */
 const pen=a.t/a.n*30,s=Math.max(0,Math.min(100,80+a.dv*2-pen));return s}
const huruf=s=>s>=85?'A':s>=70?'B':s>=55?'C':'D';
function hitung(){
 const M={};
 D.forEach(p=>{const k=String(p.pelaksana||'').trim();if(!k)return;const a=M[k]=M[k]||{k,L:[],n:0,dv:0,t:0,s:0,v:0};
  a.L.push(p);a.n++;a.dv+=(+p.progres||0)-(+p.rencana||0);if(st(p)==='terlambat')a.t++;if((+p.progres||0)>=100)a.s++;a.v+=+p.nilai||0});
 return Object.values(M).map(a=>({...a,dv:a.dv/a.n,sk:0})).map(a=>({...a,sk:nilai(a)}))}
function gambar(){
 const R=hitung();
 const key={dev:(a,b)=>b.sk-a.sk,nilai:(a,b)=>b.v-a.v,proyek:(a,b)=>b.n-a.n}[urut];R.sort(key);
 const body=q('.rpr-body',dlg);
 if(!R.length){body.innerHTML='<div class="rpr-em">Belum ada data pelaksana pada proyek.</div>';return}
 body.innerHTML=`<div class="rpr-s" role="group" aria-label="Urutkan">${[['dev','Ketepatan'],['nilai','Nilai kontrak'],['proyek','Jumlah proyek']].map(([k,l])=>`<button type="button" data-u="${k}" class="${urut===k?'on':''}" aria-pressed="${urut===k}">${l}</button>`).join('')}</div>
 <ol class="rpr-l">${R.map((a,i)=>`<li class="rpr-i"><button type="button" class="rpr-h" aria-expanded="false"><span class="rpr-no">${i+1}</span><span class="rpr-n"><b>${e2(a.k)}</b><small>${a.n} proyek · ${a.s} selesai · ${a.t} terlambat · ${typeof rp==='function'?e2(rp(a.v)):''}</small></span><span class="rpr-g g${huruf(a.sk)}" title="Skor ${Math.round(a.sk)}">${huruf(a.sk)}</span></button>
  <div class="rpr-m"><span>Rata-rata deviasi dari rencana</span><b class="${a.dv<0?'neg':'pos'}">${a.dv>0?'+':''}${a.dv.toFixed(1)}%</b></div>
  <ul class="rpr-p" hidden>${a.L.map(p=>`<li><button type="button" data-id="${e2(p.id)}"><span>${e2(p.nama)}<small>Kec. ${e2(p.kecamatan)}</small></span><b>${p.progres}% <em class="s-${e2(st(p))}">${e2(LBL[st(p)])}</em></b></button></li>`).join('')}</ul></li>`).join('')}</ol>
 <p class="rpr-n2">Skor = 80 + 2 × rata-rata deviasi progres terhadap rencana − penalti proporsi proyek terlambat. Penilaian otomatis dari data, bukan penilaian resmi. A ≥ 85 · B ≥ 70 · C ≥ 55 · D di bawahnya.</p>`;
 body.querySelectorAll('.rpr-s button').forEach(b=>b.onclick=()=>{urut=b.dataset.u;gambar()});
 body.querySelectorAll('.rpr-h').forEach(b=>b.onclick=()=>{const u=b.parentNode.querySelector('.rpr-p'),o=u.hidden;u.hidden=!o;b.setAttribute('aria-expanded',o)});
 body.querySelectorAll('.rpr-p button').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)))}
function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp rpr-dlg';dlg.setAttribute('aria-label','Rapor pelaksana');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML='<div class="rpr-hd"><b><i class="bi bi-award-fill"></i> Rapor Pelaksana</b><button type="button" class="rpr-x" aria-label="Tutup">✕</button></div><div class="rpr-body"></div>';
 q('.rpr-x',dlg).onclick=()=>dlg.close();gambar();if(!dlg.open)dlg.showModal()}
function kartu(){
 const box=q('#plus');if(!box||!ok()||q('.rprbtn',box))return;
 const b=document.createElement('button');b.type='button';b.className='rprbtn';b.innerHTML='<i class="bi bi-award-fill"></i><span><b>Rapor Pelaksana</b><small>Peringkat ketepatan kontraktor</small></span>';b.onclick=buka;box.append(b)}
setInterval(()=>{try{kartu()}catch(e){}},1500);
window.PANTAS_RAPOR={buka,hitung};
})();
