/* Pantas Suroboyo v3.6 — fitur baru publik: ringkasan, tenggat, pantauan, prediksi, palet cari, ke atas */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const WA_LAPOR=window.PANTAS_WA||'';const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
const row=(p,right)=>`<button class="pr" data-id="${p.id}"><span class="n"><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${p.progres}%</small></span>${right}</button>`;
function plus(){
 if(!D||!D.length)return;const H=q('#homex');if(!H)return;
 let box=q('#plus');if(!box){box=document.createElement('section');box.id='plus';box.className='plus rv';H.parentNode.insertBefore(box,H)}
 const aktif=D.filter(p=>p.progres<100),ok=D.filter(p=>dev(p)>=0).length,tl=cnt(D,'terlambat'),dv=Math.round(D.reduce((a,p)=>a+dev(p),0)/D.length);
 const cls=tl?'bad':(dv>=0?'ok':'');
 const ins=`<div class="insight ${cls}"><i class="bi bi-lightbulb-fill"></i><div><b>${ok} dari ${D.length} proyek sesuai atau melampaui rencana</b><span>${tl?tl+' proyek terlambat perlu perhatian. ':'Tidak ada proyek terlambat. '}Rata-rata deviasi ${dv>0?'+':''}${dv}% dari rencana.</span></div></div>`;
 const tg=aktif.filter(p=>p.target).sort((a,b)=>sisa(a)-sisa(b)).slice(0,4).map(p=>{const d=sisa(p);return row(p,`<span class="cd ${d<0?'late':d<=30?'soon':''}">${Math.abs(d)}<small>${d<0?'hari lewat':'hari lagi'}</small></span>`)}).join('')||'<div class="empty2">Tidak ada tenggat aktif.</div>';
 const SN=(()=>{try{return JSON.parse(ls('snap')||'{}')}catch(e){return{}}})();
 const fv=D.filter(p=>FAV.has(p.id)).map(p=>{const dl=SN[p.id]!=null?p.progres-SN[p.id]:0;return row(p,`<span class="cd ${dl?'soon':''}">${p.progres}%<small>${dl?(dl>0?'+':'')+dl+'% baru':esc(LBL[st(p)])}</small></span>`)}).join('')||'<div class="empty2">Belum ada. Buka detail proyek lalu ketuk ★ Pantau agar muncul di sini.</div>';
 const KS=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort(),kc=KS.includes(ls('kec'))?ls('kec'):'';
 const KL=D.filter(p=>p.kecamatan==kc),kav=KL.length?Math.round(KL.reduce((a,p)=>a+p.progres,0)/KL.length):0;
 const kw=`<div class="pw" style="grid-column:1/-1"><h3><i class="bi bi-geo-alt-fill"></i> Kecamatan Saya <select id="kecsel" class="ksel" aria-label="Pilih kecamatan"><option value="">Pilih kecamatan…</option>${KS.map(k=>`<option ${k==kc?'selected':''}>${esc(k)}</option>`).join('')}</select></h3>${kc?`<div class="ksum"><b>${KL.length}</b> proyek · rata-rata <b>${kav}%</b> · <b class="${cnt(KL,'terlambat')?'late':'good'}">${cnt(KL,'terlambat')}</b> terlambat · <b>${cnt(KL,'selesai')}</b> selesai</div>`+KL.slice().sort((a,b)=>dev(a)-dev(b)).slice(0,4).map(p=>row(p,`<span class="cd ${dev(p)<0?'late':''}">${dev(p)>0?'+':''}${dev(p)}%<small>deviasi</small></span>`)).join(''):'<div class="empty2">Pilih kecamatan Anda untuk melihat ringkasan proyek di wilayah sendiri.</div>'}${kc?`<a class="lapor" target="_blank" rel="noopener" href="${wak}"><i class="bi bi-whatsapp"></i> Bagikan ringkasan kecamatan</a>`:''}</div>`;
 const ung=D.filter(p=>dev(p)>0).sort((a,b)=>dev(b)-dev(a)).slice(0,3).map(p=>row(p,`<span class="cd good">+${dev(p)}%<small>di atas rencana</small></span>`)).join('');
 const wak=kc?'https://wa.me/?text='+encodeURIComponent(`Ringkasan proyek drainase & rumah pompa Kec. ${kc}: ${KL.length} proyek, rata-rata progres ${kav}%, ${cnt(KL,'terlambat')} terlambat. `+location.origin+location.pathname):'';
 box.innerHTML=ins+`<div class="pgrid"><div class="pw"><h3><i class="bi bi-calendar-event"></i> Tenggat Terdekat</h3>${tg}</div><div class="pw"><h3><i class="bi bi-star-fill"></i> Pantauan Saya</h3>${fv}</div></div>`;
 box.querySelectorAll('.pr').forEach(b=>b.onclick=()=>go(D.find(p=>p.id==b.dataset.id)));
 const ks=q('#kecsel');if(ks)ks.onchange=()=>{ls('kec',ks.value);plus()};
 requestAnimationFrame(()=>box.classList.add('in'));
}
function pred(){
 const p=D.find(x=>x.id==sel),d=q('#detail');if(!p||!d||q('.pred',d)||p.progres>=100)return;
 const r=(p.riwayat||[]).slice().sort((a,b)=>a.t.localeCompare(b.t));if(r.length<2)return;
 const a=r[0],b=r[r.length-1],days=(new Date(b.t)-new Date(a.t))/864e5;if(days<=0||b.p<=a.p)return;
 const v=(b.p-a.p)/days,need=Math.ceil((100-p.progres)/v),eta=new Date(Date.now()+need*864e5),late=p.target&&eta>new Date(p.target);
 const el=document.createElement('div');el.className='pred '+(p.target?(late?'bad':'ok'):'');
 el.innerHTML=`<i class="bi bi-graph-up-arrow"></i><div><b>Perkiraan selesai ${tgl(eta.toISOString().slice(0,10))}</b>Kecepatan ${(v*30).toFixed(1)}% per bulan dari riwayat progres${p.target?late?` — diperkirakan melewati target ${tgl(p.target)}.`:` — masih sesuai target ${tgl(p.target)}.`:'.'}</div>`;
 const bar=q('.bar',d);if(bar)bar.after(el)
}
function lapor(){const p=D.find(x=>x.id==sel),d=q('#detail'),kv=d&&q('.d-kv',d);if(!p||!kv||q('.lapor',d))return;
 const t=`Halo, saya ingin melaporkan kendala/masukan terkait proyek "${p.nama}" (Kec. ${p.kecamatan}). `+location.origin+location.pathname+'#p'+p.id+'\n\nKeterangan: ';
 const a=document.createElement('a');a.className='btn lapor';a.target='_blank';a.rel='noopener';a.href='https://wa.me/'+WA_LAPOR+'?text='+encodeURIComponent(t);a.innerHTML='<i class="bi bi-megaphone"></i> Laporkan kendala / beri masukan';kv.after(a);
 const nt=document.createElement('div');nt.className='pnote';nt.innerHTML='<label><i class="bi bi-journal-text"></i> Catatan pribadi <small>(hanya di perangkat ini)</small></label><textarea rows="2" maxlength="400" placeholder="Mis. jalan alternatif, kontak RT, hal yang ingin dicek…"></textarea>';
 const ta=q('textarea',nt);ta.value=ls('note'+p.id)||'';ta.oninput=()=>ls('note'+p.id,ta.value);a.after(nt)}
