/* Pantas Suroboyo — pemilih warna & mode tampilan (dipakai situs publik, admin, superuser).
   Disimpan di localStorage: pantas-warna (laut|zamrud|anggrek|samudra|senja|mawar) dan tema (light|dark; kosong = ikut perangkat). */
(()=>{
const P=[["laut","Laut","#1d4ed8","#3b82f6"],["zamrud","Zamrud","#047857","#10b981"],["anggrek","Anggrek","#6d28d9","#8b5cf6"],["samudra","Samudra","#0f766e","#14b8a6"],["senja","Senja","#c2410c","#f97316"],["mawar","Mawar","#be185d","#ec4899"]];
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}};
const root=document.documentElement;
const ada=k=>P.some(x=>x[0]===k);
const warna=()=>{const k=ls('pantas-warna');return ada(k)?k:'laut'};
root.setAttribute('data-warna',warna());
const modeSkrg=()=>{const t=ls('tema');return t==='light'||t==='dark'?t:'auto'};
function setMode(m){
 const t=m==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):m;
 root.setAttribute('data-bs-theme',t);ls('tema',m==='auto'?null:m);
 document.querySelectorAll('[data-tema] i').forEach(i=>i.className='bi bi-'+(t==='dark'?'sun-fill':'moon-stars-fill'))}
function setWarna(k){root.setAttribute('data-warna',k);ls('pantas-warna',k);
 const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',P.find(x=>x[0]===k)[2])}
function bangun(host,kelas,before){
 if(!host||host.querySelector('.tm-w'))return;
 const w=document.createElement('span');w.className='tm-w';
 w.innerHTML=`<button type="button" class="${kelas}" aria-haspopup="true" aria-expanded="false" aria-label="Ganti warna tampilan" title="Warna tampilan"><i class="bi bi-palette2"></i></button>
 <div class="tm-p" hidden role="dialog" aria-label="Warna tampilan"><h4>Warna tampilan</h4><div class="tm-sw" role="radiogroup" aria-label="Warna">${P.map(([k,l,a,b])=>`<button type="button" role="radio" data-k="${k}" aria-checked="false" style="--c1:${a};--c2:${b}"><i></i>${l}</button>`).join('')}</div>
 <h4>Mode</h4><div class="tm-md" role="radiogroup" aria-label="Mode"><button type="button" role="radio" data-m="light">Terang</button><button type="button" role="radio" data-m="dark">Gelap</button><button type="button" role="radio" data-m="auto">Otomatis</button></div></div>`;
 before?host.insertBefore(w,before):host.prepend(w);
 const btn=w.querySelector('button'),pan=w.querySelector('.tm-p');
 const seg=()=>{w.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-checked',b.dataset.k===warna()));w.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-checked',b.dataset.m===modeSkrg()))};
 const tutup=()=>{pan.hidden=true;btn.setAttribute('aria-expanded','false')};
 btn.onclick=e=>{e.stopPropagation();const o=pan.hidden;pan.hidden=!o;btn.setAttribute('aria-expanded',o);seg()};
 pan.onclick=e=>e.stopPropagation();
 w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{setWarna(b.dataset.k);seg()});
 w.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{setMode(b.dataset.m);seg()});
 document.addEventListener('click',tutup);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pan.hidden){tutup();btn.focus()}})}
function pasang(){
 bangun(document.querySelector('.top-act'),'ib');                                   /* situs publik */
 const s=document.querySelector('#app #save');if(s&&!document.querySelector('#app .tm-w')){s.classList.remove('ms-auto');bangun(s.parentElement,'btn btn-light rounded-circle',s);const w=s.parentElement.querySelector('.tm-w');w.style.marginLeft='auto';w.style.marginRight='8px'}   /* admin */
 ;const l=document.querySelector('#login .card');if(l&&!l.querySelector('.tm-w')){const h=document.createElement('div');h.style.cssText='position:absolute;top:12px;right:12px';l.style.position='relative';l.prepend(h);bangun(h,'btn btn-light rounded-circle btn-sm')}}
window.PantasTema={setWarna,setMode,pasang};
document.addEventListener('DOMContentLoaded',()=>{pasang();setInterval(pasang,1500)});
})();
