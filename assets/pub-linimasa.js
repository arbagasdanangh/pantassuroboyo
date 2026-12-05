/* Pantas Suroboyo v3.46 — LINIMASA PROYEK
   Satu garis waktu per proyek yang menyatukan: riwayat progres, foto lokasi, perubahan status pompa, laporan warga di sekitar (≤300 m), tenggat, dan perkiraan selesai.
   Dibangun dari data yang sudah ada; tanpa server baru. Tombol "Linimasa" muncul di detail proyek. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const U=s=>Date.parse(String(s).slice(0,10)+'T00:00:00Z');
const fd=s=>new Date(U(s)).toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180,h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const jf=async u=>{try{const r=await fetch(u);return r.ok?await r.json():null}catch(e){return null}};
const JN={banjir:'genangan / banjir',tersumbat:'saluran tersumbat',rusak:'kerusakan',lain:'laporan lain'};
const PS={aktif:'beroperasi',siaga:'siaga',gangguan:'gangguan',mati:'mati'};
let dlg=null;

async function susun(p){
 const [P,Rp]=await Promise.all([p.jenis==='Rumah Pompa'?jf('/api/pompa'):null,jf('/api/laporan?publik=1')]);
 const T=new Date().toLocaleDateString('sv'),E=[];
 const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);
 R.forEach((r,i)=>{
  if(i===0)return E.push({t:r.t,k:'awal',ic:'bi-flag-fill',h:`Pencatatan awal: ${r.p}%`,d:''});
  const dl=r.p-R[i-1].p;
  E.push(dl>0?{t:r.t,k:'naik',ic:'bi-arrow-up-circle-fill',h:`Progres naik +${dl}% menjadi ${r.p}%`,d:''}:dl<0?{t:r.t,k:'turun',ic:'bi-arrow-down-circle-fill',h:`Progres dikoreksi ${dl}% menjadi ${r.p}%`,d:'Koreksi data oleh petugas.'}:{t:r.t,k:'diam',ic:'bi-pause-circle-fill',h:`Tidak ada kemajuan (tetap ${r.p}%)`,d:''})});
 if(p.progres>=100)E.push({t:(R.length&&R[R.length-1].p>=100?R[R.length-1].t:(p.upd||T)).slice(0,10),k:'selesai',ic:'bi-trophy-fill',h:'Proyek selesai 100%',d:''});
 (p.galeri||[]).filter(g=>g&&g.t).forEach(g=>E.push({t:g.t.slice(0,10),k:'foto',ic:'bi-camera-fill',h:'Foto lokasi ditambahkan',d:g.k||'',img:g.f}));
 if(P&&P[p.id])(P[p.id].r||[]).forEach(r=>E.push({t:r.t.slice(0,10),k:r.s==='gangguan'||r.s==='mati'?'turun':'pompa',ic:'bi-lightning-charge-fill',h:`Status pompa: ${PS[r.s]||r.s}`,d:r.k||''}));
 (Rp||[]).filter(r=>+p.lat&&km(+p.lat,+p.lng,r.lat,r.lng)<=.3).forEach(r=>E.push({t:(r.t||'').slice(0,10),k:'warga',ic:'bi-megaphone-fill',h:`Laporan warga: ${JN[r.jenis]||'laporan'}`,d:(r.uraian||'').slice(0,120)+(r.status==='selesai'?' (sudah ditangani)':'')}));
 E.sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:0);
 /* ringkasan & perkiraan */
 let eta=null,laju=null;
 if(R.length>=2){const a=R[0],z=R[R.length-1],hr=(U(z.t)-U(a.t))/864e5;if(hr>0&&z.p>a.p){laju=(z.p-a.p)/hr*7;if(p.progres<100)eta=new Date(Date.now()+Math.ceil((100-p.progres)/((z.p-a.p)/hr))*864e5).toLocaleDateString('sv')}}
 return{E,R,eta,laju,T}}

function html(p,S){
 const {E,R,eta,laju,T}=S,hr=R.length?Math.max(1,Math.round((U(T)-U(R[0].t))/864e5)):null;
 const tgt=p.target?(p.target<T&&p.progres<100?{k:'terlambat',ic:'bi-alarm-fill',h:`Target terlewati (${fd(p.target)})`,d:`Belum selesai: ${p.progres}%`}:{k:'target',ic:'bi-bullseye',h:`Target selesai: ${fd(p.target)}`,d:p.progres<100?(eta?`Perkiraan sesuai laju sekarang: ${fd(eta)}${eta>p.target?' — melewati target':' — sesuai target'}`:'Belum cukup riwayat untuk perkiraan.'):''}):null;
 const head=`<div class="lm-s"><div><b>${p.progres}%</b><span>progres</span></div><div><b>${hr==null?'–':hr}</b><span>hari tercatat</span></div><div><b>${laju==null?'–':'+'+laju.toFixed(1)}</b><span>% / minggu</span></div></div>`;
 const rows=[...(tgt&&p.target>=T?[{...tgt,t:p.target,fut:1}]:[]),{t:T,k:'kini',ic:'bi-geo-alt-fill',h:'Hari ini',d:`Progres ${p.progres}% · ${LBL[st(p)]}`},...(tgt&&p.target<T?[{...tgt,t:p.target}]:[]),...E].sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:(a.k==='kini'?-1:0));
 return `<div class="lm-h"><b><i class="bi bi-signpost-split-fill"></i> Linimasa</b><button type="button" class="lm-x" aria-label="Tutup">✕</button></div><div class="lm-n">${e2(p.nama)}<small>Kec. ${e2(p.kecamatan)}</small></div>${head}
 <ol class="lm-l">${rows.map(r=>`<li class="lm-${r.k}${r.fut?' fut':''}"><span class="lm-dot"><i class="bi ${r.ic}"></i></span><div class="lm-c"><time>${e2(fd(r.t))}</time><b>${e2(r.h)}</b>${r.d?`<p>${e2(r.d)}</p>`:''}${r.img?`<img src="/api/foto?f=${encodeURIComponent(r.img)}" alt="Foto lokasi" loading="lazy">`:''}</div></li>`).join('')}</ol>
 ${E.length?'':'<div class="lm-em">Belum ada peristiwa tercatat selain hari ini.</div>'}`}

async function buka(p){
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp lm-dlg';dlg.setAttribute('aria-label','Linimasa proyek');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML='<div class="lm-ld">Menyusun linimasa…</div>';dlg.showModal();
 const S=await susun(p);dlg.innerHTML=html(p,S);q('.lm-x',dlg).onclick=()=>dlg.close()}

function tombol(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p)return;
 let b=q('.lm-b',d);if(b&&b.dataset.p==p.id)return;if(b)b.remove();
 const a=q('.d-kv',d);if(!a)return;
 b=document.createElement('button');b.type='button';b.className='lm-b';b.dataset.p=p.id;b.innerHTML='<i class="bi bi-signpost-split-fill"></i><span><b>Linimasa proyek</b><small>Riwayat progres, foto, status, dan laporan warga</small></span><i class="bi bi-chevron-right"></i>';
 b.onclick=()=>buka(p);a.before(b)}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{tombol()}catch(e){}},470);return r};
window.PANTAS_LINIMASA={buka};
})();
