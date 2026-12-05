/* Pantas Suroboyo v3.18 — Deteksi proyek mandek (progres tidak bergerak) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iso=d=>d.toLocaleDateString('sv');
const U=s=>Date.parse(s+'T00:00:00Z');
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
/* tanggal terakhir progres benar-benar berubah */
function gerak(p){
 const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);
 if(R.length){let last=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)last=R[i].t;return last}
 return p.upd?String(p.upd).slice(0,10):null}
function hari(p){const g=gerak(p);if(!g)return null;return Math.floor((U(iso(new Date()))-U(g))/864e5)}
const daftar=n=>D.filter(p=>p.progres<100).map(p=>({p,h:hari(p)})).filter(x=>x.h!=null&&x.h>=n).sort((a,b)=>b.h-a.h);
let TH=30;
function widget(){
 const box=q('#plus');if(!box||typeof D==='undefined'||!D||!D.length)return;
 let el=q('.mdk',box);
 const sig=D.map(p=>p.id+':'+p.progres).join(',')+'|'+TH;
 if(el&&el.dataset.s===sig)return;
 const L=daftar(TH);
 if(!el){el=document.createElement('div');const a=q('.thw',box)||q('.calbtn',box)||q('.wgt',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
 el.dataset.s=sig;el.className='mdk'+(L.length?'':' ok');
 el.innerHTML=`<div class="h"><b><i class="bi bi-hourglass-split"></i> ${L.length?L.length+' proyek mandek':'Tidak ada proyek mandek'}</b><select aria-label="Batas hari mandek">${[14,30,60].map(n=>`<option value="${n}" ${n===TH?'selected':''}>≥ ${n} hari</option>`).join('')}</select></div>`+(L.length?L.slice(0,5).map(x=>`<button class="r" data-id="${x.p.id}"><span><b>${esc(x.p.nama)}</b><small>Kec. ${esc(x.p.kecamatan)} · progres ${x.p.progres}% · ${esc(LBL[st(x.p)])}</small></span><span class="d">${x.h} hari</span></button>`).join('')+(L.length>5?`<small>…dan ${L.length-5} lainnya.</small>`:''):'<small>Semua proyek aktif mencatat kemajuan dalam '+TH+' hari terakhir.</small>');
 q('select',el).onchange=e=>{TH=+e.target.value;widget()};
 el.querySelectorAll('.r').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)))}
function detail(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p||q('.mdk-d',d)||p.progres>=100)return;
 const h=hari(p);if(h==null||h<14)return;
 const e=document.createElement('div');e.className='mdk-d';
 e.innerHTML=`<i class="bi bi-hourglass-split"></i> <b>Progres tidak bergerak ${h} hari</b> (sejak ${new Date(U(gerak(p))).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}). Hubungi pelaksana untuk memastikan kendalanya.`;
 const a=q('.d-kv',d);if(a)a.before(e)}
setInterval(()=>{try{widget()}catch(x){}},1500);
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{detail()}catch(e){}},420);return r};
})();
