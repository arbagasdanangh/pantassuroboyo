/* Admin v4.17: SERAH TERIMA (PHO/FHO) — daftar periksa 7 butir per proyek: uji fungsi, as-built, foto, laporan akhir, PHO, pemeliharaan, FHO.
   Menandai proyek 100% yang dokumennya belum lengkap. Hanya admin dalam wilayahnya; tidak tampil di situs publik. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const fd=s=>new Date(s+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
let B={},S={},BUKA='',FIL='siap';
async function muat(){try{const r=await api('/api/serah'),j=r.ok?await r.json():{butir:{},data:[]};B=j.butir||{};S={};(j.data||[]).forEach(x=>S[x.pid]=x)}catch(e){toast('Gagal memuat data serah terima.',1)}gambar()}
const jml=p=>Object.keys((S[String(p.id)]||{}).items||{}).filter(k=>k in B).length;
function gambar(){
 const N=Object.keys(B).length||7,P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan));
 const sel=p=>(+p.progres||0)>=100,dkt=p=>(+p.progres||0)>=90&&!sel(p);
 const masalah=P.filter(p=>sel(p)&&jml(p)<N).length;
 const F={siap:p=>sel(p),dekat:p=>dkt(p),semua:()=>true,lengkap:p=>jml(p)>=N};
 const L=P.filter(F[FIL]).sort((a,b)=>String(a.nama).localeCompare(b.nama));
 const chip=(k,l,c)=>`<button class="btn btn-sm ${FIL===k?'btn-primary':'btn-outline-secondary'}" data-f="${k}">${l} <b>${c}</b></button>`;
 q('#v-serah').innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Serah Terima (PHO/FHO)</div><div class="small text-muted mb-3">Daftar periksa serah terima per proyek. ${masalah?`<b class="text-danger">${masalah} proyek sudah 100% tetapi daftar periksanya belum lengkap.</b>`:'Semua proyek 100% sudah lengkap.'}</div>
 <div class="d-flex flex-wrap gap-2 mb-3">${chip('siap','Sudah 100%',P.filter(sel).length)}${chip('dekat','Mendekati (≥90%)',P.filter(dkt).length)}${chip('lengkap','Daftar lengkap',P.filter(F.lengkap).length)}${chip('semua','Semua',P.length)}</div>
 ${L.map(p=>{const id=String(p.id),n=jml(p),open=BUKA===id,it=(S[id]||{}).items||{};return `<div class="sr-p"><button class="sr-h" data-id="${esc(id)}" aria-expanded="${open}"><div class="flex-grow-1 text-start"><b>${esc(p.nama)}</b><div class="small text-muted">${esc(p.kecamatan||'')} · progres ${+p.progres||0}%</div></div><span class="badge text-bg-${n>=N?'success':sel(p)?'danger':'secondary'}">${n}/${N}</span><i class="bi bi-chevron-${open?'up':'down'}"></i></button>
 <div class="progress sr-bar" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${N}"><div class="progress-bar" style="width:${Math.round(n/N*100)}%"></div></div>
 ${open?`<div class="sr-c">${Object.entries(B).map(([k,l])=>`<label class="sr-i"><input type="checkbox" data-k="${esc(k)}" ${it[k]?'checked':''}><span>${esc(l)}${it[k]?`<span class="text-muted small"> — ${esc(fd(it[k].tgl))}, ${esc(it[k].oleh)}</span>`:''}</span></label>`).join('')}</div>`:''}</div>`}).join('')||'<div class="text-center text-muted py-4">Tidak ada proyek pada filter ini.</div>'}</div>`;
 const v=q('#v-serah');
 v.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FIL=b.dataset.f;gambar()});
 v.querySelectorAll('.sr-h').forEach(b=>b.onclick=()=>{BUKA=BUKA===b.dataset.id?'':b.dataset.id;gambar()});
 v.querySelectorAll('.sr-c input').forEach(c=>c.onchange=async()=>{const p=P.find(x=>String(x.id)===BUKA);if(!p)return;c.disabled=true;
  try{const r=await api('/api/serah',{method:'PUT',body:JSON.stringify({pid:String(p.id),nama:p.nama,kecamatan:p.kecamatan,item:c.dataset.k,ok:c.checked})}),j=await r.json();
   if(!r.ok){toast(j.error||'Gagal menyimpan.',1);c.checked=!c.checked;c.disabled=false;return}
   S[String(p.id)]=j.data;gambar()}catch(e){toast('Gagal terhubung ke server.',1);c.checked=!c.checked;c.disabled=false}});
}
window.loadSerah=()=>{if(q('#v-serah'))muat()};
})();
