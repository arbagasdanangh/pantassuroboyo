/* Pantas Suroboyo v4.5 — INFOGRAFIS KOTA
   Membuat poster PNG 1080×1350 (siap WhatsApp/Instagram) dari data terkini: progres rata-rata vs rencana, jumlah per status,
   nilai kontrak, dan peringkat kecamatan. Dibagikan lewat menu bagikan perangkat atau diunduh. Dibuat di perangkat (canvas). */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const W=1080,H=1350;
const cv=n=>{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||null};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
function bulat(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function potong(x,t,mx){if(x.measureText(t).width<=mx)return t;while(t.length>1&&x.measureText(t+'…').width>mx)t=t.slice(0,-1);return t+'…'}
function gambar(){
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const dk=cv('--t-dk')||'#0a2463',md=cv('--t-md')||'#1d4ed8',lt=cv('--t-lt')||'#38bdf8';
 const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,dk);g.addColorStop(1,md);x.fillStyle=g;x.fillRect(0,0,W,H);
 const rg=x.createRadialGradient(W,0,40,W,0,700);rg.addColorStop(0,lt+'aa');rg.addColorStop(1,'transparent');x.fillStyle=rg;x.fillRect(0,0,W,H);
 const A=D,n=A.length,prog=Math.round(avg(A.map(p=>+p.progres||0))),ren=Math.round(avg(A.map(p=>+p.rencana||0)));
 const cnt={};['selesai','berjalan','perhatian','terlambat'].forEach(k=>cnt[k]=A.filter(p=>st(p)===k).length);
 const nilai=A.reduce((s,p)=>s+(+p.nilai||0),0);
 x.textBaseline='alphabetic';x.fillStyle='#ffffffcc';x.font='700 30px sans-serif';x.fillText('PEMERINTAH KOTA SURABAYA',70,100);
 x.fillStyle='#fff';x.font='800 68px sans-serif';x.fillText('Progres Rumah Pompa',70,190);x.fillText('& Drainase',70,265);
 x.fillStyle='#ffffffb0';x.font='500 30px sans-serif';x.fillText(new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),70,318);
 /* cincin progres */
 const cx=270,cy=560,r=150;x.lineWidth=36;x.lineCap='round';x.strokeStyle='#ffffff30';x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();
 x.strokeStyle='#f5b700';x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*prog/100);x.stroke();
 x.strokeStyle='#ffffff';x.lineWidth=6;x.beginPath();const a=-Math.PI/2+Math.PI*2*ren/100;x.moveTo(cx+Math.cos(a)*(r-26),cy+Math.sin(a)*(r-26));x.lineTo(cx+Math.cos(a)*(r+26),cy+Math.sin(a)*(r+26));x.stroke();
 x.fillStyle='#fff';x.textAlign='center';x.font='900 100px sans-serif';x.fillText(prog+'%',cx,cy+34);x.font='600 23px sans-serif';x.fillStyle='#ffffffcc';x.fillText('rata-rata progres',cx,cy+74);x.textAlign='left';
 x.fillStyle='#fff';x.font='700 34px sans-serif';x.fillText('Rencana: '+ren+'%',500,500);
 const dv=prog-ren;x.fillStyle=dv<0?'#fecaca':'#bbf7d0';x.fillText('Selisih: '+(dv>0?'+':'')+dv+'%',500,550);
 x.fillStyle='#ffffffcc';x.font='500 30px sans-serif';x.fillText(n+' proyek',500,605);x.fillText('Nilai kontrak '+(typeof rp==='function'?rp(nilai):nilai),500,650);
 /* status */
 const S=[['Selesai',cnt.selesai,'#60a5fa'],['Berjalan',cnt.berjalan,'#4ade80'],['Perhatian',cnt.perhatian,'#fbbf24'],['Terlambat',cnt.terlambat,'#f87171']];
 S.forEach((s,i)=>{const bx=70+i*240,by=770,bw=220,bh=150;bulat(x,bx,by,bw,bh,28);x.fillStyle='#ffffff1c';x.fill();x.fillStyle=s[2];bulat(x,bx+20,by+22,10,50,5);x.fill();
  x.fillStyle='#fff';x.font='900 66px sans-serif';x.fillText(String(s[1]),bx+44,by+75);x.font='600 26px sans-serif';x.fillStyle='#ffffffcc';x.fillText(s[0],bx+24,by+122)});
 /* kecamatan */
 x.fillStyle='#fff';x.font='800 38px sans-serif';x.fillText('Kecamatan teratas (rata-rata progres)',70,1005);
 const K={};A.forEach(p=>(K[p.kecamatan]=K[p.kecamatan]||[]).push(+p.progres||0));
 const R=Object.entries(K).map(([k,v])=>[k,avg(v),v.length]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 R.forEach((r,i)=>{const y=1045+i*50;x.fillStyle='#ffffffdd';x.font='600 27px sans-serif';x.fillText(potong(x,r[0],300),70,y+28);
  bulat(x,390,y+6,520,26,13);x.fillStyle='#ffffff26';x.fill();bulat(x,390,y+6,Math.max(26,520*r[1]/100),26,13);x.fillStyle='#f5b700';x.fill();
  x.fillStyle='#fff';x.font='800 27px sans-serif';x.textAlign='right';x.fillText(Math.round(r[1])+'%',1010,y+28);x.textAlign='left'});
 x.fillStyle='#ffffff99';x.font='500 24px sans-serif';x.fillText('Pantas Suroboyo · data diperbarui '+new Date().toLocaleDateString('id-ID'),70,1318);
 return c}
let dlg,cvs;
const blob=c=>new Promise(ok=>c.toBlob(ok,'image/png'));
function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp ig-dlg';dlg.setAttribute('aria-label','Infografis kota');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML='<div class="ig-h"><b><i class="bi bi-image-fill"></i> Infografis Kota</b><button type="button" class="ig-x" aria-label="Tutup">✕</button></div><div class="ig-b"><div class="ig-pv"></div><div class="ig-a"><button type="button" class="ig-s">Bagikan</button><button type="button" class="ig-d">Unduh PNG</button></div><p class="ig-n">Poster dibuat di perangkat Anda dari data terbaru.</p></div>';
 q('.ig-x',dlg).onclick=()=>dlg.close();
 cvs=gambar();cvs.className='ig-cv';cvs.setAttribute('role','img');cvs.setAttribute('aria-label','Pratinjau infografis progres proyek Surabaya');q('.ig-pv',dlg).appendChild(cvs);
 q('.ig-d',dlg).onclick=async()=>{const b=await blob(cvs),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='infografis-pantas-suroboyo.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 q('.ig-s',dlg).onclick=async()=>{const b=await blob(cvs),f=new File([b],'infografis-pantas-suroboyo.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Progres Rumah Pompa & Drainase Surabaya'});return}}catch(e){if(e&&e.name==='AbortError')return}
  q('.ig-d',dlg).click()};
 if(!dlg.open)dlg.showModal()}
function tile(){
 const box=q('#plus');if(!box||!ok()||q('.igbtn',box))return;
 const b=document.createElement('button');b.type='button';b.className='igbtn';b.innerHTML='<i class="bi bi-image-fill"></i><span><b>Infografis Kota</b><small>Poster PNG untuk dibagikan</small></span>';b.onclick=buka;box.append(b)}
setInterval(()=>{try{tile()}catch(e){}},1500);
window.PANTAS_INFOGRAFIS={buka,gambar};
})();
