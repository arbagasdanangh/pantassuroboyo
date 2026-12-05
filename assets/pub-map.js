/* Pantas Suroboyo v3.15 — fitur peta: Zona Risiko, Tur Proyek, Pengukur Jarak */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{let m;try{m=typeof map!=='undefined'&&map}catch(e){}if(m&&q('.map-btns')&&q('.mapcard')){clearInterval(iv);try{pasang(m)}catch(e){console.warn('pub-map',e)}}},500);
function pasang(m){
 const bt=(id,ic,t)=>{const b=document.createElement('button');b.className='mbtn';b.id=id;b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed','false');b.innerHTML=`<i class="bi bi-${ic}"></i>`;q('.map-btns').appendChild(b);return b};
 const set=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};
 const card=document.createElement('div');card.className='mtool';card.setAttribute('role','region');q('.mapcard').appendChild(card);
 const P=()=>D.filter(p=>+p.lat&&+p.lng);
 /* 1. Zona risiko: pendar merah/kuning di sekitar proyek bermasalah */
 m.createPane('risk');const rp=m.getPane('risk');rp.style.zIndex=350;rp.classList.add('risk-pane');
 let rg=null;const br=bt('risk','fire','Zona risiko (proyek terlambat & perlu perhatian)');
 br.onclick=()=>{if(rg){m.removeLayer(rg);rg=null;set(br,false);return}
  rg=L.layerGroup().addTo(m);let n=0;
  P().forEach(p=>{const s=st(p);if(s!=='terlambat'&&s!=='perhatian')return;n++;const k=Math.min(Math.abs(Math.min(dev(p),0)),40);
   L.circle([+p.lat,+p.lng],{pane:'risk',radius:350+k*14,stroke:false,fillColor:s==='terlambat'?'#dc2626':'#eab308',fillOpacity:s==='terlambat'?.55:.4,interactive:false}).addTo(rg)});
  set(br,true);if(!n&&typeof toast==='function')toast('Tidak ada proyek terlambat atau perlu perhatian.')};
 /* 2. Tur proyek otomatis */
 let tur=null;const bp=bt('tour','play-circle','Tur proyek otomatis');
 const rank={terlambat:0,perhatian:1,berjalan:2,selesai:3};
 function hentiTur(){if(!tur)return;clearTimeout(tur.t);tur.mk&&m.removeLayer(tur.mk);tur=null;if(card.dataset.m==='tur'){card.classList.remove('on');card.dataset.m=''}set(bp,false)}
 function layarTur(){const T=tur;if(!T)return;const p=T.L[T.i];clearTimeout(T.t);
  card.dataset.m='tur';card.classList.add('on');
  card.innerHTML=`<b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${esc(LBL[st(p)])} · ${T.i+1}/${T.L.length}</small><div class="bar"><i style="width:${p.progres}%"></i></div><div class="row"><span>Progres ${p.progres}% (rencana ${p.rencana??'-'}%)</span><button class="c" data-a="p" aria-label="Sebelumnya">‹</button><button class="c" data-a="pl" aria-label="Jeda atau putar">${T.on?'❚❚':'▶'}</button><button class="c" data-a="n" aria-label="Berikutnya">›</button><button class="c" data-a="x" aria-label="Akhiri tur">✕</button></div>`;
  T.mk&&m.removeLayer(T.mk);T.mk=L.marker([+p.lat,+p.lng],{icon:L.divIcon({className:'',html:'<div class="tour-pulse"></div>',iconSize:[0,0]}),interactive:false,keyboard:false}).addTo(m);
  m.flyTo([+p.lat,+p.lng],16,{duration:1.4});
  if(T.on)T.t=setTimeout(()=>{T.i=(T.i+1)%T.L.length;layarTur()},5500)}
 card.onclick=e=>{const a=e.target.closest('[data-a]'),b=e.target.closest('b');
  if(b&&tur){show(tur.L[tur.i]);return}
  if(!a)return;const k=a.dataset.a;
  if(card.dataset.m==='ukur'){if(k==='u'){U.pts.pop();gUkur()}else if(k==='c'){U.pts=[];gUkur()}else if(k==='x')stopUkur();return}
  if(!tur)return;
  if(k==='x')hentiTur();else{if(k==='pl')tur.on=!tur.on;else tur.i=(tur.i+(k==='n'?1:tur.L.length-1))%tur.L.length;layarTur()}};
 bp.onclick=()=>{if(tur)return hentiTur();stopUkur();
  const L=P().slice().sort((a,b)=>rank[st(a)]-rank[st(b)]||dev(a)-dev(b));if(!L.length)return;
  tur={L,i:0,on:true,t:0,mk:null};set(bp,true);layarTur()};
 m.on('dragstart',()=>{if(tur&&tur.on){tur.on=false;clearTimeout(tur.t);layarTur()}});
 /* 3. Pengukur jarak */
 let U=null;const bu=bt('ukur','rulers','Ukur jarak');
 const fm=x=>x<1000?Math.round(x)+' m':(x/1000).toLocaleString('id-ID',{maximumFractionDigits:2})+' km';
 function gUkur(){if(!U)return;U.g.clearLayers();const pts=U.pts;let d=0;
  pts.forEach((c,i)=>{L.circleMarker(c,{radius:5,color:'#fff',weight:2,fillColor:'#1d4ed8',fillOpacity:1,interactive:false}).addTo(U.g);if(i)d+=m.distance(pts[i-1],c)});
  if(pts.length>1)L.polyline(pts,{color:'#1d4ed8',weight:4,dashArray:'8 7',interactive:false}).addTo(U.g);
  card.dataset.m='ukur';card.classList.add('on');
  card.innerHTML=`<b style="cursor:default">Ukur jarak: ${pts.length>1?fm(d):'—'}</b><small>${pts.length?pts.length+' titik':'Ketuk peta untuk menandai titik'}</small><div class="row" style="margin-top:6px"><span></span><button class="c" data-a="u" aria-label="Hapus titik terakhir">↶</button><button class="c" data-a="c" aria-label="Hapus semua titik">⟲</button><button class="c" data-a="x" aria-label="Tutup pengukur">✕</button></div>`}
 const klik=e=>{if(U){U.pts.push([e.latlng.lat,e.latlng.lng]);gUkur()}};
 function stopUkur(){if(!U)return;m.off('click',klik);m.removeLayer(U.g);m.getContainer().style.cursor='';U=null;if(card.dataset.m==='ukur'){card.classList.remove('on');card.dataset.m=''}set(bu,false)}
 bu.onclick=()=>{if(U)return stopUkur();hentiTur();U={pts:[],g:L.layerGroup().addTo(m)};m.on('click',klik);m.getContainer().style.cursor='crosshair';set(bu,true);gUkur()};
 addEventListener('keydown',e=>{if(e.key==='Escape'){hentiTur();stopUkur()}});
}
})();
