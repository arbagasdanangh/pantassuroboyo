/* Pantas Suroboyo v3.25 — ASISTEN SUARA: bicara ke aplikasi (perintah & pertanyaan), jawaban dibacakan. Perintah juga bisa diketik di Tanya Pantas. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iv=setInterval(()=>{if(q('.bot-fab')&&q('.bot-p form')&&typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{pasang()}catch(e){console.warn('pub-suara',e)}}},700);
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const has=(t,...w)=>w.some(x=>t.includes(x));
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.6})},60)};
const gerak=p=>{const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(R.length){let l=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)l=R[i].t;return l}return p.upd?String(p.upd).slice(0,10):null};
const cur=p=>(p.tahap||[]).find(t=>t.s<100);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function pasang(){
 const P=q('.bot-p'),F=q('form',P),I=q('input',P),M=q('.bot-m',P),BF=q('.bot-fab'),H=q('.bot-h',P);
 let voice=false,conv=false,rec=null,listening=false;
 const live=document.createElement('div');live.className='vm-live';live.setAttribute('aria-live','polite');P.insertBefore(live,F);
 const say=(h,sm)=>{live.innerHTML=(sm?'<small>'+sm+'</small>':'')+h;live.classList.add('on')};const hide=()=>live.classList.remove('on');
 /* bicara */
 function bicara(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';u.rate=.98;const v=speechSynthesis.getVoices().find(x=>/^id/i.test(x.lang));if(v)u.voice=v;u.onend=()=>{if(conv)setTimeout(dengar,500)};speechSynthesis.speak(u)}catch(e){}}
 const baca=s=>s.replace(/Kec\./g,'Kecamatan').replace(/%/g,' persen').replace(/[•→]/g,'').replace(/\s—\s/g,', ').replace(/\bmm\b/g,'milimeter').replace(/\s+/g,' ').trim().slice(0,430);
 const ekstrak=n=>{const c=n.cloneNode(true),rows=[...c.querySelectorAll('.bot-r')].map(b=>((b.querySelector('b')||{}).textContent||'')+', '+((b.querySelector('span:last-child')||{}).textContent||''));c.querySelectorAll('.bot-r').forEach(b=>b.remove());let t=c.textContent.replace(/\s+/g,' ').trim();if(rows.length)t+=' '+rows.slice(0,3).join('. ')+'.';return baca(t)};
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('bot-b')&&n.classList.contains('a')&&!n.dataset.mine&&voice){voice=false;bicara(ekstrak(n))}}))).observe(M,{childList:true});
 /* gelembung buatan sendiri */
 const bub=(h,c)=>{const d=document.createElement('div');d.className='bot-b '+c;d.dataset.mine=1;d.innerHTML=h;M.appendChild(d);M.scrollTop=M.scrollHeight;d.querySelectorAll('.bot-r').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p){go(p);if(innerWidth<900)P.classList.remove('on')}})};
 const rw=(p,sub,v)=>`<button class="bot-r" data-id="${p.id}"><span><b>${esc(p.nama)}</b><small>${sub}</small></span><span>${v}</span></button>`;
 const klik=s=>{const e=q(s);if(e){e.click();return true}return false};
 const act=(msg,fn)=>({h:msg,sp:msg,fn,close:true});
 function tangani(t){
  t=t.replace(/^(hai |halo |hei |hey |ok |oke )?pantas( suroboyo)?\s*/,'').replace(/^tolong\s+/,'').trim();if(!t)return null;
  const mm=(t.match(/(\d{2,3})\s*(mm|milimeter)/)||[])[1];
  if(has(t,'terima kasih','makasih','thanks'))return{h:'Sama-sama! Senang bisa membantu.',sp:'Sama-sama! Senang bisa membantu.'};
  if(has(t,'brifing','briefing','kabar hari ini','ringkasan hari ini')&&window.brifingPantas){const b=window.brifingPantas();return{h:esc(b),sp:b}}
  if(has(t,'demo juri','jalankan demo','mulai demo','presentasi'))return act('Memulai demo juri.',()=>klik('.demobtn'));
  if(has(t,'badai','simulasi hujan')){const k=has(t,'ekstrem')?'ekstrem':has(t,'ringan')?'ringan':has(t,'lebat')?'lebat':null;return act('Menjalankan simulasi badai'+(k?' '+k:'')+'.',()=>{tab('map');setTimeout(()=>{if(!klik('#badai'))return;if(k)setTimeout(()=>klik(`.bd-i button[data-k="${k}"]`),900)},450)})}
  if(has(t,'siaga','kesiapan hujan','risiko genangan','risiko banjir'))return act('Membuka Siaga Hujan'+(mm?' dengan simulasi '+mm+' milimeter':'')+'.',()=>{tab('map');setTimeout(()=>{if(!klik('#siaga'))return;if(mm)setTimeout(()=>{const b=[...document.querySelectorAll('.sgc button')].find(x=>x.dataset.v===String(+mm));if(b)b.click()},2500)},450)});
  if(has(t,'mesin waktu','putar ulang','perkembangan proyek'))return act('Memutar ulang perkembangan proyek.',()=>{tab('map');setTimeout(()=>klik('#waktu'),450)});
  if(has(t,'rute','kunjungan'))return act('Menyusun rute kunjungan lapangan.',()=>{tab('map');setTimeout(()=>{if(klik('#rute'))setTimeout(()=>klik('.mtool.rute .go'),900)},450)});
  if(has(t,'tur proyek','keliling proyek'))return act('Memulai tur proyek.',()=>{tab('map');setTimeout(()=>klik('#tour'),450)});
  if(has(t,'zona risiko'))return act('Menampilkan zona risiko.',()=>{tab('map');setTimeout(()=>klik('#risk'),450)});
  if(has(t,'pindai','ukur progres','kamera progres','cek progres kamera'))return act('Membuka Pindai Progres.',()=>klik('.pdbtn'));
  if(has(t,'ukur jarak'))return act('Mengaktifkan pengukur jarak.',()=>{tab('map');setTimeout(()=>klik('#ukur'),450)});
  if(has(t,'mode tv','layar tv'))return act('Membuka mode TV.',()=>klik('.tvbtn'));
  if(has(t,'laporan mingguan'))return act('Membuka laporan mingguan.',()=>klik('.lprbtn'));
  if(has(t,'kalender'))return act('Membuka kalender tenggat.',()=>klik('.calbtn'));
  if(has(t,'paling kritis','kritis','bermasalah','perlu intervensi','skor','kesehatan')&&window.skorProyek){
   const A=D.filter(p=>p.progres<100).map(p=>({p,k:window.skorProyek(p)})).sort((a,b)=>a.k.s-b.k.s).slice(0,3);if(!A.length)return{h:'Semua proyek sudah selesai.',sp:'Semua proyek sudah selesai.'};
   return{h:'Proyek paling perlu intervensi:'+A.map(x=>rw(x.p,esc(x.k.r.slice(0,2).join(' · ')||'Kec. '+x.p.kecamatan),'skor '+x.k.s)).join(''),sp:'Proyek paling kritis adalah '+A.map(x=>`${x.p.nama}, skor ${x.k.s}${x.k.r[0]?', karena '+x.k.r[0]:''}`).join('. Berikutnya ')+'.'}}
  if(has(t,'mandek','tidak bergerak','diam')){
   const T=U(iso(new Date())),A=D.filter(p=>p.progres<100).map(p=>{const g=gerak(p);return{p,h:g?Math.floor((T-U(g))/864e5):null}}).filter(x=>x.h!=null&&x.h>=30).sort((a,b)=>b.h-a.h).slice(0,4);
   return A.length?{h:`${A.length} proyek mandek ≥30 hari:`+A.map(x=>rw(x.p,'progres '+x.p.progres+'%',x.h+' hari')).join(''),sp:`Ada ${A.length} proyek mandek. Terlama: ${A[0].p.nama}, diam ${A[0].h} hari.`}:{h:'Tidak ada proyek yang mandek lebih dari 30 hari.',sp:'Tidak ada proyek yang mandek lebih dari tiga puluh hari.'}}
  if(has(t,'tahap')){
   const act2=D.filter(p=>p.progres<100&&cur(p)),ws=t.split(' ').filter(w=>w.length>3&&w!=='tahap'&&w!=='tahapan');
   const hit=act2.filter(p=>ws.some(w=>norm(cur(p).k).includes(w)));
   if(hit.length)return{h:`${hit.length} proyek di tahap tersebut:`+hit.slice(0,5).map(p=>rw(p,esc(cur(p).k)+' ('+cur(p).s+'%)',p.progres+'%')).join(''),sp:`Ada ${hit.length} proyek di tahap itu, antara lain ${hit.slice(0,3).map(p=>p.nama).join(', ')}.`};
   const G={};act2.forEach(p=>{G[cur(p).k]=(G[cur(p).k]||0)+1});const E=Object.entries(G).sort((a,b)=>b[1]-a[1]).slice(0,5);
   return E.length?{h:'Posisi tahapan proyek berjalan:<br>'+E.map(([k,n])=>`• ${esc(k)}: ${n}`).join('<br>'),sp:'Posisi tahapan proyek berjalan. '+E.map(([k,n])=>`${k}, ${n} proyek`).join('. ')+'.'}:{h:'Belum ada data tahapan pekerjaan.',sp:'Belum ada data tahapan pekerjaan.'}}
  return null}
 /* hook kirim: perintah ditangani lebih dulu, sisanya diserahkan ke Tanya Pantas */
 F.addEventListener('submit',e=>{const v=I.value.trim();if(!v)return;const r=tangani(norm(v));if(!r)return;
  e.preventDefault();e.stopImmediatePropagation();I.value='';bub(esc(v),'u');bub(r.h,'a');if(voice||r.fn)bicara(baca(r.sp));voice=false;
  if(r.fn){setTimeout(()=>{r.fn();if(r.close)setTimeout(()=>P.classList.remove('on'),1400)},700)}},true);
 /* kontrol mikrofon */
 const fab=document.createElement('button');fab.type='button';fab.className='vm-mic';fab.setAttribute('aria-label','Bicara ke Pantas');fab.title='Bicara ke Pantas';fab.innerHTML='<i class="bi bi-mic-fill m"></i><span class="w"><i></i><i></i><i></i><i></i><i></i></span>';F.insertBefore(fab,I);
 const cvb=document.createElement('button');cvb.className='vm-cv';cvb.type='button';cvb.textContent='∞ suara';cvb.title='Percakapan terus-menerus (mikrofon menyala lagi setelah dijawab)';cvb.setAttribute('aria-pressed','false');H.insertBefore(cvb,H.querySelector('button'));
 cvb.onclick=()=>{conv=!conv;cvb.classList.toggle('on',conv);cvb.setAttribute('aria-pressed',conv)};
 function kirim(t){voice=true;I.value=t;F.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}
 function dengar(){
  if(!SR){say('Peramban ini belum mendukung pengenalan suara. Gunakan Chrome atau Edge, atau ketik perintahnya.');setTimeout(hide,4500);return}
  if(listening)return;try{speechSynthesis.cancel()}catch(e){}
  if(!P.classList.contains('on'))BF.click();
  rec=new SR();rec.lang='id-ID';rec.interimResults=true;rec.maxAlternatives=1;rec.continuous=false;let got=false;
  rec.onstart=()=>{listening=true;fab.classList.add('on');say('Silakan bicara…','Mendengarkan')};
  rec.onresult=e=>{let t='',fin=false;for(const r of e.results){t+=r[0].transcript;if(r.isFinal)fin=true}I.value=t;say(esc(t),'Mendengarkan');if(fin){got=true;hide();kirim(t.trim())}};
  rec.onerror=e=>{const m={'not-allowed':'Izin mikrofon ditolak. Aktifkan izin mikrofon di peramban.','no-speech':'Tidak terdengar suara. Coba lagi.','audio-capture':'Mikrofon tidak ditemukan.','network':'Pengenalan suara butuh koneksi internet.'}[e.error];if(m){say(m);setTimeout(hide,3500)}conv=false;cvb.classList.remove('on')};
  rec.onend=()=>{listening=false;fab.classList.remove('on');if(!got)setTimeout(hide,1200)};
  try{rec.start()}catch(e){}}
 fab.onclick=()=>{if(listening){try{rec.stop()}catch(e){}return}dengar()};
 /* chip tambahan */
 const C=q('.bot-c',P);[['Proyek paling kritis','proyek paling kritis'],['Proyek mandek','proyek mandek'],['Simulasi badai','jalankan simulasi badai ekstrem']].forEach(([a,b])=>{const x=document.createElement('button');x.type='button';x.textContent=a;x.onclick=()=>{I.value=b;F.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))};C.appendChild(x)});
}
})();
