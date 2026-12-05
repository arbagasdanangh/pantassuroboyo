/* Pantas Suroboyo v3.22 — MESIN WAKTU: tayangan ulang progres seluruh proyek di peta berdasarkan riwayat */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{let m;try{m=typeof map!=='undefined'&&map}catch(e){}if(m&&q('.map-btns')&&q('.mapcard')&&typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{pasang(m)}catch(e){console.warn('pub-waktu',e)}}},800);
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const fd=ms=>new Date(ms).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const col=v=>v==null?'#94a3b8':v>=100?'#2563eb':`hsl(${Math.round(v*1.2)},75%,45%)`;
const at=(p,t)=>{let v=null;for(const r of (p.riwayat||[]))if(r&&r.t&&r.t<=t&&(v==null||r.t>=v.t))v=r;return v?v.p:null};
function pasang(m){
 const b=document.createElement('button');b.className='mbtn';b.id='waktu';b.title='Mesin Waktu — putar ulang perkembangan proyek';b.setAttribute('aria-label','Mesin Waktu');b.setAttribute('aria-pressed','false');b.innerHTML='<i class="bi bi-clock-history"></i>';q('.map-btns').appendChild(b);
 const card=document.createElement('div');card.className='mtool waktu';card.setAttribute('role','region');card.setAttribute('aria-label','Mesin Waktu');q('.mapcard').appendChild(card);
 m.createPane('waktu');m.getPane('waktu').style.zIndex=650;
 let g=null,M=[],S=[],i=0,timer=null,sp=1;
 const stop=()=>{clearInterval(timer);timer=null;const p=q('#wkp',card);if(p)p.textContent='▶'};
 const tutup=()=>{stop();if(g){m.removeLayer(g);g=null}card.classList.remove('on');b.classList.remove('on');b.setAttribute('aria-pressed','false')};
 setTimeout(()=>['tour','ukur','rute','siaga'].forEach(id=>{const o=q('#'+id);if(o)o.addEventListener('click',()=>{if(card.classList.contains('on'))tutup()})}),4000);
 addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
 function bangun(){
  const ts=D.flatMap(p=>(p.riwayat||[]).map(r=>r&&r.t)).filter(Boolean).sort();
  if(!ts.length||ts[0]===iso(new Date()))return false;
  const a=U(ts[0]),z=U(iso(new Date())),N=Math.min(90,Math.round((z-a)/864e5)+1);
  S=[];for(let k=0;k<N;k++){const ms=a+(z-a)*k/(N-1),t=new Date(ms).toISOString().slice(0,10);
   const vs=D.map(p=>at(p,t)).filter(v=>v!=null);S.push({ms,t,avg:vs.length?Math.round(vs.reduce((x,y)=>x+y,0)/vs.length):0,done:vs.filter(v=>v>=100).length,n:vs.length})}
  return true}
 function gambar(prev){
  const s=S[i];
  M.forEach(({p,c})=>{const v=at(p,s.t),w=prev==null?null:at(p,S[prev].t),naik=prev!=null&&v!=null&&w!=null&&v>w;
   c.setStyle({fillColor:col(v),fillOpacity:v==null?.25:.9,color:naik?'#f5b700':'#fff',weight:naik?4:2});c.setRadius(naik?15:v==null?5:10);c._v=v});
  q('.wk-d',card).innerHTML=`${fd(s.ms)}<small>${i+1}/${S.length}</small>`;
  q('#wkr',card).value=i;
  q('#wka',card).textContent=s.avg+'%';q('#wkn',card).textContent=s.n+'/'+D.length;q('#wkd',card).textContent=s.done;
  const x=S.length>1?i/(S.length-1)*300:0;q('#wkc',card).setAttribute('x1',x);q('#wkc',card).setAttribute('x2',x)}
 function maju(){const p=i;if(i>=S.length-1){stop();return}i++;gambar(p)}
 function main(){if(timer)return stop();if(i>=S.length-1){i=0;gambar(null)}q('#wkp',card).textContent='❚❚';timer=setInterval(maju,Math.round(450/sp))}
 function buka(){
  ['tour','ukur','rute','siaga'].forEach(id=>{const o=q('#'+id);if(o&&o.classList.contains('on'))o.click()});
  card.classList.add('on');b.classList.add('on');b.setAttribute('aria-pressed','true');
  if(!bangun()){card.innerHTML='<b style="cursor:default"><i class="bi bi-clock-history"></i> Mesin Waktu</b><small>Riwayat progres belum cukup untuk diputar ulang. Perbarui progres proyek secara berkala agar riwayat terbentuk.</small>';return}
  const pts=S.map((s,k)=>`${k/(S.length-1)*300},${50-s.avg*.46}`).join(' ');
  card.innerHTML=`<b style="cursor:default"><i class="bi bi-clock-history"></i> Mesin Waktu</b><div class="wk-d"></div>
  <div class="wk-c"><button id="wkp" aria-label="Putar atau jeda">▶</button><input id="wkr" type="range" min="0" max="${S.length-1}" value="0" aria-label="Geser waktu"><button class="sp" id="wks" aria-label="Kecepatan">1×</button><button class="sp" id="wkx" aria-label="Tutup">✕</button></div>
  <div class="wk-s"><div><small>Rata-rata progres</small><b id="wka">0%</b></div><div><small>Proyek tercatat</small><b id="wkn">0</b></div><div><small>Selesai</small><b id="wkd">0</b></div></div>
  <svg class="wk-g" viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#1d4ed8" stroke-width="2" vector-effect="non-scaling-stroke"/><line id="wkc" x1="0" x2="0" y1="0" y2="50" stroke="#f5b700" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
  <div class="wk-lg">0%<i></i>100%<span style="margin-left:6px">cincin emas = baru bergerak</span></div>`;
  if(g)m.removeLayer(g);g=L.layerGroup().addTo(m);
  M=D.filter(p=>+p.lat&&+p.lng).map(p=>{const c=L.circleMarker([+p.lat,+p.lng],{pane:'waktu',radius:10,weight:2,color:'#fff',fillOpacity:.9}).bindTooltip(()=>{const v=c._v;return `<b>${esc(p.nama)}</b><br>${v==null?'Belum tercatat':'Progres '+v+'%'}`},{direction:'top'}).addTo(g);return{p,c}});
  m.fitBounds(L.latLngBounds(M.map(x=>x.c.getLatLng())),{padding:[70,70],maxZoom:14});
  i=0;gambar(null);
  q('#wkp',card).onclick=main;q('#wkx',card).onclick=tutup;
  q('#wks',card).onclick=e=>{sp=sp===1?2:sp===2?4:1;e.target.textContent=sp+'×';if(timer){clearInterval(timer);timer=setInterval(maju,Math.round(450/sp))}};
  q('#wkr',card).oninput=e=>{stop();i=+e.target.value;gambar(null)};
  setTimeout(main,900)}
 b.onclick=()=>card.classList.contains('on')?tutup():buka();
 setInterval(()=>{const box=q('#plus');if(!box||q('.waktubtn',box))return;const e=document.createElement('button');e.className='btn waktubtn';e.innerHTML='<i class="bi bi-clock-history"></i> Mesin Waktu — putar ulang progres';e.onclick=()=>{tab('map');setTimeout(()=>{if(!card.classList.contains('on'))b.click()},350)};const a=q('.sgbtn',box)||q('.hsw',box)||q('.calbtn',box)||q('.pgrid',box);a?a.before(e):box.append(e)},1600);
}
})();
