/* Admin v4.11: REKAP MINGGUAN — ringkasan 7 hari terakhir siap tempel ke WhatsApp (teks) dan siap cetak.
   Murni di browser dari data yang sudah ada (proyek, laporan lapangan, kunjungan, laporan warga); hanya wilayah admin. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const jf=async u=>{try{const r=await api(u);return r.ok?await r.json():[]}catch(e){return []}};
const fd=s=>new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const iso=d=>d.toLocaleDateString('sv');
let TEKS='';
function susun(P,LP,KJ,WG,a,b){
 const ok=t=>t>=a&&t<=b,L=LP.filter(x=>ok(x.tgl)),K=KJ.filter(x=>ok(x.tgl)),W=WG.filter(x=>ok(String(x.t||'').slice(0,10)));
 const cnt=(arr,f)=>arr.filter(f).length,n=P.length;
 const rata=n?Math.round(P.reduce((s,p)=>s+(+p.progres||0),0)/n):0;
 const stt={};P.forEach(p=>{const s=st(p);stt[s]=(stt[s]||0)+1});
 const lamb=P.filter(p=>(+p.progres||0)-(+p.rencana||0)<=-10).sort((x,y)=>((+x.progres||0)-(+x.rencana||0))-((+y.progres||0)-(+y.rencana||0))).slice(0,5);
 const mas=L.filter(x=>x.kondisi!=='lancar'||x.k3==='pelanggaran'||x.alat==='rusak'||x.material==='habis').sort((x,y)=>x.tgl<y.tgl?1:-1).slice(0,6);
 const rows=[`*REKAP MINGGUAN PANTAS SUROBOYO*`,`${fd(a)} – ${fd(b)}`,'',
  `*Proyek* (${n}): rata-rata progres ${rata}%`,
  Object.keys(LBL).filter(k=>stt[k]).map(k=>`• ${LBL[k]}: ${stt[k]}`).join('\n')||'• –'];
 if(lamb.length)rows.push('','*Paling tertinggal dari rencana*',...lamb.map(p=>`• ${p.nama} (${p.kecamatan}): ${p.progres}% vs rencana ${p.rencana}%`));
 rows.push('',`*Laporan lapangan*: ${L.length} laporan`,`• Terhambat/berhenti: ${cnt(L,x=>x.kondisi!=='lancar')} · Pelanggaran K3: ${cnt(L,x=>x.k3==='pelanggaran')} · Alat rusak: ${cnt(L,x=>x.alat==='rusak')} · Material habis: ${cnt(L,x=>x.material==='habis')}`);
 if(mas.length)rows.push(...mas.map(x=>`  - ${fd(x.tgl)} ${x.nama}: ${x.kondisi}${x.kendala?' — '+x.kendala:''}`));
 rows.push('',`*Kunjungan*: ${K.length} agenda (selesai ${cnt(K,x=>x.status==='selesai')}, rencana ${cnt(K,x=>x.status==='rencana')}, batal ${cnt(K,x=>x.status==='batal')})`,
  `*Laporan warga*: ${W.length} masuk, ${cnt(W,x=>x.status==='selesai')} selesai`,'',`Dibuat otomatis ${new Date().toLocaleString('id-ID')}`);
 return rows.join('\n');
}
async function muat(){
 const a=q('#rkA').value,b=q('#rkB').value;if(!a||!b||a>b){toast('Rentang tanggal tidak valid.',1);return}
 q('#rkOut').textContent='Memuat…';
 const [LP,KJ,WG]=await Promise.all([jf('/api/lapangan'),jf('/api/kunjungan'),jf('/api/laporan')]);
 const P=D.filter(p=>dalam(p.kecamatan));
 TEKS=susun(P,LP.filter(x=>dalam(x.kecamatan)),KJ.filter(x=>dalam(x.kecamatan)),(WG||[]).filter(x=>dalam(x.kecamatan||'')),a,b);
 q('#rkOut').textContent=TEKS;
}
window.loadRekap=()=>{
 const el=q('#v-rekap');if(!el)return;
 if(!el.dataset.ok){el.dataset.ok=1;
  el.innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Rekap Mingguan</div><div class="small text-muted mb-3">Ringkasan siap kirim ke grup WhatsApp atau cetak. Hanya data wilayah Anda.</div>
  <div class="row g-2 mb-3"><div class="col-6 col-md-3"><label class="form-label small mb-0">Dari</label><input id="rkA" type="date" class="form-control form-control-sm"></div><div class="col-6 col-md-3"><label class="form-label small mb-0">Sampai</label><input id="rkB" type="date" class="form-control form-control-sm"></div>
  <div class="col-12 col-md-6 d-flex gap-2 align-items-end flex-wrap"><button id="rkG" class="btn btn-sm btn-primary"><i class="bi bi-arrow-repeat"></i> Susun</button><button id="rkC" class="btn btn-sm btn-outline-secondary"><i class="bi bi-clipboard"></i> Salin</button><a id="rkW" class="btn btn-sm btn-success" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> WhatsApp</a><button id="rkP" class="btn btn-sm btn-outline-secondary"><i class="bi bi-printer"></i> Cetak</button></div></div>
  <pre id="rkOut" class="rk-out"></pre></div>`;
  const t=new Date(),m=new Date(Date.now()-6*864e5);q('#rkB').value=iso(t);q('#rkA').value=iso(m);
  q('#rkG').onclick=muat;
  q('#rkC').onclick=async()=>{try{await navigator.clipboard.writeText(TEKS);toast('Rekap disalin.')}catch(e){const r=document.createRange();r.selectNodeContents(q('#rkOut'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Teks dipilih, tekan Ctrl+C.')}};
  q('#rkW').onclick=e=>{if(!TEKS){e.preventDefault();return}q('#rkW').href='https://wa.me/?text='+encodeURIComponent(TEKS)};
  q('#rkP').onclick=()=>{document.body.classList.add('rk-print');setTimeout(()=>{window.print();document.body.classList.remove('rk-print')},50)};
 }
 muat();
};
})();
