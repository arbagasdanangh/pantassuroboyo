/* Pantas Suroboyo v3.27 — MODE AR LAPANGAN: arahkan kamera, proyek di sekitar muncul melayang sesuai arah & jarak (GPS + kompas + kamera). Tanpa sensor: mode simulasi (geser untuk memutar). */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const R=Math.PI/180,EM=6371000;
const brg=(a,b,c,d)=>{const y=Math.sin((d-b)*R)*Math.cos(c*R),x=Math.cos(a*R)*Math.sin(c*R)-Math.sin(a*R)*Math.cos(c*R)*Math.cos((d-b)*R);return(Math.atan2(y,x)/R+360)%360};
const jar=(a,b,c,d)=>{const dl=(c-a)*R,dn=(d-b)*R,h=Math.sin(dl/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin(dn/2)**2;return 2*EM*Math.asin(Math.sqrt(h))};
const da=(a,b)=>((a-b+540)%360)-180;
const fj=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1).replace('.',',')+' km';
const COL={selesai:'#2563eb',berjalan:'#16a34a',perhatian:'#eab308',terlambat:'#dc2626'};
const ARAH=['Utara','Timur Laut','Timur','Tenggara','Selatan','Barat Daya','Barat','Barat Laut'];
const arah=h=>ARAH[Math.round(h/45)%8];
const comp=(a,b,g)=>{a*=R;b*=R;g*=R;const cA=Math.cos(a),sA=Math.sin(a),sB=Math.sin(b),cB=Math.cos(b),cG=Math.cos(g),sG=Math.sin(g);const rA=-cA*sG-sA*sB*cG,rB=-sA*sG+cA*sB*cG;let h=Math.atan2(rA,rB);if(h<0)h+=2*Math.PI;return h/R};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
let S=null;
async function buka(){
 if(S)return;
 let izin=true;
 try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function')izin=(await DeviceOrientationEvent.requestPermission())==='granted'}catch(e){izin=false}
 const el=document.createElement('div');el.className='ar';el.setAttribute('role','dialog');el.setAttribute('aria-label','Mode AR Lapangan');
 el.innerHTML='<div class="ar-bg"></div><video playsinline muted autoplay></video><div class="ar-hz"></div><div class="ar-lb"></div><canvas class="ar-rd" width="220" height="220"></canvas><div class="ar-top"><div><b>🧭 Mode AR Lapangan</b><small id="ars">Menyiapkan sensor…</small></div><button id="arm" aria-label="Mode simulasi" title="Mode simulasi (geser untuk memutar)">⟲</button><button id="arx" aria-label="Tutup">✕</button></div><div class="ar-cd" id="arc"></div><div class="ar-bot"><div class="ar-ch">'+[500,1000,2000,5000].map(r=>`<button data-r="${r}" class="${r===2000?'on':''}">${r<1000?r+' m':r/1000+' km'}</button>`).join('')+'</div><div class="ar-in" id="ari"></div></div>';
 document.body.appendChild(el);document.body.classList.add('ar-on');
 const lb=q('.ar-lb',el),vid=q('video',el),rd=q('.ar-rd',el).getContext('2d'),hz=q('.ar-hz',el);
 S={el,h:0,hs:false,pitch:90,lat:null,lng:null,acc:null,rad:2000,sim:!izin,sel:null,stream:null,raf:0,watch:null,gps:false,t0:Date.now()};
 const cen=()=>{const L=D.filter(p=>+p.lat&&+p.lng);return[L.reduce((a,p)=>a+ +p.lat,0)/L.length,L.reduce((a,p)=>a+ +p.lng,0)/L.length]};
 S.L=D.filter(p=>+p.lat&&+p.lng).map(p=>{const e=document.createElement('div');e.className='ar-l';e.style.borderColor=COL[st(p)];e.innerHTML=`<b>${esc(p.nama)}</b><small></small><i><u style="width:${p.progres}%"></u></i>`;e.onclick=()=>pilih(p);lb.appendChild(e);return{p,e,sm:q('small',e),d:0,b:0,ds:''}});
 /* kamera */
 try{S.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});vid.srcObject=S.stream}catch(e){vid.style.display='none'}
 /* lokasi */
 if(navigator.geolocation)S.watch=navigator.geolocation.watchPosition(p=>{S.lat=p.coords.latitude;S.lng=p.coords.longitude;S.acc=p.coords.accuracy;S.gps=true},()=>{},{enableHighAccuracy:true,maximumAge:2000});
 /* arah */
 const onO=e=>{let h=null;if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null&&e.beta!=null)h=comp(e.alpha,e.beta,e.gamma);if(e.beta!=null)S.pitch+=((e.beta)-S.pitch)*.25;if(h!=null&&!S.sim){S.h=S.hs?(S.h+da(h,S.h)*.2+360)%360:h;S.hs=true}};
 addEventListener('deviceorientationabsolute',onO,true);addEventListener('deviceorientation',onO,true);S.onO=onO;
 /* geser = putar (mode simulasi) */
 let px=null,py=null;const pd=e=>{px=e.clientX;py=e.clientY},pm=e=>{if(px==null||!S||!S.sim)return;S.h=(S.h-(e.clientX-px)/(el.clientWidth/62)+360)%360;S.pitch=Math.max(60,Math.min(120,S.pitch+(e.clientY-py)/(el.clientHeight/46)*-1));px=e.clientX;py=e.clientY},pu=()=>{px=null};
 el.addEventListener('pointerdown',pd);el.addEventListener('pointermove',pm);addEventListener('pointerup',pu);S.pu=pu;
 const kd=e=>{if(e.key==='Escape')tutup();else if(e.key==='ArrowLeft'){S.sim=true;S.h=(S.h-5+360)%360}else if(e.key==='ArrowRight'){S.sim=true;S.h=(S.h+5)%360}};addEventListener('keydown',kd);S.kd=kd;
 q('#arx',el).onclick=tutup;q('#arm',el).onclick=()=>{S.sim=!S.sim;q('#arm',el).style.background=S.sim?'#f5b700':'';q('#arm',el).style.color=S.sim?'#1b1400':''};
 el.querySelectorAll('.ar-ch button').forEach(b=>b.onclick=()=>{S.rad=+b.dataset.r;el.querySelectorAll('.ar-ch button').forEach(x=>x.classList.toggle('on',x===b))});
 function pilih(p){S.sel=p;const c=q('#arc',el),o=S.L.find(x=>x.p===p),t=(p.tahap||[]).find(x=>x.s<100),sk=window.skorProyek?window.skorProyek(p):null;
  c.innerHTML=`<b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${esc(p.jenis||'')} · ${fj(o.d)} ke arah ${arah(o.b)}</small><div class="bar"><i style="width:${p.progres}%"></i></div><small style="margin-top:6px">Progres ${p.progres}% (rencana ${p.rencana??'-'}%) · ${esc(LBL[st(p)])}${t?' · Tahap: '+esc(t.k):''}${sk?' · Skor '+sk.s+' ('+sk.l+')':''}</small><div class="a"><button class="s" id="arr">Rute</button><button class="s" id="arc2">Tutup</button><button class="p" id="ard">Detail</button></div>`;c.classList.add('on');
  q('#ard',c).onclick=()=>{tutup();go(p)};q('#arc2',c).onclick=()=>{c.classList.remove('on');S.sel=null};q('#arr',c).onclick=()=>open(`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving`,'_blank','noopener')}
 function frame(){
  if(!S)return;const W=el.clientWidth,H=el.clientHeight,pxH=W/62,pxV=H/46;
  if(!S.hs&&!S.sim&&Date.now()-S.t0>2200)S.sim=true;
  let lat=S.lat,lng=S.lng;if(lat==null){[lat,lng]=cen()}
  const hzY=H/2+(S.pitch-90)*pxV;hz.style.transform=`translateY(${hzY}px)`;
  S.L.forEach(o=>{o.d=jar(lat,lng,+o.p.lat,+o.p.lng);o.b=brg(lat,lng,+o.p.lat,+o.p.lng)});
  const placed=[];let n=0,near=null;
  S.L.slice().sort((a,b)=>a.d-b.d).forEach(o=>{
   if(o.d>S.rad){o.e.style.display='none';return}
   n++;if(!near)near=o;const diff=da(o.b,S.h);if(Math.abs(diff)>36){o.e.style.display='none';return}
   const t=Math.min(1,o.d/S.rad),sc=.74+.36*(1-t),w=150*sc,h=62*sc,x=W/2+diff*pxH;let y=hzY+(1-t)*120-36;
   for(let k=0;k<6;k++){if(placed.some(r=>Math.abs(r.x-x)<(r.w+w)/2&&Math.abs(r.y-y)<(r.h+h)/2))y-=h+8;else break}
   y=Math.max(110,Math.min(H-190,y));placed.push({x,y,w,h});
   const ds=fj(o.d);if(ds!==o.ds){o.ds=ds;o.sm.textContent=`${ds} · ${o.p.progres}% · ${LBL[st(o.p)]}`}
   o.e.style.display='block';o.e.style.opacity=.78+.22*(1-t);o.e.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${sc})`});
  /* radar */
  const C=110;rd.clearRect(0,0,220,220);rd.save();rd.translate(C,C);rd.fillStyle='#ffffff14';rd.beginPath();rd.moveTo(0,0);rd.arc(0,0,C-4,(-90-31)*R,(-90+31)*R);rd.closePath();rd.fill();
  rd.strokeStyle='#ffffff33';rd.beginPath();rd.arc(0,0,(C-4)/2,0,7);rd.stroke();
  S.L.forEach(o=>{if(o.d>S.rad)return;const a=(o.b-S.h-90)*R,r=o.d/S.rad*(C-8);rd.fillStyle=COL[st(o.p)];rd.beginPath();rd.arc(Math.cos(a)*r,Math.sin(a)*r,o===near?7:5,0,7);rd.fill();if(o===near){rd.strokeStyle='#fff';rd.lineWidth=2;rd.stroke()}});
  rd.fillStyle='#fff';rd.beginPath();rd.arc(0,0,5,0,7);rd.fill();rd.restore();
  q('#ars',el).textContent=`${arah(S.h)} ${Math.round(S.h)}° · ${S.gps?'GPS ±'+Math.round(S.acc||0)+' m':'lokasi simulasi (pusat proyek)'}${S.sim?' · simulasi: geser layar untuk memutar':''}`;
  q('#ari',el).innerHTML=n?`<b>${n}</b> proyek dalam radius ${S.rad<1000?S.rad+' m':S.rad/1000+' km'}${near?` · terdekat: <b>${esc(near.p.nama)}</b> <small>${fj(near.d)}, arah ${arah(near.b)}</small>`:''}`:'Tidak ada proyek dalam radius ini. Perbesar radius.';
  S.raf=requestAnimationFrame(frame)}
 S.raf=requestAnimationFrame(frame)}
function tutup(){if(!S)return;cancelAnimationFrame(S.raf);if(S.watch!=null&&navigator.geolocation)navigator.geolocation.clearWatch(S.watch);if(S.stream)S.stream.getTracks().forEach(t=>t.stop());removeEventListener('deviceorientationabsolute',S.onO,true);removeEventListener('deviceorientation',S.onO,true);removeEventListener('pointerup',S.pu);removeEventListener('keydown',S.kd);S.el.remove();document.body.classList.remove('ar-on');S=null}
setInterval(()=>{const box=q('#plus');if(!box||q('.arbtn',box)||typeof D==='undefined'||!D||!D.length)return;
 const b=document.createElement('button');b.className='arbtn';b.innerHTML='🧭 Mode AR Lapangan<small>Arahkan kamera HP — proyek di sekitar muncul melayang</small>';b.onclick=buka;
 const a=q('.demobtn',box)||q('.bdbtn',box)||q('.pgrid',box);a?a.before(b):box.append(b)},1900);
})();
