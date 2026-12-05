/* Pantas Suroboyo v3.52 — Menu samping (mobile)
   Di layar ≤700 px tombol-tombol header (warna, panduan, ukuran teks, mode, login) dipindah ke panel samping
   yang dibuka lewat tombol ☰, sehingga judul aplikasi selalu terlihat. Tombol aslinya tetap dipakai (tidak diduplikasi). */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
function init(){
 const ta=q('.top-act'),inn=q('.top-in');if(!ta||!inn||q('.mn-burger'))return;
 const b=document.createElement('button');b.type='button';b.className='mn-burger';b.setAttribute('aria-label','Buka menu');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','top-act');
 b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path class="mn-l1" d="M4 7h16"/><path class="mn-l2" d="M4 12h16"/><path class="mn-l3" d="M4 17h16"/></svg>';
 ta.id='top-act';inn.appendChild(b);
 const bd=document.createElement('div');bd.className='mn-bd';document.body.appendChild(bd);
 const tinggi=()=>{const t=q('.top');if(t)document.documentElement.style.setProperty('--mn-h',Math.round(t.getBoundingClientRect().bottom)+'px')};tinggi();addEventListener('resize',tinggi);
 const buka=o=>{if(o)tinggi();document.body.classList.toggle('mn-open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Tutup menu':'Buka menu')};
 b.onclick=e=>{e.stopPropagation();buka(!document.body.classList.contains('mn-open'))};
 bd.onclick=()=>buka(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('mn-open')){buka(false);b.focus()}});
 ta.addEventListener('click',e=>{const t=e.target.closest('#helpBtn,#kiosk,#instBtn,.btn-gold');if(t)buka(false)});
 matchMedia('(min-width:701px)').addEventListener('change',m=>{if(m.matches)buka(false)});
 /* tombol tanpa label teks diberi label dari title agar tampil di panel */
 const lab=()=>ta.querySelectorAll('button:not(.tm-sw button):not(.tm-md button),a.btn-gold').forEach(x=>{if(x.closest('.tm-p'))return;if(!x.getAttribute('aria-label')&&x.title)x.setAttribute('aria-label',x.title)});
 lab();setInterval(lab,1500);
 const v=document.createElement('div');v.className='mn-ver';v.textContent='Pantas Suroboyo v4.5.2';ta.appendChild(v)}
document.addEventListener('DOMContentLoaded',init);if(document.readyState!=='loading')init();
})();
