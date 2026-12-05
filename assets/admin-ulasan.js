/* Admin v3.45: moderasi ulasan warga */
(()=>{
const q=s=>document.querySelector(s);
const SL={baru:['Menunggu','warning'],setuju:['Disetujui','success'],tolak:['Ditolak','secondary']};
let L=[];
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
function badge(){const n=L.filter(r=>r.s==='baru').length,e=q('#uln');if(e){e.textContent=n;e.classList.toggle('d-none',!n)}}
function gambar(){
 const f=q('#uls').value,X=L.filter(r=>!f||r.s===f);q('#ulc').textContent=X.length;
 q('#ull').innerHTML=X.length?X.map(r=>`<div class="card p-3 mb-2" data-id="${esc(r.id)}"><div class="d-flex flex-wrap align-items-center gap-2"><b class="me-auto">${esc(r.pn)}</b><span style="color:#f59e0b;letter-spacing:1px">${'★'.repeat(r.b)}${'☆'.repeat(5-r.b)}</span><span class="badge text-bg-${SL[r.s][1]}">${SL[r.s][0]}</span></div>
 <div class="small text-muted">Kec. ${esc(r.kec||'-')} · ${esc(r.n||'Warga')} · ${esc(wkt(r.t))}</div>${r.k?`<div class="mt-1">${esc(r.k)}</div>`:'<div class="mt-1 text-muted fst-italic">Tanpa komentar</div>'}
 <div class="d-flex gap-2 mt-2"><button class="btn btn-sm btn-success ul-ok" ${r.s==='setuju'?'disabled':''}><i class="bi bi-check-lg"></i> Setujui</button><button class="btn btn-sm btn-outline-secondary ul-no" ${r.s==='tolak'?'disabled':''}>Tolak</button><button class="btn btn-sm btn-outline-danger ms-auto ul-dl" aria-label="Hapus"><i class="bi bi-trash"></i></button></div></div>`).join(''):'<div class="text-muted text-center py-4">Tidak ada ulasan.</div>';
 q('#ull').querySelectorAll('[data-id]').forEach(c=>{const id=c.dataset.id;
  const set=async s=>{try{const r=await api('/api/ulasan',{method:'PATCH',body:JSON.stringify({id,status:s})}),j=await r.json();if(r.ok){const x=L.find(z=>z.id===id);x.s=s;toast('Ulasan diperbarui.');badge();gambar()}else toast(j.error||'Gagal',1)}catch(e){toast('Gagal terhubung ke server.',1)}};
  c.querySelector('.ul-ok').onclick=()=>set('setuju');c.querySelector('.ul-no').onclick=()=>set('tolak');
  c.querySelector('.ul-dl').onclick=async()=>{if(!confirm('Hapus ulasan ini?'))return;try{const r=await api('/api/ulasan?id='+encodeURIComponent(id),{method:'DELETE'});if(r.ok){L=L.filter(z=>z.id!==id);toast('Ulasan dihapus.');badge();gambar()}else toast((await r.json()).error||'Gagal',1)}catch(e){toast('Gagal terhubung ke server.',1)}}})}
async function muat(quiet){try{const r=await api('/api/ulasan'),j=await r.json();if(!r.ok){if(!quiet)toast(j.error||'Gagal memuat ulasan',1);return}L=j;badge();if(!q('#v-ulasan').classList.contains('d-none'))gambar()}catch(e){if(!quiet)toast('Gagal terhubung ke server.',1)}}
window.loadUlasan=()=>muat(false);q('#uls').onchange=gambar;
const _e=window.enter;window.enter=async function(){const r=await _e.apply(this,arguments);muat(true);return r};
setInterval(()=>{if(typeof SES!=='undefined'&&SES&&!q('#app').classList.contains('d-none'))muat(true)},180000);
})();
