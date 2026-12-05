/* Pantas Suroboyo v4.6 — KONDISI LAPANGAN (publik)
   Kartu ringkas: proyek yang sedang dikerjakan dan kondisi terbarunya (Lancar / Terhambat / Berhenti), cuaca, jumlah pekerja,
   dari laporan harian petugas (30 hari terakhir). Tidak menampilkan data sensitif. */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=()=>typeof D!=='undefined'&&D&&D.length;
const KD={lancar:['Lancar','ok'],terhambat:['Terhambat','wr'],berhenti:['Berhenti','bd']};
const CU={cerah:'☀️',mendung:'⛅',hujan:'🌧️'};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>show(p),60)};
let data=null,t0=0;
const hari=()=>new Date().toLocaleDateString('sv');
const umur=t=>Math.round((Date.parse(hari()+'T00:00:00Z')-Date.parse(t+'T00:00:00Z'))/864e5);
const fd=u=>u<=0?'hari ini':u===1?'kemarin':u+' hari lalu';
async function muat(){if(data&&Date.now()-t0<120000)return;try{const r=await fetch('/api/lapangan?publik=1');data=r.ok?await r.json():[];t0=Date.now()}catch(e){data=data||[]}}
async function bangun(){
 const box=q('#plus');if(!box||!ok())return;
 await muat();
 const L=(data||[]).map(k=>({k,p:D.find(x=>x.id==k.pid)})).filter(x=>x.p&&(+x.p.progres||0)<100);
 const sig=JSON.stringify(L.map(x=>[x.k.pid,x.k.tgl,x.k.kondisi,x.k.pekerja]));
 let el=q('.lg',box);if(el&&el.dataset.s===sig)return;
 if(!L.length){el&&el.remove();return}
 if(!el){el=document.createElement('section');el.className='lg';box.append(el)}
 el.dataset.s=sig;
 const n={lancar:0,terhambat:0,berhenti:0};L.forEach(x=>n[x.k.kondisi]++);
 const U=L.slice().sort((a,b)=>({berhenti:0,terhambat:1,lancar:2})[a.k.kondisi]-({berhenti:0,terhambat:1,lancar:2})[b.k.kondisi]||b.k.tgl.localeCompare(a.k.tgl)).slice(0,8);
 el.innerHTML=`<h3><i class="bi bi-cone-striped"></i> Kondisi Lapangan <small>${L.length} proyek dilaporkan</small></h3><div class="lg-n"><span class="ok"><b>${n.lancar}</b> Lancar</span><span class="wr"><b>${n.terhambat}</b> Terhambat</span><span class="bd"><b>${n.berhenti}</b> Berhenti</span></div>`+
  U.map(x=>{const d=KD[x.k.kondisi];return`<button type="button" class="lg-r" data-id="${e2(x.p.id)}"><span class="lg-d ${d[1]}" aria-hidden="true"></span><span class="lg-t"><b>${e2(x.p.nama)}</b><small>Kec. ${e2(x.p.kecamatan)} · ${CU[x.k.cuaca]||''} ${x.k.pekerja} pekerja · ${e2(fd(umur(x.k.tgl)))}</small></span><em class="${d[1]}">${d[0]}</em></button>`}).join('')+`<p class="lg-f">Berdasarkan laporan harian petugas lapangan, 30 hari terakhir.</p>`;
 el.querySelectorAll('.lg-r').forEach(b=>b.onclick=()=>{const p=D.find(x=>x.id==b.dataset.id);if(p)go(p)})}
setInterval(()=>{try{bangun()}catch(e){}},2000);
})();
