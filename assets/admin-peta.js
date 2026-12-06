/* Admin v4.14: PETA OPERASIONAL — semua proyek wilayah admin di satu peta: warna = status, cincin merah = lapangan terhambat/berhenti
   (laporan terbaru ≤ 7 hari), titik oranye = laporan warga yang belum selesai. Ketuk penanda untuk ringkasan dan tombol buka form proyek. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const jf=async u=>{try{const r=await api(u);return r.ok?await r.json():[]}catch(e){return []}};
const WARNA={berjalan:'#2563eb',perhatian:'#d97706',terlambat:'#dc2626',selesai:'#16a34a'};
let peta=null,grup=null,tampil={proyek:true,lapangan:true,warga:true},data=null;
function ringkas(p,lp){
 return `<div class="pt-pop"><b>${esc(p.nama)}</b><div class="small text-muted">${esc(p.kecamatan||'')} · ${esc(p.jenis||'')}</div>
 <div class="small">Progres <b>${+p.progres||0}%</b> (rencana ${+p.rencana||0}%) · ${esc(LBL[st(p)]||'')}</div>
 ${lp?`<div class="small">Lapangan ${esc(lp.tgl)}: <b>${esc(lp.kondisi)}</b>${lp.kendala?' — '+esc(lp.kendala):''}</div>`:''}
 <button type="button" class="btn btn-sm btn-primary mt-1 pt-buka" data-id="${esc(String(p.id))}">Buka proyek</button></div>`;
}
function gambar(){
 if(!peta||!data)return;
 grup.clearLayers();const pts=[];
 const lim=new Date(Date.now()-7*864e5).toLocaleDateString('sv'),last={};
 data.lp.forEach(x=>{if(x.tgl>=lim&&(!last[x.pid]||x.tgl>last[x.pid].tgl||(x.tgl===last[x.pid].tgl&&x.dibuat>last[x.pid].dibuat)))last[x.pid]=x});
 if(tampil.proyek)data.P.forEach(p=>{
  if(!isFinite(+p.lat)||!isFinite(+p.lng))return;const ll=[+p.lat,+p.lng],lp=last[String(p.id)],mas=lp&&lp.kondisi!=='lancar';pts.push(ll);
  if(tampil.lapangan&&mas)L.circleMarker(ll,{radius:15,color:'#dc2626',weight:3,fill:false,dashArray:'4 3'}).addTo(grup);
  L.circleMarker(ll,{radius:9,color:'#fff',weight:2,fillColor:WARNA[st(p)]||'#64748b',fillOpacity:.95}).bindPopup(ringkas(p,lp)).addTo(grup);
 });
 if(tampil.warga)data.W.forEach(w=>{if(!isFinite(+w.lat)||!isFinite(+w.lng))return;
  L.circleMarker([+w.lat,+w.lng],{radius:5,color:'#fff',weight:1,fillColor:'#f97316',fillOpacity:.95}).bindPopup(`<b>${esc(w.jenis||'Laporan warga')}</b><div class="small">${esc(w.kecamatan||'')} · ${esc(w.status||'')}</div><div class="small">${esc(String(w.uraian||'').slice(0,160))}</div>`).addTo(grup);pts.push([+w.lat,+w.lng])});
 if(pts.length&&!gambar.f){peta.fitBounds(pts,{padding:[30,30],maxZoom:15});gambar.f=1}
 q('#ptN').textContent=`${data.P.length} proyek · ${data.W.length} laporan warga aktif`;
}
function bangun(){
 const el=q('#v-peta');
 el.innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Peta Operasional</div><div class="small text-muted mb-2">Warna penanda = status proyek. Cincin merah putus-putus = lapangan terhambat/berhenti (7 hari). Titik oranye = laporan warga belum selesai.</div>
 <div class="d-flex flex-wrap gap-3 small mb-2 align-items-center"><label><input type="checkbox" data-l="proyek" checked> Proyek</label><label><input type="checkbox" data-l="lapangan" checked> Kondisi lapangan</label><label><input type="checkbox" data-l="warga" checked> Laporan warga</label><span class="ms-auto text-muted" id="ptN"></span></div>
 <div class="d-flex flex-wrap gap-3 small mb-2">${Object.keys(WARNA).map(k=>`<span><i class="pt-dot" style="background:${WARNA[k]}"></i> ${esc(LBL[k])}</span>`).join('')}</div>
 <div id="ptMap" class="pt-map" role="region" aria-label="Peta operasional"></div></div>`;
 el.querySelectorAll('[data-l]').forEach(c=>c.onchange=()=>{tampil[c.dataset.l]=c.checked;gambar()});
 if(typeof L==='undefined'||!L.map){q('#ptMap').innerHTML='<div class="p-4 text-center text-muted">Pustaka peta tidak dapat dimuat. Periksa koneksi internet.</div>';return false}
 peta=L.map('ptMap',{maxZoom:19}).setView([-7.2575,112.7521],12);
 L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap · © CARTO',maxZoom:19}).addTo(peta);
 grup=L.layerGroup().addTo(peta);
 peta.on('popupopen',e=>{const b=e.popup.getElement()&&e.popup.getElement().querySelector('.pt-buka');if(b)b.onclick=()=>{const p=data.P.find(x=>String(x.id)===b.dataset.id);if(p){peta.closePopup();try{openForm(p)}catch(x){}}}});
 return true;
}
window.loadPeta=async()=>{
 const el=q('#v-peta');if(!el)return;
 if(!peta&&!bangun())return;
 const [lp,wg]=await Promise.all([jf('/api/lapangan'),jf('/api/laporan')]);
 data={P:(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan)),
  lp:(lp||[]).filter(x=>dalam(x.kecamatan)),
  W:(wg||[]).filter(w=>dalam(w.kecamatan||'')&&w.status!=='selesai'&&w.status!=='ditolak')};
 gambar();setTimeout(()=>peta.invalidateSize(),150);
};
})();
