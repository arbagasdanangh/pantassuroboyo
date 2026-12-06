/* Admin v4.13: KINERJA PELAKSANA — rapor per kontraktor/pelaksana dari data proyek + laporan lapangan 30 hari terakhir.
   Skor 0–100 = 50% ketepatan progres vs rencana, 30% proyek tidak terlambat, 20% kelancaran lapangan.
   Murni di browser, hanya wilayah admin. Skor adalah indikator bantu, bukan penilaian resmi. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
let URUT='skor',CARI='';
const jf=async u=>{try{const r=await api(u);return r.ok?await r.json():[]}catch(e){return []}};
const klip=(x,a,b)=>Math.max(a,Math.min(b,x));
function hitung(P,LP){
 const lim=new Date(Date.now()-30*864e5).toLocaleDateString('sv'),G={};
 P.forEach(p=>{const n=String(p.pelaksana||'').trim()||'(Belum diisi)';(G[n]=G[n]||[]).push(p)});
 return Object.entries(G).map(([nama,A])=>{
  const ids=new Set(A.map(p=>String(p.id))),L=LP.filter(x=>ids.has(String(x.pid))&&x.tgl>=lim);
  const aktif=A.filter(p=>(+p.progres||0)<100),dev=A.length?A.reduce((s,p)=>s+((+p.progres||0)-(+p.rencana||0)),0)/A.length:0;
  const telat=A.filter(p=>st(p)==='terlambat').length;
  const lancar=L.length?L.filter(x=>x.kondisi==='lancar'&&x.k3!=='pelanggaran').length/L.length:null;
  const sProg=klip(100+dev*2.5,0,100),sTelat=A.length?100*(1-telat/A.length):100,sLap=lancar==null?null:lancar*100;
  const skor=sLap==null?Math.round(sProg*.625+sTelat*.375):Math.round(sProg*.5+sTelat*.3+sLap*.2);
  return {nama,n:A.length,aktif:aktif.length,selesai:A.length-aktif.length,dev,telat,nl:L.length,lancar,skor,nilai:A.reduce((s,p)=>s+(+p.nilai||0),0)};
 });
}
const warna=s=>s>=80?'success':s>=60?'warning':'danger';
function gambar(R){
 let L=R.filter(x=>!CARI||x.nama.toLowerCase().includes(CARI));
 L.sort(URUT==='skor'?(a,b)=>b.skor-a.skor:URUT==='telat'?(a,b)=>b.telat-a.telat||a.skor-b.skor:URUT==='nilai'?(a,b)=>b.nilai-a.nilai:(a,b)=>a.nama.localeCompare(b.nama));
 q('#v-pelaksana').innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Kinerja Pelaksana</div><div class="small text-muted mb-3">Rapor per pelaksana: 50% ketepatan progres terhadap rencana, 30% proyek tidak terlambat, 20% kelancaran laporan lapangan 30 hari terakhir (bila ada). Indikator bantu, bukan penilaian resmi.</div>
 <div class="row g-2 mb-3"><div class="col-12 col-md-6"><input id="plC" class="form-control form-control-sm" placeholder="Cari pelaksana…" value="${esc(CARI)}" aria-label="Cari pelaksana"></div><div class="col-12 col-md-6"><select id="plU" class="form-select form-select-sm" aria-label="Urutkan"><option value="skor"${URUT==='skor'?' selected':''}>Urut: skor tertinggi</option><option value="telat"${URUT==='telat'?' selected':''}>Urut: paling banyak terlambat</option><option value="nilai"${URUT==='nilai'?' selected':''}>Urut: nilai proyek</option><option value="nama"${URUT==='nama'?' selected':''}>Urut: nama</option></select></div></div>
 <div class="table-responsive"><table class="table table-sm align-middle mb-0"><thead><tr><th>Pelaksana</th><th class="text-end">Proyek</th><th class="text-end">Selesai</th><th class="text-end">Terlambat</th><th class="text-end">Deviasi rata-rata</th><th class="text-end">Lapangan lancar</th><th class="text-end">Nilai (Rp juta)</th><th>Skor</th></tr></thead><tbody>${
 L.map(x=>`<tr><td><b>${esc(x.nama)}</b></td><td class="text-end">${x.n}</td><td class="text-end">${x.selesai}</td><td class="text-end">${x.telat}</td><td class="text-end">${x.dev>0?'+':''}${x.dev.toFixed(1)}%</td><td class="text-end">${x.lancar==null?'–':Math.round(x.lancar*100)+'% ('+x.nl+')'}</td><td class="text-end">${x.nilai.toLocaleString('id-ID')}</td><td><span class="badge text-bg-${warna(x.skor)}">${x.skor}</span></td></tr>`).join('')||'<tr><td colspan="8" class="text-muted text-center py-3">Tidak ada data.</td></tr>'}</tbody></table></div></div>`;
 q('#plU').onchange=e=>{URUT=e.target.value;gambar(R)};
 q('#plC').oninput=e=>{CARI=e.target.value.toLowerCase().trim();const p=e.target.selectionStart;gambar(R);const i=q('#plC');i.focus();i.setSelectionRange(p,p)};
}
window.loadPelaksana=async()=>{
 const el=q('#v-pelaksana');if(!el)return;
 const P=(typeof D!=='undefined'?D:[]).filter(p=>dalam(p.kecamatan));
 const LP=(await jf('/api/lapangan')).filter(x=>dalam(x.kecamatan));
 gambar(hitung(P,LP));
};
})();
