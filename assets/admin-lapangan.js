/* Admin v4.6: MONITOR LAPANGAN — laporan harian kondisi lapangan per proyek (cuaca, pekerja, material, alat, K3, kondisi, kendala),
   papan lampu lalu lintas per proyek, dan peringatan proyek berjalan yang belum dilaporkan ≥3 hari. */
(()=>{
const q=s=>document.querySelector(s);
const KD={lancar:['Lancar','success'],terhambat:['Terhambat','warning'],berhenti:['Berhenti','danger']};
const CU={cerah:'☀️ Cerah',mendung:'⛅ Mendung',hujan:'🌧️ Hujan'};
let L=[];
function kompres(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);
 img.onload=()=>{URL.revokeObjectURL(u);let w=img.naturalWidth,h=img.naturalHeight,s=Math.min(1,1280/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);
  let qy=.78,d=c.toDataURL('image/jpeg',qy);while(d.length*.75>800*1024&&qy>.3){qy-=.1;d=c.toDataURL('image/jpeg',qy)}
  d.length*.75>880*1024?rej(new Error('Foto terlalu besar')):res(d)};
 img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Berkas bukan gambar'))};img.src=u})}
const sc=()=>typeof scope==='function'?scope():[];
const hari=()=>new Date().toLocaleDateString('sv');
const U=s=>Date.parse(s+'T00:00:00Z');
const umur=t=>Math.round((U(hari())-U(t))/864e5);
const fd=s=>{try{return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short'})}catch(e){return s}};
const aktif=()=>D.filter(p=>(!sc().length||sc().includes(p.kecamatan))&&(+p.progres||0)<100).sort((a,b)=>String(a.nama).localeCompare(String(b.nama)));
function terbaru(){const m={};L.forEach(k=>{if(!m[k.pid]||m[k.pid].tgl<k.tgl||(m[k.pid].tgl===k.tgl&&k.dibuat>m[k.pid].dibuat))m[k.pid]=k});return m}
function form(){
 const op=(a)=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
 q('#lgf').innerHTML=`<form id="lgform" class="row g-2"><div class="col-md-5"><label class="form-label small mb-0">Proyek</label><select name="pid" class="form-select form-select-sm" required><option value="">— pilih proyek —</option>${aktif().map(p=>`<option value="${esc(p.id)}">${esc(p.nama)} · ${esc(p.kecamatan)}</option>`).join('')}</select></div>
 <div class="col-6 col-md-2"><label class="form-label small mb-0">Tanggal</label><input name="tgl" type="date" class="form-control form-control-sm" value="${hari()}" max="${hari()}" required></div>
 <div class="col-6 col-md-2"><label class="form-label small mb-0">Pekerja (orang)</label><input name="pekerja" type="number" min="0" max="999" value="0" class="form-control form-control-sm" required></div>
 <div class="col-6 col-md-3"><label class="form-label small mb-0">Cuaca</label><select name="cuaca" class="form-select form-select-sm">${op(Object.entries(CU))}</select></div>
 <div class="col-6 col-md-3"><label class="form-label small mb-0">Material</label><select name="material" class="form-select form-select-sm">${op([['cukup','Cukup'],['menipis','Menipis'],['habis','Habis']])}</select></div>
 <div class="col-6 col-md-3"><label class="form-label small mb-0">Alat berat/pompa</label><select name="alat" class="form-select form-select-sm">${op([['baik','Baik'],['rusak','Rusak']])}</select></div>
 <div class="col-6 col-md-3"><label class="form-label small mb-0">K3</label><select name="k3" class="form-select form-select-sm">${op([['sesuai','Sesuai'],['pelanggaran','Ada pelanggaran']])}</select></div>
 <div class="col-6 col-md-3"><label class="form-label small mb-0">Kondisi kerja</label><select name="kondisi" class="form-select form-select-sm">${op([['lancar','Lancar'],['terhambat','Terhambat'],['berhenti','Berhenti']])}</select></div>
 <div class="col-12"><label class="form-label small mb-0">Kendala / catatan (opsional)</label><input name="kendala" maxlength="300" class="form-control form-control-sm" placeholder="Mis. pasokan pipa terlambat"></div>
 <div class="col-12"><label class="form-label small mb-0">Foto bukti (opsional)</label><input name="fotof" type="file" accept="image/*" capture="environment" class="form-control form-control-sm"><img id="lgfp" class="lg-fp d-none" alt="Pratinjau foto"></div>
 <div class="col-12"><button class="btn btn-sm btn-primary"><i class="bi bi-clipboard-check"></i> Kirim laporan</button></div></form>`;
 let foto=null;
 q('#lgform [name=fotof]').onchange=async e=>{const f=e.target.files[0],pv=q('#lgfp');foto=null;pv.classList.add('d-none');if(!f)return;
  try{foto=await kompres(f);pv.src=foto;pv.classList.remove('d-none')}catch(x){toast(x.message||'Foto tidak valid',1);e.target.value=''}};
 q('#lgform').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),p=D.find(x=>String(x.id)===f.pid);if(!p)return toast('Pilih proyek.',1);
  f.pekerja=+f.pekerja;f.nama=p.nama;f.kecamatan=p.kecamatan;delete f.fotof;if(foto)f.foto=foto;
  try{const r=await api('/api/lapangan',{method:'POST',body:JSON.stringify(f)}),j=await r.json();if(!r.ok)return toast(j.error||'Gagal menyimpan',1);toast('Laporan lapangan tersimpan.');e.target.kendala.value='';e.target.fotof.value='';foto=null;q('#lgfp').classList.add('d-none');await muat()}catch(x){toast('Gagal terhubung ke server.',1)}}}
function heat(){
 const N=14,days=[];for(let i=N-1;i>=0;i--)days.push(new Date(Date.now()-i*864e5).toLocaleDateString('sv'));
 const by={};L.forEach(k=>{(by[k.pid]=by[k.pid]||{})[k.tgl]=k});
 const P=aktif().filter(p=>by[p.id]);
 const C={lancar:'#16a34a',terhambat:'#d97706',berhenti:'#dc2626'};
 if(!P.length){q('#lgh').innerHTML='<div class="small text-muted">Belum ada data riwayat. Kirim laporan harian untuk melihat peta panas 14 hari.</div>';return}
 q('#lgh').innerHTML=`<div class="table-responsive"><table class="lgh-t"><thead><tr><th></th>${days.map(d=>`<th title="${esc(d)}">${+d.slice(8)}</th>`).join('')}<th>Hujan</th><th>Rata² pekerja</th></tr></thead><tbody>${P.map(p=>{const m=by[p.id],ks=days.map(d=>m[d]).filter(Boolean),hj=ks.filter(k=>k.cuaca==='hujan').length,rt=ks.length?Math.round(ks.reduce((a,k)=>a+k.pekerja,0)/ks.length):0;
  return`<tr><td class="lgh-n">${esc(p.nama)}</td>${days.map(d=>{const k=m[d];return`<td><span class="lgh-c" style="background:${k?C[k.kondisi]:'var(--bs-secondary-bg)'}" title="${esc(d)}: ${k?esc(k.kondisi)+' · '+k.pekerja+' pekerja · '+esc(k.cuaca):'tidak ada laporan'}" aria-label="${esc(d)} ${k?esc(k.kondisi):'tidak ada laporan'}"></span></td>`}).join('')}<td class="text-center">${hj}</td><td class="text-center">${rt}</td></tr>`}).join('')}</tbody></table></div><div class="small text-muted mt-1"><span class="lgh-c" style="background:#16a34a"></span> Lancar <span class="lgh-c" style="background:#d97706"></span> Terhambat <span class="lgh-c" style="background:#dc2626"></span> Berhenti <span class="lgh-c" style="background:var(--bs-secondary-bg)"></span> Tidak ada laporan</div>`}
function ringkas(){heat();
 const T=terbaru(),A=aktif(),h=hari();
 const n={lancar:0,terhambat:0,berhenti:0,belum:0};
 const R=A.map(p=>{const k=T[p.id],u=k?umur(k.tgl):null,lama=u==null||u>=3;if(k&&!lama)n[k.kondisi]++;else n.belum++;return{p,k,u,lama}});
 const urut=R.slice().sort((a,b)=>{const w=x=>x.lama?2.5:({berhenti:0,terhambat:1,lancar:3})[x.k.kondisi];return w(a)-w(b)});
 q('#lgs').innerHTML=`<div class="row g-2 mb-3">${[['Lancar',n.lancar,'success'],['Terhambat',n.terhambat,'warning'],['Berhenti',n.berhenti,'danger'],['Belum dilapor ≥3 hr',n.belum,'secondary']].map(([l,v,c])=>`<div class="col-6 col-md-3"><div class="border rounded-3 p-2 text-center border-${c}"><div class="fs-3 fw-bold text-${c}">${v}</div><div class="small text-muted">${l}</div></div></div>`).join('')}</div>
 <div class="table-responsive"><table class="table table-sm align-middle"><thead><tr><th>Proyek</th><th>Kondisi terakhir</th><th>Lapangan</th><th></th></tr></thead><tbody>${urut.map(({p,k,u,lama})=>`<tr><td><b>${esc(p.nama)}</b><div class="small text-muted">Kec. ${esc(p.kecamatan)} · ${p.progres}%</div></td><td>${k?`<span class="badge text-bg-${KD[k.kondisi][1]}">${KD[k.kondisi][0]}</span> <span class="small text-muted">${esc(fd(k.tgl))}${u>0?' ('+u+' hr lalu)':' (hari ini)'}</span>${lama?' <span class="badge text-bg-secondary">Perlu update</span>':''}`:'<span class="badge text-bg-secondary">Belum ada laporan</span>'}</td><td class="small">${k?`${esc(CU[k.cuaca])} · ${k.pekerja} pekerja · material ${esc(k.material)}${k.alat==='rusak'?' · <b class="text-danger">alat rusak</b>':''}${k.k3==='pelanggaran'?' · <b class="text-danger">K3!</b>':''}${k.kendala?`<div class="text-muted">${esc(k.kendala)}</div>`:''}${k.foto?` <a href="/api/lapangan?foto=${encodeURIComponent(k.id)}" target="_blank" rel="noopener"><i class="bi bi-image"></i> foto</a>`:''}`:'–'}</td><td><button class="btn btn-sm btn-outline-primary lg-l" data-p="${esc(p.id)}">Lapor</button></td></tr>`).join('')}</tbody></table></div>`;
 q('#lgs').querySelectorAll('.lg-l').forEach(b=>b.onclick=()=>{const s=q('#lgform [name=pid]');s.value=b.dataset.p;s.scrollIntoView({block:'center'});s.focus()});
 const F=L.slice().sort((a,b)=>a.dibuat<b.dibuat?1:-1).slice(0,15);
 q('#lgl').innerHTML=F.length?F.map(k=>`<div class="d-flex justify-content-between gap-2 border-top py-2"><div class="small"><b>${esc(k.nama)}</b> · <span class="badge text-bg-${KD[k.kondisi][1]}">${KD[k.kondisi][0]}</span><div class="text-muted">${esc(fd(k.tgl))} · ${esc(k.oleh)}${k.kendala?' · '+esc(k.kendala):''}</div></div>${k.foto?`<a href="/api/lapangan?foto=${encodeURIComponent(k.id)}" target="_blank" rel="noopener"><img class="lg-th" loading="lazy" src="/api/lapangan?foto=${encodeURIComponent(k.id)}" alt="Foto bukti ${esc(k.nama)}"></a>`:''}<button class="btn btn-sm btn-outline-danger lg-d" data-id="${esc(k.id)}" aria-label="Hapus laporan"><i class="bi bi-trash"></i></button></div>`).join(''):'<div class="small text-muted">Belum ada laporan.</div>';
 q('#lgl').querySelectorAll('.lg-d').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus laporan ini?'))return;try{const r=await api('/api/lapangan?id='+encodeURIComponent(b.dataset.id),{method:'DELETE'});if(r.ok){toast('Dihapus.');await muat()}else toast('Gagal menghapus',1)}catch(e){toast('Gagal terhubung ke server.',1)}})}
async function muat(){try{const r=await api('/api/lapangan');L=r.ok?await r.json():[]}catch(e){toast('Gagal memuat laporan.',1)}ringkas()}
window.loadLapangan=()=>{form();muat()};
})();
