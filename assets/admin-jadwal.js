/* Admin v3.39: jadwal pemeliharaan */
(()=>{
const q=s=>document.querySelector(s);
const JN={keruk:'Pengerukan saluran',perbaikan:'Perbaikan',uji:'Uji coba pompa',lain:'Lainnya'},SN={rencana:'Terjadwal',berlangsung:'Berlangsung',selesai:'Selesai',batal:'Dibatalkan'},SC={rencana:'primary',berlangsung:'warning',selesai:'success',batal:'secondary'};
let L=[],edit=null;
const fd=s=>{try{return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}catch(e){return s}};
const opt=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
function kecs(){const K=typeof kecList==='function'?kecList():[];const sc=typeof scope==='function'?scope():[];return sc.length?sc:K}
function form(){
 q('#jdf').innerHTML=`<form class="row g-2 mb-3" id="jdform"><div class="col-md-6"><label class="form-label small mb-0">Judul</label><input name="judul" class="form-control form-control-sm" maxlength="120" required placeholder="Pengerukan saluran Jl. Raya Darmo"></div>
 <div class="col-md-3"><label class="form-label small mb-0">Jenis</label><select name="jenis" class="form-select form-select-sm">${opt(JN)}</select></div>
 <div class="col-md-3"><label class="form-label small mb-0">Status</label><select name="status" class="form-select form-select-sm">${opt(SN)}</select></div>
 <div class="col-md-4"><label class="form-label small mb-0">Kecamatan</label><input name="kecamatan" class="form-control form-control-sm" list="jdk" required><datalist id="jdk">${kecs().map(k=>`<option value="${esc(k)}">`).join('')}</datalist></div>
 <div class="col-md-8"><label class="form-label small mb-0">Lokasi (opsional)</label><input name="lokasi" class="form-control form-control-sm" maxlength="160"></div>
 <div class="col-md-3"><label class="form-label small mb-0">Mulai</label><input name="tgl" type="date" class="form-control form-control-sm" required></div>
 <div class="col-md-3"><label class="form-label small mb-0">Selesai (opsional)</label><input name="tglSelesai" type="date" class="form-control form-control-sm"></div>
 <div class="col-md-6"><label class="form-label small mb-0">Catatan untuk warga (opsional)</label><input name="cat" class="form-control form-control-sm" maxlength="300" placeholder="Mohon tidak membuang sampah ke saluran"></div>
 <div class="col-12 d-flex gap-2"><button class="btn btn-sm btn-primary">${edit?'Simpan perubahan':'Tambah jadwal'}</button>${edit?'<button type="button" class="btn btn-sm btn-light" id="jdbatal">Batal</button>':''}</div></form>`;
 const f=q('#jdform');
 if(edit)Object.entries(edit).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v||''});
 const bt=q('#jdbatal');if(bt)bt.onclick=()=>{edit=null;form()};
 f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));if(edit)b.id=edit.id;
  try{const r=await api('/api/jadwal',{method:edit?'PUT':'POST',body:JSON.stringify(b)}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan',1);toast('Jadwal tersimpan.');edit=null;await muat()}catch(x){toast('Gagal terhubung ke server.',1)}}}
function daftar(){
 const sc=typeof scope==='function'?scope():[],X=L.filter(j=>!sc.length||sc.includes(j.kecamatan)).sort((a,b)=>a.tgl<b.tgl?1:-1);
 q('#jdl').innerHTML=X.length?X.map(j=>`<div class="d-flex flex-wrap align-items-center gap-2 border-bottom py-2" data-id="${esc(j.id)}"><div class="flex-grow-1"><b>${esc(j.judul)}</b><div class="small text-muted">${esc(JN[j.jenis]||'')} · Kec. ${esc(j.kecamatan)} · ${esc(fd(j.tgl))}${j.tglSelesai?' – '+esc(fd(j.tglSelesai)):''}</div></div><span class="badge text-bg-${SC[j.status]||'secondary'}">${esc(SN[j.status]||j.status)}</span><button class="btn btn-sm btn-outline-primary jd-e" aria-label="Ubah"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger jd-d" aria-label="Hapus"><i class="bi bi-trash"></i></button></div>`).join(''):'<div class="text-muted text-center py-4">Belum ada jadwal.</div>';
 q('#jdl').querySelectorAll('[data-id]').forEach(c=>{const j=L.find(x=>x.id===c.dataset.id);
  c.querySelector('.jd-e').onclick=()=>{edit=j;form();q('#jdform').scrollIntoView({block:'center'})};
  c.querySelector('.jd-d').onclick=async()=>{if(!confirm('Hapus jadwal ini?'))return;
   try{const r=await api('/api/jadwal?id='+encodeURIComponent(j.id),{method:'DELETE'}),x=await r.json();if(r.ok){toast('Jadwal dihapus.');await muat()}else toast(x.error||'Gagal menghapus',1)}catch(e){toast('Gagal terhubung ke server.',1)}}})}
async function muat(){try{L=await (await fetch('/api/jadwal')).json()}catch(e){toast('Gagal memuat jadwal.',1)}daftar()}
window.loadJadwal=()=>{form();muat()};
})();
