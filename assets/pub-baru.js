/* Pantas Suroboyo v3.34 — tiga fitur baru di Beranda/Fitur:
   1) Brifing Hari Ini (narasi otomatis, bisa didengarkan/disalin/dibagikan)
   2) Papan Peringkat Kecamatan
   3) Proyeksi Penyelesaian (perkiraan tepat waktu vs terlambat, dari kecepatan progres) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const plus=(n)=>n>0?'+'+n:''+n;
const hariKe=n=>{const d=new Date(today()+'T00:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('sv')};
const upd=()=>D.map(p=>p.upd||((p.riwayat||[]).slice().sort((a,b)=>a.t<b.t?-1:1).pop()||{}).t).filter(Boolean).map(s=>String(s).slice(0,10)).sort().pop();

/* ---------- 1. Brifing ---------- */
function teksBrifing(){
 const A=D.filter(p=>p.progres<100),a=avg(D,'progres'),r=avg(D,'rencana'),d=a-r;
 let t=`Per ${tgl(today())}, ada ${D.length} proyek rumah pompa dan drainase. Progres rata-rata ${a} persen dari rencana ${r} persen, ${d===0?'tepat sesuai rencana':(d>0?'lebih cepat ':'tertinggal ')+Math.abs(d)+' poin'}. `;
 t+=`${cnt(D,'selesai')} selesai, ${cnt(D,'berjalan')} berjalan sesuai rencana, ${cnt(D,'perhatian')} perlu perhatian, dan ${cnt(D,'terlambat')} terlambat. `;
 const w=A.slice().sort((x,y)=>dev(x)-dev(y))[0];
 if(w&&dev(w)<0)t+=`Paling tertinggal: ${w.nama} di Kecamatan ${w.kecamatan}, selisih ${dev(w)} persen. `;
 const n=A.filter(p=>p.target).sort((x,y)=>sisa(x)-sisa(y))[0];
 if(n){const s=sisa(n);t+=`Tenggat terdekat: ${n.nama}, ${s<0?'sudah lewat '+(-s)+' hari':s===0?'hari ini':s+' hari lagi'}. `}
 const u=upd();if(u)t+=`Data terakhir diperbarui ${lalu(u)}.`;
 return t.trim()}
window.brifingPantas=()=>ok()?teksBrifing():'Data proyek belum dimuat.';
function pasangBrifing(box){
 if(q('.brf',box))return;
 const el=document.createElement('section');el.className='brf';
 const t=teksBrifing();
 el.innerHTML=`<div class="brf-h"><b><i class="bi bi-newspaper"></i> Brifing Hari Ini</b><small>${esc(tgl(today()))}</small></div><p>${esc(t)}</p><div class="brf-a"><button type="button" data-a="say"><i class="bi bi-volume-up-fill"></i> <span>Dengarkan</span></button><button type="button" data-a="cp"><i class="bi bi-clipboard"></i> Salin</button><button type="button" data-a="wa"><i class="bi bi-whatsapp"></i> WhatsApp</button></div>`;
 const a=q('.insight',box);a?a.after(el):box.prepend(el);
 const say=q('[data-a=say]',el),lab=q('span',say);
 const stop=()=>{try{speechSynthesis.cancel()}catch(e){}say.classList.remove('on');lab.textContent='Dengarkan'};
 say.onclick=()=>{
  if(!('speechSynthesis' in window)){alert('Peramban ini belum mendukung suara.');return}
  if(say.classList.contains('on')){stop();return}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/Kec\./g,'Kecamatan'));u.lang='id-ID';u.rate=.98;const v=speechSynthesis.getVoices().find(x=>/^id/i.test(x.lang));if(v)u.voice=v;
   u.onend=u.onerror=stop;say.classList.add('on');lab.textContent='Berhenti';speechSynthesis.speak(u)}catch(e){stop()}};
 q('[data-a=cp]',el).onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(t);b.innerHTML='<i class="bi bi-check2"></i> Tersalin'}catch(x){b.textContent='Gagal menyalin'}setTimeout(()=>{b.innerHTML='<i class="bi bi-clipboard"></i> Salin'},1800)};
 q('[data-a=wa]',el).onclick=()=>open('https://wa.me/?text='+encodeURIComponent('*Brifing Proyek Rumah Pompa & Drainase Surabaya*\n'+t+'\n'+location.origin+location.pathname),'_blank','noopener')}

/* ---------- 2. Peringkat kecamatan ---------- */
function dataKec(){
 const M={};D.forEach(p=>{if(!p.kecamatan)return;(M[p.kecamatan]=M[p.kecamatan]||[]).push(p)});
 return Object.entries(M).map(([k,L])=>({k,n:L.length,av:avg(L,'progres'),dv:Math.round(L.reduce((s,p)=>s+dev(p),0)/L.length),tl:L.filter(p=>st(p)==='terlambat').length}))
  .sort((a,b)=>b.dv-a.dv||b.av-a.av||a.k.localeCompare(b.k))}
