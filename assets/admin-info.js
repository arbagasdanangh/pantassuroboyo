/* Admin v3.40: pengumuman resmi */
(()=>{
const q=s=>document.querySelector(s);
const LV={info:'Info',waspada:'Waspada',darurat:'Darurat'},LC={info:'primary',waspada:'warning',darurat:'danger'};
let L=[],edit=null;
const lokal=iso=>{const d=new Date(iso);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
const sc=()=>typeof scope==='function'?scope():[];
function form(){
 const sk=sc(),K=typeof kecList==='function'?kecList():[];
 q('#inf-f').innerHTML=`<form class="row g-2 mb-3" id="infform"><div class="col-md-8"><label class="form-label small mb-0">Judul</label><input name="judul" class="form-control form-control-sm" maxlength="100" required placeholder="Hujan lebat — hindari underpass"></div>
 <div class="col-md-4"><label class="form-label small mb-0">Tingkat</label><select name="level" class="form-select form-select-sm">${Object.entries(LV).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
 <div class="col-12"><label class="form-label small mb-0">Isi (opsional)</label><textarea name="isi" rows="2" maxlength="500" class="form-control form-control-sm"></textarea></div>
 <div class="col-md-6"><label class="form-label small mb-0">Untuk kecamatan</label><select name="kecamatan" class="form-select form-select-sm">${sk.length?'':'<option value="">Seluruh kota</option>'}${(sk.length?sk:K).map(k=>`<option>${esc(k)}</option>`).join('')}</select></div>
 <div class="col-md-6"><label class="form-label small mb-0">Tayang sampai</label><input name="sampai" type="datetime-local" class="form-control form-control-sm" required></div>
 <div class="col-12 d-flex gap-2"><button class="btn btn-sm btn-primary">${edit?'Simpan perubahan':'Terbitkan'}</button>${edit?'<button type="button" class="btn btn-sm btn-light" id="infbatal">Batal</button>':''}</div></form>`;
 const f=q('#infform');
 if(edit)Object.entries(edit).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=k==='sampai'?lokal(v):(v||'')});
 else{const d=new Date(Date.now()+864e5*2);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());f.elements.sampai.value=d.toISOString().slice(0,16)}
 const bt=q('#infbatal');if(bt)bt.onclick=()=>{edit=null;form()};
 f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));if(edit)b.id=edit.id;
  try{const r=await api('/api/info',{method:edit?'PUT':'POST',body:JSON.stringify(b)}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan',1);toast('Pengumuman tersimpan.');edit=null;form();await muat()}catch(x){toast('Gagal terhubung ke server.',1)}}}
function daftar(){
 q('#inf-l').innerHTML=L.length?L.map(i=>{const aktif=Date.parse(i.sampai)>Date.now();
  return `<div class="d-flex flex-wrap align-items-center gap-2 border-bottom py-2 ${aktif?'':'opacity-50'}" data-id="${esc(i.id)}"><div class="flex-grow-1"><b>${esc(i.judul)}</b><div class="small text-muted">${i.kecamatan?'Kec. '+esc(i.kecamatan):'Seluruh kota'} · ${aktif?'tayang sampai':'berakhir'} ${esc(wkt(i.sampai))}</div></div><span class="badge text-bg-${LC[i.level]}">${LV[i.level]}</span><button class="btn btn-sm btn-outline-primary inf-e" aria-label="Ubah"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger inf-d" aria-label="Hapus"><i class="bi bi-trash"></i></button></div>`}).join(''):'<div class="text-muted text-center py-4">Belum ada pengumuman.</div>';
 q('#inf-l').querySelectorAll('[data-id]').forEach(c=>{const i=L.find(x=>x.id===c.dataset.id);
  c.querySelector('.inf-e').onclick=()=>{edit=i;form();q('#infform').scrollIntoView({block:'center'})};
  c.querySelector('.inf-d').onclick=async()=>{if(!confirm('Hapus pengumuman ini?'))return;
   try{const r=await api('/api/info?id='+encodeURIComponent(i.id),{method:'DELETE'}),x=await r.json();if(r.ok){toast('Pengumuman dihapus.');await muat()}else toast(x.error||'Gagal menghapus',1)}catch(e){toast('Gagal terhubung ke server.',1)}}})}
async function muat(){try{const r=await api('/api/info?semua=1');L=await r.json()}catch(e){toast('Gagal memuat pengumuman.',1)}daftar()}
window.loadInfo=()=>{form();muat()};
})();
