/* Admin v4.9: EKSPOR DATA — unduh CSV (UTF-8 + BOM, terbuka rapi di Excel) untuk Proyek, Laporan Lapangan, Agenda Kunjungan, Laporan Warga.
   Mengikuti wilayah admin; sel berawalan = + - @ diberi tanda kutip agar aman dari injeksi rumus. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const aman=v=>{let s=v==null?'':String(v).replace(/\r?\n/g,' ');if(typeof v!=='number'&&/^[=+\-@\t]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csv=(H,R)=>'﻿'+[H.map(h=>aman(h[1])).join(';'),...R.map(r=>H.map(h=>aman(typeof h[0]==='function'?h[0](r):r[h[0]])).join(';'))].join('\r\n');
const unduh=(nama,isi)=>{const b=new Blob([isi],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nama;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const tgl=()=>new Date().toLocaleDateString('sv');
const jf=async u=>{const r=await api(u);if(!r.ok)throw new Error('gagal');return r.json()};
const dalam=k=>{const S=sc();return !S.length||S.includes(k)};
const SET={
 proyek:{l:'Data Proyek',i:'bi-collection',h:'Semua proyek: progres, rencana, nilai, pelaksana, target, status',
  get:async()=>D.filter(p=>dalam(p.kecamatan)),
  kol:[['id','ID'],['nama','Nama'],['jenis','Jenis'],['kecamatan','Kecamatan'],['progres','Progres (%)'],['rencana','Rencana (%)'],[p=>(+p.progres||0)-(+p.rencana||0),'Deviasi (%)'],[p=>LBL[st(p)],'Status'],['nilai','Nilai (Rp juta)'],['pelaksana','Pelaksana'],['target','Target selesai'],['catatan','Catatan'],[p=>String(p.upd||'').slice(0,10),'Diperbarui']]},
 lapangan:{l:'Laporan Lapangan',i:'bi-cone-striped',h:'Laporan harian kondisi lapangan',
  get:()=>jf('/api/lapangan'),
  kol:[['tgl','Tanggal'],['nama','Proyek'],['kecamatan','Kecamatan'],['kondisi','Kondisi'],['pekerja','Pekerja'],['cuaca','Cuaca'],['material','Material'],['alat','Alat'],['k3','K3'],['kendala','Kendala'],['oleh','Pelapor']]},
 kunjungan:{l:'Agenda Kunjungan',i:'bi-geo-alt',h:'Rencana & hasil kunjungan lapangan',
  get:()=>jf('/api/kunjungan'),
  kol:[['tgl','Tanggal'],['nama','Proyek'],['kecamatan','Kecamatan'],['status','Status'],['kondisi','Kondisi proyek'],['tujuan','Tujuan'],['hasil','Hasil'],['oleh','Petugas']]},
 warga:{l:'Laporan Warga',i:'bi-megaphone',h:'Laporan masyarakat & statusnya',
  get:async()=>{const a=await jf('/api/laporan');return a.filter(r=>dalam(r.kecamatan||''))||a},
  kol:[['kode','Kode'],['t','Waktu'],['jenis','Jenis'],['status','Status'],['kecamatan','Kecamatan'],['lat','Lat'],['lng','Lng'],['ket','Keterangan'],['kon','Dikonfirmasi (jml)']]}};
function tampil(){
 q('#ekg').innerHTML=Object.entries(SET).map(([k,s])=>`<div class="col-md-6"><div class="border rounded-3 p-3 h-100 d-flex gap-3 align-items-center"><i class="bi ${s.i} fs-2 text-primary"></i><div class="flex-grow-1"><b>${s.l}</b><div class="small text-muted">${s.h}</div><div class="small text-muted ek-n" data-k="${k}"></div></div><button class="btn btn-sm btn-primary ek-b" data-k="${k}"><i class="bi bi-download"></i> CSV</button></div></div>`).join('');
 q('#ekg').querySelectorAll('.ek-b').forEach(b=>b.onclick=async()=>{const k=b.dataset.k,s=SET[k];b.disabled=true;
  try{let R=await s.get();R=Array.isArray(R)?R:[];const kon=r=>Array.isArray(r.kon)?r.kon.length:r.kon;
   if(k==='warga')R=R.map(r=>({...r,kon:kon(r)}));
   unduh(`pantas-${k}-${tgl()}.csv`,csv(s.kol,R));q(`.ek-n[data-k=${k}]`).textContent=R.length+' baris diunduh';toast(`${s.l}: ${R.length} baris diunduh.`)}
  catch(e){toast('Gagal mengambil data.',1)}finally{b.disabled=false}})}
window.loadEkspor=tampil;
})();
