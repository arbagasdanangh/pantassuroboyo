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

/* v3.17 — Tahapan pekerjaan (rumah pompa & drainase) + panjang terpasang */
(()=>{
const $=s=>document.querySelector(s),f=$('#mf'),md=$('#md');if(!f||!md)return;
const ta=f.querySelector('textarea[name=catatan]');if(!ta)return;
const TPL={'Rumah Pompa':[['Persiapan & mobilisasi',5],['Struktur bawah (pondasi & sumur)',25],['Struktur atas & bangunan',20],['Mekanikal (pompa & pipa)',25],['Elektrikal & panel',12],['Uji coba & commissioning',8],['Finishing & serah terima',5]],
'Drainase':[['Persiapan & pembongkaran',5],['Galian & dasar saluran',20],['Pemasangan U-ditch/box culvert',40],['Pengecoran & sambungan',15],['Penutup & plat saluran',10],['Finishing & pemulihan jalan',10]]};
let TH=[];
const box=document.createElement('div');box.className='col-12 thbox';
box.innerHTML=`<div class="thh"><label class="form-label mb-0">Tahapan pekerjaan <small class="text-muted">(opsional)</small></label><div class="d-flex gap-1"><button type="button" class="btn btn-sm btn-outline-primary" id="thtpl">Isi template</button><button type="button" class="btn btn-sm btn-outline-secondary" id="thadd">+ Tahap</button></div></div><div id="thl"></div><div class="thf"><label class="form-check mb-0"><input type="checkbox" class="form-check-input" id="thauto"> Hitung progres otomatis dari tahapan</label><b id="thsum"></b></div><div id="thvol" class="row g-2 mt-1 d-none"><div class="col-6"><label class="form-label mb-0">Panjang saluran total (m)</label><input type="number" min="0" step="any" id="vt" class="form-control form-control-sm"></div><div class="col-6"><label class="form-label mb-0">Sudah terpasang (m)</label><input type="number" min="0" step="any" id="vs" class="form-control form-control-sm"></div></div><input type="hidden" name="tahap"><input type="hidden" name="vol">`;
ta.closest('.col-12').before(box);
const hit=()=>{const b=TH.reduce((a,t)=>a+t.b,0);return b?Math.round(TH.reduce((a,t)=>a+t.b*t.s,0)/b):0};
const clamp=v=>Math.max(0,Math.min(100,+v||0));
function sum(){$('#thsum').textContent=TH.length?'Terhitung: '+hit()+'%':'';if($('#thauto').checked&&TH.length)f.elements.progres.value=hit()}
function draw(){const L=$('#thl');
 L.innerHTML=TH.length?'<div class="thr hd"><span>Nama tahap</span><span>Bobot %</span><span>Selesai %</span><span></span></div>'+TH.map((t,i)=>`<div class="thr" data-i="${i}"><input class="form-control form-control-sm tk" maxlength="40" value="${esc(t.k)}" aria-label="Nama tahap"><input type="number" min="0" max="100" class="form-control form-control-sm tb" value="${t.b}" aria-label="Bobot"><input type="number" min="0" max="100" class="form-control form-control-sm ts" value="${t.s}" aria-label="Selesai"><button type="button" class="btn btn-sm btn-outline-danger td" aria-label="Hapus tahap">✕</button></div>`).join(''):'<small class="text-muted">Belum ada tahapan. Klik “Isi template” untuk memulai.</small>';
 sum()}
$('#thl').addEventListener('input',e=>{const r=e.target.closest('.thr');if(!r||r.classList.contains('hd'))return;const t=TH[+r.dataset.i];if(!t)return;
 if(e.target.classList.contains('tk'))t.k=e.target.value;else if(e.target.classList.contains('tb'))t.b=clamp(e.target.value);else if(e.target.classList.contains('ts'))t.s=clamp(e.target.value);sum()});
$('#thl').addEventListener('click',e=>{const b=e.target.closest('.td');if(!b)return;TH.splice(+b.parentNode.dataset.i,1);draw()});
$('#thadd').onclick=()=>{if(TH.length>=12)return;TH.push({k:'Tahap baru',b:0,s:0});draw()};
$('#thtpl').onclick=()=>{const j=f.elements.jenis.value;if(TH.length&&!confirm('Ganti tahapan yang ada dengan template '+j+'?'))return;TH=TPL[j].map(([k,b])=>({k,b,s:0}));$('#thauto').checked=true;draw()};
$('#thauto').onchange=sum;
const vis=()=>$('#thvol').classList.toggle('d-none',f.elements.jenis.value!=='Drainase');
f.elements.jenis.addEventListener('change',vis);
md.addEventListener('show.bs.modal',()=>{const p=(typeof editId!=='undefined'&&editId!=null)?D.find(x=>x.id==editId):null;
 TH=((p&&Array.isArray(p.tahap))?p.tahap:[]).map(t=>({...t}));$('#vt').value=(p&&p.vol&&p.vol.t)||'';$('#vs').value=(p&&p.vol&&p.vol.s)||'';$('#thauto').checked=false;vis();draw()});
const nm=()=>D.forEach(p=>{if(typeof p.tahap==='string'){try{p.tahap=JSON.parse(p.tahap||'[]')}catch(e){p.tahap=[]}}if(typeof p.vol==='string'){try{p.vol=p.vol?JSON.parse(p.vol):null}catch(e){p.vol=null}}});
f.addEventListener('submit',()=>{
 f.elements.tahap.value=JSON.stringify(TH.filter(t=>String(t.k).trim()).map(t=>({k:String(t.k).trim().slice(0,40),b:clamp(t.b),s:clamp(t.s)})));
 const vt=+$('#vt').value||0;f.elements.vol.value=(f.elements.jenis.value==='Drainase'&&vt>0)?JSON.stringify({t:vt,s:Math.min(vt,Math.max(0,+$('#vs').value||0)),u:'m'}):'';
 setTimeout(nm,0)},true);
})();

