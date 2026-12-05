/* Pantas Suroboyo v3.23 — SIMULASI BADAI: hujan, petir, dan genangan di atas peta berdasarkan kesiapan drainase & rumah pompa */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{let m;try{m=typeof map!=='undefined'&&map}catch(e){}if(m&&q('.map-btns')&&q('.mapcard')&&typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{pasang(m)}catch(e){console.warn('pub-badai',e)}}},900);
const IN={ringan:{n:'Ringan',mm:20,dr:140,dk:.12,lg:0},lebat:{n:'Lebat',mm:50,dr:280,dk:.28,lg:0},ekstrem:{n:'Ekstrem',mm:100,dr:460,dk:.42,lg:1}};
const DUR=30,JAM=3,AMB=60;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sk=p=>window.skorProyek?window.skorProyek(p).s/100:p.progres/100;
const eff=p=>p.progres>=100?1:.6*p.progres/100+.4*sk(p);
function wilayah(){
 const G={};D.filter(p=>+p.lat&&+p.lng).forEach(p=>{const k=p.kecamatan||'-';(G[k]=G[k]||[]).push(p)});
 return Object.entries(G).map(([k,L])=>{const pump=L.filter(p=>/pompa/i.test(p.jenis)&&p.progres>=100).length;const e=L.reduce((a,p)=>a+eff(p),0)/L.length;
  return{k,L,lat:L.reduce((a,p)=>a+ +p.lat,0)/L.length,lng:L.reduce((a,p)=>a+ +p.lng,0)/L.length,e,pump,cap:15+60*e+12*pump,w:0,mx:0,ever:false}})}
