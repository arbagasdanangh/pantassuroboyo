/* Pantas Suroboyo v3.24 — MODE DEMO JURI: presentasi otomatis berpemandu (teks + narasi suara) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide()&&+p.lat)map.flyTo([+p.lat,+p.lng],15,{duration:.8})},60)};
const OFF=['risk','tour','ukur','rute','siaga','waktu','badai'];
function reset(){OFF.forEach(id=>{const b=q('#'+id);if(b&&b.classList.contains('on'))b.click()});const p=q('.bot-p');if(p)p.classList.remove('on');document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}})}
const klik=s=>{const e=q(s);if(e){e.click();return true}return false};
let tok=0;
async function ketik(txt,id){const f=q('.bot-fab');if(!f)return;if(!q('.bot-p.on'))f.click();await wait(500);const i=q('.bot-p input');if(!i)return;i.value='';for(const c of txt){if(id!==tok)return;i.value+=c;await wait(60)}if(id===tok)q('.bot-p form').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}
const STEPS=[
 {t:'Pantas Suroboyo',s:'Selamat datang di Pantas Suroboyo, aplikasi pemantau proyek rumah pompa dan drainase kota. Terbuka bagi warga, dan membantu petugas mengambil keputusan.',d:6500,run:()=>{tab('map')}},
 {t:'Peta & zona risiko',s:'Seluruh proyek tampil langsung di peta. Zona risiko memberi pendar merah di sekitar proyek yang terlambat, sehingga masalah terlihat dalam sekejap.',d:8000,ok:'#risk',run:()=>{tab('map');setTimeout(()=>klik('#risk'),500)}},
 {t:'Skor kesehatan & tahapan',s:'Setiap proyek punya skor kesehatan, tahapan pekerjaan berbobot, dan peringatan bila progres mandek. Petugas langsung tahu proyek mana yang harus dikejar lebih dulu.',d:9500,run:()=>{const A=D.filter(p=>p.progres<100);if(window.skorProyek)A.sort((a,b)=>window.skorProyek(a).s-window.skorProyek(b).s);go(A[0]||D[0])}},
 {t:'Tanya Pantas',s:'Tanya Pantas menjawab pertanyaan dengan bahasa sehari-hari, langsung dari data proyek.',d:8500,ok:'.bot-fab',run:()=>ketik('proyek terlambat',tok)},
 {t:'Rencana kunjungan lapangan',s:'Rencana kunjungan lapangan menyusun rute terdekat ke proyek bermasalah, siap dibuka di Google Maps.',d:9000,ok:'#rute',run:()=>{tab('map');setTimeout(()=>{klik('#rute');setTimeout(()=>klik('.mtool.rute .go'),900)},400)}},
 {t:'Siaga Hujan',s:'Siaga Hujan menggabungkan prakiraan cuaca nyata dengan kesiapan proyek. Coba simulasi hujan seratus milimeter, dan kecamatan yang rawan langsung terlihat.',d:11000,ok:'#siaga',run:()=>{tab('map');setTimeout(()=>{klik('#siaga');setTimeout(()=>{const b=[...document.querySelectorAll('.sgc button')].find(x=>x.dataset.v==='100');if(b)b.click()},2500)},400)}},
 {t:'Mesin Waktu',s:'Mesin Waktu memutar ulang perkembangan seluruh proyek dari catatan pertama sampai hari ini.',d:9500,ok:'#waktu',run:()=>{tab('map');setTimeout(()=>klik('#waktu'),400)}},
 {t:'Simulasi Badai',s:'Dan inilah ujiannya. Hujan ekstrem diguyurkan ke kota. Pompa yang selesai menyala, sedangkan kecamatan dengan drainase belum siap mulai tergenang.',d:22000,ok:'#badai',run:()=>{tab('map');setTimeout(()=>{klik('#badai');setTimeout(()=>{const b=q('.bd-i button[data-k="ekstrem"]');if(b)b.click()},900)},400)}},
 {t:'Terima kasih',s:'Pantas Suroboyo: transparan bagi warga, tegas bagi petugas, dan siap menghadapi musim hujan. Terima kasih.',d:7000,run:()=>{}}
];
let on=false,i=0,timer=null,paused=false,mute=false,bar=null,tick=null,t0=0,dur=0;
const suara=txt=>{try{speechSynthesis.cancel();if(mute)return;const u=new SpeechSynthesisUtterance(txt);u.lang='id-ID';u.rate=.98;const v=speechSynthesis.getVoices().find(x=>/^id/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};
function tampil(){const s=STEPS[i];
 q('.tg b',bar).textContent=`Demo ${i+1}/${STEPS.length}`;q('h5',bar).textContent=s.t;q('p',bar).textContent=s.s;q('#dmp',bar).textContent=paused?'▶':'❚❚';q('#dmm',bar).textContent=mute?'🔇':'🔊'}
function jalan(){
 clearTimeout(timer);clearInterval(tick);const id=++tok,s=STEPS[i];
 reset();tampil();
 if(s.ok&&!q(s.ok)){return lanjut(1)}
 setTimeout(()=>{if(id===tok)s.run()},350);suara(s.s);
 dur=Math.max(s.d,s.s.length*75+2500);t0=Date.now();
 tick=setInterval(()=>{const f=Math.min(1,(Date.now()-t0)/dur);q('.pg i',bar).style.width=(f*100)+'%'},120);
 if(!paused)timer=setTimeout(()=>lanjut(1),dur)}
function lanjut(n){tok++;let j=i+n;if(j>=STEPS.length){selesai();return}if(j<0)j=0;i=j;jalan()}
function selesai(){clearInterval(tick);clearTimeout(timer);try{speechSynthesis.cancel()}catch(e){}q('.pg i',bar).style.width='100%';q('h5',bar).textContent='Demo selesai';q('p',bar).textContent='Ketuk ↻ untuk mengulang atau ✕ untuk menutup.';q('.tg b',bar).textContent='Selesai';q('#dmp',bar).textContent='↻'}
function berhenti(){on=false;tok++;clearTimeout(timer);clearInterval(tick);try{speechSynthesis.cancel()}catch(e){}if(bar){bar.remove();bar=null}document.body.classList.remove('dm-on');reset();document.removeEventListener('keydown',kd)}
const kd=e=>{if(e.key==='Escape')berhenti();else if(e.key==='ArrowRight')lanjut(1);else if(e.key==='ArrowLeft')lanjut(-1)};
function mulai(){
 if(on)return;on=true;i=0;paused=false;document.body.classList.add('dm-on');
 bar=document.createElement('div');bar.className='dm';bar.setAttribute('role','region');bar.setAttribute('aria-label','Mode demo juri');bar.setAttribute('aria-live','polite');
 bar.innerHTML='<div class="tg"><i></i><b></b> · Mode Demo</div><h5></h5><p></p><div class="pg"><i></i></div><div class="ct"><span>Esc untuk keluar · ←/→ pindah</span><button id="dmb" aria-label="Sebelumnya">⏮</button><button id="dmp" aria-label="Jeda atau putar">❚❚</button><button id="dmn" aria-label="Berikutnya">⏭</button><button id="dmm" aria-label="Suara">🔊</button><button class="x" id="dmx" aria-label="Keluar dari demo">✕</button></div>';
 document.body.appendChild(bar);document.addEventListener('keydown',kd);
 q('#dmx',bar).onclick=berhenti;q('#dmn',bar).onclick=()=>lanjut(1);q('#dmb',bar).onclick=()=>lanjut(-1);
 q('#dmm',bar).onclick=()=>{mute=!mute;if(mute){try{speechSynthesis.cancel()}catch(e){}}else suara(STEPS[i].s);tampil()};
 q('#dmp',bar).onclick=()=>{if(q('.tg b',bar).textContent==='Selesai'){i=0;paused=false;jalan();return}paused=!paused;if(paused){clearTimeout(timer);try{speechSynthesis.pause()}catch(e){}}else{try{speechSynthesis.resume()}catch(e){}const sisa=Math.max(1500,dur-(Date.now()-t0));t0=Date.now()-(dur-sisa);timer=setTimeout(()=>lanjut(1),sisa)}tampil()};
 jalan()}
setInterval(()=>{const box=q('#plus');if(!box||q('.demobtn',box)||typeof D==='undefined'||!D||!D.length)return;
 const e=document.createElement('button');e.className='demobtn';e.innerHTML='▶ Demo untuk Juri<small>Presentasi otomatis ±2 menit dengan narasi suara</small>';e.onclick=()=>window.mulaiDemoJuri();
 const a=q('.bdbtn',box)||q('.waktubtn',box)||q('.sgbtn',box)||q('.pgrid',box);a?a.before(e):box.append(e)},1800);

/* satu-satunya pintu demo: tombol Beranda, Panduan (?), dan perintah suara. Bila belum ada data proyek, otomatis memuat data contoh lalu memulai. */
window.mulaiDemoJuri=()=>{if((typeof D==='undefined'||!D||!D.length)&&!/[?&]demo=1/.test(location.search)){location.href='/?demo=1&juri=1';return}mulai()};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#abDemo');if(!a)return;e.preventDefault();const d=q('#about');try{if(d&&d.close)d.close()}catch(x){}setTimeout(()=>window.mulaiDemoJuri(),250)});
if(/[?&]juri=1/.test(location.search)){let k=0;const w=setInterval(()=>{if(typeof D==='undefined'||!D||!D.length)return;k++;if(q('#badai')||k>12){clearInterval(w);setTimeout(mulai,800)}},500)}
})();