function snap(){if(typeof sel==='undefined'||sel==null)return;const p=D.find(x=>x.id==sel);if(!p||!FAV.has(p.id))return;let S={};try{S=JSON.parse(ls('snap')||'{}')}catch(e){}S[p.id]=p.progres;ls('snap',JSON.stringify(S))}
const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{plus();pred();lapor();if(n==='show')snap()}catch(e){}return r}};
['render','show','fav'].forEach(wrap);
const iv=setInterval(()=>{if(D&&D.length){plus();clearInterval(iv);try{let S={};try{S=JSON.parse(ls('snap')||'{}')}catch(e){}let ch=0;D.forEach(p=>{if(FAV.has(p.id)&&S[p.id]==null){S[p.id]=p.progres;ch=1}});if(ch)ls('snap',JSON.stringify(S))}catch(e){}}},300);

/* aksesibilitas: ukuran teks & kontras tinggi */
const H=document.documentElement,fs=+(ls('fs')||0),hc=ls('hc')=='1';H.dataset.fs=fs;if(hc)H.dataset.hc='1';
const acc=document.createElement('button');acc.className='ib';acc.title='Ukuran teks (ketuk bergantian), tekan lama untuk kontras tinggi';acc.setAttribute('aria-label','Ukuran teks dan kontras');acc.innerHTML='<i class="bi bi-type"></i>';
let pt;const toggleHc=()=>{const on=H.dataset.hc!='1';on?H.dataset.hc='1':delete H.dataset.hc;ls('hc',on?'1':'0')};
acc.onclick=()=>{const n=((+H.dataset.fs||0)+1)%3;H.dataset.fs=n;ls('fs',n)};
acc.onpointerdown=()=>{pt=setTimeout(()=>{toggleHc();pt=0;acc.dataset.skip=1},650)};acc.onpointerup=acc.onpointerleave=()=>clearTimeout(pt);
acc.addEventListener('click',e=>{if(acc.dataset.skip){delete acc.dataset.skip;e.stopImmediatePropagation();H.dataset.fs=fs}},true);
const ta=q('.top-act');if(ta)ta.prepend(acc);
/* pencarian suara */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,qi=q('#q');
if(SR&&qi){const mic=document.createElement('button');mic.type='button';mic.className='mic';mic.setAttribute('aria-label','Cari dengan suara');mic.innerHTML='<i class="bi bi-mic-fill"></i>';qi.parentNode.appendChild(mic);
 mic.onclick=()=>{const r=new SR();r.lang='id-ID';r.interimResults=false;mic.classList.add('rec');r.onresult=e=>{qi.value=e.results[0][0].transcript.replace(/[.,]$/,'');qi.dispatchEvent(new Event('input',{bubbles:true}))};r.onend=r.onerror=()=>mic.classList.remove('rec');try{r.start()}catch(e){mic.classList.remove('rec')}}}
