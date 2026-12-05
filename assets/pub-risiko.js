/* Pantas Suroboyo v3.44 — CEK RISIKO GENANGAN DI LOKASI SAYA
   Warga memilih lokasi (GPS atau kecamatan) lalu mendapat skor risiko 0–100 beserta alasan dan saran,
   dari: kesiapan rumah pompa & drainase terdekat, status operasional pompa, laporan warga terbuka di sekitar, dan prakiraan hujan 3 hari (Open-Meteo).
   Model heuristik untuk kesadaran warga — bukan peta banjir resmi. Semua perhitungan di peramban; lokasi tidak dikirim ke server kami. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const jr=d=>d<1?Math.round(d*1000)+' m':d.toFixed(1)+' km';
const LV=[[30,'Rendah','#16a34a','bi-emoji-smile-fill'],[55,'Sedang','#d97706','bi-emoji-neutral-fill'],[75,'Tinggi','#ea580c','bi-emoji-frown-fill'],[101,'Sangat tinggi','#dc2626','bi-exclamation-octagon-fill']];
const jf=async u=>{try{const r=await fetch(u);return r.ok?await r.json():null}catch(e){return null}};
let dlg=null,pos=null;

async function hujan(lat,lng){
 const j=await jf(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&daily=precipitation_sum&timezone=Asia%2FJakarta&forecast_days=3`);
 const a=j&&j.daily&&j.daily.precipitation_sum;return a&&a.length?{mm:Math.max(...a.map(x=>+x||0)),hari:a}:null}

async function hitung(lat,lng){
 const [P,R,H]=await Promise.all([jf('/api/pompa'),jf('/api/laporan?publik=1'),hujan(lat,lng)]);
 const dekat=D.filter(p=>+p.lat).map(p=>({p,d:km(lat,lng,+p.lat,+p.lng)})).sort((a,b)=>a.d-b.d);
 const pompa=dekat.filter(x=>x.p.jenis==='Rumah Pompa'&&x.d<=3),dren=dekat.filter(x=>x.p.jenis==='Drainase'&&x.d<=2);
 const F=[];let cp=0,cd=0;
 /* kesiapan pompa: kontribusi tiap pompa berkurang menurut jarak; pompa gangguan/mati tidak dihitung */
 pompa.forEach(x=>{const s=P&&P[x.p.id]&&P[x.p.id].s,w=1-x.d/3.5,eff=(x.p.progres/100)*(s==='gangguan'||s==='mati'?0:s?1:.9);cp=Math.max(cp,eff*w)});
 if(pompa.length){const n=pompa[0],s=P&&P[n.p.id]&&P[n.p.id].s;
  F.push(n.p.progres>=100?(s==='gangguan'||s==='mati'?['r',`Rumah pompa terdekat (${n.p.nama}, ${jr(n.d)}) sedang ${s==='mati'?'mati':'gangguan'}.`]:['g',`Rumah pompa terdekat sudah selesai${s==='aktif'?' dan beroperasi':''}: ${n.p.nama} (${jr(n.d)}).`]):['w',`Rumah pompa terdekat masih dibangun (${n.p.progres}%): ${n.p.nama} (${jr(n.d)}).`])}
 else F.push(['w','Tidak ada rumah pompa dalam radius 3 km pada data proyek.']);
 if(dren.length){cd=dren.reduce((s,x)=>s+(x.p.progres/100)*(1-x.d/2.5),0)/dren.length;const t=dren.filter(x=>x.p.progres<100).length;
  F.push(t?['w',`${t} dari ${dren.length} proyek drainase di sekitar (≤2 km) masih berjalan; rata-rata ${Math.round(dren.reduce((s,x)=>s+x.p.progres,0)/dren.length)}%.`]:['g',`${dren.length} proyek drainase di sekitar (≤2 km) sudah selesai.`])}
 else F.push(['w','Tidak ada proyek drainase tercatat dalam radius 2 km.']);
 const lap=(R||[]).filter(r=>r.status!=='selesai'&&km(lat,lng,r.lat,r.lng)<=1),dampak=lap.reduce((s,r)=>s+1+(+r.kon||0),0);
 if(lap.length)F.push(['r',`${lap.length} laporan warga terbuka dalam radius 1 km (${dampak} warga terdampak).`]);else F.push(['g','Tidak ada laporan genangan terbuka dalam radius 1 km.']);
 const cover=Math.min(1,(pompa.length||dren.length?0.55*cp+0.45*cd:0.15)+(pompa.length&&dren.length?0:0));
 let skor=(1-cover)*85+Math.min(25,dampak*8);
 if(H){const f=Math.min(1,.35+H.mm/70);skor*=f;F.push([H.mm>=50?'r':H.mm>=20?'w':'g',`Prakiraan hujan 3 hari: puncak ${Math.round(H.mm)} mm/hari (${H.hari.map(x=>Math.round(x)).join(' · ')} mm).`])}
 else{skor*=.7;F.push(['w','Prakiraan hujan tidak dapat dimuat; skor dihitung tanpa data cuaca.'])}
 skor=Math.max(0,Math.min(100,Math.round(skor)));
 return{skor,F,dekat:dekat.slice(0,3),H,lap:lap.length}}

