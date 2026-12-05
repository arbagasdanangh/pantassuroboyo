/* Pantas Suroboyo v3.41 — Penataan ulang Beranda (UI/UX)
   Puluhan kartu di #plus dikelompokkan menjadi: Pusat Fitur (tile) + bagian lipat (Sorotan, Peringatan & operasional, Analisis & peringkat, Untuk warga).
   Tidak mengubah modul lain: kartu hanya dipindahkan ke dalam bagian; modul tetap menemukannya lewat querySelector. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const TILE=['stybtn','calbtn','lprbtn','tvbtn','wgb','pdbtn','arbtn','demobtn','bdbtn'];
const G=[
 ['sor','Sorotan hari ini','bi-stars',['pn','insight','sg','dini','kcs','brf','wgt','pm','jd']],
 ['ops','Peringatan & operasional','bi-bell-fill',['lg','mdk','hsw','thw','rmd','pgrid']],
 ['ana','Analisis & peringkat','bi-graph-up-arrow',['ldb','prj','ang','mov','adu','sim','syk']],
 ['wrg','Untuk warga','bi-people-fill',['ul','lpk','tas']]
];
const OPEN=(()=>{try{return JSON.parse(ls('pantas-ux-open')||'null')||{sor:1}}catch(e){return{sor:1}}})();
let ready=false;
function bangun(box){
 if(ready)return;ready=true;
 const t=document.createElement('div');t.className='ux-tiles';t.setAttribute('aria-label','Pusat fitur');box.prepend(t);
 [...G,['lain','Lainnya','bi-three-dots',[]]].forEach(([id,judul,ic])=>{
  const d=document.createElement('details');d.className='ux-g';d.dataset.g=id;d.hidden=true;if(OPEN[id])d.open=true;
  d.innerHTML=`<summary><span class="ux-i"><i class="bi ${ic}"></i></span><b>${judul}</b><em class="ux-c"></em><i class="bi bi-chevron-down ux-ch"></i></summary><div class="ux-b"></div>`;
  d.addEventListener('toggle',()=>{OPEN[id]=d.open?1:0;ls('pantas-ux-open',JSON.stringify(OPEN))});
  box.append(d)});
 /* kartu yang disisipkan modul memakai box.insertBefore(el, kartuLama): arahkan ke induk kartu lama agar tidak error */
 box.insertBefore=function(n,r){return r&&r.parentNode!==this?r.parentNode.insertBefore(n,r):Node.prototype.insertBefore.call(this,n,r)}}
function sapu(){
 const box=q('#plus');if(!box||typeof D==='undefined'||!D||!D.length||box.children.length<4)return;
 bangun(box);
 [...box.children].forEach(el=>{
  if(el.classList.contains('ux-tiles')||el.classList.contains('ux-g')||el.classList.contains('v5'))return;
  const c=el.classList;
  if(TILE.some(k=>c.contains(k))||(el.tagName==='BUTTON'&&!el.dataset.id)){q('.ux-tiles',box).append(el);return}
  const g=G.find(x=>x[3].some(k=>c.contains(k)));
  q(`.ux-g[data-g=${g?g[0]:'lain'}] .ux-b`,box).append(el)});
 box.querySelectorAll('.ux-g').forEach(d=>{const n=q('.ux-b',d).children.length;d.hidden=!n;const c=q('.ux-c',d);if(c)c.textContent=n+' kartu'});
 const t=q('.ux-tiles',box);t.hidden=!t.children.length}
setInterval(()=>{try{sapu()}catch(e){console.warn('ux',e)}},900);
})();
