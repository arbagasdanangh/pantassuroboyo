/* Pantas Suroboyo v3.43 — KONTAK LAYANAN CEPAT
   Direktori nomor penting (darurat 112, UPT drainase, pos pompa, kecamatan) dengan tombol telepon / WhatsApp. Diisi admin (api/kontak.js). */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const JN={darurat:['Darurat','bi-exclamation-octagon-fill','#dc2626'],upt:['UPT / Dinas','bi-building-fill','#2563eb'],pos:['Pos pompa','bi-lightning-charge-fill','#059669'],kecamatan:['Kecamatan','bi-geo-alt-fill','#7c3aed'],lain:['Lainnya','bi-telephone-fill','#64748b']};
const BAKU=[{id:'b112',nama:'Layanan Darurat Terpadu',jenis:'darurat',kecamatan:'',telp:'112',wa:'',jam:'24 jam',cat:'Banjir yang mengancam keselamatan, orang terjebak, korsleting.'}];
let K=null,ambilT=0,ambilIni=false,fj='',fk='';
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const e2=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function ambil(){if(ambilIni||(K&&Date.now()-ambilT<120000))return;ambilIni=true;try{const r=await fetch('/api/kontak');if(r.ok){K=await r.json();ambilT=Date.now()}}catch(e){}ambilIni=false}
const semua=()=>[...BAKU,...(K||[])];
const wa=n=>'https://wa.me/'+String(n).replace(/^\+/,'').replace(/^0/,'62');
function baris(k){const [jl,ji,jc]=JN[k.jenis]||JN.lain;
 return `<div class="kt-r"><span class="kt-i" style="background:${jc}"><i class="bi ${ji}"></i></span><div class="kt-t"><b>${e2(k.nama)}</b><small>${e2(jl)}${k.kecamatan?' · Kec. '+e2(k.kecamatan):' · Seluruh kota'}${k.jam?' · '+e2(k.jam):''}</small>${k.cat?`<small class="kt-c">${e2(k.cat)}</small>`:''}</div>
 <div class="kt-a">${k.telp?`<a class="kt-call" href="tel:${e2(k.telp)}" aria-label="Telepon ${e2(k.nama)}"><i class="bi bi-telephone-fill"></i><span>${e2(k.telp)}</span></a>`:''}${k.wa?`<a class="kt-wa" href="${e2(wa(k.wa))}" target="_blank" rel="noopener" aria-label="WhatsApp ${e2(k.nama)}"><i class="bi bi-whatsapp"></i></a>`:''}</div></div>`}
const dlg=document.createElement('dialog');dlg.className='kp kt-dlg';dlg.setAttribute('aria-label','Kontak layanan');document.body.appendChild(dlg);dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function buka(){
 const L0=semua(),Ks=[...new Set(L0.map(k=>k.kecamatan).filter(Boolean))].sort((a,b)=>a.localeCompare(b));if(!fk)fk=ls('pantas-kec')||'';
 const draw=()=>{let X=L0.filter(k=>(!fj||k.jenis===fj)&&(!fk||!k.kecamatan||k.kecamatan===fk));
  X.sort((a,b)=>(a.jenis==='darurat'?0:1)-(b.jenis==='darurat'?0:1)||(!!b.kecamatan-!!a.kecamatan)||a.nama.localeCompare(b.nama));
  q('.kt-ls',dlg).innerHTML=X.length?X.map(baris).join(''):'<div class="kt-em">Tidak ada kontak untuk filter ini.</div>'};
 dlg.innerHTML=`<div class="kt-h"><b><i class="bi bi-telephone-inbound-fill"></i> Kontak Layanan</b><button type="button" class="kt-x" aria-label="Tutup">✕</button></div>
 <div class="kt-f"><select id="ktj" aria-label="Jenis"><option value="">Semua jenis</option>${Object.entries(JN).map(([k,[l]])=>`<option value="${k}" ${k===fj?'selected':''}>${l}</option>`).join('')}</select><select id="ktk" aria-label="Kecamatan"><option value="">Semua kecamatan</option>${Ks.map(k=>`<option ${k===fk?'selected':''}>${e2(k)}</option>`).join('')}</select></div><div class="kt-ls"></div>`;
 q('.kt-x',dlg).onclick=()=>dlg.close();q('#ktj',dlg).onchange=e=>{fj=e.target.value;draw()};q('#ktk',dlg).onchange=e=>{fk=e.target.value;draw()};draw();dlg.showModal()}
window.PANTAS_KONTAK={buka};
function pasang(){
 const box=q('#plus');if(!box||typeof D==='undefined'||!D||!D.length||q('.ktbtn',box))return;
 const b=document.createElement('button');b.type='button';b.className='btn ktbtn';b.innerHTML='<i class="bi bi-telephone-inbound-fill"></i> Kontak Layanan';b.onclick=()=>ambil().finally(buka);box.prepend(b)}
setInterval(()=>{try{pasang();ambil()}catch(e){}},1500);
})();