function saran(r){
 const t=[];
 if(r.skor>=55)t.push('Siapkan Tas Siaga Banjir dan simpan dokumen penting di tempat tinggi.','Pindahkan kendaraan dan barang elektronik dari lantai dasar saat hujan lebat.');
 if(r.skor>=30)t.push('Pantau pengumuman resmi dan Peringatan Dini Hujan di Beranda.');
 t.push('Jangan membuang sampah ke saluran; saluran tersumbat memperparah genangan.','Lihat air naik atau saluran tersumbat? Laporkan lewat tombol Lapor Warga.');
 if(r.skor>=75)t.push('Saat air naik cepat, matikan listrik dan menjauh dari genangan. Darurat: hubungi 112.');
 return t}

function gauge(s,c){const R=54,C=2*Math.PI*R,off=C*(1-s/100*.75);
 return `<svg viewBox="0 0 140 140" class="rk-gauge" role="img" aria-label="Skor risiko ${s} dari 100"><circle cx="70" cy="70" r="${R}" class="rk-bg" stroke-dasharray="${C*.75} ${C}" transform="rotate(135 70 70)"/><circle cx="70" cy="70" r="${R}" class="rk-fg" style="stroke:${c};--c:${C};--o:${off}" stroke-dasharray="${C} ${C}" stroke-dashoffset="${C}" transform="rotate(135 70 70)"/><text x="70" y="72" class="rk-n">${s}</text><text x="70" y="92" class="rk-l">dari 100</text></svg>`}

async function periksa(lat,lng,nama){
 const out=q('.rk-o',dlg);out.innerHTML='<div class="rk-ld"><i class="bi bi-hourglass-split"></i> Menghitung risiko…</div>';
 const r=await hitung(lat,lng),L=LV.find(l=>r.skor<l[0]),ik={g:'bi-check-circle-fill',w:'bi-exclamation-triangle-fill',r:'bi-x-octagon-fill'};
 out.innerHTML=`<div class="rk-res" style="--lv:${L[2]}"><div class="rk-top">${gauge(r.skor,L[2])}<div><div class="rk-lv"><i class="bi ${L[3]}"></i> Risiko ${L[1]}</div><div class="rk-m">${e2(nama)}</div></div></div>
 <div class="rk-sec">Mengapa skor ini?</div>${r.F.map(([k,t])=>`<div class="rk-f rk-${k}"><i class="bi ${ik[k]}"></i><span>${e2(t)}</span></div>`).join('')}
 <div class="rk-sec">Yang bisa Anda lakukan</div><ul class="rk-s">${saran(r).map(t=>`<li>${e2(t)}</li>`).join('')}</ul>
 <div class="rk-sec">Proyek terdekat</div>${r.dekat.map(x=>`<button type="button" class="rk-p" data-id="${x.p.id}"><span><b>${e2(x.p.nama)}</b><small>Kec. ${e2(x.p.kecamatan)} · ${x.p.progres}%</small></span><span>${jr(x.d)}</span></button>`).join('')}
 <div class="rk-bt"><button type="button" id="rkwa"><i class="bi bi-whatsapp"></i> Bagikan hasil</button><button type="button" id="rklp"><i class="bi bi-megaphone-fill"></i> Lapor genangan</button></div>
 <div class="rk-n2">Perkiraan sederhana untuk kewaspadaan, <b>bukan</b> peta banjir resmi. Lokasi Anda diproses di perangkat dan tidak disimpan.</div></div>`;
 const fg=q('.rk-fg',out);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(fg)fg.style.strokeDashoffset=fg.style.getPropertyValue('--o')}));
 out.querySelectorAll('.rk-p').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);dlg.close();if(p){tab(wide()?'map':'list');setTimeout(()=>show(p),80)}});
 q('#rkwa',out).onclick=()=>{const tx=`Risiko genangan di ${nama}: ${r.skor}/100 (${L[1]}). Cek lokasimu di ${location.origin}`;if(navigator.share)navigator.share({text:tx}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(tx),'_blank','noopener')};
 q('#rklp',out).onclick=()=>{dlg.close();window.PANTAS_WARGA?window.PANTAS_WARGA.buka('buat'):0}}

