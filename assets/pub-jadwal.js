/* Pantas Suroboyo v3.39 — JADWAL PEMELIHARAAN SALURAN & POMPA
   Pengerukan, perbaikan, uji coba: kapan dan di kecamatan mana. Diisi admin (api/jadwal.js). */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const JN={keruk:['Pengerukan saluran','bi-minecart-loaded','#92400e'],perbaikan:['Perbaikan','bi-tools','#dc2626'],uji:['Uji coba pompa','bi-lightning-charge-fill','#2563eb'],lain:['Lainnya','bi-calendar-event','#64748b']};
const SN={rencana:['Terjadwal','#2563eb'],berlangsung:['Sedang berlangsung','#d97706'],selesai:['Selesai','#16a34a'],batal:['Dibatalkan','#64748b']};
let J=null,ambilT=0,ambilIni=false,kecF=null;
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const iso=d=>d.toLocaleDateString('sv');
const hariKe=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const fmt=s=>new Date(s+'T00:00:00').toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'});
const rentang=j=>j.tglSelesai&&j.tglSelesai!==j.tgl?fmt(j.tgl)+' – '+fmt(j.tglSelesai):fmt(j.tgl);
const akhir=j=>j.tglSelesai||j.tgl;
const chip=(m,k)=>{const [l,c]=m[k]||['?','#64748b'];return `<span class="jd-p" style="background:${c}">${esc(l)}</span>`};
async function ambil(){
 if(ambilIni||(J&&Date.now()-ambilT<60000))return;ambilIni=true;
 try{const r=await fetch('/api/jadwal');if(r.ok){J=await r.json();ambilT=Date.now()}}catch(e){}ambilIni=false}
function aktifList(){ /* belum lewat, tidak batal/selesai; urut tanggal */
 const T=iso(new Date());return (J||[]).filter(j=>j.status!=='batal'&&j.status!=='selesai'&&akhir(j)>=T).sort((a,b)=>a.tgl<b.tgl?-1:a.tgl>b.tgl?1:0)}
const kecSaya=()=>ls('pantas-kec')||'';

function baris(j){const [jl,ji,jc]=JN[j.jenis]||JN.lain;
 return `<div class="jd-r"><span class="jd-i" style="background:${jc}"><i class="bi ${ji}"></i></span><div class="jd-t"><b>${esc(j.judul)}</b><small>${esc(jl)} · Kec. ${esc(j.kecamatan)}${j.lokasi?' · '+esc(j.lokasi):''}</small><small>${esc(rentang(j))}</small>${j.cat?`<small class="jd-c">${esc(j.cat)}</small>`:''}</div><div class="jd-a">${chip(SN,j.status)}<button type="button" data-ics="${esc(j.id)}" aria-label="Tambah ke kalender" title="Tambah ke kalender"><i class="bi bi-calendar-plus"></i></button></div></div>`}
function ics(j){
 const d=s=>s.replace(/-/g,''),end=(()=>{const x=new Date(akhir(j)+'T00:00:00');x.setDate(x.getDate()+1);return iso(x).replace(/-/g,'')})();
 const t=s=>String(s).replace(/[\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pantas Suroboyo//Jadwal//ID','BEGIN:VEVENT','UID:jadwal-'+j.id+'@pantas','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+d(j.tgl),'DTEND;VALUE=DATE:'+end,'SUMMARY:'+t(j.judul+' (Kec. '+j.kecamatan+')'),'DESCRIPTION:'+t((JN[j.jenis]||JN.lain)[0]+(j.lokasi?' — '+j.lokasi:'')+(j.cat?'. '+j.cat:'')),'END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='jadwal-'+d(j.tgl)+'.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function pasangIcs(el){el.querySelectorAll('[data-ics]').forEach(b=>b.onclick=()=>{const j=(J||[]).find(x=>x.id===b.dataset.ics);if(j)ics(j)})}

const dlg=document.createElement('dialog');dlg.className='kp jd-dlg';dlg.setAttribute('aria-label','Jadwal pemeliharaan');document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function bukaSemua(){
 const L=aktifList(),K=[...new Set((J||[]).map(j=>j.kecamatan))].sort((a,b)=>a.localeCompare(b));
 const draw=()=>{const X=L.filter(j=>!kecF||j.kecamatan===kecF);
  q('.jd-ls',dlg).innerHTML=X.length?X.map(baris).join(''):'<div class="jd-em">Tidak ada jadwal mendatang'+(kecF?' di Kec. '+esc(kecF):'')+'.</div>';pasangIcs(q('.jd-ls',dlg))};
 dlg.innerHTML=`<div class="jd-h"><b><i class="bi bi-wrench-adjustable"></i> Jadwal Pemeliharaan</b><button type="button" class="jd-x" aria-label="Tutup">✕</button></div>
 <div class="jd-f"><select aria-label="Filter kecamatan"><option value="">Semua kecamatan</option>${K.map(k=>`<option ${k===kecF?'selected':''}>${esc(k)}</option>`).join('')}</select></div><div class="jd-ls"></div>
 <div class="jd-n">Jadwal dapat berubah mengikuti cuaca dan kondisi lapangan.</div>`;
 q('.jd-x',dlg).onclick=()=>dlg.close();q('select',dlg).onchange=e=>{kecF=e.target.value;draw()};draw();dlg.showModal()}

function kartu(){
 const box=q('#plus');if(!box||!ok()||J===null)return;
 const L=aktifList(),sig=JSON.stringify(L.map(j=>[j.id,j.status,j.tgl,j.judul]))+kecSaya();
 let el=q('.jd',box);if(el&&el.dataset.s===sig)return;
 if(!L.length&&!el)return;
 if(!el){el=document.createElement('section');const a=q('.pm',box)||q('.mdk',box)||q('.calbtn',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
 el.dataset.s=sig;el.className='jd';
 const sk=kecSaya(),b7=hariKe(7),now=L.filter(j=>j.status==='berlangsung'||j.tgl<=iso(new Date())),soon=L.filter(j=>!now.includes(j)&&j.tgl<=b7);
 const urut=[...L].sort((a,b)=>(b.kecamatan===sk)-(a.kecamatan===sk)||(a.tgl<b.tgl?-1:1)).slice(0,3);
 el.innerHTML=`<h3><i class="bi bi-wrench-adjustable"></i> Jadwal Pemeliharaan</h3><div class="jd-s">${L.length?`<b>${now.length}</b> berlangsung · <b>${soon.length}</b> dalam 7 hari · ${L.length} terjadwal`:'Tidak ada jadwal mendatang.'}${sk&&L.some(j=>j.kecamatan===sk)?` <em>(Kec. ${esc(sk)} diutamakan)</em>`:''}</div>
 ${urut.map(baris).join('')}${L.length?`<button type="button" class="jd-all">Lihat semua jadwal (${L.length})</button>`:''}`;
 pasangIcs(el);const bt=q('.jd-all',el);if(bt)bt.onclick=bukaSemua}
setInterval(()=>{ambil().then(()=>kartu()).catch(()=>{})},1500);
window.PANTAS_JADWAL={buka:bukaSemua};
})();