/* suara hujan & guntur (opsional) */
let AC=null,GN=null,MUTE=false;
function audio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;GN=AC.createGain();GN.gain.value=0;s.connect(f);f.connect(GN);GN.connect(AC.destination);s.start()}if(AC.state==='suspended')AC.resume()}catch(e){}}
const vol=v=>{try{GN&&GN.gain.setTargetAtTime(MUTE?0:v,AC.currentTime,.4)}catch(e){}};
function guntur(){if(MUTE)return;try{const n=AC.sampleRate*2.2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=180;const g=AC.createGain();g.gain.value=.9;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}catch(e){}}
function pasang(m){
 const b=document.createElement('button');b.className='mbtn';b.id='badai';b.title='Simulasi Badai';b.setAttribute('aria-label','Simulasi Badai');b.setAttribute('aria-pressed','false');b.innerHTML='<i class="bi bi-cloud-rain-heavy-fill"></i>';q('.map-btns').appendChild(b);
 const card=document.createElement('div');card.className='mtool badai';card.setAttribute('role','region');card.setAttribute('aria-label','Simulasi Badai');q('.mapcard').appendChild(card);
 let S=null,cv=null,cx=null,K=[],hudT=0;
 const OTH=['tour','ukur','rute','siaga','waktu'];
 setTimeout(()=>OTH.forEach(id=>{const o=q('#'+id);if(o)o.addEventListener('click',()=>{if(S)tutup()})}),4500);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&S)tutup()});
 function tutup(){if(S){cancelAnimationFrame(S.raf);S=null}vol(0);if(cv){cv.remove();cv=null}card.classList.remove('on');b.classList.remove('on');b.setAttribute('aria-pressed','false')}
 function ukuran(){const c=m.getContainer(),r=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r);cv.style.width=w+'px';cv.style.height=h+'px'}cx.setTransform(r,0,0,r,0,0);return[w,h]}
 const hujanNow=()=>{const I=IN[S.k].mm,f=S.t/DUR;return f<.7?I*(.35+.65*Math.sin(Math.PI*f/.7)):0};
 function langkah(dt,rain){K.forEach(x=>{x.w=Math.max(0,x.w+(rain-x.cap)*dt*JAM/DUR);x.mx=Math.max(x.mx,x.w);if(x.w>=AMB)x.ever=true})}
 function gambar(dt,rain){
  const[w,h]=ukuran(),I=IN[S.k],ratio=Math.min(1,rain/I.mm);cx.clearRect(0,0,w,h);
  S.dk+=((rain>0?I.dk*(.5+.5*ratio):I.dk*.35*(S.t<DUR?1:0))-S.dk)*Math.min(1,dt*2);
  cx.fillStyle=`rgba(4,10,30,${S.dk})`;cx.fillRect(0,0,w,h);
  const z=m.getZoom(),lat0=m.getCenter().lat,mpp=40075016.686*Math.cos(lat0*Math.PI/180)/Math.pow(2,z+8);
  S.ang+=dt*2.2;
  K.forEach(x=>{const p=m.latLngToContainerPoint([x.lat,x.lng]),lv=x.w/AMB,r=Math.max(34,1600/mpp);
   if(lv>.02){const a=Math.min(.7,.08+lv*.5),g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,lv>=1?`rgba(37,99,235,${a})`:`rgba(56,189,248,${a})`);g.addColorStop(1,'rgba(56,189,248,0)');cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,r,0,7);cx.fill();
    if(lv>=1&&!reduce){cx.lineWidth=2;for(let k=0;k<3;k++){const ph=((S.t*.6+k/3)%1);cx.strokeStyle=`rgba(147,197,253,${.55*(1-ph)})`;cx.beginPath();cx.arc(p.x,p.y,ph*r*.8,0,7);cx.stroke()}}}
   cx.font='700 12px sans-serif';cx.textAlign='center';cx.shadowColor='#000';cx.shadowBlur=4;cx.fillStyle='#fff';cx.fillText(x.k,p.x,p.y-r*.18);cx.font='800 15px sans-serif';cx.fillStyle=lv>=1?'#fca5a5':lv>.5?'#fde68a':'#bbf7d0';cx.fillText(Math.round(lv*100)+'%',p.x,p.y+6);cx.shadowBlur=0;
   x.L.filter(q2=>/pompa/i.test(q2.jenis)).forEach(pp=>{const c=m.latLngToContainerPoint([+pp.lat,+pp.lng]);cx.setLineDash([]);
    if(pp.progres>=100){cx.strokeStyle='#22c55e';cx.lineWidth=3;cx.setLineDash([7,5]);cx.beginPath();cx.arc(c.x,c.y,14,S.ang,S.ang+Math.PI*1.6);cx.stroke();cx.setLineDash([]);cx.fillStyle='#22c55e';cx.beginPath();cx.arc(c.x,c.y,4,0,7);cx.fill()}
    else{const bl=lv>=1?(Math.sin(S.t*8)>0):false;cx.strokeStyle=bl?'#ef4444':'#94a3b8';cx.lineWidth=2.5;cx.beginPath();cx.arc(c.x,c.y,13,0,7);cx.stroke();cx.beginPath();cx.moveTo(c.x-5,c.y-5);cx.lineTo(c.x+5,c.y+5);cx.moveTo(c.x+5,c.y-5);cx.lineTo(c.x-5,c.y+5);cx.stroke()}})});
  if(!reduce){const n=Math.floor(I.dr*ratio);cx.strokeStyle='rgba(190,215,255,.55)';cx.lineWidth=1.3;cx.beginPath();
   for(let i=0;i<n;i++){const d=S.dr[i];d.y+=d.v*dt*60;d.x-=d.v*dt*14;if(d.y>h+20||d.x<-20){d.y=-20;d.x=Math.random()*(w+80)}cx.moveTo(d.x,d.y);cx.lineTo(d.x+3,d.y-d.l)}cx.stroke();
   if(I.lg&&rain>0&&Math.random()<dt*.35){S.fl=1;guntur()}
   if(S.fl>.02){cx.fillStyle=`rgba(255,255,255,${S.fl*.55})`;cx.fillRect(0,0,w,h);S.fl*=.88}}
 }
 function hud(){
  const r=hujanNow(),R=K.slice().sort((a,c)=>c.w-a.w),tg=K.filter(x=>x.w>=AMB).length,pm=K.reduce((a,x)=>a+x.pump,0);
  q('#bdt',card).style.width=(S.t/DUR*100)+'%';q('#bdm',card).textContent=`Menit ${Math.floor(S.t/DUR*JAM*60)} / ${JAM*60}`;
  q('#bdr',card).textContent=Math.round(r)+' mm/jam';q('#bdg',card).textContent=tg;q('#bdp',card).textContent=pm;
  q('#bdl',card).innerHTML=R.slice(0,5).map(x=>{const v=Math.min(150,x.w/AMB*100),c=v>=100?'#dc2626':v>=60?'#f97316':'#38bdf8';return`<div><span>${esc(x.k)}</span><span class="b"><i style="width:${Math.min(100,v)}%;background:${c}"></i></span><span>${Math.round(v)}%</span></div>`}).join('')}
 function akhir(){
  const bad=K.filter(x=>x.ever).sort((a,c)=>c.mx-a.mx),aman=K.length-bad.length;vol(0);
  let h=bad.length?`<b>${bad.length} dari ${K.length} kecamatan tergenang</b> pada hujan ${IN[S.k].n.toLowerCase()} (${IN[S.k].mm} mm/jam selama ±2 jam); ${aman} bertahan.`:`<b>Semua kecamatan bertahan</b> pada hujan ${IN[S.k].n.toLowerCase()}.`;
  if(bad[0]){const w=bad[0].L.filter(p=>p.progres<100).sort((a,c)=>sk(a)-sk(c))[0];h+=`<br>Terparah: <b>Kec. ${esc(bad[0].k)}</b> (puncak ${Math.round(bad[0].mx/AMB*100)}% ambang).${w?` Prioritaskan <b>${esc(w.nama)}</b> (progres ${w.progres}%).`:''}`}
  h+='<br><small>Simulasi heuristik untuk prioritisasi, bukan prakiraan banjir.</small>';q('#bdh',card).innerHTML=h;S.hasil=h.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'');q('#bdgo',card).textContent='↻ Ulangi'}
 function frame(ts){if(!S)return;const dt=Math.min(.05,(ts-S.last)/1000);S.last=ts;let rain=hujanNow();
  if(S.run){S.t=Math.min(DUR,S.t+dt*(reduce?3:1));rain=hujanNow();langkah(dt,rain);vol(.05+.17*Math.min(1,rain/IN[S.k].mm));if(S.t>=DUR){S.run=false;akhir()}}
  gambar(dt,rain);hudT+=dt;if(hudT>.2){hudT=0;hud()}S.raf=requestAnimationFrame(frame)}
 function mulai(k){
  audio();K=wilayah();if(!K.length)return;
  if(S)cancelAnimationFrame(S.raf);
  S={k,t:0,run:true,dk:0,fl:0,ang:0,last:performance.now(),dr:Array.from({length:480},()=>({x:Math.random()*1400,y:Math.random()*900,l:10+Math.random()*12,v:6+Math.random()*5})),hasil:''};
  card.querySelectorAll('.bd-i button').forEach(bt=>bt.classList.toggle('on',bt.dataset.k===k));q('#bdh',card).innerHTML='';q('#bdgo',card).textContent='❚❚ Jeda';
  m.fitBounds(L.latLngBounds(K.map(x=>[x.lat,x.lng])),{padding:[70,70],maxZoom:13});S.raf=requestAnimationFrame(frame)}
 function buka(){
  OTH.forEach(id=>{const o=q('#'+id);if(o&&o.classList.contains('on'))o.click()});
  if(!cv){cv=document.createElement('canvas');cv.className='bd-cv';cv.setAttribute('aria-hidden','true');m.getContainer().appendChild(cv);cx=cv.getContext('2d')}
  card.classList.add('on');b.classList.add('on');b.setAttribute('aria-pressed','true');
  card.innerHTML=`<div class="bd-h"><i class="bi bi-cloud-lightning-rain-fill"></i><b>Simulasi Badai</b><button class="bd-ic" id="bdm2" aria-label="Suara">${MUTE?'🔇':'🔊'}</button><button class="bd-ic" id="bdx" aria-label="Tutup">✕</button></div>
  <div class="bd-i">${Object.entries(IN).map(([k,v])=>`<button data-k="${k}">${v.n}<small>${v.mm} mm/jam</small></button>`).join('')}</div>
  <div class="bd-t"><i id="bdt"></i></div><small id="bdm">Menit 0 / ${JAM*60}</small>
  <div class="bd-s"><div><small>Curah hujan</small><b id="bdr">0</b></div><div><small>Tergenang</small><b id="bdg">0</b></div><div><small>Pompa aktif</small><b id="bdp">0</b></div></div>
  <div class="bd-l" id="bdl"></div><div class="bd-r" id="bdh"></div>
  <div class="bd-a"><button class="pr" id="bdgo">❚❚ Jeda</button><button id="bdcp">Salin hasil</button></div>`;
  card.querySelectorAll('.bd-i button').forEach(bt=>bt.onclick=()=>mulai(bt.dataset.k));
  q('#bdx',card).onclick=tutup;
  q('#bdm2',card).onclick=e=>{MUTE=!MUTE;e.target.textContent=MUTE?'🔇':'🔊';if(MUTE)vol(0)};
  q('#bdgo',card).onclick=()=>{if(!S)return;if(S.t>=DUR||!S.run&&S.t>=DUR){mulai(S.k);return}S.run=!S.run;q('#bdgo',card).textContent=S.run?'❚❚ Jeda':'▶ Lanjut';if(!S.run)vol(0)};
  q('#bdcp',card).onclick=async()=>{if(!S||!S.hasil)return;try{await navigator.clipboard.writeText('SIMULASI BADAI — Pantas Suroboyo\n'+S.hasil+'\n'+location.origin+location.pathname);q('#bdcp',card).textContent='Tersalin ✓'}catch(e){}};
  mulai('lebat')}
 b.onclick=()=>S?tutup():buka();
 setInterval(()=>{const box=q('#plus');if(!box||q('.bdbtn',box))return;const e=document.createElement('button');e.className='bdbtn';e.innerHTML='⛈️ Simulasi Badai<small>Saksikan kota diguyur hujan ekstrem — pompa mana yang bekerja?</small>';e.onclick=()=>{tab('map');setTimeout(()=>{if(!S)b.click()},350)};const a=q('.waktubtn',box)||q('.sgbtn',box)||q('.hsw',box)||q('.pgrid',box);a?a.before(e):box.append(e)},1700);
}
})();
