/* Admin v3.6: pemeriksa kualitas data, Ctrl+S simpan, Ctrl+K palet perintah */
(()=>{
const q=s=>document.querySelector(s),day=t=>t?String(t).slice(0,10):'';
const scoped=()=>D.filter(p=>typeof inScope!=='function'||inScope(p));
const CK=[
 ['bi-geo-alt','Koordinat belum valid',p=>!(+p.lat&&+p.lng)],
 ['bi-camera','Belum ada foto lokasi',p=>!(p.foto||(p.galeri&&p.galeri.length))],
 ['bi-calendar-x','Target selesai kosong',p=>p.progres<100&&!p.target],
 ['bi-hourglass-split','Belum diperbarui >30 hari',p=>{if(p.progres>=100)return false;const r=(p.riwayat||[]).map(x=>x.t),l=[...r,day(p.upd)].filter(Boolean).sort().pop();return !l||(new Date(today())-new Date(l))/864e5>30}],
 ['bi-graph-down-arrow','Progres lebih rendah dari riwayat',p=>{const r=p.riwayat||[];return r.length&&Math.max(...r.map(x=>x.p))>p.progres}],
 ['bi-chat-left-text','Terlambat tanpa catatan lapangan',p=>st(p)=='terlambat'&&!String(p.catatan||'').trim()],
 ['bi-cash-coin','Nilai kontrak kosong',p=>!(+p.nilai>0)]
];
const open=p=>{goto('list');setTimeout(()=>openForm(p),60)};
function dq(){
 let card=q('#dqc');if(!card){const anchor=q('#soon');const row=anchor&&anchor.closest('.row');if(!row)return;
  card=document.createElement('div');card.className='row g-3 mt-0';card.id='dqc';card.innerHTML='<div class="col-12"><div class="card p-3"><div class="d-flex align-items-center gap-2 mb-1"><div class="fw-bold"><i class="bi bi-clipboard2-check"></i> Pemeriksa Kualitas Data</div><span class="ms-auto fw-bold" id="dqs"></span></div><div class="small text-muted mb-2">Temukan data yang belum lengkap atau janggal. Ketuk satu proyek untuk langsung memperbaikinya.</div><div class="dq-bar mb-3"><i id="dqb"></i></div><div id="dqg"></div></div></div>';row.before(card)}
 const L=scoped(),tot=L.length*CK.length||1;let bad=0;
 const gr=CK.map(([ic,lb,f])=>{const hit=L.filter(f);bad+=hit.length;return hit.length?`<details class="dq-g"><summary><i class="bi ${ic}"></i>${lb}<span class="badge text-bg-warning">${hit.length}</span></summary>${hit.slice(0,12).map(p=>`<button class="dq-i" data-id="${p.id}"><i class="bi bi-pencil-square"></i><span>${esc(p.nama)}</span><span class="dq-n">Kec. ${esc(p.kecamatan||'-')}</span></button>`).join('')}${hit.length>12?`<div class="dq-n px-2">dan ${hit.length-12} lainnya (gunakan filter di Daftar Proyek)</div>`:''}</details>`:''}).join('');
 const sc=Math.round(100*(1-bad/tot));q('#dqs').textContent='Kelengkapan '+sc+'%';q('#dqb').style.width=sc+'%';
 q('#dqg').innerHTML=gr||'<div class="text-success fw-semibold"><i class="bi bi-check-circle-fill"></i> Semua data lengkap dan konsisten.</div>';
 card.querySelectorAll('.dq-i').forEach(b=>b.onclick=()=>open(D.find(p=>p.id==b.dataset.id)))}
const _r=window.render;window.render=function(){const r=_r.apply(this,arguments);try{dq()}catch(e){}return r};

/* Ctrl+S & Ctrl+K */
const dlg=document.createElement('dialog');dlg.className='akp';dlg.innerHTML='<input type="search" placeholder="Cari proyek atau menu… (mis. Dashboard, Log, nama proyek)" aria-label="Palet perintah"><div class="akp-l"></div><div class="akp-h"><span class="kbd">Enter</span> buka · <span class="kbd">Esc</span> tutup · <span class="kbd">Ctrl</span>+<span class="kbd">S</span> simpan ke server</div>';document.body.appendChild(dlg);
const inp=dlg.querySelector('input'),lst=dlg.querySelector('.akp-l');
function fill(){const t=inp.value.toLowerCase().trim();
 const menu=[...document.querySelectorAll('.side [data-v]')].filter(a=>!a.classList.contains('d-none')).map(a=>({t:a.textContent.trim(),s:'Menu',go:()=>goto(a.dataset.v)}));
 const pr=scoped().map(p=>({t:p.nama,s:'Kec. '+(p.kecamatan||'-')+' · '+p.progres+'%',go:()=>open(p)}));
 const L=[...menu,...pr].filter(x=>!t||(x.t+' '+x.s).toLowerCase().includes(t)).slice(0,9);
 lst.innerHTML=L.map((x,i)=>`<button class="dq-i" data-i="${i}"><i class="bi ${x.s=='Menu'?'bi-compass':'bi-geo-alt'}"></i><span>${esc(x.t)}</span><span class="dq-n">${esc(x.s)}</span></button>`).join('')||'<div class="p-3 text-muted">Tidak ditemukan.</div>';
 lst.querySelectorAll('.dq-i').forEach(b=>b.onclick=()=>{dlg.close();L[+b.dataset.i].go()})}
inp.oninput=fill;inp.onkeydown=e=>{if(e.key==='Enter'){const b=lst.querySelector('.dq-i');if(b)b.click()}};dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
 if(k==='k'&&!q('#app').classList.contains('d-none')){e.preventDefault();inp.value='';fill();dlg.showModal();inp.focus()}
 if(k==='s'&&!q('#app').classList.contains('d-none')){e.preventDefault();const b=q('#save');if(b&&!b.disabled)b.click()}});

