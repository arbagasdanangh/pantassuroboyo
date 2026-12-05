/* Pantas Suroboyo v3.14 — Kalender tenggat proyek */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const iso=d=>d.toLocaleDateString('sv');
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
const dlg=document.createElement('dialog');dlg.className='kp';dlg.setAttribute('aria-label','Kalender tenggat');document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
let Y,M,S=null;
function gambar(){
 const T=iso(new Date()),by={};D.filter(p=>p.target).forEach(p=>(by[p.target]=by[p.target]||[]).push(p));
 const first=new Date(Y,M,1),off=(first.getDay()+6)%7,n=new Date(Y,M+1,0).getDate();
 let h='<div class="cal"><div class="cal-h"><button data-a="-1" aria-label="Bulan sebelumnya">‹</button><b>'+first.toLocaleDateString('id-ID',{month:'long',year:'numeric'})+'</b><button data-a="1" aria-label="Bulan berikutnya">›</button><button data-a="x" aria-label="Tutup">✕</button></div><div class="cal-g">'+['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(x=>'<span class="w">'+x+'</span>').join('')+'<span></span>'.repeat(off);
 for(let d=1;d<=n;d++){const k=`${Y}-${String(M+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,L=by[k]||[];
  const act=L.filter(p=>p.progres<100),c=!L.length?'':!act.length?'ok':k<T?'late':'';
  h+=`<button data-d="${k}" class="${k===T?'t ':''}${k===S?'s':''}">${d}${L.length?`<i class="${c}">${L.length}</i>`:''}</button>`}
 h+='</div><div class="cal-l">';
 if(S){const L=(by[S]||[]);h+=L.length?L.map(p=>`<button data-id="${p.id}"><span><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${esc(LBL[st(p)])}</small></span><span>${p.progres}%</span></button>`).join(''):'<div style="opacity:.7;padding:6px 2px">Tidak ada tenggat pada tanggal ini.</div>'}
 else h+='<div style="opacity:.7;padding:6px 2px">Ketuk tanggal untuk melihat proyek yang jatuh tempo. Merah = lewat tenggat, hijau = sudah selesai.</div>';
 dlg.innerHTML=h+'</div></div>';
 dlg.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(b.dataset.a==='x')return dlg.close();M+=+b.dataset.a;if(M<0){M=11;Y--}if(M>11){M=0;Y++}S=null;gambar()});
 dlg.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S=b.dataset.d;gambar()});
 dlg.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{dlg.close();go(D.find(x=>x.id==b.dataset.id))})
}
const buka=()=>{const t=new Date();Y=t.getFullYear();M=t.getMonth();S=iso(t);gambar();dlg.showModal()};
/* tombol di Beranda + pintasan di Tanya Pantas tidak diperlukan; pasang tombol bila #plus ada */
setInterval(()=>{const box=q('#plus');if(!box||q('.calbtn',box)||typeof D==='undefined'||!D||!D.length)return;
 const b=document.createElement('button');b.className='btn calbtn';b.innerHTML='<i class="bi bi-calendar3"></i> Kalender tenggat';b.onclick=buka;
 const g=q('.wgt',box)||q('.pgrid',box);g?g.after(b):box.append(b)},1000);
})();
