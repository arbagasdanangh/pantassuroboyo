/* Pantas Suroboyo v4.3 — SEGERA SELESAI
   Karusel proyek yang hampir rampung: cincin progres, sisa pekerjaan, dan estimasi tanggal selesai dari laju riwayat
   dibandingkan target kontrak (Tepat waktu / Berisiko / Terlambat). Dihitung dari data yang ada. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const U=s=>Date.parse(String(s).slice(0,10)+'T00:00:00Z');
const hari=()=>U(new Date().toLocaleDateString('sv'));
const tg=ms=>new Date(ms).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>show(p),60)};
function laju(p){const R=(p.riwayat||[]).filter(r=>r&&r.t&&typeof r.p==='number').sort((a,b)=>a.t<b.t?-1:1);if(R.length<2)return null;const a=R[Math.max(0,R.length-4)],z=R[R.length-1],h=(U(z.t)-U(a.t))/864e5;return h>0&&z.p>a.p?(z.p-a.p)/h:null}
function est(p){
 const sisa=100-(+p.progres||0),l=laju(p),t=p.target?U(p.target):null,now=hari();
 const e=l?now+Math.ceil(sisa/l)*864e5:null;
 let k='nt',lb='Tanpa estimasi';
 if(e&&t){const d=Math.round((e-t)/864e5);if(d<=0){k='ok';lb='Tepat waktu'}else if(d<=14){k='rs';lb='Berisiko +'+d+' hr'}else{k='tl';lb='Terlambat +'+d+' hr'}}
 else if(!e&&t){const d=Math.round((t-now)/864e5);k=d<0?'tl':'nt';lb=d<0?'Lewat target':'Target '+tg(t)}
 return{sisa,e,t,k,lb}}
function cincin(v){const r=26,c=2*Math.PI*r;return`<svg viewBox="0 0 64 64" class="sg-r" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="sg-0"/><circle cx="32" cy="32" r="${r}" class="sg-1" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-v/100)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" class="sg-p">${v}%</text></svg>`}
function bangun(){
 const box=q('#plus');if(!box||!ok())return;
 const L=D.filter(p=>(+p.progres||0)>=60&&(+p.progres||0)<100).sort((a,b)=>b.progres-a.progres).slice(0,8);
 const sig=JSON.stringify(L.map(p=>[p.id,p.progres,p.target]));
 let el=q('.sg',box);if(el&&el.dataset.s===sig)return;
 if(!L.length){el&&el.remove();return}
 if(!el){el=document.createElement('section');el.className='sg';const a=q('.insight',box);a?a.after(el):box.prepend(el)}
 el.dataset.s=sig;
 el.innerHTML=`<h3><i class="bi bi-flag-fill"></i> Segera Selesai <small>${L.length} proyek</small></h3><div class="sg-s" role="list">${L.map(p=>{const x=est(p);return`<button type="button" role="listitem" class="sg-c ${x.k}" data-id="${e2(p.id)}">${cincin(Math.round(p.progres))}<b>${e2(p.nama)}</b><small>Kec. ${e2(p.kecamatan)}</small><span class="sg-t">Sisa ${x.sisa}%${x.e?' · est. '+e2(tg(x.e)):''}</span><em>${e2(x.lb)}</em></button>`}).join('')}</div>`;
 el.querySelectorAll('.sg-c').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p)go(p)})}
setInterval(()=>{try{bangun()}catch(e){}},1700);
window.PANTAS_SEGERA={est};
})();