/* glosarium */
const gl=document.createElement('dialog');gl.className='kp';gl.setAttribute('aria-label','Arti istilah');
gl.innerHTML=`<div style="padding:18px"><div class="fx fx-b fx-c" style="margin-bottom:10px"><b style="font-size:1.1rem"><i class="bi bi-book"></i> Arti Istilah</b><button class="xbtn" aria-label="Tutup" style="border:0;background:none;font-size:1.2rem;cursor:pointer">✕</button></div><dl class="gls"><dt>Progres</dt><dd>Persentase pekerjaan yang sudah selesai di lapangan.</dd><dt>Rencana</dt><dd>Persentase yang seharusnya sudah tercapai pada hari ini menurut jadwal kontrak.</dd><dt>Deviasi</dt><dd>Selisih progres dan rencana. Negatif berarti tertinggal dari jadwal, positif berarti lebih cepat.</dd><dt>Berjalan</dt><dd>Sesuai rencana atau tertinggal kurang dari 1 poin.</dd><dt>Perlu Perhatian</dt><dd>Tertinggal 1 sampai 4 poin dari rencana.</dd><dt>Terlambat</dt><dd>Tertinggal 5 poin persen atau lebih dari rencana.</dd><dt>Selesai</dt><dd>Progres sudah 100%.</dd><dt>Perkiraan selesai</dt><dd>Dihitung dari kecepatan kenaikan progres pada riwayat, bukan janji resmi.</dd></dl></div>`;
document.body.appendChild(gl);q('.xbtn',gl).onclick=()=>gl.close();gl.onclick=e=>{if(e.target===gl)gl.close()};
const gb=document.createElement('button');gb.className='ib';gb.title='Arti istilah';gb.setAttribute('aria-label','Arti istilah');gb.innerHTML='<i class="bi bi-book"></i>';gb.onclick=()=>gl.showModal();if(ta)ta.prepend(gb);
/* tombol ke atas */
const fab=document.createElement('button');fab.className='fab';fab.setAttribute('aria-label','Kembali ke atas');fab.innerHTML='<i class="bi bi-arrow-up"></i>';
fab.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(fab);
addEventListener('scroll',()=>fab.classList.toggle('show',scrollY>500),{passive:true});

/* palet pencarian cepat: Ctrl/⌘+K */
const dlg=document.createElement('dialog');dlg.className='kp';dlg.setAttribute('aria-label','Cari proyek');
dlg.innerHTML='<input type="search" placeholder="Ketik nama proyek, kecamatan, atau pelaksana…" aria-label="Cari proyek"><div class="kp-l"></div><div class="kp-h">Enter untuk membuka · Esc untuk menutup</div>';
document.body.appendChild(dlg);const inp=q('input',dlg),lst=q('.kp-l',dlg);
function kfill(){const t=inp.value.toLowerCase().trim(),L=D.filter(p=>!t||[p.nama,p.kecamatan,p.pelaksana,p.jenis].join(' ').toLowerCase().includes(t)).slice(0,8);
 lst.innerHTML=L.map(p=>row(p,`<span class="cd">${p.progres}%<small>${esc(LBL[st(p)])}</small></span>`)).join('')||'<div class="empty2" style="padding:14px">Tidak ditemukan.</div>';
 lst.querySelectorAll('.pr').forEach(b=>b.onclick=()=>{dlg.close();go(D.find(p=>p.id==b.dataset.id))})}
inp.oninput=kfill;inp.onkeydown=e=>{if(e.key==='Enter'){const b=q('.pr',lst);if(b)b.click()}};
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();inp.value='';kfill();dlg.showModal();inp.focus()}});

/* animasi muncul saat gulir */
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.08});
 document.querySelectorAll('.card,.stats').forEach(e=>{e.classList.add('rv');io.observe(e)})}
})();
