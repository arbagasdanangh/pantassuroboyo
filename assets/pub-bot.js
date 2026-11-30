/* Pantas Suroboyo v3.12 — "Tanya Pantas": asisten tanya-jawab dari data proyek (tanpa server, tanpa API key) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const has=(t,...w)=>w.some(x=>t.includes(x));
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
const num=n=>Math.round(n*10)/10;
const hav=(a,b,c,d)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b),h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
const STP=new Set('yang dan di ke dari untuk apa berapa ada proyek tolong tampilkan lihat saya kami minta dong ya nya itu ini dengan pada progres status'.split(' '));
function filt(t){
 let L=D.slice(),tag=[];
 const kc=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].find(k=>t.includes(norm(k)));
 if(kc){L=L.filter(p=>p.kecamatan===kc);tag.push('Kec. '+kc)}
 if(has(t,'pompa')){L=L.filter(p=>/pompa/i.test(p.jenis));tag.push('Rumah Pompa')}
 else if(has(t,'drainase','saluran','gorong')){L=L.filter(p=>/drainase|saluran|gorong/i.test(p.jenis));tag.push('Drainase')}
 const sm={terlambat:'terlambat',telat:'terlambat',selesai:'selesai',tuntas:'selesai',perhatian:'perhatian',berjalan:'berjalan'};
 const sk=Object.keys(sm).find(k=>t.includes(k));
 if(sk){L=L.filter(p=>st(p)===sm[sk]);tag.push(LBL[sm[sk]])}
 return{L,tag,kc,sk:sk&&sm[sk]}
}
function cari(t){
 const w=t.split(' ').filter(x=>x.length>2&&!STP.has(x));if(!w.length)return null;
 const sc=D.map(p=>{const n=norm(p.nama+' '+(p.pelaksana||'')),s=w.filter(x=>n.includes(x)).length;return[p,s]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 return sc.length&&sc[0][1]>=Math.min(2,w.length)?sc.filter(x=>x[1]===sc[0][1]).map(x=>x[0]).slice(0,4):null
}
const R=(p,r)=>`<button class="bot-r" data-id="${p.id}"><span><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${esc(LBL[st(p)])}</small></span><span>${r}</span></button>`;
const dv=p=>(dev(p)>0?'+':'')+dev(p)+'%';
function jawab(raw,done){
 const t=norm(raw);if(!t)return;
 if(!D||!D.length)return done('Data proyek belum dimuat. Coba lagi sebentar.');
 if(has(t,'bantu','help','bisa apa','contoh'))return done('Saya bisa menjawab dari data proyek, misalnya:<br>• "proyek terlambat di Gubeng"<br>• "tenggat terdekat"<br>• "progres rumah pompa"<br>• "total nilai kontrak drainase"<br>• "proyek terdekat dari saya"<br>• nama proyek atau pelaksana tertentu');
 if(has(t,'terdekat dari saya','dekat saya','sekitar saya','dekat sini')){
  if(!navigator.geolocation)return done('Peramban ini tidak mendukung lokasi.');
  navigator.geolocation.getCurrentPosition(g=>{const L=D.filter(p=>+p.lat&&+p.lng).map(p=>[p,hav(g.coords.latitude,g.coords.longitude,+p.lat,+p.lng)]).sort((a,b)=>a[1]-b[1]).slice(0,4);
   done('Proyek terdekat dari lokasi Anda:'+L.map(([p,k])=>R(p,num(k)+' km')).join(''))},()=>done('Izin lokasi ditolak. Aktifkan izin lokasi lalu tanyakan lagi.'),{timeout:8000});return 1}
 const{L,tag,kc,sk}=filt(t),lb=tag.length?' ('+tag.join(', ')+')':'';
 if(has(t,'tenggat','jatuh tempo','deadline','target')){
  const A=L.filter(p=>p.progres<100&&p.target).sort((a,b)=>sisa(a)-sisa(b)).slice(0,5);
  return done(A.length?'Tenggat terdekat'+lb+':'+A.map(p=>{const d=sisa(p);return R(p,Math.abs(d)+' hari '+(d<0?'lewat':'lagi'))}).join(''):'Tidak ada proyek aktif dengan tenggat'+lb+'.')}
 if(has(t,'tertinggal','terburuk','paling lambat','paling telat','bermasalah')){
  const A=L.filter(p=>p.progres<100).sort((a,b)=>dev(a)-dev(b)).slice(0,5);
  return done(A.length?'Paling tertinggal dari rencana'+lb+':'+A.map(p=>R(p,dv(p))).join(''):'Tidak ada data'+lb+'.')}
 if(has(t,'tercepat','terbaik','paling cepat','unggul')){
  const A=L.slice().sort((a,b)=>dev(b)-dev(a)).slice(0,5);
  return done(A.length?'Paling cepat dari rencana'+lb+':'+A.map(p=>R(p,dv(p))).join(''):'Tidak ada data'+lb+'.')}
 if(has(t,'nilai','anggaran','kontrak','biaya','dana')){
  const s=L.reduce((a,p)=>a+(+p.nilai||0),0);return done(`Total nilai kontrak${lb}: <b>${rp(s)}</b> untuk ${L.length} proyek.`)}
 if(has(t,'pelaksana','kontraktor')&&!cari(t)){
  const M={};L.forEach(p=>{const k=p.pelaksana||'-';(M[k]=M[k]||[]).push(p)});
  const A=Object.entries(M).sort((a,b)=>b[1].length-a[1].length).slice(0,5);
  return done('Pelaksana'+lb+':'+A.map(([k,v])=>`<div style="margin-top:4px">• <b>${esc(k)}</b> — ${v.length} proyek, rata-rata ${Math.round(v.reduce((a,p)=>a+p.progres,0)/v.length)}%</div>`).join(''))}
 if(has(t,'berapa','jumlah','banyak','total','rata','ringkasan','rangkuman','keseluruhan','progres')&&!cari(t)){
  if(!L.length)return done('Tidak ada proyek'+lb+'.');
  const av=Math.round(L.reduce((a,p)=>a+p.progres,0)/L.length);
  return done(`Ada <b>${L.length}</b> proyek${lb}, rata-rata progres <b>${av}%</b>.<br>Selesai ${cnt(L,'selesai')} · Berjalan ${cnt(L,'berjalan')} · Perlu perhatian ${cnt(L,'perhatian')} · Terlambat ${cnt(L,'terlambat')}.`)}
 if(sk||kc){return done(L.length?`Ada ${L.length} proyek${lb}:`+L.slice(0,6).map(p=>R(p,p.progres+'%')).join('')+(L.length>6?`<div style="margin-top:6px;opacity:.7">…dan ${L.length-6} lainnya.</div>`:''):'Tidak ada proyek yang cocok'+lb+'.')}
 if(has(t,'hujan','cuaca','banjir'))return done('Buka detail proyek untuk melihat prakiraan hujan 3 hari di lokasinya. Atau sebutkan nama proyek.');
 const m=cari(t);
 if(m)return done(m.map(p=>`<b>${esc(p.nama)}</b><br>Progres ${p.progres}% (rencana ${p.rencana??'-'}%, ${dv(p)}) · ${esc(LBL[st(p)])}${p.target?'<br>Target '+tgl(p.target)+' ('+sisaTxt(p)+')':''}${R(p,'Buka')}`).join('<hr style="border:0;border-top:1px solid var(--line);margin:8px 0">'));
 done('Maaf, saya belum paham. Coba tanya soal tenggat, proyek terlambat, total nilai, pelaksana, atau sebut nama proyek/kecamatan. Ketik "bantuan" untuk contoh.')
}
/* antarmuka */
const fab=document.createElement('button');fab.className='bot-fab';fab.setAttribute('aria-label','Tanya Pantas');fab.innerHTML='<i class="bi bi-chat-dots-fill"></i> Tanya Pantas';
const P=document.createElement('div');P.className='bot-p';P.setAttribute('role','dialog');P.setAttribute('aria-label','Tanya Pantas');
P.innerHTML='<div class="bot-h"><i class="bi bi-robot"></i> Tanya Pantas<button aria-label="Tutup">✕</button></div><div class="bot-m"></div><div class="bot-c"></div><form class="bot-i"><input type="text" placeholder="Tanya soal proyek…" aria-label="Pertanyaan" maxlength="120" autocomplete="off"><button aria-label="Kirim"><i class="bi bi-send-fill"></i></button></form>';
document.body.append(fab,P);
const M=q('.bot-m',P),I=q('input',P);
const add=(h,c)=>{const d=document.createElement('div');d.className='bot-b '+c;d.innerHTML=h;M.appendChild(d);M.scrollTop=M.scrollHeight;d.querySelectorAll('.bot-r').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p){go(p);if(innerWidth<900)P.classList.remove('on')}})};
const tanya=s=>{add(esc(s),'u');let ok;try{ok=jawab(s,h=>add(h,'a'))}catch(e){add('Terjadi kesalahan saat membaca data.','a')}};
q('.bot-c',P).innerHTML=['Ringkasan','Proyek terlambat','Tenggat terdekat','Paling tertinggal','Total nilai kontrak','Terdekat dari saya'].map(x=>`<button type="button">${x}</button>`).join('');
q('.bot-c',P).querySelectorAll('button').forEach(b=>b.onclick=()=>tanya(b.textContent.toLowerCase()==='ringkasan'?'ringkasan keseluruhan':b.textContent.replace('Terdekat dari saya','proyek terdekat dari saya')));
q('form',P).onsubmit=e=>{e.preventDefault();const v=I.value.trim();if(!v)return;I.value='';tanya(v)};
q('.bot-h button',P).onclick=()=>P.classList.remove('on');
fab.onclick=()=>{P.classList.toggle('on');if(P.classList.contains('on')){if(!M.children.length)add('Halo! Saya <b>Tanya Pantas</b>. Tanyakan soal progres, tenggat, atau proyek terlambat — jawaban diambil langsung dari data proyek. Ketik "bantuan" untuk contoh.','a');I.focus()}};
addEventListener('keydown',e=>{if(e.key==='Escape')P.classList.remove('on')});
})();
