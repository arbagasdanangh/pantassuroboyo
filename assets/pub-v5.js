/* Pantas Suroboyo v4.1 — PELUNCUR LAYANAN
   Mengganti tumpukan tombol fitur di Beranda dengan peluncur ala super-app: 2 kartu aksi utama (Lapor Warga, Cek Risiko),
   grid ikon layanan cepat, dan "Semua layanan" (lembar bawah + pencarian) yang dikelompokkan. Tombol asli dipakai sebagai pemicu. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* kelas tombol asli -> tampilan peluncur */
const M={
 wgb:{l:'Lapor Warga',s:'Genangan, saluran tersumbat',i:'bi-megaphone-fill',c:'#dc2626,#f97316',g:'Warga',big:1},
 rkbtn:{l:'Cek Risiko',s:'Risiko banjir lokasi Anda',i:'bi-shield-exclamation',c:'#d97706,#f5b700',g:'Warga',big:1},
 ktbtn:{l:'Kontak',i:'bi-telephone-inbound-fill',c:'#16a34a,#10b981',g:'Warga',q:1},
 stybtn:{l:'Story Kota',i:'bi-collection-play-fill',c:'#7c3aed,#ec4899',g:'Warga',q:1},
 kzbtn:{l:'Kuis',i:'bi-patch-question-fill',c:'#2563eb,#06b6d4',g:'Warga',q:1},
 calbtn:{l:'Kalender',i:'bi-calendar3',c:'#0891b2,#22d3ee',g:'Analisis',q:1},
 cmpbtn:{l:'Bandingkan',i:'bi-arrow-left-right',c:'#4f46e5,#818cf8',g:'Analisis',q:1},
 rprbtn:{l:'Rapor',i:'bi-award-fill',c:'#be185d,#f472b6',g:'Analisis',q:1},
 msbtn:{l:'Misi',i:'bi-rocket-takeoff-fill',c:'#6d28d9,#a78bfa',g:'Warga',q:1},
 csbtn:{l:'Catatan',i:'bi-journal-text',c:'#0f766e,#2dd4bf',g:'Warga'},
 pdbtn:{l:'Pindai Progres',i:'bi-rulers',c:'#ea580c,#fb923c',g:'Lapangan'},
 arbtn:{l:'Mode AR',i:'bi-compass-fill',c:'#0284c7,#38bdf8',g:'Lapangan'},
 lprbtn:{l:'Laporan WhatsApp',i:'bi-whatsapp',c:'#15803d,#4ade80',g:'Bagikan'},
 igbtn:{l:'Infografis',i:'bi-image-fill',c:'#0e7490,#22d3ee',g:'Bagikan'},
 tvbtn:{l:'Mode TV',i:'bi-tv-fill',c:'#475569,#94a3b8',g:'Bagikan'},
 demobtn:{l:'Demo Juri',i:'bi-play-circle-fill',c:'#b45309,#fbbf24',g:'Bagikan'}};
const ORDER=['wgb','rkbtn','ktbtn','stybtn','kzbtn','msbtn','calbtn','cmpbtn','rprbtn','csbtn','pdbtn','arbtn','lprbtn','igbtn','tvbtn','demobtn'];
let sheet,sig='';
function sumber(){
 const box=q('#plus');if(!box)return[];
 const out=[];
 box.querySelectorAll('.ux-tiles>*,#plus>button').forEach(el=>{
  const k=ORDER.find(c=>el.classList.contains(c));
  if(k)out.push({k,el,...M[k]});
  else if(el.tagName==='BUTTON'&&!el.closest('.v5')){const t=(el.innerText||'').replace(/\s+/g,' ').trim().replace(/^[^\p{L}\p{N}]+/u,'');if(t)out.push({k:'x'+t,el,l:t.slice(0,18),i:'bi-stars',c:'#334155,#64748b',g:'Lainnya',q:0})}});
 out.sort((a,b)=>{const x=ORDER.indexOf(a.k),y=ORDER.indexOf(b.k);return(x<0?99:x)-(y<0?99:y)});
 return out}
const ik=(m,sz)=>`<span class="v5-i" style="background:linear-gradient(135deg,${m.c.split(',')[0]},${m.c.split(',')[1]})"><i class="bi ${m.i}"></i></span>`;
function bangun(){
 const box=q('#plus');if(!box)return;
 const L=sumber();if(!L.length)return;
 const s=L.map(x=>x.k).join();if(s===sig&&q('.v5',box))return;sig=s;
 let el=q('.v5');if(el)el.remove();
 el=document.createElement('section');el.className='v5';el.setAttribute('aria-label','Layanan');
 const big=L.filter(x=>x.big),qk=L.filter(x=>x.q);
 el.innerHTML=`<div class="v5-h"><h2>Layanan</h2><button type="button" class="v5-all">Semua <i class="bi bi-grid-3x3-gap-fill"></i></button></div>
 ${big.length?`<div class="v5-big">${big.map(m=>`<button type="button" data-k="${e2(m.k)}" class="v5-b" style="--a:${m.c.split(',')[0]};--b:${m.c.split(',')[1]}"><i class="bi ${m.i}"></i><b>${e2(m.l)}</b><small>${e2(m.s||'')}</small></button>`).join('')}</div>`:''}
 <div class="v5-g">${qk.map(m=>`<button type="button" data-k="${e2(m.k)}" class="v5-q">${ik(m)}<span>${e2(m.l)}</span></button>`).join('')}<button type="button" class="v5-q v5-more"><span class="v5-i" style="background:linear-gradient(135deg,#475569,#94a3b8)"><i class="bi bi-three-dots"></i></span><span>Lainnya</span></button></div>`;
 box.prepend(el);
 const pakai=k=>{const m=L.find(x=>x.k===k);if(m&&m.el){if(sheet&&sheet.open)sheet.close();m.el.click()}};
 el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pakai(b.dataset.k));
 const buka=()=>lembar(L,pakai);q('.v5-all',el).onclick=buka;q('.v5-more',el).onclick=buka}
function lembar(L,pakai){
 if(!sheet){sheet=document.createElement('dialog');sheet.className='kp v5-sheet';sheet.setAttribute('aria-label','Semua layanan');document.body.appendChild(sheet);sheet.onclick=e=>{if(e.target===sheet)sheet.close()}}
 sheet.innerHTML=`<div class="v5-grab" aria-hidden="true"></div><div class="v5-sh"><b>Semua layanan</b><button type="button" class="v5-x" aria-label="Tutup">✕</button></div><input type="search" class="v5-s" placeholder="Cari layanan…" aria-label="Cari layanan"><div class="v5-list"></div>`;
 const isi=()=>{const t=q('.v5-s',sheet).value.toLowerCase().trim(),G={};L.filter(m=>!t||(m.l+' '+(m.s||'')+' '+m.g).toLowerCase().includes(t)).forEach(m=>(G[m.g]=G[m.g]||[]).push(m));
  q('.v5-list',sheet).innerHTML=Object.keys(G).length?Object.entries(G).map(([g,A])=>`<h3>${e2(g)}</h3><div class="v5-g2">${A.map(m=>`<button type="button" data-k="${e2(m.k)}" class="v5-q">${ik(m)}<span>${e2(m.l)}</span></button>`).join('')}</div>`).join(''):'<div class="v5-em">Tidak ada layanan yang cocok.</div>';
  q('.v5-list',sheet).querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pakai(b.dataset.k))};
 q('.v5-x',sheet).onclick=()=>sheet.close();q('.v5-s',sheet).oninput=isi;isi();if(!sheet.open)sheet.showModal()}
setInterval(()=>{try{bangun()}catch(e){}},1200);
})();
