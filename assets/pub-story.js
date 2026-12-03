/* Pantas Suroboyo v3.41 — PANTAS STORY
   Rangkuman kota ala "story" layar penuh: ketuk kanan/kiri, tahan untuk jeda, geser ke bawah / Esc untuk keluar, bagikan ke WhatsApp.
   Dibangun dari data proyek + status pompa + jadwal + laporan warga (bila tersedia). Tanpa server baru. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const DUR=6500;
let root=null,S=[],i=0,t0=0,timer=null,paused=false,sisa=DUR,extra=null;
const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):0;
const jf=async u=>{try{const r=await fetch(u);return r.ok?await r.json():null}catch(e){return null}};
const tglNow=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const num=(n,suf='')=>`<span class="stx-n" data-to="${n}" data-suf="${suf}">0${suf}</span>`;

async function kumpul(){
 const [P,J,R]=await Promise.all([jf('/api/pompa'),jf('/api/jadwal'),jf('/api/laporan?publik=1')]);
 const T=new Date().toLocaleDateString('sv');
 extra={pompa:P||{},jadwal:(J||[]).filter(j=>j.status!=='batal'&&j.status!=='selesai'&&(j.tglSelesai||j.tgl)>=T),laporan:R||[]}}
function susun(){
 const A=D,a=avg(A.map(p=>p.progres)),r=avg(A.map(p=>p.rencana)),dv=a-r,c=k=>A.filter(p=>st(p)===k).length;
 const pm=A.filter(p=>p.jenis==='Rumah Pompa'),pmDone=pm.filter(p=>p.progres>=100),dr=A.filter(p=>p.jenis==='Drainase');
 const ops={};pmDone.forEach(p=>{const s=extra.pompa[p.id]&&extra.pompa[p.id].s;if(s)ops[s]=(ops[s]||0)+1});
 const aktif=A.filter(p=>p.progres<100).sort((x,y)=>(x.progres-x.rencana)-(y.progres-y.rencana));
 const K={};A.forEach(p=>{(K[p.kecamatan]=K[p.kecamatan]||[]).push(p)});
 const KR=Object.entries(K).filter(([k])=>k).map(([k,L])=>({k,a:avg(L.map(p=>p.progres)),n:L.length})).sort((x,y)=>y.a-x.a);
 const sl=[];
 sl.push({bg:'g1',h:`<div class="stx-k">${esc(tglNow())}</div><h2>Surabaya Bebas Banjir,<br>progres hari ini.</h2><p>${A.length} proyek rumah pompa &amp; drainase dipantau terbuka untuk warga.</p><div class="stx-hint">Ketuk untuk lanjut →</div>`});
 sl.push({bg:'g2',h:`<div class="stx-k">Progres rata-rata kota</div><div class="stx-big">${num(a,'%')}</div><div class="stx-bar"><i style="--w:${a}%"></i><b style="--w:${r}%" title="Rencana"></b></div><p>Rencana saat ini <b>${r}%</b> — ${dv>=0?`<span class="up">di atas rencana ${dv} poin</span>`:`<span class="dn">tertinggal ${-dv} poin</span>`}.</p>`});
 sl.push({bg:'g3',h:`<div class="stx-k">Status ${A.length} proyek</div><div class="stx-seg">${[['selesai','Selesai','#60a5fa'],['berjalan','Berjalan','#4ade80'],['perhatian','Perlu perhatian','#facc15'],['terlambat','Terlambat','#f87171']].map(([k,l,col])=>`<div style="--c:${col};--w:${A.length?c(k)/A.length*100:0}%"><b>${num(c(k))}</b><span>${l}</span><i></i></div>`).join('')}</div>`});
 sl.push({bg:'g4',h:`<div class="stx-k">Rumah pompa</div><div class="stx-big">${num(pmDone.length)}<small>/${pm.length}</small></div><p>rumah pompa sudah selesai dibangun.</p>${Object.keys(ops).length?`<div class="stx-chips">${Object.entries(ops).map(([s,n])=>`<span class="s-${s}">${n} ${({aktif:'beroperasi',siaga:'siaga',gangguan:'gangguan',mati:'mati'})[s]}</span>`).join('')}</div>`:''}<p class="sm">${dr.length} proyek drainase sedang dikerjakan atau selesai di seluruh kota.</p>`});
 if(aktif[0]){const w=aktif[0],d=w.progres-w.rencana;sl.push({bg:'g5',h:`<div class="stx-k">Paling perlu dikejar</div><h2>${esc(w.nama)}</h2><p>Kec. ${esc(w.kecamatan)}</p><div class="stx-vs"><div><b>${num(w.progres,'%')}</b><span>progres</span></div><div><b>${w.rencana}%</b><span>rencana</span></div></div><p class="${d<0?'dn':'up'}">${d<0?'Tertinggal '+(-d)+' poin dari rencana':'Sesuai rencana'}</p><button class="stx-b" data-id="${w.id}">Buka detail proyek</button>`})}
 if(KR.length>1)sl.push({bg:'g6',h:`<div class="stx-k">Kecamatan terdepan</div><h2>Kec. ${esc(KR[0].k)}</h2><div class="stx-big">${num(KR[0].a,'%')}</div><p>rata-rata progres ${KR[0].n} proyek.</p><p class="sm">Perlu dukungan: Kec. <b>${esc(KR[KR.length-1].k)}</b> (${KR[KR.length-1].a}%).</p>`});
 const nj=extra.jadwal.length,nl=extra.laporan.length;
 if(nj||nl)sl.push({bg:'g7',h:`<div class="stx-k">Di lapangan</div><div class="stx-vs">${nj?`<div><b>${num(nj)}</b><span>jadwal pemeliharaan mendatang</span></div>`:''}${nl?`<div><b>${num(nl)}</b><span>laporan warga terverifikasi</span></div>`:''}</div><p>Terima kasih warga yang ikut menjaga saluran.</p>`});
 sl.push({bg:'g1',h:`<div class="stx-k">Ikut menjaga kota</div><h2>Lihat genangan<br>atau saluran tersumbat?</h2><p>Laporkan lewat Pantas — petugas menanggapi dan statusnya bisa dipantau.</p><button class="stx-b" data-a="lapor"><i class="bi bi-megaphone-fill"></i> Lapor sekarang</button><button class="stx-b ghost" data-a="share"><i class="bi bi-share-fill"></i> Bagikan rangkuman</button>`});
 return sl}

function tampil(n){
 i=Math.max(0,Math.min(S.length-1,n));
 const sl=S[i],v=q('.stx-v',root);
 v.className='stx-v '+sl.bg;v.innerHTML=`<div class="stx-c" key="${i}">${sl.h}</div>`;
 root.querySelectorAll('.stx-p i').forEach((b,k)=>{b.className=k<i?'d':'';b.style.animation='none';void b.offsetWidth;if(k===i)b.style.animation=''});
 v.querySelectorAll('.stx-n').forEach(el=>{const to=+el.dataset.to,suf=el.dataset.suf,s=performance.now();
  const f=now=>{const p=Math.min(1,(now-s)/900),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e)+suf;if(p<1&&root)requestAnimationFrame(f)};requestAnimationFrame(f)});
 v.querySelectorAll('[data-id]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=D.find(x=>x.id==b.dataset.id);tutup();if(p){tab(wide()?'map':'list');setTimeout(()=>show(p),80)}});
 v.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.a==='lapor'){tutup();window.PANTAS_WARGA&&window.PANTAS_WARGA.buka('buat')}else bagikan()});
 sisa=DUR;t0=performance.now();clearTimeout(timer);if(!paused&&i<S.length-1)timer=setTimeout(()=>tampil(i+1),sisa)}
function bagikan(){
 const a=avg(D.map(p=>p.progres)),c=k=>D.filter(p=>st(p)===k).length;
 const tx=`Progres proyek rumah pompa & drainase Surabaya: ${a}% rata-rata. ${D.length} proyek — ${c('selesai')} selesai, ${c('berjalan')} berjalan, ${c('terlambat')} terlambat. Pantau di ${location.origin}`;
 if(navigator.share)navigator.share({title:'Pantas Suroboyo',text:tx,url:location.origin}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(tx).then(()=>{const b=q('[data-a=share]',root);if(b)b.innerHTML='<i class="bi bi-check2"></i> Tersalin'})}
function jeda(p){if(p===paused)return;paused=p;const bar=q('.stx-p i:not(.d)',root);
 if(p){clearTimeout(timer);sisa=Math.max(300,sisa-(performance.now()-t0));root.classList.add('pz')}
 else{root.classList.remove('pz');t0=performance.now();if(i<S.length-1)timer=setTimeout(()=>tampil(i+1),sisa)}}
function tutup(){clearTimeout(timer);if(root){root.remove();root=null}document.body.classList.remove('stx-open');removeEventListener('keydown',kb,true)}
function kb(e){if(e.key==='Escape')tutup();else if(e.key==='ArrowRight')tampil(i+1);else if(e.key==='ArrowLeft')tampil(i-1)}
async function buka(){
 if(root||!ok())return;
 root=document.createElement('div');root.className='stx';root.setAttribute('role','dialog');root.setAttribute('aria-label','Pantas Story');
 root.innerHTML='<div class="stx-v g1"><div class="stx-c"><div class="stx-k">Memuat…</div></div></div>';
 document.body.appendChild(root);document.body.classList.add('stx-open');addEventListener('keydown',kb,true);
 if(!extra)await kumpul();if(!root)return;
 S=susun();paused=false;
 root.innerHTML=`<div class="stx-p">${S.map(()=>'<span><i></i></span>').join('')}</div><button class="stx-x" aria-label="Tutup">✕</button><div class="stx-v"></div><div class="stx-z l" aria-label="Sebelumnya"></div><div class="stx-z r" aria-label="Berikutnya"></div>`;
 root.style.setProperty('--dur',DUR+'ms');
 q('.stx-x',root).onclick=tutup;
 const L=q('.stx-z.l',root),R=q('.stx-z.r',root);let hold=0,y0=0,moved=false;
 [L,R].forEach(z=>{
  z.addEventListener('pointerdown',e=>{y0=e.clientY;moved=false;hold=setTimeout(()=>{hold=-1;jeda(true)},220)});
  z.addEventListener('pointermove',e=>{if(e.clientY-y0>80)moved=true});
  z.addEventListener('pointerup',e=>{clearTimeout(hold);if(hold===-1){hold=0;jeda(false);return}if(moved)return tutup();paused=false;root.classList.remove('pz');tampil(z===L?i-1:i+1)});
  z.addEventListener('pointercancel',()=>{clearTimeout(hold);if(hold===-1){hold=0;jeda(false)}})});
 tampil(0)}
window.PANTAS_STORY={buka};
/* pintu masuk: tombol di hero, tile, ?story=1 */
function pasang(){
 if(!ok())return;
 const h=q('.hero-t');if(h&&!q('.stx-cta',h)){const b=document.createElement('button');b.type='button';b.className='stx-cta';b.innerHTML='<span class="ring"><i class="bi bi-play-fill"></i></span> Lihat Story Kota';b.onclick=buka;h.appendChild(b)}
 const box=q('#plus');if(box&&!q('.stybtn',box)){const b=document.createElement('button');b.type='button';b.className='btn stybtn';b.innerHTML='<i class="bi bi-collection-play-fill"></i> Story Kota';b.onclick=buka;box.prepend(b)}}
setInterval(()=>{try{pasang()}catch(e){}},1200);
if(new URLSearchParams(location.search).get('story')==='1'){const w=setInterval(()=>{if(ok()){clearInterval(w);buka()}},400)}
})();
