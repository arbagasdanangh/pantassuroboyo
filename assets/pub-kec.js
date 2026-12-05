/* Pantas Suroboyo v3.28 — KECAMATAN SAYA: ringkasan personal proyek di kecamatan warga (disimpan di perangkat, bisa deteksi lokasi) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const KEY='pantas-kec';
const get=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}};
const set=v=>{try{localStorage.setItem(KEY,v)}catch(e){}};
const R=Math.PI/180,jar=(a,b,c,d)=>{const dl=(c-a)*R,dn=(d-b)*R,h=Math.sin(dl/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin(dn/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};
const COL={selesai:'#2563eb',berjalan:'#16a34a',perhatian:'#eab308',terlambat:'#dc2626'};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
function ringkas(k,L){
 const av=Math.round(L.reduce((a,p)=>a+p.progres,0)/L.length),sk=p=>window.skorProyek?window.skorProyek(p):{s:100+dev(p),r:[]};
 const A=L.filter(p=>p.progres<100),worst=A.slice().sort((a,b)=>sk(a).s-sk(b).s)[0],due=A.filter(p=>p.target).sort((a,b)=>a.target<b.target?-1:1)[0];
 return{av,worst,due,sk}}
function gambar(el){
 const K=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort(),k=get(),L=k?D.filter(p=>p.kecamatan===k):[];
 let h=`<div class="kh"><b><i class="bi bi-geo-alt-fill"></i> Kecamatan Saya</b><div class="kc"><select aria-label="Pilih kecamatan"><option value="">Pilih kecamatan…</option>${K.map(x=>`<option${x===k?' selected':''}>${esc(x)}</option>`).join('')}</select><button type="button" class="kd" aria-label="Deteksi lokasi saya" title="Deteksi lokasi saya"><i class="bi bi-crosshair"></i></button></div></div>`;
 if(!k)h+='<p class="ks">Pilih atau deteksi kecamatan Anda untuk melihat ringkasan proyek rumah pompa dan drainase di sekitar tempat tinggal.</p>';
 else if(!L.length)h+='<p class="ks">Belum ada proyek tercatat di kecamatan ini.</p>';
 else{
  const{av,worst,due,sk}=ringkas(k,L),n=s=>L.filter(p=>st(p)===s).length;
  h+=`<div class="kn"><div class="big" style="background:conic-gradient(#1d4ed8 ${av*3.6}deg,var(--line,#e1e8f6) 0)"><span>${av}%</span></div><div><b>${L.length} proyek di Kec. ${esc(k)}</b><small>rata-rata progres ${av}%</small></div></div>
  <div class="kp">${['selesai','berjalan','perhatian','terlambat'].map(s=>n(s)?`<span style="background:${COL[s]}">${n(s)} ${esc(LBL[s])}</span>`:'').join('')}</div>`;
  if(worst){const x=sk(worst);h+=`<div class="kw"><b>Perlu perhatian: ${esc(worst.nama)}</b>Progres ${worst.progres}%${x.r&&x.r[0]?' · '+esc(x.r[0]):''}</div>`}
  if(due)h+=`<div class="kw"><b>Tenggat terdekat: ${esc(due.nama)}</b>${new Date(due.target+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})} · progres ${due.progres}%</div>`;
  h+='<div class="ka"><button class="pr2" data-a="peta"><i class="bi bi-map"></i> Lihat di peta</button><button data-a="share"><i class="bi bi-share"></i> Bagikan</button></div>'}
 el.innerHTML=h;
 q('select',el).onchange=e=>{set(e.target.value);gambar(el)};
 q('.kd',el).onclick=()=>{if(!navigator.geolocation){alert('Peramban tidak mendukung lokasi.');return}
  navigator.geolocation.getCurrentPosition(g=>{let b=null,bd=1e12;D.forEach(p=>{if(!+p.lat)return;const d=jar(g.coords.latitude,g.coords.longitude,+p.lat,+p.lng);if(d<bd){bd=d;b=p}});if(b){set(b.kecamatan);gambar(el)}},()=>alert('Izin lokasi ditolak. Pilih kecamatan secara manual.'),{timeout:8000})};
 const pt=q('[data-a=peta]',el),sh=q('[data-a=share]',el);
 if(pt)pt.onclick=()=>{tab('map');setTimeout(()=>{try{const P=L.filter(p=>+p.lat);if(P.length&&typeof map!=='undefined'&&map)map.fitBounds(window.L.latLngBounds(P.map(p=>[+p.lat,+p.lng])),{padding:[60,60],maxZoom:15})}catch(e){}},450)};
 if(sh)sh.onclick=async()=>{const{av,worst}=ringkas(k,L),t=`*Proyek di Kec. ${k}*\n${L.length} proyek rumah pompa & drainase, rata-rata progres ${av}%.\nTerlambat: ${L.filter(p=>st(p)==='terlambat').length} · Selesai: ${L.filter(p=>st(p)==='selesai').length}${worst?`\nPerlu perhatian: ${worst.nama} (${worst.progres}%)`:''}\n${location.origin}${location.pathname}`;
  try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
  open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}}
setInterval(()=>{const box=q('#plus');if(!box||q('.kcs',box)||typeof D==='undefined'||!D||!D.length)return;
 const el=document.createElement('section');el.className='kcs';const a=q('.insight',box);a?a.after(el):box.prepend(el);gambar(el)},1300);
})();
