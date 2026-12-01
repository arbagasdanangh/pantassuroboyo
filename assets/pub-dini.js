/* Pantas Suroboyo v3.29 — PERINGATAN DINI HUJAN: banner otomatis di Beranda dari prakiraan cuaca 3 hari × kesiapan proyek per kecamatan */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const sk=p=>window.skorProyek?window.skorProyek(p).s/100:p.progres/100;
const eff=p=>p.progres>=100?1:.6*p.progres/100+.4*sk(p);
const risk=(R,e)=>Math.round(100*Math.min(1,R/80)*(.2+.8*(1-e)));
const LV=r=>r>=75?['Bahaya',3]:r>=50?['Siaga',2]:r>=25?['Waspada',1]:['Aman',0];
const HARI=['hari ini','besok','lusa'];
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
let done=false;
function wil(){const G={};D.filter(p=>+p.lat&&+p.lng).forEach(p=>{const k=p.kecamatan||'-';(G[k]=G[k]||[]).push(p)});
 return Object.entries(G).map(([k,L])=>({k,lat:L.reduce((a,p)=>a+ +p.lat,0)/L.length,lng:L.reduce((a,p)=>a+ +p.lng,0)/L.length,e:L.reduce((a,p)=>a+eff(p),0)/L.length}))}
async function cuaca(K){
 try{const c=JSON.parse(sessionStorage.getItem('pantas-dini')||'null');if(c&&Date.now()-c.t<6e5&&c.n===K.length)return c.v}catch(e){}
 const u=`https://api.open-meteo.com/v1/forecast?latitude=${K.map(x=>x.lat.toFixed(4)).join(',')}&longitude=${K.map(x=>x.lng.toFixed(4)).join(',')}&daily=precipitation_sum&timezone=Asia%2FJakarta&forecast_days=3`;
 const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json(),A=Array.isArray(j)?j:[j];
 const v=A.map(o=>(o.daily.precipitation_sum||[0,0,0]).map(x=>Math.round(x||0)));
 try{sessionStorage.setItem('pantas-dini',JSON.stringify({t:Date.now(),n:K.length,v}))}catch(e){}return v}
async function jalan(){
 if(done)return;done=true;
 const box=q('#plus');if(!box||q('.dini',box))return;
 const x=+ls('pantas-dini-x')||0;if(Date.now()-x<6*36e5)return;
 const K=wil();if(!K.length)return;
 let V;try{V=await cuaca(K)}catch(e){return}
 const R=K.map((k,i)=>{const d=V[i]||[0,0,0],m=Math.max(...d),di=d.indexOf(m);return{k:k.k,mm:m,hari:HARI[di]||'',risk:risk(m,k.e)}}).sort((a,b)=>b.risk-a.risk);
 const top=R[0],[lb,lv]=LV(top.risk),pk=R.slice().sort((a,b)=>b.mm-a.mm)[0];
 const bhy=R.filter(r=>r.risk>=50),kec=ls('pantas-kec'),mine=kec&&R.find(r=>r.k===kec);
 const el=document.createElement('section');el.className='dini l'+lv;el.setAttribute('role','status');
 const ic=lv?'cloud-lightning-rain-fill':'cloud-sun-fill';
 const judul=lv>=3?'Peringatan dini: potensi genangan tinggi':lv===2?'Peringatan dini: siaga hujan':lv===1?'Waspada hujan':'Prakiraan 3 hari: kondisi aman';
 const isi=lv?`Hujan hingga <b style="display:inline">${pk.mm} mm</b> diperkirakan ${pk.hari} (${pk.k}). ${bhy.length?bhy.length+' kecamatan berisiko tinggi: '+bhy.slice(0,3).map(r=>r.k+' ('+r.risk+')').join(', ')+(bhy.length>3?', dll.':'.'):'Tidak ada kecamatan berisiko tinggi, tetap pantau saluran.'}`:'Tidak ada hujan lebat diperkirakan dalam 3 hari ke depan.';
 el.innerHTML=`<i class="bi bi-${ic}"></i><div class="t"><b>${judul}</b><span>${isi}</span>${mine&&lv?`<span class="my">Kecamatan Anda, ${esc(mine.k)}: ${LV(mine.risk)[0]} (skor ${mine.risk})${mine.mm?' · hujan '+mine.mm+' mm '+mine.hari:''}</span>`:''}</div><div class="da">${lv?'<button class="go">Lihat di peta</button>':''}<button class="x" aria-label="Tutup peringatan">✕</button></div>`;
 box.prepend(el);
 const g=q('.go',el);if(g)g.onclick=()=>{tab('map');setTimeout(()=>{const b=q('#siaga');if(b&&!b.classList.contains('on'))b.click()},400)};
 q('.x',el).onclick=()=>{ls('pantas-dini-x',String(Date.now()));el.remove()}}
const iv=setInterval(()=>{if(typeof D!=='undefined'&&D&&D.length&&q('#plus')){clearInterval(iv);setTimeout(()=>{jalan().catch(()=>{})},1800)}},700);
})();