/* v3.18 — peringatan proyek mandek (progres tidak bergerak ≥30 hari) */
(()=>{
const tb=document.querySelector('table');const anchor=tb&&tb.closest('.card,.table-responsive,.tbl');if(!anchor)return;
const el=document.createElement('div');el.id='amdk';anchor.before(el);
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const gerak=p=>{const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(R.length){let l=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)l=R[i].t;return l}return p.upd?String(p.upd).slice(0,10):null};
let last='';
function draw(){if(typeof D==='undefined'||!D||!D.length)return;
 const sg=D.map(p=>p.id+':'+p.progres).join(',');if(sg===last)return;last=sg;
 const T=U(iso(new Date()));
 const L=D.filter(p=>p.progres<100&&(typeof inScope!=='function'||inScope(p))).map(p=>{const g=gerak(p);return{p,h:g?Math.floor((T-U(g))/864e5):null}}).filter(x=>x.h!=null&&x.h>=30).sort((a,b)=>b.h-a.h);
 if(!L.length){el.innerHTML='';return}
 el.innerHTML=`<div class="alert alert-warning py-2 mb-3"><b><i class="bi bi-hourglass-split"></i> ${L.length} proyek mandek</b> <small class="text-muted">— progres tidak berubah ≥30 hari. Perbarui bila sudah ada kemajuan di lapangan.</small>${L.slice(0,5).map(x=>`<div class="d-flex justify-content-between align-items-center gap-2 mt-1"><span class="text-truncate">${esc(x.p.nama)} <small class="text-muted">· ${x.p.progres}% · ${x.h} hari</small></span><button type="button" class="btn btn-sm btn-outline-dark" data-id="${x.p.id}">Perbarui</button></div>`).join('')}${L.length>5?`<small class="text-muted d-block mt-1">…dan ${L.length-5} lainnya.</small>`:''}</div>`;
 el.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p&&typeof openForm==='function')openForm(p)})}
setInterval(()=>{try{draw()}catch(e){}},1500);
})();