function pasangPeringkat(box){
 if(q('.ldb',box))return;
 const R=dataKec();if(R.length<2)return;
 const medal=['🥇','🥈','🥉'],top=R.slice(0,5),bawah=R.length>5?R.slice(-2).filter(x=>!top.includes(x)):[];
 const row=(x,i,low)=>`<button type="button" class="ldb-r${low?' low':''}" data-k="${esc(x.k)}"><span class="ldb-m">${low?'⚠️':(medal[i]||(i+1))}</span><span class="ldb-n"><b>Kec. ${esc(x.k)}</b><small>${x.n} proyek · progres ${x.av}%${x.tl?` · ${x.tl} terlambat`:''}</small></span><span class="ldb-d ${x.dv<0?'neg':'pos'}">${plus(x.dv)}%<small>vs rencana</small></span></button>`;
 const el=document.createElement('section');el.className='ldb';
 el.innerHTML=`<h3><i class="bi bi-trophy-fill"></i> Peringkat Kecamatan</h3><div class="ldb-s">Diurutkan dari selisih progres terhadap rencana. Ketuk untuk menyaring di peta.</div>${top.map((x,i)=>row(x,i,false)).join('')}${bawah.length?'<div class="ldb-s ldb-lo">Perlu dikejar</div>'+bawah.map(x=>row(x,0,true)).join(''):''}`;
 const g=q('.pgrid',box);g?box.insertBefore(el,g):box.append(el);
 el.querySelectorAll('.ldb-r').forEach(b=>b.onclick=()=>{K=b.dataset.k;tab(wide()?'map':'list');render()})}

/* ---------- 3. Proyeksi penyelesaian ---------- */
function etaHari(p){
 const r=(p.riwayat||[]).filter(x=>x&&x.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(r.length<2)return null;
 const a=r[0],b=r[r.length-1],d=(new Date(b.t)-new Date(a.t))/864e5;if(d<=0||b.p<=a.p)return null;
 return Math.ceil((100-p.progres)/((b.p-a.p)/d))}
function pasangProyeksi(box){
 if(q('.prj',box))return;
 const A=D.filter(p=>p.progres<100);if(!A.length)return;
 const X=A.map(p=>{const n=etaHari(p),s=sisa(p);return{p,n,s,st:n==null||s==null?'tak':(n<=s?'ok':'risiko')}});
 const ok_=X.filter(x=>x.st==='ok'),rs=X.filter(x=>x.st==='risiko').sort((a,b)=>(b.n-b.s)-(a.n-a.s)),tk=X.filter(x=>x.st==='tak');
 const dasar=ok_.length+rs.length,N=A.length,pc=v=>(v/N*100).toFixed(1);
 const mx=X.filter(x=>x.n!=null).reduce((m,x)=>Math.max(m,x.n),-1);
 const el=document.createElement('section');el.className='prj';
 el.innerHTML=`<h3><i class="bi bi-graph-up-arrow"></i> Proyeksi Penyelesaian</h3>`+
  (dasar?`<div class="prj-big"><b>${ok_.length}</b> dari ${dasar} proyek diperkirakan selesai <b>tepat waktu</b></div>`:`<div class="prj-big">Belum cukup riwayat progres untuk membuat proyeksi.</div>`)+
  `<div class="prj-bar" role="img" aria-label="${ok_.length} tepat waktu, ${rs.length} berisiko, ${tk.length} belum cukup data"><i style="width:${pc(ok_.length)}%;background:#16a34a"></i><i style="width:${pc(rs.length)}%;background:#dc2626"></i><i style="width:${pc(tk.length)}%;background:var(--line,#cbd5e1)"></i></div>`+
  `<div class="prj-lg"><span><i style="background:#16a34a"></i>Tepat waktu ${ok_.length}</span><span><i style="background:#dc2626"></i>Berisiko ${rs.length}</span><span><i style="background:var(--line,#cbd5e1)"></i>Data kurang ${tk.length}</span></div>`+
  (mx>=0?`<div class="prj-e"><i class="bi bi-calendar-check"></i> Semua proyek yang bisa diproyeksikan diperkirakan tuntas sekitar <b>${tgl(hariKe(mx))}</b>.</div>`:'')+
  (rs.length?'<div class="prj-t">Berisiko melewati target</div>'+rs.slice(0,3).map(x=>`<button type="button" class="pr" data-id="${x.p.id}"><span class="n"><b>${esc(x.p.nama)}</b><small>Kec. ${esc(x.p.kecamatan)} · selesai ±${tgl(hariKe(x.n))}</small></span><span class="cd late">+${x.n-x.s}<small>hari lewat target</small></span></button>`).join(''):'')+
  `<div class="prj-n">Perkiraan dihitung dari kecepatan progres sebelumnya; bukan jaminan jadwal resmi.</div>`;
 const g=q('.pgrid',box);g?box.insertBefore(el,g):box.append(el);
 el.querySelectorAll('.pr').forEach(b=>b.onclick=()=>go(D.find(p=>p.id==b.dataset.id)))}

setInterval(()=>{const box=q('#plus');if(!box||!ok())return;
 try{pasangBrifing(box);pasangPeringkat(box);pasangProyeksi(box)}catch(e){console.warn('pub-baru',e)}},1200);
})();
