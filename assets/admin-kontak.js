/* Admin v3.43: direktori kontak layanan */
(()=>{
const q=s=>document.querySelector(s);
const JN={darurat:'Darurat',upt:'UPT / Dinas',pos:'Pos pompa',kecamatan:'Kecamatan',lain:'Lainnya'};
let L=[],edit=null;
const sc=()=>typeof scope==='function'?scope():[];
function form(){
 const s=sc(),K=typeof kecList==='function'?kecList():[];
 q('#ktf').innerHTML=`<form class="row g-2 mb-3" id="ktform"><div class="col-md-6"><label class="form-label small mb-0">Nama kontak</label><input name="nama" class="form-control form-control-sm" maxlength="100" required placeholder="UPT Drainase Wilayah Selatan"></div>
 <div class="col-md-3"><label class="form-label small mb-0">Jenis</label><select name="jenis" class="form-select form-select-sm">${Object.entries(JN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
 <div class="col-md-3"><label class="form-label small mb-0">Kecamatan</label><select name="kecamatan" class="form-select form-select-sm">${s.length?'':'<option value="">Seluruh kota</option>'}${(s.length?s:K).map(k=>`<option>${esc(k)}</option>`).join('')}</select></div>
 <div class="col-md-3"><label class="form-label small mb-0">Telepon</label><input name="telp" class="form-control form-control-sm" inputmode="tel" placeholder="031-xxxxxxx"></div>
 <div class="col-md-3"><label class="form-label small mb-0">WhatsApp</label><input name="wa" class="form-control form-control-sm" inputmode="tel" placeholder="0812xxxxxxx"></div>
 <div class="col-md-3"><label class="form-label small mb-0">Jam layanan</label><input name="jam" class="form-control form-control-sm" maxlength="60" placeholder="24 jam / 08.00–16.00"></div>
 <div class="col-md-3"><label class="form-label small mb-0">Catatan</label><input name="cat" class="form-control form-control-sm" maxlength="200"></div>
 <div class="col-12 d-flex gap-2"><button class="btn btn-sm btn-primary">${edit?'Simpan perubahan':'Tambah kontak'}</button>${edit?'<button type="button" class="btn btn-sm btn-light" id="ktbatal">Batal</button>':''}</div></form>`;
 const f=q('#ktform');if(edit)Object.entries(edit).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v||''});
 const bt=q('#ktbatal');if(bt)bt.onclick=()=>{edit=null;form()};
 f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));if(edit)b.id=edit.id;
  try{const r=await api('/api/kontak',{method:edit?'PUT':'POST',body:JSON.stringify(b)}),j=await r.json();if(!r.ok)return toast(j.error||'Gagal menyimpan',1);toast('Kontak tersimpan.');edit=null;form();await muat()}catch(x){toast('Gagal terhubung ke server.',1)}}}
function daftar(){
 const s=sc(),X=L.filter(k=>!s.length||s.includes(k.kecamatan));
 q('#ktl').innerHTML=X.length?X.map(k=>`<div class="d-flex flex-wrap align-items-center gap-2 border-bottom py-2" data-id="${esc(k.id)}"><div class="flex-grow-1"><b>${esc(k.nama)}</b><div class="small text-muted">${esc(JN[k.jenis]||'')} · ${k.kecamatan?'Kec. '+esc(k.kecamatan):'Seluruh kota'} · ${esc([k.telp,k.wa&&'WA '+k.wa].filter(Boolean).join(' · '))}</div></div><button class="btn btn-sm btn-outline-primary kt-e" aria-label="Ubah"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger kt-d" aria-label="Hapus"><i class="bi bi-trash"></i></button></div>`).join(''):'<div class="text-muted text-center py-4">Belum ada kontak. Nomor darurat 112 sudah tersedia otomatis di situs publik.</div>';
 q('#ktl').querySelectorAll('[data-id]').forEach(c=>{const k=L.find(x=>x.id===c.dataset.id);
  c.querySelector('.kt-e').onclick=()=>{edit=k;form();q('#ktform').scrollIntoView({block:'center'})};
  c.querySelector('.kt-d').onclick=async()=>{if(!confirm('Hapus kontak ini?'))return;try{const r=await api('/api/kontak?id='+encodeURIComponent(k.id),{method:'DELETE'}),x=await r.json();if(r.ok){toast('Kontak dihapus.');await muat()}else toast(x.error||'Gagal menghapus',1)}catch(e){toast('Gagal terhubung ke server.',1)}}})}
async function muat(){try{L=await (await fetch('/api/kontak')).json()}catch(e){toast('Gagal memuat kontak.',1)}daftar()}
window.loadKontak=()=>{form();muat()};
})();