/* v3.26 — Laporan Excel lengkap (skor kesehatan, tahap saat ini, hari tanpa kemajuan, tahapan, per kecamatan) + perbaikan ekspor tahapan */
(()=>{
const $=s=>document.querySelector(s),ex=$('#ex');if(!ex||typeof XLSX==='undefined')return;
const iso=d=>d.toLocaleDateString('sv'),U=s=>Date.parse(s+'T00:00:00Z');
const ST=p=>typeof st==='function'?st(p):(p.progres>=100?'selesai':(p.progres-p.rencana<=-5?'terlambat':(p.progres-p.rencana<0?'perhatian':'berjalan')));
const LB={selesai:'Selesai',berjalan:'Berjalan',perhatian:'Perlu Perhatian',terlambat:'Terlambat'};
const gerak=p=>{const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);if(R.length){let l=R[0].t;for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)l=R[i].t;return l}return p.upd?String(p.upd).slice(0,10):null};
const cur=p=>(p.tahap||[]).find(t=>t.s<100);
const hitT=p=>{const T=p.tahap||[],b=T.reduce((a,t)=>a+t.b,0);return b?Math.round(T.reduce((a,t)=>a+t.b*t.s,0)/b):null};
function skor(p,T){
 if(p.progres>=100)return[100,'Selesai'];let s=100;const dv=Math.round(p.progres-p.rencana);
 if(dv<0)s-=Math.min(40,-dv*1.5);
 const g=gerak(p),h=g?Math.floor((T-U(g))/864e5):null;if(h!=null&&h>=14)s-=Math.min(25,(h-13)*.6);
 if(p.target){const d=Math.round((U(p.target)-T)/864e5);if(d<0)s-=20+Math.min(15,-d/10);else if(d<=30&&p.progres<70)s-=Math.min(15,(30-d)/2)}
 const hh=hitT(p);if(hh!=null&&Math.abs(hh-p.progres)>=10)s-=5;
 s=Math.max(0,Math.round(s));return[s,s>=80?'Sehat':s>=60?'Waspada':s>=40?'Berisiko':'Kritis']}
