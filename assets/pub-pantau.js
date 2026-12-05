/* Pantas Suroboyo v3.48 — PROYEK PANTAUAN
   Warga menandai proyek (bintang) di detail proyek. Kartu "Proyek Pantauan" di Beranda menunjukkan apa yang berubah sejak terakhir dilihat.
   Disimpan hanya di perangkat (localStorage); tanpa akun, tanpa server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const K='pantas-pantau';
const load=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
const snap=p=>({p:+p.progres||0,s:st(p),c:String(p.catatan||'').slice(0,160),t:Date.now()});
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>show(p),60)};
const ago=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<1?'hari ini':d+' hari lalu'};
let toast;
const msg=m=>{try{if(!toast){toast=document.createElement('div');toast.className='pn-toast';toast.setAttribute('role','status');document.body.appendChild(toast)}toast.textContent=m;toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),2400)}catch(e){}};

function ubah(p,now){
 const L=[],a=now[p.id];if(!a)return L;
 const d=(+p.progres||0)-a.p;
 if(d>0)L.push({k:'up',t:`Progres naik +${d}% (${a.p}% → ${p.progres}%)`});
 else if(d<0)L.push({k:'dn',t:`Progres dikoreksi ${d}% (${a.p}% → ${p.progres}%)`});
 if(a.s!==st(p))L.push({k:st(p)==='terlambat'?'dn':st(p)==='selesai'?'up':'nt',t:`Status: ${LBL[a.s]||a.s} → ${LBL[st(p)]}`});
 if(String(p.catatan||'').slice(0,160)!==a.c&&p.catatan)L.push({k:'nt',t:'Catatan lapangan diperbarui'});
 return L}

function kartu(){
 const box=q('#plus');if(!box||!ok())return;
 const F=load(),ids=Object.keys(F).filter(id=>D.find(x=>x.id==id));
 const sig=JSON.stringify([ids,ids.map(id=>{const p=D.find(x=>x.id==id);return[p.progres,st(p),p.catatan]}),ids.map(i=>F[i].p+F[i].s)]);
 let el=q('.pn',box);if(el&&el.dataset.s===sig)return;
 if(!ids.length){el&&el.remove();return}
 if(!el){el=document.createElement('section');const a=q('.insight',box);a?a.after(el):box.prepend(el)}
 el.dataset.s=sig;el.className='pn';
 const R=ids.map(id=>{const p=D.find(x=>x.id==id);return{p,L:ubah(p,F),a:F[id]}}).sort((a,b)=>b.L.length-a.L.length);
 const baru=R.filter(x=>x.L.length).length;
 el.innerHTML=`<h3><i class="bi bi-star-fill"></i> Proyek Pantauan</h3><div class="pn-m">${baru?`<b>${baru}</b> proyek berubah sejak terakhir Anda lihat.`:'Belum ada perubahan sejak terakhir Anda lihat.'}</div>`+
  R.map(({p,L,a})=>`<div class="pn-r${L.length?' has':''}"><button type="button" class="pn-o" data-id="${e2(p.id)}"><span class="pn-t"><b>${e2(p.nama)}</b><small>Kec. ${e2(p.kecamatan)} · ${e2(LBL[st(p)])} · dilihat ${ago(a.t)}</small></span><span class="pn-p">${p.progres}%</span></button><div class="pn-b" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,+p.progres||0))}%"></i></div>${L.map(x=>`<div class="pn-c ${x.k}"><i class="bi ${x.k==='up'?'bi-arrow-up-circle-fill':x.k==='dn'?'bi-exclamation-triangle-fill':'bi-info-circle-fill'}"></i>${e2(x.t)}</div>`).join('')}${L.length?`<button type="button" class="pn-k" data-id="${e2(p.id)}">Tandai sudah dilihat</button>`:''}</div>`).join('');
 el.querySelectorAll('.pn-o').forEach(b=>b.onclick=()=>go(D.find(x=>x.id==b.dataset.id)));
 el.querySelectorAll('.pn-k').forEach(b=>b.onclick=()=>{const o=load(),p=D.find(x=>x.id==b.dataset.id);if(p&&o[p.id]){o[p.id]=snap(p);save(o);kartu()}})}

function tombol(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p)return;
 const F=load(),on=!!F[p.id];
 let b=q('.pn-star',d);if(b&&b.dataset.p==p.id&&b.dataset.on==String(on))return;if(b)b.remove();
 const a=q('.d-kv',d);if(!a)return;
 b=document.createElement('button');b.type='button';b.className='pn-star'+(on?' on':'');b.dataset.p=p.id;b.dataset.on=String(on);b.setAttribute('aria-pressed',on);
 b.innerHTML=`<i class="bi ${on?'bi-star-fill':'bi-star'}"></i><span><b>${on?'Dipantau':'Pantau proyek ini'}</b><small>${on?'Ketuk untuk berhenti memantau':'Lihat perubahannya di Beranda'}</small></span>`;
 b.onclick=()=>{const o=load();if(o[p.id]){delete o[p.id];msg('Berhenti memantau proyek')}else{if(Object.keys(o).length>=30)return msg('Maksimal 30 proyek pantauan');o[p.id]=snap(p);msg('Proyek dipantau — perubahan tampil di Beranda')}save(o);tombol();kartu()};
 a.before(b)}
/* membuka detail proyek pantauan = dianggap sudah dilihat */
const seen=p=>{const o=load();if(o[p.id]&&!ubah(p,o).length){o[p.id].t=Date.now();save(o)}};
const f=window.show;if(typeof f==='function')window.show=function(p){const r=f.apply(this,arguments);try{if(p&&p.id!=null)seen(p)}catch(e){}setTimeout(()=>{try{tombol()}catch(e){}},480);return r};
setInterval(()=>{try{kartu()}catch(e){}},1700);
window.PANTAS_PANTAU={load,ubah};
})();
