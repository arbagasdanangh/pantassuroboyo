/* Admin v4.18: TINDAK LANJUT — daftar tugas per proyek dengan penanggung jawab dan tenggat (mis. "perbaiki pagar", "minta dokumen as-built").
   Filter: Terbuka, Terlambat, Milik saya, Selesai. Lencana jumlah tugas terlambat milik saya di menu. Hanya admin dalam wilayahnya. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const hari=()=>new Date().toLocaleDateString('sv');
const fd=s=>new Date(s+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const saya=()=>(typeof SES!=='undefined'&&SES&&SES.user)||'';
let T=[],FIL='buka';
const telat=t=>t.status==='buka'&&t.tenggat<hari();
async function muat(){try{const r=await api('/api/tindak');T=r.ok?await r.json():[]}catch(e){T=[];toast('Gagal memuat tindak lanjut.',1)}gambar();lencana()}
function lencana(){
 const a=document.querySelector('.side [data-v=tindak]');if(!a)return;let b=a.querySelector('.badge');
 const n=T.filter(t=>telat(t)&&t.penanggung===saya()).length;
 if(!n){b&&b.remove();return}
 if(!b){b=document.createElement('span');b.className='badge rounded-pill text-bg-danger ms-1';a.appendChild(b)}b.textContent=n;
}
function gambar(){
 const el=q('#v-tindak');if(!el)return;
 const P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan)),h=hari();
 const F={buka:t=>t.status==='buka',telat:telat,saya:t=>t.status==='buka'&&t.penanggung===saya(),selesai:t=>t.status==='selesai'};
 const L=T.filter(F[FIL]).sort((a,b)=>FIL==='selesai'?(b.selesaiPada||'')>(a.selesaiPada||'')?1:-1:a.tenggat<b.tenggat?-1:1);
 const chip=(k,l)=>`<button class="btn btn-sm ${FIL===k?'btn-primary':'btn-outline-secondary'}" data-f="${k}">${l} <b>${T.filter(F[k]).length}</b></button>`;
 el.innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Tindak Lanjut</div><div class="small text-muted mb-3">Tugas per proyek dengan penanggung jawab dan tenggat. Hanya terlihat oleh admin di wilayahnya.</div>
 <form id="tdF" class="row g-2 mb-3"><div class="col-12 col-md-4"><select id="tdP" class="form-select form-select-sm" required aria-label="Proyek"><option value="">Pilih proyek…</option>${P.map(p=>`<option value="${esc(String(p.id))}">${esc(p.nama)}</option>`).join('')}</select></div><div class="col-12 col-md-8"><input id="tdJ" class="form-control form-control-sm" maxlength="160" required placeholder="Apa yang harus ditindaklanjuti?" aria-label="Judul tugas"></div>
 <div class="col-6 col-md-3"><input id="tdT" type="date" class="form-control form-control-sm" required min="${h}" value="${new Date(Date.now()+7*864e5).toLocaleDateString('sv')}" aria-label="Tenggat"></div><div class="col-6 col-md-4"><input id="tdU" class="form-control form-control-sm" maxlength="40" value="${esc(saya())}" placeholder="Penanggung jawab" aria-label="Penanggung jawab"></div><div class="col-12 col-md-2"><button class="btn btn-sm btn-primary w-100">Tambah</button></div></form>
 <div class="d-flex flex-wrap gap-2 mb-3">${chip('buka','Terbuka')}${chip('telat','Terlambat')}${chip('saya','Milik saya')}${chip('selesai','Selesai')}</div>
 ${L.map(t=>`<div class="td-it d-flex gap-2 align-items-start${telat(t)?' td-late':''}"><input type="checkbox" class="form-check-input td-c mt-1" data-id="${esc(t.id)}" ${t.status==='selesai'?'checked':''} aria-label="Tandai selesai"><div class="flex-grow-1 small"><div class="${t.status==='selesai'?'text-decoration-line-through text-muted':'fw-semibold'}">${esc(t.judul)}</div><div class="text-muted">${esc(t.nama)} · ${esc(t.kecamatan)}</div><div class="text-muted">Penanggung: <b>${esc(t.penanggung)}</b> · tenggat ${esc(fd(t.tenggat))}${telat(t)?' <span class="badge text-bg-danger">terlambat</span>':''}${t.status==='selesai'?` · selesai ${esc(fd(String(t.selesaiPada).slice(0,10)))} oleh ${esc(t.selesaiOleh||'')}`:''}</div></div><button class="btn btn-sm btn-outline-danger td-d" data-id="${esc(t.id)}" aria-label="Hapus tugas"><i class="bi bi-trash"></i></button></div>`).join('')||'<div class="text-center text-muted py-4">Tidak ada tugas pada filter ini.</div>'}</div>`;
 el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FIL=b.dataset.f;gambar()});
 el.querySelectorAll('.td-c').forEach(c=>c.onchange=async()=>{c.disabled=true;try{const r=await api('/api/tindak',{method:'PUT',body:JSON.stringify({id:c.dataset.id,status:c.checked?'selesai':'buka'})});if(r.ok)await muat();else{toast('Gagal memperbarui.',1);c.checked=!c.checked;c.disabled=false}}catch(e){toast('Gagal terhubung ke server.',1);c.checked=!c.checked;c.disabled=false}});
 el.querySelectorAll('.td-d').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus tugas ini?'))return;try{const r=await api('/api/tindak?id='+encodeURIComponent(b.dataset.id),{method:'DELETE'}),j=await r.json().catch(()=>({}));if(r.ok){toast('Tugas dihapus.');await muat()}else toast(j.error||'Gagal menghapus.',1)}catch(e){toast('Gagal terhubung ke server.',1)}});
 q('#tdF').onsubmit=async e=>{e.preventDefault();const p=P.find(x=>String(x.id)===q('#tdP').value);if(!p)return toast('Pilih proyek.',1);
  try{const r=await api('/api/tindak',{method:'POST',body:JSON.stringify({pid:String(p.id),nama:p.nama,kecamatan:p.kecamatan,judul:q('#tdJ').value,tenggat:q('#tdT').value,penanggung:q('#tdU').value})}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan.',1);toast('Tugas ditambahkan.');await muat()}catch(x){toast('Gagal terhubung ke server.',1)}};
}
window.loadTindak=()=>{if(q('#v-tindak'))muat()};
setTimeout(()=>{const t=setInterval(()=>{if(typeof SES!=='undefined'&&SES){clearInterval(t);api('/api/tindak').then(r=>r.ok?r.json():[]).then(j=>{T=j;lencana()}).catch(()=>{})}},800);setTimeout(()=>clearInterval(t),20000)},0);
})();
