/* Pantas Suroboyo v3.49 — BANDINGKAN PROYEK
   Dua proyek berdampingan: progres vs rencana, deviasi, nilai, sisa waktu, laju mingguan, status. Pemenang tiap baris ditandai.
   Tombol di Beranda dan di detail proyek. Tanpa server. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const U=s=>Date.parse(String(s).slice(0,10)+'T00:00:00Z');
const T0=()=>U(new Date().toLocaleDateString('sv'));
let dlg,A=null,B=null;
function laju(p){const R=(p.riwayat||[]).filter(r=>r&&r.t).sort((a,b)=>a.t<b.t?-1:1);if(R.length<2)return null;const a=R[0],z=R[R.length-1],h=(U(z.t)-U(a.t))/864e5;return h>0?(z.p-a.p)/h*7:null}
function sisa(p){if(!p.target)return null;return Math.round((U(p.target)-T0())/864e5)}
const fmtSisa=d=>d==null?'–':d<0?`lewat ${-d} hari`:d+' hari';
function baris(a,b){
 const dv=p=>(+p.progres||0)-(+p.rencana||0),la=laju(a),lb=laju(b),sa=sisa(a),sb=sisa(b);
 const R=(l,va,vb,fa,fb,w)=>({l,fa,fb,w:w==null?0:w});
 const cmp=(x,y,hi)=>x==null||y==null||x===y?0:((x>y)===hi?1:2);
 return[
  R('Progres',0,0,(a.progres||0)+'%',(b.progres||0)+'%',cmp(+a.progres,+b.progres,true)),
  R('Rencana',0,0,(a.rencana||0)+'%',(b.rencana||0)+'%',0),
  R('Deviasi dari rencana',0,0,(dv(a)>0?'+':'')+dv(a)+'%',(dv(b)>0?'+':'')+dv(b)+'%',cmp(dv(a),dv(b),true)),
  R('Laju kemajuan',0,0,la==null?'–':(la>=0?'+':'')+la.toFixed(1)+'% / minggu',lb==null?'–':(lb>=0?'+':'')+lb.toFixed(1)+'% / minggu',cmp(la,lb,true)),
  R('Sisa waktu ke target',0,0,a.progres>=100?'selesai':fmtSisa(sa),b.progres>=100?'selesai':fmtSisa(sb),a.progres>=100||b.progres>=100?0:cmp(sa,sb,true)),
  R('Nilai kontrak',0,0,typeof rp==='function'?rp(+a.nilai||0):'–',typeof rp==='function'?rp(+b.nilai||0):'–',0),
  R('Jenis',0,0,a.jenis||'–',b.jenis||'–',0),
  R('Kecamatan',0,0,a.kecamatan||'–',b.kecamatan||'–',0),
  R('Pelaksana',0,0,a.pelaksana||'–',b.pelaksana||'–',0)]}
function opsi(sel){return `<option value="">— pilih proyek —</option>`+D.slice().sort((x,y)=>String(x.nama).localeCompare(String(y.nama))).map(p=>`<option value="${e2(p.id)}"${sel!=null&&sel==p.id?' selected':''}>${e2(p.nama)} · ${e2(p.kecamatan)}</option>`).join('')}
function gambar(){
 const body=q('.cp-body',dlg);
 if(!A||!B){body.innerHTML='<div class="cp-em"><i class="bi bi-arrow-left-right"></i>Pilih dua proyek untuk dibandingkan.</div>';return}
 if(A.id==B.id){body.innerHTML='<div class="cp-em">Pilih dua proyek yang berbeda.</div>';return}
 const rows=baris(A,B),bar=p=>`<div class="cp-bar"><i style="width:${Math.max(0,Math.min(100,+p.progres||0))}%"></i><u style="left:${Math.max(0,Math.min(100,+p.rencana||0))}%"></u></div>`;
 const lead=rows.filter(r=>r.w);const a=lead.filter(r=>r.w===1).length,b=lead.filter(r=>r.w===2).length;
 const sim=a===b?'Kedua proyek seimbang.':`<b>${e2((a>b?A:B).nama)}</b> unggul di ${Math.max(a,b)} dari ${lead.length} indikator.`;
 body.innerHTML=`<div class="cp-hd"><div><b>${e2(A.nama)}</b><span class="cp-st s-${e2(st(A))}">${e2(LBL[st(A)])}</span>${bar(A)}</div><div><b>${e2(B.nama)}</b><span class="cp-st s-${e2(st(B))}">${e2(LBL[st(B)])}</span>${bar(B)}</div></div>
 <div class="cp-sum">${sim}</div>
 <div class="cp-t" role="table">${rows.map(r=>`<div class="cp-r" role="row"><div class="cp-l" role="rowheader">${e2(r.l)}</div><div class="cp-v${r.w===1?' win':''}" role="cell">${e2(r.fa)}${r.w===1?' <i class="bi bi-trophy-fill" aria-label="lebih baik"></i>':''}</div><div class="cp-v${r.w===2?' win':''}" role="cell">${e2(r.fb)}${r.w===2?' <i class="bi bi-trophy-fill" aria-label="lebih baik"></i>':''}</div></div>`).join('')}</div>
 <div class="cp-n">Garis tipis pada bar = target rencana. Laju dihitung dari riwayat pencatatan; "unggul" berarti progres, deviasi, laju, atau sisa waktu lebih baik.</div>`}
function buka(a,b){
 if(!ok())return;A=a||null;B=b||null;
 if(!dlg){dlg=document.createElement('dialog');dlg.className='kp cp-dlg';dlg.setAttribute('aria-label','Bandingkan proyek');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()}}
 dlg.innerHTML=`<div class="cp-h"><b><i class="bi bi-arrow-left-right"></i> Bandingkan Proyek</b><button type="button" class="cp-x" aria-label="Tutup">✕</button></div>
 <div class="cp-sel"><label>Proyek A<select id="cp-a">${opsi(A&&A.id)}</select></label><label>Proyek B<select id="cp-b">${opsi(B&&B.id)}</select></label></div><div class="cp-body"></div>`;
 q('.cp-x',dlg).onclick=()=>dlg.close();
 q('#cp-a',dlg).onchange=e=>{A=D.find(x=>x.id==e.target.value)||null;gambar()};
 q('#cp-b',dlg).onchange=e=>{B=D.find(x=>x.id==e.target.value)||null;gambar()};
 gambar();if(!dlg.open)dlg.showModal()}
function kartu(){
 const box=q('#plus');if(!box||!ok()||q('.cmpbtn',box))return;
 const b=document.createElement('button');b.type='button';b.className='cmpbtn';b.innerHTML='<i class="bi bi-arrow-left-right"></i><span><b>Bandingkan Proyek</b><small>Adu dua proyek berdampingan</small></span>';b.onclick=()=>buka();box.append(b)}
function tombol(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p)return;
 let b=q('.cp-det',d);if(b&&b.dataset.p==p.id)return;if(b)b.remove();
 const a=q('.d-kv',d);if(!a)return;
 b=document.createElement('button');b.type='button';b.className='cp-det';b.dataset.p=p.id;b.innerHTML='<i class="bi bi-arrow-left-right"></i><span><b>Bandingkan dengan proyek lain</b><small>Progres, laju, dan sisa waktu berdampingan</small></span>';b.onclick=()=>buka(p,null);a.before(b)}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{tombol()}catch(e){}},490);return r};
setInterval(()=>{try{kartu()}catch(e){}},1500);
window.PANTAS_BANDING={buka};
})();
