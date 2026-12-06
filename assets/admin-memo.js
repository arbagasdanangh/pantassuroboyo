/* Admin v4.15: MEMO INTERNAL — catatan antar-petugas per proyek (serah-terima, kontak lapangan, hal yang perlu ditindaklanjuti).
   Hanya terlihat oleh admin dalam wilayahnya; tidak pernah tampil di situs publik. Memo bisa disematkan; hapus oleh penulis/superuser. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const fw=s=>new Date(s).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
let M=[],PID='',CARI='';
async function muat(){try{const r=await api('/api/memo');M=r.ok?await r.json():[]}catch(e){M=[];toast('Gagal memuat memo.',1)}gambar()}
function gambar(){
 const P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan));
 const t=CARI.toLowerCase();
 const L=M.filter(m=>(!PID||m.pid===PID)&&(!t||(m.teks+' '+m.nama+' '+m.oleh).toLowerCase().includes(t))).sort((a,b)=>(b.pin-a.pin)||(a.dibuat<b.dibuat?1:-1));
 const jml={};M.forEach(m=>jml[m.pid]=(jml[m.pid]||0)+1);
 q('#mmL').innerHTML=L.length?L.map(m=>`<div class="mm-it${m.pin?' mm-pin':''}"><div class="d-flex gap-2 align-items-start"><div class="flex-grow-1 small"><b>${esc(m.nama)}</b> <span class="text-muted">· ${esc(m.kecamatan)}</span><div class="mm-t">${esc(m.teks)}</div><div class="text-muted mt-1">${esc(m.oleh)} · ${esc(fw(m.dibuat))}</div></div><button class="btn btn-sm btn-outline-secondary mm-p" data-id="${esc(m.id)}" data-v="${m.pin?0:1}" title="${m.pin?'Lepas sematan':'Sematkan'}" aria-label="${m.pin?'Lepas sematan':'Sematkan'}"><i class="bi bi-pin-angle${m.pin?'-fill':''}"></i></button><button class="btn btn-sm btn-outline-danger mm-d" data-id="${esc(m.id)}" aria-label="Hapus memo"><i class="bi bi-trash"></i></button></div></div>`).join(''):'<div class="text-muted small py-3 text-center">Belum ada memo.</div>';
 q('#mmS').innerHTML='<option value="">Semua proyek</option>'+P.map(p=>`<option value="${esc(String(p.id))}"${String(p.id)===PID?' selected':''}>${esc(p.nama)}${jml[String(p.id)]?' ('+jml[String(p.id)]+')':''}</option>`).join('');
 q('#mmL').querySelectorAll('.mm-p').forEach(b=>b.onclick=async()=>{try{const r=await api('/api/memo',{method:'PUT',body:JSON.stringify({id:b.dataset.id,pin:b.dataset.v==='1'})});if(r.ok)await muat();else toast('Gagal menyematkan.',1)}catch(e){toast('Gagal terhubung ke server.',1)}});
 q('#mmL').querySelectorAll('.mm-d').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus memo ini?'))return;try{const r=await api('/api/memo?id='+encodeURIComponent(b.dataset.id),{method:'DELETE'}),j=await r.json().catch(()=>({}));if(r.ok){toast('Memo dihapus.');await muat()}else toast(j.error||'Gagal menghapus.',1)}catch(e){toast('Gagal terhubung ke server.',1)}});
}
function bangun(){
 q('#v-memo').innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Memo Internal</div><div class="small text-muted mb-3">Catatan antar-petugas per proyek. Hanya terlihat oleh admin di wilayahnya, tidak tampil di situs publik.</div>
 <form id="mmF" class="row g-2 mb-3"><div class="col-12 col-md-5"><select id="mmP" class="form-select form-select-sm" required aria-label="Proyek"></select></div><div class="col-12 col-md-7"><textarea id="mmT" class="form-control form-control-sm" rows="2" maxlength="500" placeholder="Tulis memo (maks. 500 karakter)…" required></textarea></div><div class="col-12"><button class="btn btn-sm btn-primary"><i class="bi bi-send"></i> Simpan memo</button></div></form>
 <div class="row g-2 mb-2"><div class="col-12 col-md-5"><select id="mmS" class="form-select form-select-sm" aria-label="Filter proyek"></select></div><div class="col-12 col-md-7"><input id="mmC" class="form-control form-control-sm" placeholder="Cari isi memo / penulis…" aria-label="Cari memo"></div></div>
 <div id="mmL"></div></div>`;
 const P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan));
 q('#mmP').innerHTML='<option value="">Pilih proyek…</option>'+P.map(p=>`<option value="${esc(String(p.id))}">${esc(p.nama)}</option>`).join('');
 q('#mmS').onchange=e=>{PID=e.target.value;if(PID)q('#mmP').value=PID;gambar()};
 q('#mmC').oninput=e=>{CARI=e.target.value.trim();gambar()};
 q('#mmF').onsubmit=async e=>{e.preventDefault();const p=P.find(x=>String(x.id)===q('#mmP').value);if(!p)return toast('Pilih proyek.',1);
  try{const r=await api('/api/memo',{method:'POST',body:JSON.stringify({pid:String(p.id),nama:p.nama,kecamatan:p.kecamatan,teks:q('#mmT').value})}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan.',1);q('#mmT').value='';toast('Memo tersimpan.');await muat()}catch(x){toast('Gagal terhubung ke server.',1)}};
}
window.loadMemo=()=>{if(!q('#v-memo'))return;bangun();muat()};
})();
