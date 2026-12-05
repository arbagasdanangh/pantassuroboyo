/* Admin v3.53: AGENDA KUNJUNGAN LAPANGAN — rencanakan, catat hasil & kondisi proyek, pantau proyek yang lama tak dikunjungi */
(()=>{
const q=s=>document.querySelector(s);
const KN={baik:'Baik',perlu:'Perlu perhatian',bermasalah:'Bermasalah'},KC={baik:'success',perlu:'warning',bermasalah:'danger'};
let L=[];
const hari=()=>new Date().toLocaleDateString('sv');
const fd=s=>{try{return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}catch(e){return s}};
const sc=()=>typeof scope==='function'?scope():[];
const proyek=()=>D.filter(p=>!sc().length||sc().includes(p.kecamatan)).sort((a,b)=>String(a.nama).localeCompare(String(b.nama)));
const selisih=t=>Math.round((Date.parse(hari()+'T00:00:00Z')-Date.parse(t+'T00:00:00Z'))/864e5);
function form(){
 q('#knf').innerHTML=`<form class="row g-2 mb-3" id="knform"><div class="col-md-5"><label class="form-label small mb-0">Proyek</label><select name="pid" class="form-select form-select-sm" required><option value="">— pilih proyek —</option>${proyek().map(p=>`<option value="${esc(p.id)}">${esc(p.nama)} · ${esc(p.kecamatan)}</option>`).join('')}</select></div>
 <div class="col-md-3"><label class="form-label small mb-0">Tanggal</label><input name="tgl" type="date" class="form-control form-control-sm" required value="${hari()}"></div>
 <div class="col-md-4"><label class="form-label small mb-0">Tujuan (opsional)</label><input name="tujuan" class="form-control form-control-sm" maxlength="200" placeholder="Cek progres pondasi"></div>
 <div class="col-12"><button class="btn btn-sm btn-primary"><i class="bi bi-calendar-plus"></i> Tambah ke agenda</button></div></form>`;
 q('#knform').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),p=D.find(x=>String(x.id)===f.pid);if(!p)return toast('Pilih proyek.',1);
  try{const r=await api('/api/kunjungan',{method:'POST',body:JSON.stringify({pid:String(p.id),nama:p.nama,kecamatan:p.kecamatan,tgl:f.tgl,tujuan:f.tujuan})}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan',1);toast('Agenda ditambahkan.');await muat()}catch(x){toast('Gagal terhubung ke server.',1)}}}
function kartu(k){
 const h=hari(),telat=k.status==='rencana'&&k.tgl<h,ini=k.status==='rencana'&&k.tgl===h;
 return `<div class="border rounded-3 p-2 mb-2 kn-c" data-id="${esc(k.id)}"><div class="d-flex flex-wrap gap-2 align-items-start"><div class="flex-grow-1"><b>${esc(k.nama)}</b><div class="small text-muted">Kec. ${esc(k.kecamatan)} · ${esc(fd(k.tgl))}${telat?' <span class="badge text-bg-danger">Terlewat</span>':''}${ini?' <span class="badge text-bg-primary">Hari ini</span>':''}${k.status==='selesai'?` <span class="badge text-bg-${KC[k.kondisi]||'secondary'}">${esc(KN[k.kondisi]||'Selesai')}</span>`:''}${k.status==='batal'?' <span class="badge text-bg-secondary">Batal</span>':''}</div>${k.tujuan?`<div class="small">Tujuan: ${esc(k.tujuan)}</div>`:''}${k.hasil?`<div class="small mt-1 p-2 bg-body-tertiary rounded">${esc(k.hasil)}</div>`:''}</div>
 <div class="d-flex gap-1">${k.status==='rencana'?'<button class="btn btn-sm btn-success kn-s">Selesaikan</button><button class="btn btn-sm btn-outline-secondary kn-b">Batal</button>':''}<button class="btn btn-sm btn-outline-danger kn-d" aria-label="Hapus agenda"><i class="bi bi-trash"></i></button></div></div><div class="kn-sf"></div></div>`}
function daftar(){
 const h=hari(),A=L.filter(k=>k.status==='rencana').sort((a,b)=>a.tgl<b.tgl?-1:1),R=L.filter(k=>k.status!=='rencana').sort((a,b)=>a.tgl<b.tgl?1:-1).slice(0,40);
 /* proyek bermasalah/terlambat yang belum pernah/lama tak dikunjungi */
 const last={};L.filter(k=>k.status==='selesai').forEach(k=>{if(!last[k.pid]||last[k.pid]<k.tgl)last[k.pid]=k.tgl});
 const rencanaPid=new Set(A.map(k=>k.pid));
 const S=proyek().filter(p=>(st(p)==='terlambat'||st(p)==='perhatian')&&!rencanaPid.has(String(p.id))).map(p=>({p,d:last[p.id]?selisih(last[p.id]):null})).filter(x=>x.d==null||x.d>=14).sort((a,b)=>(b.d==null?999:b.d)-(a.d==null?999:a.d)).slice(0,6);
 q('#knl').innerHTML=`<div class="row g-3"><div class="col-lg-7"><h6 class="fw-bold">Agenda mendatang <span class="badge text-bg-primary">${A.length}</span></h6>${A.length?A.map(kartu).join(''):'<div class="text-muted small mb-3">Belum ada agenda.</div>'}<h6 class="fw-bold mt-3">Riwayat kunjungan</h6>${R.length?R.map(kartu).join(''):'<div class="text-muted small">Belum ada riwayat.</div>'}</div>
 <div class="col-lg-5"><div class="card border-warning"><div class="card-body"><h6 class="fw-bold"><i class="bi bi-lightbulb-fill text-warning"></i> Disarankan dikunjungi</h6><div class="small text-muted mb-2">Proyek terlambat / perlu perhatian yang belum dijadwalkan dan belum dikunjungi ≥14 hari.</div>${S.length?S.map(x=>`<div class="d-flex justify-content-between gap-2 align-items-center border-top py-2"><div><b class="small">${esc(x.p.nama)}</b><div class="small text-muted">${esc(x.p.kecamatan)} · ${x.d==null?'belum pernah dikunjungi':x.d+' hari lalu'}</div></div><button class="btn btn-sm btn-outline-primary kn-j" data-p="${esc(x.p.id)}">Jadwalkan</button></div>`).join(''):'<div class="small">Semua proyek bermasalah sudah tertangani. 👍</div>'}</div></div></div></div>`;
 q('#knl').querySelectorAll('.kn-j').forEach(b=>b.onclick=()=>{const s=q('#knform [name=pid]');s.value=b.dataset.p;s.scrollIntoView({block:'center'});s.focus()});
 q('#knl').querySelectorAll('.kn-c').forEach(c=>{const k=L.find(x=>x.id===c.dataset.id),ub=async(d,m)=>{try{const r=await api('/api/kunjungan',{method:'PUT',body:JSON.stringify({id:k.id,...d})}),j=await r.json();if(!r.ok)return toast(j.error||'Gagal',1);toast(m);await muat()}catch(e){toast('Gagal terhubung ke server.',1)}};
  const s=c.querySelector('.kn-s'),bt=c.querySelector('.kn-b'),d=c.querySelector('.kn-d');
  if(bt)bt.onclick=()=>{if(confirm('Batalkan kunjungan ini?'))ub({status:'batal'},'Kunjungan dibatalkan.')};
  if(s)s.onclick=()=>{const f=c.querySelector('.kn-sf');if(f.innerHTML){f.innerHTML='';return}
   f.innerHTML=`<div class="mt-2 p-2 bg-body-tertiary rounded"><div class="row g-2"><div class="col-sm-4"><label class="form-label small mb-0">Kondisi proyek</label><select class="form-select form-select-sm kn-k"><option value="">— pilih —</option>${Object.entries(KN).map(([a,b])=>`<option value="${a}">${b}</option>`).join('')}</select></div><div class="col-sm-8"><label class="form-label small mb-0">Hasil kunjungan</label><input class="form-control form-control-sm kn-h" maxlength="500" placeholder="Temuan, tindak lanjut…"></div></div><button class="btn btn-sm btn-success mt-2 kn-ok">Simpan hasil</button></div>`;
   f.querySelector('.kn-ok').onclick=()=>{const kd=f.querySelector('.kn-k').value;if(!kd)return toast('Pilih kondisi proyek.',1);ub({status:'selesai',kondisi:kd,hasil:f.querySelector('.kn-h').value},'Kunjungan dicatat.')}};
  d.onclick=()=>{if(confirm('Hapus agenda ini?'))(async()=>{try{const r=await api('/api/kunjungan?id='+encodeURIComponent(k.id),{method:'DELETE'});if(r.ok){toast('Dihapus.');await muat()}else toast('Gagal menghapus',1)}catch(e){toast('Gagal terhubung ke server.',1)}})()}})}
async function muat(){try{const r=await api('/api/kunjungan');L=r.ok?await r.json():[]}catch(e){toast('Gagal memuat agenda.',1)}daftar()}
window.loadKunjungan=()=>{form();muat()};
})();