/* draf otomatis + ringkasan sebelum simpan */
let BASE='[]';const LS=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
setInterval(()=>{try{if(!SES||!D.length&&!dirty)return;if(dirty)LS('pantas-draf',JSON.stringify({u:SES.user||SES.username||'',t:Date.now(),d:D}));else{BASE=JSON.stringify(D);LS('pantas-draf',null)}}catch(e){}},4000);
const rst=setInterval(()=>{if(!SES||!D.length)return;clearInterval(rst);BASE=JSON.stringify(D);let dr;try{dr=JSON.parse(LS('pantas-draf')||'null')}catch(e){}
 if(dr&&dr.d&&JSON.stringify(dr.d)!==BASE&&confirm('Ditemukan draf perubahan yang belum disimpan ('+new Date(dr.t).toLocaleString('id-ID')+'). Pulihkan draf?')){D=dr.d;setDirty(true);render()}else LS('pantas-draf',null)},800);
const sv=q('#save');if(sv)sv.addEventListener('click',e=>{try{const o=JSON.parse(BASE),om=new Map(o.map(p=>[p.id,JSON.stringify(p)]));let ub=0,tb=0;D.forEach(p=>{if(!om.has(p.id))tb++;else if(om.get(p.id)!==JSON.stringify(p))ub++});const hp=o.filter(p=>!D.some(x=>x.id==p.id)).length;
 if(ub+tb+hp&&!confirm('Simpan ke server?\n\n'+ub+' proyek diubah\n'+tb+' proyek ditambah\n'+hp+' proyek dihapus')){e.stopImmediatePropagation();e.preventDefault()}}catch(x){}},true);
})();

/* v3.11 — aksi massal untuk proyek terpilih */
(()=>{
const q=s=>document.querySelector(s);
const del=q('#adel');if(!del)return;
const b=document.createElement('button');b.className='btn btn-sm btn-outline-primary d-none';b.id='abulk';b.innerHTML='<i class="bi bi-ui-checks"></i> Aksi massal (<span>0</span>)';del.before(b);
const pick=()=>D.filter(p=>(SEL.has(p.id)||SEL.has(String(p.id)))&&(typeof inScope!=='function'||inScope(p)));
const sync=()=>{const n=pick().length;b.classList.toggle('d-none',!n);b.querySelector('span').textContent=n};
setInterval(sync,500);
b.onclick=()=>{const L=pick();if(!L.length)return;
 const a=prompt(`Aksi massal untuk ${L.length} proyek:\n1 = Ubah target selesai\n2 = Ubah pelaksana\n3 = Tambah catatan lapangan\n4 = Tandai selesai (100%)\n\nKetik nomor aksi:`);
 if(!['1','2','3','4'].includes((a||'').trim()))return;let v='';
 if(a.trim()=='1'){v=prompt('Target selesai baru (format YYYY-MM-DD):')||'';if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){toast('Format tanggal tidak valid.',1);return}}
 if(a.trim()=='2'){v=(prompt('Nama pelaksana baru:')||'').trim();if(!v)return}
 if(a.trim()=='3'){v=(prompt('Catatan yang ditambahkan:')||'').trim();if(!v)return}
 if(a.trim()=='4'&&!confirm(`Tandai ${L.length} proyek selesai (100%)?`))return;
 L.forEach(p=>{if(a=='1')p.target=v;else if(a=='2')p.pelaksana=v;else if(a=='3')p.catatan=(p.catatan?p.catatan+' | ':'')+v;else{p.progres=100;p.riwayat=(p.riwayat||[]).concat({t:today(),p:100})}});
 setDirty(true);render();toast(`${L.length} proyek diubah. Klik Simpan ke Server untuk menerapkan.`)};
})();
