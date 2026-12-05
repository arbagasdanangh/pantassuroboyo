/* Pantas Suroboyo v3.19 — Laporan mingguan siap kirim (WhatsApp) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const dm=s=>new Date(U(s)).toLocaleDateString('id-ID',{day:'numeric',month:'short',timeZone:'UTC'});
const at=(p,d)=>{const R=(p.riwayat||[]).filter(r=>r&&r.t&&r.t<=d).sort((a,b)=>a.t<b.t?-1:1);return R.length?R[R.length-1].p:null};
const gerak=p=>{const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(R.length){let l=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)l=R[i].t;return l}return p.upd?String(p.upd).slice(0,10):null};
const sg=n=>(n>0?'+':'')+n+'%';
function susun(jenis,kec){
 const hr=new Date(),T=iso(hr),d7=iso(new Date(hr.getTime()-7*864e5));
 const L=D.filter(p=>(!jenis||p.jenis===jenis)&&(!kec||p.kecamatan===kec));
 if(!L.length)return 'Tidak ada proyek untuk filter ini.';
 const A=L.filter(p=>p.progres<100),av=Math.round(L.reduce((a,p)=>a+p.progres,0)/L.length);
 const o=[`*LAPORAN MINGGUAN PROYEK*`,`_${dm(d7)} – ${dm(T)} · Pantas Suroboyo_`,(jenis||kec)?`Cakupan: ${[jenis,kec&&'Kec. '+kec].filter(Boolean).join(' · ')}`:'Cakupan: semua proyek',''];
 o.push('*Ringkasan*',`• ${L.length} proyek, rata-rata progres ${av}%`,`• Selesai ${cnt(L,'selesai')} · Berjalan ${cnt(L,'berjalan')} · Perlu perhatian ${cnt(L,'perhatian')} · Terlambat ${cnt(L,'terlambat')}`,'');
 const N=A.map(p=>{const b=at(p,d7);return b==null?null:{p,d:p.progres-b}}).filter(x=>x&&x.d>0).sort((a,b)=>b.d-a.d);
 o.push('*Kemajuan 7 hari terakhir*');
 o.push(...(N.length?N.slice(0,5).map(x=>`• ${x.p.nama} (${x.p.kecamatan}): ${sg(x.d)} → ${x.p.progres}%`):['• Belum ada kenaikan progres tercatat']));
 if(N.length>5)o.push(`  …dan ${N.length-5} proyek lain naik`);o.push('');
 const TL=L.filter(p=>st(p)==='terlambat').sort((a,b)=>dev(a)-dev(b));
 if(TL.length){o.push(`*Terlambat (${TL.length})*`,...TL.slice(0,5).map(p=>`• ${p.nama} (${p.kecamatan}): ${p.progres}% vs rencana ${p.rencana??'-'}% (${sg(dev(p))})`));if(TL.length>5)o.push(`  …dan ${TL.length-5} lainnya`);o.push('')}
 const MD=A.map(p=>{const g=gerak(p);return{p,h:g?Math.floor((U(T)-U(g))/864e5):null}}).filter(x=>x.h!=null&&x.h>=30).sort((a,b)=>b.h-a.h);
 if(MD.length){o.push(`*Mandek ≥30 hari (${MD.length})*`,...MD.slice(0,3).map(x=>`• ${x.p.nama}: ${x.p.progres}%, diam ${x.h} hari`));if(MD.length>3)o.push(`  …dan ${MD.length-3} lainnya`);o.push('')}
 const JT=A.filter(p=>p.target).map(p=>({p,s:Math.round((U(p.target)-U(T))/864e5)})).filter(x=>x.s>=0&&x.s<=14).sort((a,b)=>a.s-b.s);
 if(JT.length){o.push(`*Jatuh tempo 14 hari ke depan (${JT.length})*`,...JT.slice(0,5).map(x=>`• ${x.p.nama}: ${dm(x.p.target)} (${x.s} hari lagi), progres ${x.p.progres}%`));if(JT.length>5)o.push(`  …dan ${JT.length-5} lainnya`);o.push('')}
 o.push(`Detail lengkap: ${location.origin}${location.pathname}`);
 return o.join('\n')
}
const dlg=document.createElement('dialog');dlg.className='kp';dlg.setAttribute('aria-label','Laporan mingguan');document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function buka(){
 const kec=[...new Set(D.map(p=>p.kecamatan).filter(Boolean))].sort();
 dlg.innerHTML=`<div class="lpr"><h6><i class="bi bi-whatsapp"></i> Laporan mingguan<button aria-label="Tutup">✕</button></h6><div class="f"><select id="lj" aria-label="Jenis proyek"><option value="">Semua jenis</option><option>Rumah Pompa</option><option>Drainase</option></select><select id="lk" aria-label="Kecamatan"><option value="">Semua kecamatan</option>${kec.map(k=>`<option>${esc(k)}</option>`).join('')}</select></div><textarea id="lt" aria-label="Isi laporan"></textarea><div class="a"><button class="cp" id="lc"><i class="bi bi-clipboard"></i> Salin</button><button class="wa" id="lw"><i class="bi bi-whatsapp"></i> Kirim WhatsApp</button></div><small>Teks bisa diedit sebelum dikirim. Format *tebal* dan _miring_ dikenali WhatsApp.</small></div>`;
 const t=q('#lt',dlg),gen=()=>{t.value=susun(q('#lj',dlg).value,q('#lk',dlg).value)};gen();
 q('#lj',dlg).onchange=q('#lk',dlg).onchange=gen;q('h6 button',dlg).onclick=()=>dlg.close();
 q('#lc',dlg).onclick=async()=>{try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();document.execCommand('copy')}q('#lc',dlg).innerHTML='Tersalin ✓'};
 q('#lw',dlg).onclick=async()=>{const v=t.value;
  if(navigator.share&&/Android|iPhone|iPad/i.test(navigator.userAgent)){try{await navigator.share({text:v});return}catch(e){if(e&&e.name==='AbortError')return}}
  open('https://wa.me/?text='+encodeURIComponent(v),'_blank','noopener')};
 dlg.showModal()}
setInterval(()=>{const box=q('#plus');if(!box||q('.lprbtn',box)||typeof D==='undefined'||!D||!D.length)return;
 const b=document.createElement('button');b.className='btn lprbtn';b.innerHTML='<i class="bi bi-whatsapp"></i> Laporan mingguan (WhatsApp)';b.onclick=buka;
 const a=q('.calbtn',box)||q('.wgt',box)||q('.pgrid',box);a?a.after(b):box.append(b)},1300);
})();
