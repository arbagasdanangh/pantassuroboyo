/* Admin v4.4: PAPAN STATUS — tampilan kanban proyek per status (Terlambat · Perlu perhatian · Berjalan · Selesai), dengan filter & pencarian.
   Ketuk kartu untuk membuka form edit proyek. Mengikuti wilayah admin. */
(()=>{
const q=s=>document.querySelector(s);
const COL=[['terlambat','Terlambat','danger'],['perhatian','Perlu perhatian','warning'],['berjalan','Berjalan','success'],['selesai','Selesai','primary']];
const sc=()=>typeof scope==='function'?scope():[];
let jenis='',cari='';
const tg=t=>{try{return new Date(t+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}catch(e){return t||'–'}};
function gambar(){
 const S=sc(),t=cari.toLowerCase().trim();
 const A=D.filter(p=>(!S.length||S.includes(p.kecamatan))&&(!jenis||p.jenis===jenis)&&(!t||(p.nama+' '+p.kecamatan+' '+(p.pelaksana||'')).toLowerCase().includes(t)));
 q('#pp-board').innerHTML=COL.map(([k,l,c])=>{
  const L=A.filter(p=>st(p)===k).sort((a,b)=>(a.progres-a.rencana)-(b.progres-b.rencana));
  return `<div class="pp-col"><div class="pp-h text-bg-${c}"><b>${l}</b><span>${L.length}</span></div><div class="pp-body">${L.length?L.map(p=>{const dv=(+p.progres||0)-(+p.rencana||0);return `<button type="button" class="pp-c" data-id="${esc(p.id)}"><b>${esc(p.nama)}</b><small>Kec. ${esc(p.kecamatan)} · ${esc(p.jenis||'')}</small><div class="pp-b"><i style="width:${Math.max(0,Math.min(100,+p.progres||0))}%"></i><u style="left:${Math.max(0,Math.min(100,+p.rencana||0))}%"></u></div><div class="pp-m"><span>${p.progres}% <em class="${dv<0?'neg':'pos'}">${dv>0?'+':''}${dv}%</em></span><span>${esc(tg(p.target))}</span></div></button>`}).join(''):'<div class="pp-e">Tidak ada proyek</div>'}</div></div>`}).join('');
 q('#pp-board').querySelectorAll('.pp-c').forEach(b=>b.onclick=()=>{const p=D.find(x=>String(x.id)===b.dataset.id);if(p&&typeof openForm==='function')openForm(p)});
 q('#pp-n').textContent=A.length+' proyek'}
window.loadPapan=()=>{gambar()};
q('#pp-q').oninput=e=>{cari=e.target.value;gambar()};
q('#pp-j').onchange=e=>{jenis=e.target.value;gambar()};
})();
