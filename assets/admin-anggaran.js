/* Admin v4.16: REALISASI ANGGARAN — catat termin pembayaran per proyek (Rp juta) lalu bandingkan serapan dengan progres fisik.
   Tanda risiko: pembayaran mendahului fisik (>10 poin) atau melebihi nilai kontrak. Hanya admin dalam wilayahnya; tidak tampil di situs publik. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const jt1=n=>(+n||0).toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const jt=n=>(+n||0).toLocaleString('id-ID',{maximumFractionDigits:2});
const fd=s=>new Date(s+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
let T=[],PID='',FIL='semua';
async function muat(){try{const r=await api('/api/anggaran');T=r.ok?await r.json():[]}catch(e){T=[];toast('Gagal memuat data anggaran.',1)}gambar()}
function baris(p){
 const bayar=T.filter(t=>t.pid===String(p.id)).reduce((s,t)=>s+t.jumlah,0),nilai=+p.nilai||0,pr=+p.progres||0,ser=nilai>0?bayar/nilai*100:null;
 let k='ok';if(nilai<=0)k='na';else if(bayar>nilai*1.0001)k='lebih';else if(ser-pr>10)k='dulu';
 return {p,bayar,nilai,pr,ser,k,sisa:nilai-bayar};
}
const KET={ok:['Wajar','success'],dulu:['Bayar mendahului fisik','warning'],lebih:['Melebihi nilai kontrak','danger'],na:['Nilai belum diisi','secondary']};
function gambar(){
 const P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan)),R=P.map(baris);
 const cnt=k=>R.filter(x=>x.k===k).length,tN=R.reduce((s,x)=>s+x.nilai,0),tB=R.reduce((s,x)=>s+x.bayar,0);
 const L=R.filter(x=>FIL==='semua'||x.k===FIL).sort((a,b)=>({lebih:0,dulu:1,ok:2,na:3}[a.k]-{lebih:0,dulu:1,ok:2,na:3}[b.k])||(b.ser||0)-(a.ser||0));
 const chip=(k,l,c)=>`<button class="btn btn-sm ${FIL===k?'btn-primary':'btn-outline-secondary'}" data-f="${k}">${l} <b>${c}</b></button>`;
 const pr=P.find(p=>String(p.id)===PID),tl=T.filter(t=>t.pid===PID).sort((a,b)=>a.tgl<b.tgl?1:-1);
 q('#v-anggaran').innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Realisasi Anggaran</div><div class="small text-muted mb-3">Catat pembayaran termin (Rp juta) dan bandingkan serapan dengan progres fisik. Hanya terlihat oleh admin di wilayahnya.</div>
 <div class="row g-2 mb-3"><div class="col-6 col-md-3"><div class="ag-k"><span>Total nilai</span><b>${jt(tN)} jt</b></div></div><div class="col-6 col-md-3"><div class="ag-k"><span>Terbayar</span><b>${jt(tB)} jt</b></div></div><div class="col-6 col-md-3"><div class="ag-k"><span>Serapan</span><b>${tN?jt1(tB/tN*100):'0'}%</b></div></div><div class="col-6 col-md-3"><div class="ag-k"><span>Perlu dicek</span><b>${cnt('dulu')+cnt('lebih')}</b></div></div></div>
 <div class="d-flex flex-wrap gap-2 mb-3">${chip('semua','Semua',R.length)}${chip('lebih','Melebihi kontrak',cnt('lebih'))}${chip('dulu','Mendahului fisik',cnt('dulu'))}${chip('ok','Wajar',cnt('ok'))}${chip('na','Nilai kosong',cnt('na'))}</div>
 <div class="table-responsive mb-3"><table class="table table-sm align-middle mb-0"><thead><tr><th>Proyek</th><th class="text-end">Nilai (jt)</th><th class="text-end">Terbayar (jt)</th><th class="text-end">Serapan</th><th class="text-end">Fisik</th><th>Status</th><th></th></tr></thead><tbody>${
 L.map(x=>`<tr${String(x.p.id)===PID?' class="table-active"':''}><td><b>${esc(x.p.nama)}</b><div class="small text-muted">${esc(x.p.kecamatan||'')}</div></td><td class="text-end">${jt(x.nilai)}</td><td class="text-end">${jt(x.bayar)}</td><td class="text-end">${x.ser==null?'–':jt1(x.ser)+'%'}</td><td class="text-end">${x.pr}%</td><td><span class="badge text-bg-${KET[x.k][1]}">${KET[x.k][0]}</span></td><td><button class="btn btn-sm btn-outline-primary ag-p" data-id="${esc(String(x.p.id))}">Termin</button></td></tr>`).join('')||'<tr><td colspan="7" class="text-center text-muted py-3">Tidak ada proyek pada filter ini.</td></tr>'}</tbody></table></div>
 ${pr?`<div class="ag-box"><div class="fw-bold mb-2">Termin: ${esc(pr.nama)}</div>
 <form id="agF" class="row g-2 mb-3"><div class="col-6 col-md-3"><input id="agD" type="date" class="form-control form-control-sm" required max="${new Date().toLocaleDateString('sv')}" value="${new Date().toLocaleDateString('sv')}" aria-label="Tanggal"></div><div class="col-6 col-md-3"><input id="agJ" type="number" step="0.01" min="0.01" class="form-control form-control-sm" required placeholder="Jumlah (Rp juta)" aria-label="Jumlah Rp juta"></div><div class="col-12 col-md-4"><input id="agK" maxlength="200" class="form-control form-control-sm" placeholder="Keterangan (mis. Termin 1 — 30%)" aria-label="Keterangan"></div><div class="col-12 col-md-2"><button class="btn btn-sm btn-primary w-100">Catat</button></div></form>
 ${tl.length?tl.map(t=>`<div class="d-flex gap-2 align-items-center border-top py-2 small"><div class="flex-grow-1"><b>Rp ${jt(t.jumlah)} juta</b> · ${esc(fd(t.tgl))}${t.ket?' · '+esc(t.ket):''}<div class="text-muted">dicatat ${esc(t.oleh)}</div></div><button class="btn btn-sm btn-outline-danger ag-d" data-id="${esc(t.id)}" aria-label="Hapus catatan"><i class="bi bi-trash"></i></button></div>`).join(''):'<div class="small text-muted">Belum ada pembayaran tercatat.</div>'}</div>`:''}</div>`;
 const v=q('#v-anggaran');
 v.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FIL=b.dataset.f;gambar()});
 v.querySelectorAll('.ag-p').forEach(b=>b.onclick=()=>{PID=b.dataset.id;gambar();const bx=q('.ag-box');bx&&bx.scrollIntoView({block:'nearest'})});
 v.querySelectorAll('.ag-d').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus catatan pembayaran ini?'))return;try{const r=await api('/api/anggaran?id='+encodeURIComponent(b.dataset.id),{method:'DELETE'}),j=await r.json().catch(()=>({}));if(r.ok){toast('Catatan dihapus.');await muat()}else toast(j.error||'Gagal menghapus.',1)}catch(e){toast('Gagal terhubung ke server.',1)}});
 const f=q('#agF');if(f)f.onsubmit=async e=>{e.preventDefault();
  try{const r=await api('/api/anggaran',{method:'POST',body:JSON.stringify({pid:String(pr.id),nama:pr.nama,kecamatan:pr.kecamatan,tgl:q('#agD').value,jumlah:q('#agJ').value,ket:q('#agK').value})}),j=await r.json();
   if(!r.ok)return toast(j.error||'Gagal menyimpan.',1);toast('Pembayaran dicatat.');await muat()}catch(x){toast('Gagal terhubung ke server.',1)}};
}
window.loadAnggaran=()=>{if(q('#v-anggaran'))muat()};
})();
