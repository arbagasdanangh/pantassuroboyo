/* Admin v3.38: status operasional rumah pompa */
(()=>{
const q=s=>document.querySelector(s);
const ST={aktif:'Beroperasi',siaga:'Siaga',gangguan:'Gangguan',mati:'Mati'},CL={aktif:'success',siaga:'primary',gangguan:'warning',mati:'danger'};
let P={};
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
function gambar(){
 const L=D.filter(p=>p.jenis==='Rumah Pompa'&&p.progres>=100&&(typeof inScope!=='function'||inScope(p)));
 q('#pml').innerHTML=L.length?L.map(p=>{const o=P[p.id]||{};
  return `<div class="border rounded-3 p-2 mb-2" data-id="${p.id}"><div class="d-flex flex-wrap align-items-center gap-2"><b class="me-auto">${esc(p.nama)}</b><small class="text-muted">Kec. ${esc(p.kecamatan)}</small>${o.s?`<span class="badge text-bg-${CL[o.s]}">${ST[o.s]}</span>`:'<span class="badge text-bg-secondary">Belum dilaporkan</span>'}</div>
  <div class="row g-2 mt-1"><div class="col-sm-3"><select class="form-select form-select-sm pm-s" aria-label="Status">${Object.entries(ST).map(([k,l])=>`<option value="${k}" ${k===o.s?'selected':''}>${l}</option>`).join('')}</select></div>
  <div class="col-sm-7"><input class="form-control form-control-sm pm-k" maxlength="160" placeholder="Keterangan (mis. pompa 2 diperbaiki, genset siap)" value="${esc(o.k||'')}" aria-label="Keterangan"></div>
  <div class="col-sm-2"><button class="btn btn-sm btn-primary w-100 pm-b">Simpan</button></div></div>${o.t?`<div class="small text-muted mt-1">Diperbarui ${esc(wkt(o.t))}</div>`:''}</div>`}).join(''):'<div class="text-muted text-center py-4">Belum ada rumah pompa selesai di wilayah Anda. Status baru bisa diisi setelah progres 100%.</div>';
 q('#pml').querySelectorAll('[data-id]').forEach(c=>c.querySelector('.pm-b').onclick=async e=>{const b=e.currentTarget;b.disabled=true;
  try{const r=await api('/api/pompa',{method:'PUT',body:JSON.stringify({id:+c.dataset.id,s:c.querySelector('.pm-s').value,k:c.querySelector('.pm-k').value})}),j=await r.json();
   if(r.ok){P[c.dataset.id]=j.data;toast('Status pompa tersimpan.');gambar()}else toast(j.error||'Gagal menyimpan',1)}catch(x){toast('Gagal terhubung ke server.',1)}b.disabled=false})}
window.loadPompa=async()=>{try{P=await (await fetch('/api/pompa')).json()}catch(e){toast('Gagal memuat status pompa.',1)}gambar()};
})();
