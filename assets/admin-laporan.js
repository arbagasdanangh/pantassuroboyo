/* Admin v3.47: LAPORAN BULANAN CETAK — dokumen A4 siap cetak / simpan PDF dari data yang sudah ada */
(()=>{
const q=s=>document.querySelector(s);
const jf=async u=>{try{const r=await api(u);return r.ok?await r.json():null}catch(e){return null}};
const bln=m=>new Date(m+'-01T00:00:00Z').toLocaleDateString('id-ID',{month:'long',year:'numeric',timeZone:'UTC'});
const tgl=t=>new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'});
const sc=()=>typeof scope==='function'?scope():[];
const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):0;
const JN={banjir:'Genangan / banjir',tersumbat:'Saluran tersumbat',rusak:'Kerusakan',lain:'Lainnya'};
const PS={aktif:'Beroperasi',siaga:'Siaga',gangguan:'Gangguan',mati:'Mati'};
const SC={selesai:'#2563eb',berjalan:'#16a34a',perhatian:'#d97706',terlambat:'#dc2626'};

/* nilai progres terakhir pada/sebelum tanggal batas (YYYY-MM-DD) */
const pada=(p,batas)=>{const R=(p.riwayat||[]).filter(r=>r&&r.t&&r.t<=batas).sort((a,b)=>a.t<b.t?-1:1);return R.length?R[R.length-1].p:0};

async function bangun(){
 const m=q('#lcm').value||new Date().toISOString().slice(0,7),s=m+'-01',nx=new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),1)),e=new Date(nx-864e5).toISOString().slice(0,10);
 const S=sc(),A=D.filter(p=>!S.length||S.includes(p.kecamatan));
 q('#lc-area').innerHTML='<div class="text-muted p-4 text-center">Menyusun laporan…</div>';
 const [lap,pmp,jad]=await Promise.all([jf('/api/laporan'),fetch('/api/pompa').then(r=>r.json()).catch(()=>null),fetch('/api/jadwal').then(r=>r.json()).catch(()=>null)]);
 const c=k=>A.filter(p=>st(p)===k).length,rata=avg(A.map(p=>p.progres)),rcn=avg(A.map(p=>p.rencana));
 const nilai=A.reduce((x,p)=>x+(+p.nilai||0),0);
 /* delta bulan: akhir bulan dikurangi sebelum awal bulan */
 const sebelum=new Date(new Date(s+'T00:00:00Z')-864e5).toISOString().slice(0,10);
 const dm=A.map(p=>({p,d:pada(p,e)-pada(p,sebelum),end:pada(p,e)})).filter(x=>x.d>0).sort((a,b)=>b.d-a.d);
 const selBln=A.filter(p=>p.progres>=100&&(p.riwayat||[]).some(r=>r.p>=100&&r.t>=s&&r.t<=e));
 const kec={};A.forEach(p=>{(kec[p.kecamatan]=kec[p.kecamatan]||[]).push(p)});
 const KR=Object.entries(kec).map(([k,L])=>({k,n:L.length,a:avg(L.map(p=>p.progres)),t:L.filter(p=>st(p)==='terlambat').length,s:L.filter(p=>p.progres>=100).length})).sort((a,b)=>a.k.localeCompare(b.k));
 const kritis=A.filter(p=>st(p)==='terlambat'||st(p)==='perhatian').sort((a,b)=>(a.progres-a.rencana)-(b.progres-b.rencana));
 const L=(lap||[]).filter(r=>r.t&&r.t.slice(0,7)===m),Ls=(lap||[]).filter(r=>r.status==='selesai'&&r.upd&&r.upd.slice(0,7)===m);
 const jn={};L.forEach(r=>jn[r.jenis]=(jn[r.jenis]||0)+1);
 const pm=A.filter(p=>p.jenis==='Rumah Pompa'&&p.progres>=100),pn={};pm.forEach(p=>{const x=pmp&&pmp[p.id]?pmp[p.id].s:'belum';pn[x]=(pn[x]||0)+1});
 const jb=(jad||[]).filter(j=>j.tgl>=s&&j.tgl<=e&&(!S.length||S.includes(j.kecamatan)));
 const tot=A.length||1;let x0=0;
 const bar=['selesai','berjalan','perhatian','terlambat'].map(k=>{const w=c(k)/tot*100,r=`<rect x="${x0}%" y="0" width="${w}%" height="22" fill="${SC[k]}"/>`;x0+=w;return r}).join('');
 const th='style="text-align:left"';
 q('#lc-area').innerHTML=`<article class="lc-page" id="lc-doc">
 <header class="lc-h"><div><div class="lc-k">PEMERINTAH KOTA SURABAYA</div><h1>Laporan Bulanan Proyek Rumah Pompa &amp; Drainase</h1><div class="lc-p">Periode ${esc(bln(m))}${S.length?' · Wilayah: '+esc(S.join(', ')):' · Seluruh kota'}</div></div><div class="lc-m">Dicetak ${esc(tgl(new Date()))}<br>oleh ${esc(SES&&(SES.nama||SES.user)||'-')}</div></header>
 <h2>1. Ringkasan</h2>
 <div class="lc-g"><div><b>${A.length}</b><span>Total proyek</span></div><div><b>${rata}%</b><span>Rata-rata progres (rencana ${rcn}%)</span></div><div><b>${typeof rp==='function'?rp(nilai):nilai}</b><span>Total nilai kontrak</span></div><div><b>${selBln.length}</b><span>Selesai bulan ini</span></div></div>
 <svg class="lc-bar" viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">${bar}</svg>
 <div class="lc-lg">${['selesai','berjalan','perhatian','terlambat'].map(k=>`<span><i style="background:${SC[k]}"></i>${LBL[k]} ${c(k)}</span>`).join('')}</div>
 <h2>2. Kemajuan bulan ${esc(bln(m))}</h2>
 ${dm.length?`<table><thead><tr><th ${th}>Proyek</th><th ${th}>Kecamatan</th><th>Naik</th><th>Progres akhir</th></tr></thead><tbody>${dm.slice(0,10).map(x=>`<tr><td>${esc(x.p.nama)}</td><td>${esc(x.p.kecamatan)}</td><td class="n">+${x.d}%</td><td class="n">${x.end}%</td></tr>`).join('')}</tbody></table>${dm.length>10?`<div class="lc-s">…dan ${dm.length-10} proyek lain mengalami kemajuan.</div>`:''}`:'<p class="lc-e">Tidak ada pencatatan kemajuan pada bulan ini.</p>'}
 ${selBln.length?`<p>Proyek selesai: ${selBln.map(p=>esc(p.nama)).join('; ')}.</p>`:''}
 <h2>3. Rekap per kecamatan</h2>
 <table><thead><tr><th ${th}>Kecamatan</th><th>Proyek</th><th>Rata-rata progres</th><th>Selesai</th><th>Terlambat</th></tr></thead><tbody>${KR.map(r=>`<tr><td>${esc(r.k)}</td><td class="n">${r.n}</td><td class="n">${r.a}%</td><td class="n">${r.s}</td><td class="n${r.t?' r':''}">${r.t}</td></tr>`).join('')}</tbody></table>
 <h2>4. Proyek terlambat &amp; perlu perhatian</h2>
 ${kritis.length?`<table><thead><tr><th ${th}>Proyek</th><th ${th}>Kecamatan</th><th>Progres</th><th>Rencana</th><th ${th}>Catatan lapangan</th></tr></thead><tbody>${kritis.slice(0,25).map(p=>`<tr><td>${esc(p.nama)}</td><td>${esc(p.kecamatan)}</td><td class="n">${p.progres}%</td><td class="n">${p.rencana}%</td><td>${esc((p.catatan||'—').slice(0,110))}</td></tr>`).join('')}</tbody></table>${kritis.length>25?`<div class="lc-s">Ditampilkan 25 teratas dari ${kritis.length}.</div>`:''}`:'<p class="lc-e">Tidak ada proyek terlambat.</p>'}
 <h2>5. Operasional &amp; layanan warga</h2>
 <div class="lc-2"><div><h3>Rumah pompa selesai: ${pm.length}</h3>${pm.length?`<ul>${Object.entries(pn).map(([k,v])=>`<li>${esc(PS[k]||'Belum dilaporkan')}: ${v}</li>`).join('')}</ul>`:'<p class="lc-e">Belum ada.</p>'}</div>
 <div><h3>Laporan warga bulan ini: ${L.length}</h3>${L.length?`<ul>${Object.entries(jn).map(([k,v])=>`<li>${esc(JN[k]||k)}: ${v}</li>`).join('')}<li>Telah selesai ditangani: ${Ls.length}</li></ul>`:'<p class="lc-e">Tidak ada laporan.</p>'}</div>
 <div><h3>Jadwal pemeliharaan: ${jb.length}</h3>${jb.length?`<ul>${jb.slice(0,6).map(j=>`<li>${esc(j.judul)} (${esc(j.kecamatan)})</li>`).join('')}</ul>`:'<p class="lc-e">Tidak ada jadwal.</p>'}</div></div>
 <footer class="lc-t"><div>Mengetahui,<br><br><br><br>(................................)<br>Kepala Dinas</div><div>Surabaya, ${esc(tgl(new Date()))}<br><br><br><br>(................................)<br>${esc(SES&&(SES.nama||SES.user)||'Petugas')}</div></footer>
 <div class="lc-src">Sumber: sistem Pantas Suroboyo — data per ${esc(tgl(new Date()))}. Progres bulanan dihitung dari riwayat pencatatan.</div></article>`;
 q('#lc-print').disabled=false}

function cetak(){
 const doc=q('#lc-doc');if(!doc)return;
 let r=q('#print-root');if(!r){r=document.createElement('div');r.id='print-root';document.body.appendChild(r)}
 r.innerHTML=doc.outerHTML;document.body.classList.add('printing');
 const done=()=>{document.body.classList.remove('printing');r.innerHTML='';removeEventListener('afterprint',done)};
 addEventListener('afterprint',done);setTimeout(()=>window.print(),50)}

window.loadLaporan=()=>{if(!q('#lcm').value)q('#lcm').value=new Date().toISOString().slice(0,7);bangun()};
q('#lcm').onchange=bangun;q('#lc-print').onclick=cetak;q('#lc-go').onclick=bangun;
})();
