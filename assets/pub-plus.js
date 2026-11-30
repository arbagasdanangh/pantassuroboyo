/* Pantas Suroboyo v3.6 — fitur baru publik: ringkasan, tenggat, pantauan, prediksi, palet cari, ke atas */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
const row=(p,right)=>`<button class="pr" data-id="${p.id}"><span class="n"><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${p.progres}%</small></span>${right}</button>`;
function plus(){
 if(!D||!D.length)return;const H=q('#homex');if(!H)return;
 let box=q('#plus');if(!box){box=document.createElement('section');box.id='plus';box.className='plus rv';H.parentNode.insertBefore(box,H)}
 const aktif=D.filter(p=>p.progres<100),ok=D.filter(p=>dev(p)>=0).length,tl=cnt(D,'terlambat'),dv=Math.round(D.reduce((a,p)=>a+dev(p),0)/D.length);
 const cls=tl?'bad':(dv>=0?'ok':'');
 const ins=`<div class="insight ${cls}"><i class="bi bi-lightbulb-fill"></i><div><b>${ok} dari ${D.length} proyek sesuai atau melampaui rencana</b><span>${tl?tl+' proyek terlambat perlu perhatian. ':'Tidak ada proyek terlambat. '}Rata-rata deviasi ${dv>0?'+':''}${dv}% dari rencana.</span></div></div>`;
 const tg=aktif.filter(p=>p.target).sort((a,b)=>sisa(a)-sisa(b)).slice(0,4).map(p=>{const d=sisa(p);return row(p,`<span class="cd ${d<0?'late':d<=30?'soon':''}">${Math.abs(d)}<small>${d<0?'hari lewat':'hari lagi'}</small></span>`)}).join('')||'<div class="empty2">Tidak ada tenggat aktif.</div>';
 const fv=D.filter(p=>FAV.has(p.id)).map(p=>row(p,`<span class="cd">${p.progres}%<small>${esc(LBL[st(p)])}</small></span>`)).join('')||'<div class="empty2">Belum ada. Buka detail proyek lalu ketuk ★ Pantau agar muncul di sini.</div>';
 box.innerHTML=ins+`<div class="pgrid"><div class="pw"><h3><i class="bi bi-calendar-event"></i> Tenggat Terdekat</h3>${tg}</div><div class="pw"><h3><i class="bi bi-star-fill"></i> Pantauan Saya</h3>${fv}</div></div>`;
 box.querySelectorAll('.pr').forEach(b=>b.onclick=()=>go(D.find(p=>p.id==b.dataset.id)));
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
const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{plus();pred()}catch(e){}return r}};
['render','show','fav'].forEach(wrap);
const iv=setInterval(()=>{if(D&&D.length){plus();clearInterval(iv)}},300);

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
