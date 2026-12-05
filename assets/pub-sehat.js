/* Pantas Suroboyo v3.20 — Skor kesehatan proyek (0-100) + Mode TV layar kantor */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
const gerak=p=>{const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(R.length){let l=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)l=R[i].t;return l}return p.upd?String(p.upd).slice(0,10):null};
const cur=p=>(p.tahap||[]).find(t=>t.s<100);
function skor(p){
 if(p.progres>=100)return{s:100,l:'Selesai',c:'#2563eb',r:[]};
 let s=100;const r=[],T=iso(new Date());
 const dv=Math.round(dev(p));if(dv<0){s-=Math.min(40,-dv*1.5);r.push(`tertinggal ${-dv}% dari rencana`)}
 const g=gerak(p),h=g?Math.floor((U(T)-U(g))/864e5):null;if(h!=null&&h>=14){s-=Math.min(25,(h-13)*.6);r.push(`progres diam ${h} hari`)}
 if(p.target){const d=Math.round((U(p.target)-U(T))/864e5);if(d<0){s-=20+Math.min(15,-d/10);r.push(`lewat tenggat ${-d} hari`)}else if(d<=30&&p.progres<70){s-=Math.min(15,(30-d)/2);r.push(`tenggat ${d} hari lagi, baru ${p.progres}%`)}}
 const TH=p.tahap||[],b=TH.reduce((a,t)=>a+t.b,0);if(b){const hh=Math.round(TH.reduce((a,t)=>a+t.b*t.s,0)/b);if(Math.abs(hh-p.progres)>=10){s-=5;r.push(`progres tidak sinkron dengan tahapan (${hh}%)`)}}
 s=Math.max(0,Math.round(s));
 const k=s>=80?['Sehat','#16a34a']:s>=60?['Waspada','#eab308']:s>=40?['Berisiko','#f97316']:['Kritis','#dc2626'];
 return{s,l:k[0],c:k[1],r}}
window.skorProyek=skor;
function detail(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p||q('.hs',d))return;
 const k=skor(p),e=document.createElement('div');e.className='hs';
 e.innerHTML=`<div class="ring" style="background:conic-gradient(${k.c} ${k.s*3.6}deg,var(--line,#e1e8f6) 0)"><span>${k.s}</span></div><div><b>Skor kesehatan: ${k.l}</b><small>${k.r.length?'Faktor: '+k.r.map(esc).join(' · '):(p.progres>=100?'Proyek telah selesai.':'Tidak ada faktor risiko terdeteksi.')}</small></div>`;
 const a=q('.d-kv',d);if(a)a.before(e)}
function widget(){
 const box=q('#plus');if(!box||typeof D==='undefined'||!D||!D.length)return;
 const sg=D.map(p=>p.id+':'+p.progres).join(',');let el=q('.hsw',box);if(el&&el.dataset.s===sg)return;
 const A=D.filter(p=>p.progres<100).map(p=>({p,k:skor(p)})).sort((a,b)=>a.k.s-b.k.s);if(!A.length)return;
 if(!el){el=document.createElement('div');el.className='hsw';const a=q('.mdk',box)||q('.thw',box)||q('.calbtn',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
 el.dataset.s=sg;const av=Math.round(A.reduce((a,x)=>a+x.k.s,0)/A.length);
 el.innerHTML=`<div class="h"><b><i class="bi bi-heart-pulse"></i> Skor kesehatan proyek</b><small>rata-rata ${av}/100</small></div>`+A.slice(0,5).map(x=>`<button class="r" data-id="${x.p.id}"><span><b>${esc(x.p.nama)}</b><small>${x.k.r.length?esc(x.k.r.slice(0,2).join(' · ')):'Kec. '+esc(x.p.kecamatan)}</small></span><span class="hsb" style="background:${x.k.c}">${x.k.s}</span></button>`).join('')+`<small>Paling perlu intervensi. Skor menggabungkan keterlambatan, progres diam, tenggat, dan kesesuaian tahapan.</small>`;
 el.querySelectorAll('.r').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)))}
/* Mode TV */
let tvT=null;
function tv(){
 if(q('.tvm'))return;const el=document.createElement('div');el.className='tvm';document.body.appendChild(el);let pg=0;
 const rl=setTimeout(()=>location.reload(),300000);
 const stop=()=>{clearInterval(tvT);clearTimeout(rl);el.remove();document.removeEventListener('keydown',kd);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});history.replaceState(null,'',location.pathname+location.hash)};
 const kd=e=>{if(e.key==='Escape')stop()};document.addEventListener('keydown',kd);
 const clock=()=>{const c=q('#tvc',el);if(c)c.textContent=new Date().toLocaleString('id-ID',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})};
 const draw=()=>{
  const A=D.filter(p=>p.progres<100).map(p=>({p,k:skor(p)})).sort((a,b)=>a.k.s-b.k.s),per=6,pages=Math.max(1,Math.ceil(A.length/per));pg%=pages;
  const av=Math.round(D.reduce((a,p)=>a+p.progres,0)/D.length);
  const K=[['Total proyek',D.length],['Rata-rata progres',av+'%'],['Selesai',cnt(D,'selesai')],['Berjalan',cnt(D,'berjalan')],['Perlu perhatian',cnt(D,'perhatian')],['Terlambat',cnt(D,'terlambat')]];
  el.innerHTML=`<div class="tvh"><b><i class="bi bi-activity"></i> Pantas Suroboyo · Monitoring Proyek</b><span id="tvc"></span><button aria-label="Tutup mode TV">✕</button></div><div class="tvk">${K.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div><div class="tvt">Proyek paling perlu perhatian (${pg+1}/${pages})</div><div class="tvl">${A.slice(pg*per,pg*per+per).map(({p,k})=>{const c=cur(p);return`<div class="c"><div class="t"><b>${esc(p.nama)}</b><span class="hsb" style="background:${k.c}">${k.s}</span></div><small>Kec. ${esc(p.kecamatan)} · ${esc(p.jenis||'')}${c?' · Tahap: '+esc(c.k):''}</small><div class="bar"><i style="width:${p.progres}%"></i></div><small>Progres ${p.progres}% (rencana ${p.rencana??'-'}%)${k.r.length?' · '+esc(k.r[0]):''}</small></div>`}).join('')}</div>`;
  q('.tvh button',el).onclick=stop;clock()};
 draw();tvT=setInterval(()=>{pg++;draw()},9000);setInterval(clock,15000);
 if(el.requestFullscreen)el.requestFullscreen().catch(()=>{})}
setInterval(()=>{try{widget()}catch(e){}
 const box=q('#plus');if(box&&!q('.tvbtn',box)&&typeof D!=='undefined'&&D&&D.length){const b=document.createElement('button');b.className='btn tvbtn';b.innerHTML='<i class="bi bi-tv"></i> Mode TV (layar kantor)';b.onclick=()=>{history.replaceState(null,'',location.pathname+'?tv=1'+location.hash);tv()};const a=q('.lprbtn',box)||q('.calbtn',box)||q('.pgrid',box);a?a.after(b):box.append(b)}},1400);
if(/[?&]tv=1/.test(location.search)){const w=setInterval(()=>{if(typeof D!=='undefined'&&D&&D.length){clearInterval(w);tv()}},400)}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{detail()}catch(e){}},460);return r};
})();