const lebar=(ws,w)=>{ws['!cols']=w.map(x=>({wch:x}))};
function laporan(){
 const T=U(iso(new Date())),L=D.filter(p=>typeof inScope!=='function'||inScope(p));
 if(!L.length){typeof toast==='function'&&toast('Tidak ada proyek untuk dilaporkan.',1);return}
 const rows=L.map((p,i)=>{const[s,lb]=skor(p,T),c=cur(p),g=gerak(p),v=p.vol&&p.vol.t?p.vol:null;
  return{No:i+1,Nama:p.nama,Jenis:p.jenis,Kecamatan:p.kecamatan,Pelaksana:p.pelaksana||'','Nilai Kontrak (Rp)':+p.nilai||0,'Progres %':p.progres,'Rencana %':p.rencana,'Deviasi %':Math.round(p.progres-p.rencana),Status:LB[ST(p)],'Skor Kesehatan':s,'Label Skor':lb,'Tahap Saat Ini':c?c.k:(p.tahap&&p.tahap.length?'Semua tahap selesai':''),'Progres Tahap %':c?c.s:'','Progres dari Tahapan %':hitT(p)??'','Panjang Total (m)':v?v.t:'','Terpasang (m)':v?v.s:'','Terpasang %':v?Math.round(v.s/v.t*100):'','Target Selesai':p.target||'','Sisa Hari':p.target&&p.progres<100?Math.round((U(p.target)-T)/864e5):'','Hari Tanpa Kemajuan':p.progres<100&&g?Math.floor((T-U(g))/864e5):'',Catatan:p.catatan||''}});
 const tah=[];L.forEach(p=>(p.tahap||[]).forEach((t,i)=>tah.push({Proyek:p.nama,Jenis:p.jenis,Kecamatan:p.kecamatan,Urut:i+1,Tahap:t.k,'Bobot %':t.b,'Selesai %':t.s,Status:t.s>=100?'Selesai':t.s>0?'Berjalan':'Belum mulai'})));
 const G={};L.forEach((p,i)=>{(G[p.kecamatan||'-']=G[p.kecamatan||'-']||[]).push({p,r:rows[i]})});
 const kec=Object.entries(G).map(([k,a])=>({Kecamatan:k,'Jumlah Proyek':a.length,'Rata-rata Progres %':Math.round(a.reduce((x,y)=>x+y.p.progres,0)/a.length),Selesai:a.filter(y=>ST(y.p)==='selesai').length,Berjalan:a.filter(y=>ST(y.p)==='berjalan').length,'Perlu Perhatian':a.filter(y=>ST(y.p)==='perhatian').length,Terlambat:a.filter(y=>ST(y.p)==='terlambat').length,'Rata-rata Skor (aktif)':(()=>{const x=a.filter(y=>y.p.progres<100);return x.length?Math.round(x.reduce((s,y)=>s+y.r['Skor Kesehatan'],0)/x.length):''})(),'Total Nilai (Rp)':a.reduce((x,y)=>x+(+y.p.nilai||0),0)})).sort((a,b)=>a['Rata-rata Progres %']-b['Rata-rata Progres %']);
 const tot=L.reduce((a,p)=>a+(+p.nilai||0),0),act=rows.filter(r=>r['Progres %']<100);
 const rg=[['LAPORAN MONITORING PROYEK — PANTAS SUROBOYO'],[],['Dibuat',new Date().toLocaleString('id-ID')],['Jumlah proyek',L.length],['Rata-rata progres %',Math.round(L.reduce((a,p)=>a+p.progres,0)/L.length)],['Progres tertimbang nilai kontrak %',tot?Math.round(L.reduce((a,p)=>a+(+p.nilai||0)*p.progres,0)/tot):''],['Total nilai kontrak (Rp)',tot],[],['Selesai',L.filter(p=>ST(p)==='selesai').length],['Berjalan',L.filter(p=>ST(p)==='berjalan').length],['Perlu perhatian',L.filter(p=>ST(p)==='perhatian').length],['Terlambat',L.filter(p=>ST(p)==='terlambat').length],['Mandek ≥30 hari',act.filter(r=>r['Hari Tanpa Kemajuan']!==''&&r['Hari Tanpa Kemajuan']>=30).length],['Rata-rata skor kesehatan (proyek aktif)',act.length?Math.round(act.reduce((a,r)=>a+r['Skor Kesehatan'],0)/act.length):''],[],['Catatan','Skor kesehatan 0–100 menggabungkan ketertinggalan dari rencana, lama tanpa kemajuan, tenggat, dan kesesuaian tahapan.']];
 const wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(rg);lebar(w1,[42,70]);XLSX.utils.book_append_sheet(wb,w1,'Ringkasan');
 const w2=XLSX.utils.json_to_sheet(rows);lebar(w2,[5,40,12,16,24,18,10,10,10,16,14,12,28,14,18,16,14,12,14,10,18,40]);w2['!freeze']={xSplit:2,ySplit:1};XLSX.utils.book_append_sheet(wb,w2,'Proyek');
 if(tah.length){const w3=XLSX.utils.json_to_sheet(tah);lebar(w3,[40,12,16,6,34,9,10,13]);XLSX.utils.book_append_sheet(wb,w3,'Tahapan')}
 const w4=XLSX.utils.json_to_sheet(kec);lebar(w4,[18,14,18,9,10,15,10,20,18]);XLSX.utils.book_append_sheet(wb,w4,'Per Kecamatan');
 XLSX.writeFile(wb,'laporan-proyek-'+iso(new Date())+'.xlsx');typeof toast==='function'&&toast('Laporan Excel diunduh ('+L.length+' proyek).')}
const b=document.createElement('button');b.className='btn btn-outline-success';b.id='lapx';b.innerHTML='<i class="bi bi-file-earmark-bar-graph"></i> Laporan Excel';b.title='Laporan lengkap: skor kesehatan, tahapan, per kecamatan';ex.after(b);b.onclick=laporan;
/* ekspor biasa: tahapan & vol kini ditulis sebagai teks JSON (bukan "[object Object]") */
ex.onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(D.map(({riwayat,galeri,tahap,vol,...p})=>({...p,tahap:tahap&&tahap.length?JSON.stringify(tahap):'',vol:vol?JSON.stringify(vol):'',jumlahFoto:(galeri||[]).length}))),'proyek');XLSX.writeFile(wb,'proyek.xlsx')};
})();
