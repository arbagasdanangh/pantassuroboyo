/* Admin v3.37: Laporan Warga — verifikasi, ubah status, tanggapan, hapus */
(()=>{
const q=s=>document.querySelector(s);
const J={banjir:['Genangan / banjir','bi-water','#2563eb'],tersumbat:['Saluran tersumbat','bi-sign-stop','#d97706'],rusak:['Kerusakan saluran / pompa','bi-tools','#dc2626'],lain:['Lainnya','bi-chat-left-text','#64748b']};
const SL={baru:['Baru','danger'],diverifikasi:['Terverifikasi','warning'],diproses:['Diproses','primary'],selesai:['Selesai','success'],ditolak:['Ditolak','secondary']};
let L=[];
const wkt=t=>{try{return new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
function dekat(r){if(typeof D==='undefined')return null;let best=null,bd=3;D.forEach(p=>{if(!(+p.lat))return;const d=km(r.lat,r.lng,+p.lat,+p.lng);if(d<bd){bd=d;best={p,d}}});return best}
function badge(){const n=L.filter(r=>r.status==='baru').length,e=q('#lpn');if(e){e.textContent=n;e.classList.toggle('d-none',!n)}}
async function muat(quiet){
 try{const r=await api('/api/laporan'),j=await r.json();if(!r.ok){if(!quiet)toast(j.error||'Gagal memuat laporan',1);return}L=j;badge();if(!q('#v-lapor').classList.contains('d-none'))gambar()}
 catch(e){if(!quiet)toast('Gagal terhubung ke server.',1)}}
window.loadLapor=()=>muat(false);
const prio=r=>{const w={banjir:3,rusak:2,tersumbat:2,lain:1}[r.jenis]||1,umur=Math.max(0,(Date.now()-Date.parse(r.t))/864e5);return r.status==='selesai'||r.status==='ditolak'?-1:(1+(+r.kon||0))*w+umur*.5};
function gambar(){
 const s=q('#lps').value,j=q('#lpj').value,t=q('#lpq').value.toLowerCase().trim();
 const urut=q('#lpo')?q('#lpo').value:'baru';const X=L.filter(r=>(!s||r.status===s)&&(!j||r.jenis===j)&&(!t||(r.kode+' '+r.uraian+' '+r.kecamatan).toLowerCase().includes(t)));
 if(urut==='prio')X.sort((a,b)=>prio(b)-prio(a));q('#lpc').textContent=X.length;
 q('#lpl').innerHTML=X.length?X.map(r=>{const [jl,ji,jc]=J[r.jenis]||J.lain,[sl,sc]=SL[r.status]||SL.baru,n=dekat(r);
  return `<div class="lpk card p-3 mb-2" data-id="${esc(r.id)}"><div class="d-flex flex-wrap align-items-center gap-2 mb-1"><b style="color:${jc}"><i class="bi ${ji}"></i> ${esc(jl)}</b><span class="badge text-bg-${sc}">${esc(sl)}</span>${r.kon?`<span class="badge text-bg-info" title="Warga yang menyatakan terdampak">👥 ${+r.kon} terdampak</span>`:''}<span class="small text-muted ms-auto">${esc(r.kode)} · ${esc(wkt(r.t))}</span></div>
  <div class="small text-muted mb-2">${r.kecamatan?'Kec. '+esc(r.kecamatan)+' · ':''}<a href="https://www.google.com/maps?q=${r.lat},${r.lng}" target="_blank" rel="noopener"><i class="bi bi-geo-alt"></i> ${(+r.lat).toFixed(5)}, ${(+r.lng).toFixed(5)}</a>${n?` · terdekat: <b>${esc(n.p.nama)}</b> (${n.d<1?Math.round(n.d*1000)+' m':n.d.toFixed(1)+' km'})`:''}${r.kontak?` · <i class="bi bi-person-lines-fill"></i> ${esc(r.kontak)}`:''}</div>
  <div class="d-flex gap-3 flex-wrap">${r.foto?`<a href="/api/laporan?foto=${encodeURIComponent(r.id)}" target="_blank" rel="noopener"><img class="lp-img" src="/api/laporan?foto=${encodeURIComponent(r.id)}" alt="Foto laporan" loading="lazy"></a>`:''}<div class="flex-grow-1" style="min-width:200px;white-space:pre-wrap">${esc(r.uraian)}</div></div>
  <div class="row g-2 mt-2 align-items-start"><div class="col-sm-3"><select class="form-select form-select-sm lp-st" aria-label="Status">${Object.entries(SL).map(([k,[l]])=>`<option value="${k}" ${k===r.status?'selected':''}>${l}</option>`).join('')}</select></div>
  <div class="col-sm-7"><input class="form-control form-control-sm lp-tg" maxlength="300" placeholder="Tanggapan untuk pelapor (tampil publik)" value="${esc(r.tanggapan)}" aria-label="Tanggapan"></div>
  <div class="col-sm-2 d-flex gap-1"><button class="btn btn-sm btn-primary flex-grow-1 lp-sv">Simpan</button><button class="btn btn-sm btn-outline-danger lp-dl" aria-label="Hapus laporan"><i class="bi bi-trash"></i></button></div></div>
  ${r.oleh?`<div class="small text-muted mt-1">Terakhir diubah oleh ${esc(r.oleh)} · ${esc(wkt(r.upd))}</div>`:''}</div>`}).join(''):'<div class="text-muted text-center py-4">Tidak ada laporan.</div>';
 q('#lpl').querySelectorAll('.lpk').forEach(c=>{const id=c.dataset.id;
  c.querySelector('.lp-sv').onclick=async e=>{const b=e.currentTarget;b.disabled=true;
   try{const r=await api('/api/laporan',{method:'PATCH',body:JSON.stringify({id,status:c.querySelector('.lp-st').value,tanggapan:c.querySelector('.lp-tg').value})}),j=await r.json();
    if(r.ok){const i=L.findIndex(x=>x.id===id);if(i>=0)L[i]=j.laporan;toast('Laporan diperbarui.');badge();gambar()}else toast(j.error||'Gagal menyimpan',1)}
   catch(x){toast('Gagal terhubung ke server.',1)}b.disabled=false};
  c.querySelector('.lp-dl').onclick=async()=>{if(!confirm('Hapus laporan ini beserta fotonya? Tindakan ini tidak dapat dibatalkan.'))return;
   try{const r=await api('/api/laporan?id='+encodeURIComponent(id),{method:'DELETE'}),j=await r.json();if(r.ok){L=L.filter(x=>x.id!==id);toast('Laporan dihapus.');badge();gambar()}else toast(j.error||'Gagal menghapus',1)}catch(x){toast('Gagal terhubung ke server.',1)}}})}
['#lps','#lpj'].forEach(s=>q(s).onchange=gambar);q('#lpq').oninput=gambar;if(q('#lpo'))q('#lpo').onchange=gambar;q('#lpr').onclick=()=>muat(false);
/* lencana laporan baru: muat saat login & tiap 2 menit */
const _e=window.enter;window.enter=async function(){const r=await _e.apply(this,arguments);muat(true);return r};
setInterval(()=>{if(typeof SES!=='undefined'&&SES&&!q('#app').classList.contains('d-none'))muat(true)},120000);
})();
