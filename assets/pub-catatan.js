/* Pantas Suroboyo v4.0 — CATATAN SAYA
   Catatan pribadi per proyek (mis. "cek pagar proyek di depan rumah"), tersimpan otomatis hanya di perangkat.
   Kotak catatan di detail proyek + tombol "Catatan Saya" di Beranda untuk melihat/menyalin/menghapus semua catatan. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const K='pantas-catatan',MAX=500;
const load=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(K,JSON.stringify(o));return true}catch(e){return false}};
const tg=t=>{try{return new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}catch(e){return''}};
let dlg,tm;
function kotak(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p)return;
 let w=q('.cs-box',d);if(w&&w.dataset.p==p.id)return;if(w)w.remove();
 const a=q('.d-kv',d);if(!a)return;
 const N=load()[p.id];
 w=document.createElement('details');w.className='cs-box';w.dataset.p=p.id;if(N&&N.t)w.open=true;
 w.innerHTML=`<summary><i class="bi bi-journal-text"></i><span><b>Catatan saya</b><small>${N&&N.t?'Tersimpan · '+e2(tg(N.u)):'Hanya tampil di perangkat ini'}</small></span></summary><textarea maxlength="${MAX}" rows="3" placeholder="Tulis catatan pribadi tentang proyek ini…" aria-label="Catatan saya untuk ${e2(p.nama)}">${e2(N?N.t:'')}</textarea><div class="cs-f"><span class="cs-c">${N?N.t.length:0}/${MAX}</span><span class="cs-s" aria-live="polite"></span></div>`;
 const ta=q('textarea',w),sm=q('summary small',w),cc=q('.cs-c',w),ss=q('.cs-s',w);
 ta.oninput=()=>{cc.textContent=ta.value.length+'/'+MAX;ss.textContent='Menyimpan…';clearTimeout(tm);tm=setTimeout(()=>{const o=load(),t=ta.value.trim();if(t)o[p.id]={t:t.slice(0,MAX),u:Date.now(),n:p.nama};else delete o[p.id];ss.textContent=save(o)?'Tersimpan ✓':'Gagal menyimpan (penyimpanan penuh/dimatikan)';sm.textContent=t?'Tersimpan · '+tg(Date.now()):'Hanya tampil di perangkat ini'},500)};
 a.before(w)}
function daftar(){
 const body=q('.cs-body',dlg),o=load(),ids=Object.keys(o).sort((a,b)=>o[b].u-o[a].u),f=(q('.cs-q',dlg)||{}).value||'';
 const t=f.toLowerCase().trim(),L=ids.filter(i=>!t||(o[i].t+' '+o[i].n).toLowerCase().includes(t));
 body.innerHTML=L.length?L.map(i=>{const p=D.find(x=>x.id==i);return`<div class="cs-i"><div class="cs-h"><button type="button" class="cs-o" data-id="${e2(i)}"${p?'':' disabled'}><b>${e2(p?p.nama:o[i].n||'Proyek')}</b>${p?`<small>Kec. ${e2(p.kecamatan)} · ${p.progres}%</small>`:'<small>Proyek tidak ada lagi</small>'}</button><button type="button" class="cs-d" data-id="${e2(i)}" aria-label="Hapus catatan">🗑</button></div><p>${e2(o[i].t)}</p><small class="cs-t">${e2(tg(o[i].u))}</small></div>`}).join(''):`<div class="cs-em">${ids.length?'Tidak ada yang cocok.':'Belum ada catatan. Buka detail proyek lalu tulis di kotak "Catatan saya".'}</div>`;
 body.querySelectorAll('.cs-o').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(!p)return;dlg.close();tab(wide()?'map':'list');setTimeout(()=>show(p),80)});
 body.querySelectorAll('.cs-d').forEach(b=>b.onclick=()=>{if(!confirm('Hapus catatan ini?'))return;const x=load();delete x[b.dataset.id];save(x);daftar()})}
function buka(){
 if(!ok())return;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp cs-dlg';dlg.setAttribute('aria-label','Catatan saya');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML=`<div class="cs-hd"><b><i class="bi bi-journal-text"></i> Catatan Saya</b><button type="button" class="cs-x" aria-label="Tutup">✕</button></div><div class="cs-bar"><input type="search" class="cs-q" placeholder="Cari catatan…" aria-label="Cari catatan"><button type="button" class="cs-cp">Salin semua</button></div><div class="cs-body"></div>`;
 q('.cs-x',dlg).onclick=()=>dlg.close();q('.cs-q',dlg).oninput=daftar;
 q('.cs-cp',dlg).onclick=async()=>{const o=load(),tx=Object.values(o).sort((a,b)=>b.u-a.u).map(x=>`• ${x.n} (${tg(x.u)})\n${x.t}`).join('\n\n');if(!tx)return;try{await navigator.clipboard.writeText(tx);q('.cs-cp',dlg).textContent='Tersalin ✓'}catch(e){q('.cs-cp',dlg).textContent='Gagal menyalin'}setTimeout(()=>{const b=q('.cs-cp',dlg);if(b)b.textContent='Salin semua'},1800)};
 daftar();if(!dlg.open)dlg.showModal()}
function tile(){
 const box=q('#plus');if(!box||!ok())return;
 const n=Object.keys(load()).length;let b=q('.csbtn',box);
 if(!b){b=document.createElement('button');b.type='button';b.className='csbtn';b.onclick=buka;box.append(b)}
 const h=`<i class="bi bi-journal-text"></i><span><b>Catatan Saya</b><small>${n?n+' catatan pribadi':'Tulis catatan per proyek'}</small></span>`;if(b.dataset.n!==String(n)){b.dataset.n=n;b.innerHTML=h}}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{kotak()}catch(e){}},500);return r};
setInterval(()=>{try{tile()}catch(e){}},1500);
window.PANTAS_CATATAN={buka,load};
})();
