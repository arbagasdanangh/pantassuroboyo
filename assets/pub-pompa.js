/* Pantas Suroboyo v3.38 — STATUS OPERASIONAL RUMAH POMPA
   Rumah pompa yang sudah jadi: apakah beroperasi, siaga, gangguan, atau mati? Diisi admin (api/pompa.js).
   Kartu ringkasan di Beranda + panel status & riwayat di detail proyek. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ST={aktif:['Beroperasi','#16a34a','bi-lightning-charge-fill'],siaga:['Siaga','#2563eb','bi-pause-circle-fill'],gangguan:['Gangguan','#d97706','bi-exclamation-triangle-fill'],mati:['Mati','#dc2626','bi-power']};
let P={},ambilT=0,ambilIni=false;
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.5})},60)};
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
const lama=t=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(t))/6e4));return m<60?m+' mnt lalu':m<1440?Math.round(m/60)+' jam lalu':Math.round(m/1440)+' hari lalu'};
const pill=s=>{const [l,c,i]=ST[s]||ST.siaga;return `<span class="pm-p" style="background:${c}"><i class="bi ${i}"></i> ${esc(l)}</span>`};
async function ambil(){
 if(ambilIni||Date.now()-ambilT<60000)return;ambilIni=true;
 try{const r=await fetch('/api/pompa');if(r.ok)P=await r.json();ambilT=Date.now()}catch(e){}ambilIni=false}
const pompa=()=>D.filter(p=>p.jenis==='Rumah Pompa'&&p.progres>=100);

function kartu(){
 const box=q('#plus');if(!box||!ok())return;
 const L=pompa(),sig=L.map(p=>p.id+(P[p.id]?P[p.id].s+P[p.id].t:'')).join('|');
 let el=q('.pm',box);if(el&&el.dataset.s===sig)return;
 if(!L.length){el&&el.remove();return}
 if(!el){el=document.createElement('section');const a=q('.mdk',box)||q('.calbtn',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
 el.dataset.s=sig;el.className='pm';
 const n={aktif:0,siaga:0,gangguan:0,mati:0,tanpa:0};L.forEach(p=>{const s=P[p.id]&&P[p.id].s;s?n[s]++:n.tanpa++});
 const sorot=L.filter(p=>P[p.id]&&(P[p.id].s==='gangguan'||P[p.id].s==='mati')).sort((a,b)=>Date.parse(P[a.id].t)-Date.parse(P[b.id].t));
 el.innerHTML=`<h3><i class="bi bi-lightning-charge-fill"></i> Status Rumah Pompa</h3><div class="pm-s">${L.length} rumah pompa sudah selesai dibangun. Apakah semuanya beroperasi?</div>
 <div class="pm-g">${Object.keys(ST).map(k=>`<div style="--c:${ST[k][1]}"><b>${n[k]}</b><span>${ST[k][0]}</span></div>`).join('')}</div>
 ${n.tanpa?`<div class="pm-m">${n.tanpa} belum dilaporkan statusnya.</div>`:''}
 ${sorot.length?'<div class="pm-t">Perlu penanganan</div>'+sorot.map(p=>`<button type="button" data-id="${p.id}"><span><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)}${P[p.id].k?' · '+esc(P[p.id].k):''}</small></span><span class="r">${pill(P[p.id].s)}<small>${esc(lama(P[p.id].t))}</small></span></button>`).join(''):(n.aktif+n.siaga===L.length?'<div class="pm-ok"><i class="bi bi-check-circle-fill"></i> Semua rumah pompa siap beroperasi.</div>':'')}`;
 el.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)))}

function detail(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);
 if(!d||!p||p.jenis!=='Rumah Pompa'||q('.pm-d',d))return;
 const o=P[p.id],e=document.createElement('div');e.className='pm-d';
 if(p.progres<100&&!o)return;
 e.innerHTML=o?`<div class="pm-dh"><b><i class="bi bi-lightning-charge-fill"></i> Status operasional</b>${pill(o.s)}</div>${o.k?`<div class="pm-k">${esc(o.k)}</div>`:''}<div class="pm-m">Diperbarui ${esc(wkt(o.t))} WIB (${esc(lama(o.t))})</div>
  ${(o.r||[]).length>1?`<details><summary>Riwayat status (${o.r.length})</summary><ul>${o.r.map(r=>`<li>${pill(r.s)} <span>${esc(wkt(r.t))}${r.k?' — '+esc(r.k):''}</span></li>`).join('')}</ul></details>`:''}`
  :`<div class="pm-dh"><b><i class="bi bi-lightning-charge-fill"></i> Status operasional</b></div><div class="pm-m">Belum ada laporan status operasional untuk rumah pompa ini.</div>`;
 const a=q('.d-kv',d);if(a)a.before(e)}

const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);ambil().finally(()=>setTimeout(()=>{try{detail()}catch(e){}},430));return r};
setInterval(()=>{ambil().then(()=>kartu()).catch(()=>{})},1500);
})();
