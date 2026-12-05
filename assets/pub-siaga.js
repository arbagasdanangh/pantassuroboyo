/* Pantas Suroboyo v3.21 — SIAGA HUJAN: kesiapan kota menghadapi hujan = prakiraan cuaca nyata × progres proyek drainase & rumah pompa */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{let m;try{m=typeof map!=='undefined'&&map}catch(e){}if(m&&q('.map-btns')&&q('.mapcard')&&typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{pasang(m)}catch(e){console.warn('pub-siaga',e)}}},700);
const LV=r=>r>=75?['Bahaya','#dc2626']:r>=50?['Siaga','#f97316']:r>=25?['Waspada','#eab308']:['Aman','#16a34a'];
const sk=p=>window.skorProyek?window.skorProyek(p).s/100:p.progres/100;
const eff=p=>p.progres>=100?1:.6*p.progres/100+.4*sk(p);
const risk=(R,e)=>Math.round(100*Math.min(1,R/80)*(.2+.8*(1-e)));
function wilayah(){
 const G={};D.filter(p=>+p.lat&&+p.lng).forEach(p=>{const k=p.kecamatan||'-';(G[k]=G[k]||[]).push(p)});
 return Object.entries(G).map(([k,L])=>({k,L,lat:L.reduce((a,p)=>a+ +p.lat,0)/L.length,lng:L.reduce((a,p)=>a+ +p.lng,0)/L.length,e:L.reduce((a,p)=>a+eff(p),0)/L.length,r0:null}))}
let CACHE=null;
async function ambilHujan(K){
 if(CACHE&&Date.now()-CACHE.t<6e5)return CACHE.v;
 const u=`https://api.open-meteo.com/v1/forecast?latitude=${K.map(x=>x.lat.toFixed(4)).join(',')}&longitude=${K.map(x=>x.lng.toFixed(4)).join(',')}&daily=precipitation_sum&timezone=Asia%2FJakarta&forecast_days=3`;
 const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json(),A=Array.isArray(j)?j:[j];
 const v=A.map(o=>Math.round(Math.max(...(o.daily.precipitation_sum||[0]).map(x=>x||0))));CACHE={t:Date.now(),v};return v}
