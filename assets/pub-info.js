/* Pantas Suroboyo v3.40 — PENGUMUMAN RESMI
   Spanduk di puncak halaman untuk info darurat / imbauan dari admin (api/info.js). Bisa ditutup per pengumuman. */
(()=>{
const LV={darurat:['DARURAT','bi-exclamation-octagon-fill',3],waspada:['WASPADA','bi-exclamation-triangle-fill',2],info:['INFO','bi-info-circle-fill',1]};
let I=[],host=null;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const tutup=()=>{try{return JSON.parse(ls('pantas-info-x')||'[]')}catch(e){return[]}};
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
const esc2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function gambar(){
 const x=tutup(),sk=ls('pantas-kec')||'';
 const L=I.filter(i=>!x.includes(i.id)).sort((a,b)=>LV[b.level][2]-LV[a.level][2]||((b.kecamatan===sk)-(a.kecamatan===sk))||(a.t<b.t?1:-1));
 if(!host){const h=document.querySelector('header.top');if(!h)return;host=document.createElement('div');host.className='inf-w';h.after(host)}
 host.innerHTML=L.slice(0,3).map(i=>{const [l,ic]=LV[i.level];
  return `<div class="inf ${i.level}" role="${i.level==='info'?'status':'alert'}"><i class="bi ${ic}"></i><div class="inf-b"><b>${esc2(l)}${i.kecamatan?' · Kec. '+esc2(i.kecamatan):''}: ${esc2(i.judul)}</b>${i.isi?`<span>${esc2(i.isi)}</span>`:''}<small>Diumumkan ${esc2(wkt(i.t))} WIB · berlaku s.d. ${esc2(wkt(i.sampai))}</small></div><button type="button" data-id="${esc2(i.id)}" aria-label="Tutup pengumuman">✕</button></div>`}).join('')+(L.length>3?`<div class="inf-m">+${L.length-3} pengumuman lain</div>`:'');
 host.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{const a=tutup();a.push(b.dataset.id);ls('pantas-info-x',JSON.stringify(a.slice(-50)));gambar()})}
async function ambil(){try{const r=await fetch('/api/info');if(r.ok){I=await r.json();const ids=new Set(I.map(i=>i.id));ls('pantas-info-x',JSON.stringify(tutup().filter(k=>ids.has(k))));gambar()}}catch(e){}}
ambil();setInterval(ambil,5*60e3);
})();
