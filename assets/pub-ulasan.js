/* Pantas Suroboyo v3.45 — SUARA WARGA: penilaian & ulasan proyek (dimoderasi admin; api/ulasan.js)
   Panel "Penilaian warga" di detail proyek + kartu "Suara Warga" di Beranda. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>show(p),60)};
const SAYA=()=>{try{return JSON.parse(ls('pantas-ulasan')||'[]')}catch(e){return[]}};
const bin=(a,n=5)=>{const f=Math.round(a);return '★'.repeat(f)+'☆'.repeat(n-f)};
const tgl=t=>{try{return new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'})}catch(e){return ''}};
let R=null,RT=0,RI=false;
async function ringkas(){if(RI||(R&&Date.now()-RT<60000))return;RI=true;try{const r=await fetch('/api/ulasan?ringkas=1');if(r.ok){R=await r.json();RT=Date.now()}}catch(e){}RI=false}

function kartu(){
 const box=q('#plus');if(!box||!ok()||!R)return;
 const L=Object.entries(R).map(([id,v])=>({p:D.find(x=>x.id==id),...v})).filter(x=>x.p);
 const sig=JSON.stringify(R);let el=q('.ul',box);if(el&&el.dataset.s===sig)return;
 if(!L.length){el&&el.remove();return}
 if(!el){el=document.createElement('section');const a=q('.jd',box)||q('.pm',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
 el.dataset.s=sig;el.className='ul';
 const best=[...L].sort((a,b)=>b.a-a.a||b.n-a.n).slice(0,3),low=L.filter(x=>x.a<3).sort((a,b)=>a.a-b.a).slice(0,2),tot=L.reduce((s,x)=>s+x.n,0);
 const row=x=>`<button type="button" data-id="${x.p.id}"><span><b>${e2(x.p.nama)}</b><small>Kec. ${e2(x.p.kecamatan)} · ${x.n} penilaian</small></span><span class="ul-s">${x.a.toFixed(1)} <i>★</i></span></button>`;
 el.innerHTML=`<h3><i class="bi bi-chat-heart-fill"></i> Suara Warga</h3><div class="ul-m">${tot} penilaian dari warga untuk ${L.length} proyek.</div><div class="ul-t">Paling diapresiasi</div>${best.map(row).join('')}${low.length?`<div class="ul-t low">Perlu perhatian</div>${low.map(row).join('')}`:''}`;
 el.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)))}

async function detail(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p)return;
 let el=q('.ul-d',d);if(el&&el.dataset.p==p.id)return;if(el)el.remove();
 el=document.createElement('div');el.className='ul-d';el.dataset.p=p.id;el.innerHTML='<div class="ul-dh"><b><i class="bi bi-chat-heart-fill"></i> Penilaian warga</b></div><div class="ul-mm">Memuat…</div>';
 const a=q('.d-kv',d);if(!a)return;a.before(el);
 let j=null;try{const r=await fetch('/api/ulasan?proyek='+encodeURIComponent(p.id));if(r.ok)j=await r.json()}catch(e){}
 if(!j){el.remove();return}
 const sudah=SAYA().includes(p.id);
 el.innerHTML=`<div class="ul-dh"><b><i class="bi bi-chat-heart-fill"></i> Penilaian warga</b>${j.n?`<span class="ul-big">${j.a.toFixed(1)} <i>★</i> <small>(${j.n})</small></span>`:''}</div>
 ${j.ulasan.length?j.ulasan.slice(0,3).map(u=>`<div class="ul-i"><span class="ul-st">${bin(u.b)}</span> <b>${e2(u.n||'Warga')}</b> <small>${e2(tgl(u.t))}</small>${u.k?`<p>${e2(u.k)}</p>`:''}</div>`).join(''):'<div class="ul-mm">Belum ada penilaian. Jadilah yang pertama.</div>'}
 ${sudah?'<div class="ul-mm">Terima kasih, penilaian Anda sudah dikirim dan menunggu persetujuan petugas.</div>':`<details class="ul-f"><summary>Beri penilaian</summary><form novalidate><div class="ul-pick" role="radiogroup" aria-label="Bintang">${[1,2,3,4,5].map(n=>`<button type="button" role="radio" aria-checked="false" data-b="${n}" aria-label="${n} bintang">★</button>`).join('')}</div>
 <textarea name="komentar" rows="2" maxlength="200" placeholder="Komentar (opsional untuk 3–5 bintang)"></textarea><input name="nama" maxlength="30" placeholder="Nama panggilan (opsional)" autocomplete="off"><input name="web" class="ul-hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="ul-e" role="alert" hidden></div><button class="ul-go">Kirim penilaian</button><div class="ul-mm">Penilaian ditinjau petugas sebelum tampil.</div></form></details>`}`;
 const f=q('form',el);if(!f)return;let bt=0;const err=q('.ul-e',el);
 el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{bt=+b.dataset.b;el.querySelectorAll('[data-b]').forEach(x=>{const on=+x.dataset.b<=bt;x.classList.toggle('on',on);x.setAttribute('aria-checked',+x.dataset.b===bt)})});
 f.onsubmit=async e=>{e.preventDefault();err.hidden=true;if(!bt){err.textContent='Pilih jumlah bintang.';err.hidden=false;return}
  const v=Object.fromEntries(new FormData(f)),g=q('.ul-go',el);g.disabled=true;
  try{const r=await fetch('/api/ulasan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proyekId:p.id,bintang:bt,komentar:v.komentar,nama:v.nama,web:v.web})}),x=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(x.error||'Gagal mengirim.');const a=SAYA();a.push(p.id);ls('pantas-ulasan',JSON.stringify(a.slice(-100)));el.remove();detail()}
  catch(x){err.textContent=x.message;err.hidden=false;g.disabled=false}}}

const f0=window.show;if(typeof f0==='function')window.show=function(){const r=f0.apply(this,arguments);setTimeout(()=>{try{detail()}catch(e){}},450);return r};
setInterval(()=>{ringkas().then(kartu).catch(()=>{})},1600);
})();