function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp rk-dlg';dlg.setAttribute('aria-label','Cek risiko lokasi');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 const K=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 dlg.innerHTML=`<div class="rk-h"><b><i class="bi bi-shield-exclamation"></i> Cek Risiko Lokasi</b><button type="button" class="rk-x" aria-label="Tutup">✕</button></div>
 <p class="rk-i">Seberapa rawan genangan di tempat Anda? Pilih lokasi untuk melihat skor, alasan, dan saran.</p>
 <button type="button" class="rk-gps"><i class="bi bi-crosshair"></i> Gunakan lokasi saya</button><div class="rk-or">atau pilih kecamatan</div>
 <select id="rkk" aria-label="Kecamatan"><option value="">— pilih kecamatan —</option>${K.map(k=>`<option ${k===ls('pantas-kec')?'selected':''}>${e2(k)}</option>`).join('')}</select><div class="rk-o"></div>`;
 q('.rk-x',dlg).onclick=()=>dlg.close();
 q('.rk-gps',dlg).onclick=()=>{
  if(!navigator.geolocation){q('.rk-o',dlg).innerHTML='<div class="rk-ld">Peramban tidak mendukung lokasi. Pilih kecamatan.</div>';return}
  q('.rk-o',dlg).innerHTML='<div class="rk-ld"><i class="bi bi-hourglass-split"></i> Mencari lokasi…</div>';
  navigator.geolocation.getCurrentPosition(p=>periksa(p.coords.latitude,p.coords.longitude,'Lokasi Anda'),()=>{q('.rk-o',dlg).innerHTML='<div class="rk-ld">Izin lokasi ditolak. Pilih kecamatan di bawah.</div>'},{enableHighAccuracy:true,timeout:12000})};
 q('#rkk',dlg).onchange=e=>{const k=e.target.value;if(!k)return;const L=D.filter(p=>p.kecamatan===k&&+p.lat);if(!L.length)return;
  periksa(L.reduce((s,p)=>s+ +p.lat,0)/L.length,L.reduce((s,p)=>s+ +p.lng,0)/L.length,'Kecamatan '+k+' (titik tengah proyek)')};
 dlg.showModal()}
window.PANTAS_RISIKO={buka,hitung};
setInterval(()=>{const box=q('#plus');if(!box||!ok()||q('.rkbtn',box))return;const b=document.createElement('button');b.type='button';b.className='btn rkbtn';b.innerHTML='<i class="bi bi-shield-exclamation"></i> Cek Risiko Lokasi';b.onclick=buka;box.prepend(b)},1500);
if(new URLSearchParams(location.search).get('risiko')==='1'){const w=setInterval(()=>{if(ok()){clearInterval(w);buka()}},500)}
})();
