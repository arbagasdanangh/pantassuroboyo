/* Pantas Suroboyo v3.36 — empat fitur baru:
   1) Simulasi Percepatan  2) Adu Kecamatan  3) Laporan Kecamatan (cetak / simpan PDF)  4) Tas Siaga Banjir (daftar periksa) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
const sig=n=>n>0?'+'+n:''+n;
const taruh=(box,el)=>{const g=q('.pgrid',box);g?box.insertBefore(el,g):box.append(el)};
const hariKe=n=>{const d=new Date(today()+'T00:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('sv')};
const kecs=()=>[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort((a,b)=>a.localeCompare(b));

/* ---------- 1. Simulasi Percepatan ---------- */
function etaHari(p){
 const r=(p.riwayat||[]).filter(x=>x&&x.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(r.length<2)return null;
 const a=r[0],b=r[r.length-1],d=(new Date(b.t)-new Date(a.t))/864e5;if(d<=0||b.p<=a.p)return null;
 return Math.ceil((100-p.progres)/((b.p-a.p)/d))}
function pasangSimulasi(box){
 if(q('.sim',box))return;
 const X=D.filter(p=>p.progres<100).map(p=>({p,n:etaHari(p),s:sisa(p)})).filter(x=>x.n!=null&&x.s!=null);
 const el=document.createElement('section');el.className='sim';
 if(!X.length){el.innerHTML='<h3><i class="bi bi-speedometer2"></i> Simulasi Percepatan</h3><div class="empty2">Butuh riwayat progres dan target pada proyek aktif untuk membuat simulasi.</div>';taruh(box,el);return}
 el.innerHTML=`<h3><i class="bi bi-speedometer2"></i> Simulasi Percepatan</h3><div class="sim-s">Seberapa cepat pekerjaan harus ditambah agar proyek selesai sebelum target?</div>
 <label class="sim-l">Tambahan kecepatan kerja <b id="simv">+0%</b></label><input class="sim-r" type="range" min="0" max="100" step="10" value="0" aria-label="Tambahan kecepatan kerja dalam persen"><div class="sim-o"></div>`;
 taruh(box,el);
 const out=q('.sim-o',el),v=q('#simv',el),rg=q('.sim-r',el);
 const hitung=()=>{const k=+rg.value,f=1+k/100;v.textContent='+'+k+'%';
  const Y=X.map(x=>({...x,m:Math.ceil(x.n/f)})),tw=Y.filter(x=>x.m<=x.s),rs=Y.filter(x=>x.m>x.s);
  const mx=Math.max(...Y.map(x=>x.m));
  out.innerHTML=`<div class="sim-big"><b>${tw.length}</b> dari ${Y.length} proyek tepat waktu</div><div class="sim-bar"><i style="width:${(tw.length/Y.length*100).toFixed(1)}%"></i></div>
  <div class="sim-e"><i class="bi bi-calendar-check"></i> Semua proyek tuntas sekitar <b>${esc(tgl(hariKe(mx)))}</b></div>`+
  (rs.length?'<div class="sim-t">Masih berisiko</div>'+rs.slice().sort((a,b)=>(b.m-b.s)-(a.m-a.s)).slice(0,3).map(x=>{const need=x.s>0?Math.ceil((x.n/x.s-1)*100):null;
   return `<button type="button" class="pr" data-id="${x.p.id}"><span class="n"><b>${esc(x.p.nama)}</b><small>Kec. ${esc(x.p.kecamatan)} · ${x.s<0?'target sudah lewat '+(-x.s)+' hari':'perlu ±'+need+'% lebih cepat'}</small></span><span class="cd late">${x.p.progres}%<small>progres</small></span></button>`}).join(''):'<div class="sim-ok">Pada kecepatan ini semua proyek diperkirakan selesai sebelum target.</div>')+
  '<div class="sim-n">Simulasi sederhana dari kecepatan progres sebelumnya; bukan jaminan jadwal.</div>';
  out.querySelectorAll('.pr').forEach(b=>b.onclick=()=>{const p=D.find(z=>z.id==b.dataset.id);if(p)go(p)})};
 rg.oninput=hitung;hitung()}

/* ---------- 2. Adu Kecamatan ---------- */
function statKec(k){const L=D.filter(p=>p.kecamatan===k);return{n:L.length,av:avg(L,'progres'),rc:avg(L,'rencana'),tl:L.filter(p=>st(p)==='terlambat').length,nl:L.reduce((s,p)=>s+(+p.nilai||0),0)}}
function pasangAdu(box){
 if(q('.adu',box))return;
 const K=kecs();if(K.length<2)return;
 let a=ls('aduA'),b=ls('aduB');if(!K.includes(a))a=K[0];if(!K.includes(b)||b===a)b=K.find(x=>x!==a);
 const el=document.createElement('section');el.className='adu';
 const sel=(id,v)=>`<select id="${id}" aria-label="Pilih kecamatan">${K.map(k=>`<option ${k===v?'selected':''}>${esc(k)}</option>`).join('')}</select>`;
 el.innerHTML=`<h3><i class="bi bi-people-fill"></i> Adu Kecamatan</h3><div class="adu-p">${sel('aduA',a)}<span>vs</span>${sel('aduB',b)}</div><div class="adu-t"></div>`;
 taruh(box,el);
 const t=q('.adu-t',el),sa=q('#aduA',el),sb=q('#aduB',el);
 const gambar=()=>{const A=statKec(sa.value),B=statKec(sb.value);ls('aduA',sa.value);ls('aduB',sb.value);
  const R=[['Jumlah proyek',A.n,B.n,0,x=>x],['Progres rata-rata',A.av,B.av,1,x=>x+'%'],['Rencana rata-rata',A.rc,B.rc,0,x=>x+'%'],['Selisih vs rencana',A.av-A.rc,B.av-B.rc,1,x=>sig(x)+' poin'],['Proyek terlambat',A.tl,B.tl,-1,x=>x],['Nilai kontrak',A.nl,B.nl,0,x=>rp(x)]];
  t.innerHTML=R.map(([l,x,y,w,f])=>{const ca=w===0||x===y?'':((w>0?x>y:x<y)?'win':''),cb=w===0||x===y?'':((w>0?y>x:y<x)?'win':'');
   return `<div class="adu-r"><b class="${ca}">${esc(String(f(x)))}</b><span>${esc(l)}</span><b class="${cb}">${esc(String(f(y)))}</b></div>`}).join('')+(sa.value===sb.value?'<div class="empty2">Pilih dua kecamatan yang berbeda.</div>':'')};
 sa.onchange=sb.onchange=gambar;gambar()}

/* ---------- 3. Laporan Kecamatan (cetak / PDF) ---------- */
function pasangLaporan(box){
 if(q('.lpk',box))return;
 const K=kecs();if(!K.length)return;
 const el=document.createElement('section');el.className='lpk';
 el.innerHTML=`<h3><i class="bi bi-printer-fill"></i> Laporan Kecamatan</h3><div class="lpk-s">Satu halaman ringkas untuk dicetak atau disimpan sebagai PDF.</div><select id="lpkk" aria-label="Pilih kecamatan"><option value="">Semua kecamatan</option>${K.map(k=>`<option>${esc(k)}</option>`).join('')}</select><button type="button" class="lpk-go"><i class="bi bi-file-earmark-pdf"></i> Cetak / Simpan PDF</button><div class="lpk-n">Di dialog cetak, pilih "Simpan sebagai PDF" untuk berkas digital.</div>`;
 taruh(box,el);
 q('.lpk-go',el).onclick=()=>{
  const k=q('#lpkk',el).value,L=D.filter(p=>!k||p.kecamatan===k).sort((a,b)=>dev(a)-dev(b)),ttl=k?'Kecamatan '+k:'Seluruh Kota';
  const tl=L.filter(p=>p.progres<100&&p.target).sort((a,b)=>sisa(a)-sisa(b))[0];
  q('#cetak').innerHTML=`<h3>Laporan Progres Rumah Pompa & Drainase – ${esc(ttl)}</h3><p>Per ${esc(tgl(today()))} · ${L.length} proyek · progres rata-rata ${avg(L,'progres')}% (rencana ${avg(L,'rencana')}%, selisih ${sig(avg(L,'progres')-avg(L,'rencana'))} poin) · Selesai ${cnt(L,'selesai')}, Berjalan ${cnt(L,'berjalan')}, Perlu perhatian ${cnt(L,'perhatian')}, Terlambat ${cnt(L,'terlambat')}${tl?` · Tenggat terdekat: ${esc(tl.nama)} (${esc(sisaTxt(tl))})`:''}</p>
  <table><tr><th>Proyek</th><th>Jenis</th><th>Kecamatan</th><th>Pelaksana</th><th>Progres</th><th>Rencana</th><th>Deviasi</th><th>Status</th><th>Target</th><th>Catatan</th></tr>${L.map(p=>`<tr><td>${esc(p.nama)}</td><td>${esc(p.jenis)}</td><td>${esc(p.kecamatan)}</td><td>${esc(p.pelaksana)}</td><td>${p.progres}%</td><td>${p.rencana}%</td><td>${sig(dev(p))}%</td><td>${esc(LBL[st(p)])}</td><td>${esc(tgl(p.target))}</td><td>${esc(p.catatan||'')}</td></tr>`).join('')}</table><p style="margin-top:10px;font-size:10px">Sumber: Pemerintah Kota Surabaya – Monitoring Proyek. Dicetak ${esc(location.origin+location.pathname)}</p>`;
  print()}}

/* ---------- 4. Tas Siaga Banjir ---------- */
const TAS=['Dokumen penting (KTP, KK, ijazah, sertifikat) dalam map/kantong kedap air','Senter dan baterai cadangan','Power bank terisi penuh','Obat pribadi dan kotak P3K','Air minum dan makanan siap saji untuk 3 hari','Pakaian ganti, selimut, dan jas hujan','Uang tunai secukupnya','Masker dan alat kebersihan diri','Peluit dan radio kecil (opsional)','Catatan kontak keluarga & nomor darurat (112)','Listrik dimatikan & barang berharga dinaikkan bila air mulai naik','Tahu jalur dan titik kumpul evakuasi terdekat'];
function pasangTas(box){
 if(q('.tas',box))return;
 let S={};try{S=JSON.parse(ls('tasSiaga')||'{}')}catch(e){}
 const el=document.createElement('section');el.className='tas';
 const n=()=>TAS.filter((_,i)=>S[i]).length;
 el.innerHTML=`<h3><i class="bi bi-backpack2-fill"></i> Tas Siaga Banjir</h3><div class="tas-p"><span class="tas-b"><i></i></span><b></b></div><div class="tas-l">${TAS.map((t,i)=>`<label><input type="checkbox" data-i="${i}" ${S[i]?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div><div class="tas-f"><a href="tel:112"><i class="bi bi-telephone-fill"></i> Darurat: 112</a><button type="button" class="tas-r">Atur ulang</button></div><div class="tas-n">Daftar periksa umum; centang tersimpan di perangkat ini. Ikuti arahan resmi pemerintah saat siaga.</div>`;
 taruh(box,el);
 const upd=()=>{const c=n();q('.tas-b i',el).style.width=(c/TAS.length*100)+'%';q('.tas-p b',el).textContent=c+' / '+TAS.length+(c===TAS.length?' — siap!':'')};
 el.querySelectorAll('input').forEach(c=>c.onchange=()=>{S[c.dataset.i]=c.checked?1:0;ls('tasSiaga',JSON.stringify(S));upd()});
 q('.tas-r',el).onclick=()=>{S={};ls('tasSiaga','{}');el.querySelectorAll('input').forEach(c=>c.checked=false);upd()};
 upd()}

setInterval(()=>{const box=q('#plus');if(!box||!ok())return;
 try{pasangSimulasi(box);pasangAdu(box);pasangLaporan(box);pasangTas(box)}catch(e){console.warn('pub-baru3',e)}},1200);
})();