function pasang(m){
 const b=document.createElement('button');b.className='mbtn';b.id='siaga';b.title='Siaga Hujan — kesiapan hadapi hujan';b.setAttribute('aria-label','Siaga Hujan');b.setAttribute('aria-pressed','false');b.innerHTML='<i class="bi bi-cloud-lightning-rain"></i>';q('.map-btns').appendChild(b);
 const card=document.createElement('div');card.className='mtool siaga';card.setAttribute('role','region');card.setAttribute('aria-label','Siaga Hujan');q('.mapcard').appendChild(card);
 m.createPane('siaga');m.getPane('siaga').style.zIndex=360;
 let g=null,K=[],scen=null,ok=true,pick=null;
 const R=x=>scen==null?(x.r0??0):scen;
 const tutup=()=>{if(g){m.removeLayer(g);g=null}card.classList.remove('on');b.classList.remove('on');b.setAttribute('aria-pressed','false')};
 setTimeout(()=>['tour','ukur','rute'].forEach(id=>{const o=q('#'+id);if(o)o.addEventListener('click',()=>{if(card.classList.contains('on'))tutup()})}),3500);
 addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
 function peta(rows){
  if(g)m.removeLayer(g);g=L.layerGroup().addTo(m);
  rows.forEach(({x,risk:r})=>{const[l,c]=LV(r);
   L.circle([x.lat,x.lng],{pane:'siaga',radius:1300+r*13,color:c,weight:2,fillColor:c,fillOpacity:.26,interactive:false}).addTo(g);
   L.marker([x.lat,x.lng],{icon:L.divIcon({className:'',iconSize:[0,0],html:`<div class="sg-l${r>=75?' p':''}" style="background:${c}">${r}<small>${R(x)} mm</small></div>`}),keyboard:false,zIndexOffset:800}).on('click',()=>{pick=x.k;ui();m.flyTo([x.lat,x.lng],14,{duration:.6})}).addTo(g)})}
 function detail(rows){
  const r=rows.find(z=>z.x.k===pick);if(!r)return'';const x=r.x,[l]=LV(r.risk);
  const pump=x.L.filter(p=>/pompa/i.test(p.jenis)),dr=x.L.filter(p=>!/pompa/i.test(p.jenis));
  const w=x.L.filter(p=>p.progres<100).sort((a,b)=>sk(a)-sk(b))[0];
  const rek=r.risk>=50?(w?`Prioritaskan <b>${esc(w.nama)}</b> (progres ${w.progres}%) dan siapkan pompa mobile serta pengecekan saluran sebelum hujan.`:'Siapkan pompa mobile dan pengecekan saluran.'):r.risk>=25?'Pantau saluran dan rumah pompa; pastikan petugas siaga.':'Kondisi aman untuk skenario ini.';
  return`<b style="cursor:default">Kec. ${esc(x.k)} — ${l} (${r.risk})</b>Hujan ${R(x)} mm/hari · kesiapan ${Math.round(x.e*100)}%<br>Rumah pompa selesai ${pump.filter(p=>p.progres>=100).length}/${pump.length} · drainase selesai ${dr.filter(p=>p.progres>=100).length}/${dr.length}<br>${rek}`}
 function ui(){
  const rows=K.map(x=>({x,risk:risk(R(x),x.e)})).sort((a,c)=>c.risk-a.risk);
  const tot=Math.round(K.reduce((a,x)=>a+x.e,0)/K.length*100),sg=rows.filter(z=>z.risk>=50).length,mx=Math.max(...K.map(R));
  const ch=[[null,'Prakiraan'],[25,'25 mm'],[50,'50 mm'],[100,'100 mm'],[150,'150 mm']];
  card.innerHTML=`<b style="cursor:default"><i class="bi bi-cloud-lightning-rain"></i> Siaga Hujan</b><small>${scen==null?'Prakiraan 3 hari (Open-Meteo)':'Simulasi hujan '+scen+' mm/hari'}${ok?'':' · data cuaca tidak tersedia'}</small>
  <div class="sgc">${ch.map(([v,t])=>`<button data-v="${v}" class="${scen===v?'on':''}">${t}</button>`).join('')}</div>
  <div class="sgs"><div><small>Kesiapan kota</small><b>${tot}%</b></div><div><small>Kec. ≥ Siaga</small><b>${sg}</b></div><div><small>Hujan puncak</small><b>${mx} mm</b></div></div>
  <div class="sgl">${rows.slice(0,6).map(({x,risk:r})=>{const[l,c]=LV(r);return`<button class="r ${pick===x.k?'on':''}" data-k="${esc(x.k)}"><span class="sgb" style="background:${c}">${r}</span><span><b>${esc(x.k)}</b><small>${l} · ${R(x)} mm · kesiapan ${Math.round(x.e*100)}%</small></span></button>`}).join('')}</div>
  <div id="sgd">${detail(rows)}</div><div class="row2"><button id="sgcp">Salin briefing</button><button id="sgx">Tutup</button></div>`;
  card.querySelectorAll('.sgc button').forEach(bt=>bt.onclick=()=>{scen=bt.dataset.v==='null'?null:+bt.dataset.v;ui()});
  card.querySelectorAll('.sgl .r').forEach(bt=>bt.onclick=()=>{pick=bt.dataset.k;const x=K.find(z=>z.k===pick);ui();m.flyTo([x.lat,x.lng],14,{duration:.6})});
  q('#sgx',card).onclick=tutup;
  q('#sgcp',card).onclick=async()=>{const t=`*BRIEFING SIAGA HUJAN*\n_${scen==null?'Prakiraan 3 hari':'Simulasi '+scen+' mm/hari'} · Pantas Suroboyo_\nKesiapan kota ${tot}% · ${sg} kecamatan berstatus Siaga/Bahaya\n\n`+rows.slice(0,5).map(({x,risk:r},i)=>`${i+1}. Kec. ${x.k}: ${LV(r)[0]} (${r}), hujan ${R(x)} mm, kesiapan ${Math.round(x.e*100)}%`).join('\n')+`\n\n${location.origin}${location.pathname}`;try{await navigator.clipboard.writeText(t);q('#sgcp',card).textContent='Tersalin ✓'}catch(e){q('#sgcp',card).textContent='Gagal menyalin'}};
  peta(rows)}
 async function buka(){
  ['tour','ukur','rute'].forEach(id=>{const o=q('#'+id);if(o&&o.classList.contains('on'))o.click()});
  K=wilayah();if(!K.length)return;card.classList.add('on');b.classList.add('on');b.setAttribute('aria-pressed','true');
  card.innerHTML='<b style="cursor:default">Siaga Hujan</b><small>Mengambil prakiraan cuaca…</small>';
  try{const v=await ambilHujan(K);K.forEach((x,i)=>x.r0=v[i]??0);ok=true}catch(e){ok=false;if(scen==null)scen=50}
  pick=null;ui();m.fitBounds(L.latLngBounds(K.map(x=>[x.lat,x.lng])),{padding:[70,70],maxZoom:13})}
 b.onclick=()=>card.classList.contains('on')?tutup():buka();
 setInterval(()=>{const box=q('#plus');if(!box||q('.sgbtn',box))return;const e=document.createElement('button');e.className='btn sgbtn';e.innerHTML='<i class="bi bi-cloud-lightning-rain"></i> Siaga Hujan — kesiapan kota';e.onclick=()=>{tab('map');setTimeout(()=>{if(!card.classList.contains('on'))b.click()},350)};const a=q('.hsw',box)||q('.mdk',box)||q('.calbtn',box)||q('.pgrid',box);a?a.before(e):box.append(e)},1500);
}
})();
