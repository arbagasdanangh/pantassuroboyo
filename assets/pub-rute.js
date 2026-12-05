/* Pantas Suroboyo v3.16 — Rencana kunjungan lapangan (rute berurutan antarproyek) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{let m;try{m=typeof map!=='undefined'&&map}catch(e){}if(m&&q('.map-btns')&&q('.mapcard')&&typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{pasang(m)}catch(e){console.warn('pub-rute',e)}}},600);
const WR={terlambat:'#dc2626',perhatian:'#eab308',berjalan:'#16a34a',selesai:'#2563eb'};
function pasang(m){
 const b=document.createElement('button');b.className='mbtn';b.id='rute';b.title='Rencana kunjungan lapangan';b.setAttribute('aria-label','Rencana kunjungan lapangan');b.setAttribute('aria-pressed','false');b.innerHTML='<i class="bi bi-signpost-split"></i>';q('.map-btns').appendChild(b);
 const card=document.createElement('div');card.className='mtool rute';card.setAttribute('role','region');card.setAttribute('aria-label','Rencana kunjungan');q('.mapcard').appendChild(card);
 let g=null;
 const tutup=()=>{if(g){m.removeLayer(g);g=null}card.classList.remove('on');b.classList.remove('on');b.setAttribute('aria-pressed','false')};
 ['tour','ukur'].forEach(id=>{const o=q('#'+id);if(o)o.addEventListener('click',()=>{if(card.classList.contains('on'))tutup()})});
 addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
 const kec=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort();
 function form(){
  card.innerHTML=`<b style="cursor:default"><i class="bi bi-signpost-split"></i> Rencana kunjungan lapangan</b><small>Susun urutan kunjungan terdekat (maks. 10 titik).</small>
  <select id="rs" aria-label="Cakupan proyek"><option value="tl">Hanya yang terlambat</option><option value="tp" selected>Terlambat + perlu perhatian</option><option value="ak">Semua proyek yang belum selesai</option></select>
  <select id="rk" aria-label="Kecamatan"><option value="">Semua kecamatan</option>${kec.map(k=>`<option>${esc(k)}</option>`).join('')}</select>
  <label><input type="checkbox" id="rl"> Mulai dari lokasi saya</label><button class="go">Buat rute</button><div id="rh"></div>`;
  q('.go',card).onclick=buat}
 const dist=(a,c)=>m.distance([+a.lat,+a.lng],[+c.lat,+c.lng]);
 function buat(){
  const s=q('#rs',card).value,k=q('#rk',card).value;
  let L=D.filter(p=>+p.lat&&+p.lng&&p.progres<100&&(!k||p.kecamatan===k)&&(s==='ak'||st(p)==='terlambat'||(s==='tp'&&st(p)==='perhatian')));
  if(!L.length){q('#rh',card).innerHTML='<small>Tidak ada proyek yang cocok dengan pilihan ini.</small>';return}
  const sel=L.sort((a,c)=>dev(a)-dev(c)).slice(0,10);
  const susun=st0=>{let rest=sel.slice(),cur=st0,out=[];while(rest.length){let bi=0,bd=1e18;rest.forEach((p,i)=>{const d=cur?dist(cur,p):(i?1e18:0);if(d<bd){bd=d;bi=i}});cur=rest.splice(bi,1)[0];out.push(cur)}return out};
  const gambar=orde=>{
   if(g)m.removeLayer(g);g=L.layerGroup().addTo(m);let tot=0;
   orde.forEach((p,i)=>{if(i)tot+=dist(orde[i-1],p);L.marker([+p.lat,+p.lng],{icon:L.divIcon({className:'',iconSize:[0,0],html:`<div class="rmk" style="background:${WR[st(p)]}">${i+1}</div>`}),zIndexOffset:900,keyboard:false}).addTo(g)});
   if(orde.length>1)L.polyline(orde.map(p=>[+p.lat,+p.lng]),{color:'#1d4ed8',weight:4,opacity:.85,dashArray:'2 9',lineCap:'round'}).addTo(g);
   m.fitBounds(L.latLngBounds(orde.map(p=>[+p.lat,+p.lng])),{padding:[60,60],maxZoom:16});
   const fm=x=>x<1000?Math.round(x)+' m':(x/1000).toLocaleString('id-ID',{maximumFractionDigits:1})+' km';
   const last=orde[orde.length-1],mid=orde.slice(0,-1).map(p=>p.lat+','+p.lng).join('|');
   const url='https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+last.lat+','+last.lng+(mid?'&waypoints='+encodeURIComponent(mid):'');
   q('#rh',card).innerHTML=`<small>${orde.length} titik · ±${fm(tot)} (garis lurus antartitik; jarak jalan bisa lebih jauh)</small><ol>${orde.map((p,i)=>`<li data-i="${i}"><span class="rn" style="background:${WR[st(p)]}">${i+1}</span><span style="flex:1"><b style="cursor:pointer;font-size:.84rem">${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${p.progres}% (${(dev(p)>0?'+':'')+dev(p)}%)</small></span></li>`).join('')}</ol><div class="row2"><a href="${url}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> Buka di Google Maps</a><button type="button" id="rsl"><i class="bi bi-clipboard"></i> Salin daftar</button></div>`;
   q('#rh',card).querySelectorAll('li').forEach(li=>li.onclick=()=>{const p=orde[+li.dataset.i];m.flyTo([+p.lat,+p.lng],16,{duration:.6})});
   q('#rsl',card).onclick=async()=>{const t='Rencana kunjungan lapangan\n'+orde.map((p,i)=>`${i+1}. ${p.nama} (Kec. ${p.kecamatan}) — ${p.progres}%`).join('\n')+'\n'+url;try{await navigator.clipboard.writeText(t);q('#rsl',card).textContent='Tersalin ✓'}catch(e){q('#rsl',card).textContent='Gagal menyalin'}}};
  if(q('#rl',card).checked&&navigator.geolocation){q('#rh',card).innerHTML='<small>Mencari lokasi Anda…</small>';
   navigator.geolocation.getCurrentPosition(r=>{const me={lat:r.coords.latitude,lng:r.coords.longitude};gambar(susun(me))},()=>{q('#rh',card).innerHTML='<small>Izin lokasi ditolak; rute dimulai dari proyek paling tertinggal.</small>';setTimeout(()=>gambar(susun(null)),900)},{timeout:8000})}
  else gambar(susun(null))}
 b.onclick=()=>{if(card.classList.contains('on'))return tutup();['tour','ukur'].forEach(id=>{const o=q('#'+id);if(o&&o.classList.contains('on'))o.click()});form();card.classList.add('on');b.classList.add('on');b.setAttribute('aria-pressed','true')}
}
})();
