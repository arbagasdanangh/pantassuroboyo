/* Pantas Suroboyo v3.10 — fitur baru publik */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const RC={};
/* 1. Prakiraan hujan 3 hari di lokasi proyek (Open-Meteo, tanpa API key) */
async function hujan(p){
 const d=q('#detail');if(!d||q('.rain',d)||!(+p.lat&&+p.lng))return;
 const k=p.id,el=document.createElement('div');el.className='rain';el.innerHTML='<i class="bi bi-cloud-drizzle"></i><div><b>Prakiraan hujan</b>Memuat…</div>';
 const bar=q('.bar',d);(bar||d.firstElementChild).after(el);
 try{
  let j=RC[k];
  if(!j||Date.now()-j.t>6e5){const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&daily=precipitation_sum,precipitation_probability_max&timezone=Asia%2FJakarta&forecast_days=3`);if(!r.ok)throw 0;j={t:Date.now(),d:(await r.json()).daily};RC[k]=j}
  const D3=j.d,mm=D3.precipitation_sum,pr=D3.precipitation_probability_max,mx=Math.max(...mm);
  const lv=mx>=50?'bad':mx>=20?'warn':'',tx=mx>=50?'Hujan lebat diperkirakan — pekerjaan lapangan dan genangan perlu diwaspadai.':mx>=20?'Hujan sedang diperkirakan, dapat menghambat pekerjaan.':'Tidak ada hujan berarti diperkirakan.';
  const hr=['Hari ini','Besok','Lusa'];
  el.className='rain '+lv;
  el.innerHTML=`<i class="bi bi-cloud-rain-heavy"></i><div><b>${tx}</b><div class="rd">${D3.time.map((t,i)=>`<span>${hr[i]}: ${Math.round(mm[i])} mm · ${pr[i]??0}%</span>`).join('')}</div></div>`;
 }catch(e){el.remove()}
}
/* 2. Kartu progres (gambar PNG) untuk dibagikan */
function kartu(p){
 const d=q('#detail');if(!d||q('.sharecard',d))return;
 const b=document.createElement('button');b.className='btn sharecard';b.innerHTML='<i class="bi bi-image"></i> Bagikan kartu progres';
 b.onclick=async()=>{
  const W=1080,H=1080,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0a2463');g.addColorStop(1,'#1e5fbf');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.font='600 34px sans-serif';x.fillText('Pantas Suroboyo · Monitoring Proyek',70,100);
  x.font='700 64px sans-serif';const w=(t,mw)=>{const a=t.split(' ');let l='',o=[];a.forEach(s=>{if(x.measureText(l+s).width>mw&&l){o.push(l);l=s+' '}else l+=s+' '});o.push(l);return o.slice(0,3)};
  w(p.nama,940).forEach((l,i)=>x.fillText(l.trim(),70,240+i*78));
  x.font='500 36px sans-serif';x.fillStyle='#cfe0ff';x.fillText(`${p.jenis||''} · Kec. ${p.kecamatan||'-'}`,70,500);
  x.fillStyle='#fff';x.font='800 220px sans-serif';x.fillText(p.progres+'%',70,740);
  x.fillStyle='#ffffff30';x.fillRect(70,790,940,36);x.fillStyle='#38bdf8';x.fillRect(70,790,940*Math.min(p.progres,100)/100,36);
  x.fillStyle='#fff';x.font='500 34px sans-serif';
  x.fillText(`Status: ${LBL[st(p)]} · Rencana ${p.rencana??'-'}%${p.target?' · Target '+tgl(p.target):''}`,70,890);
  x.font='400 28px sans-serif';x.fillStyle='#cfe0ff';x.fillText(location.host+'/#p'+p.id,70,1000);
  c.toBlob(async bl=>{
   const f=new File([bl],'progres-'+p.id+'.png',{type:'image/png'});
   try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:p.nama,text:`Progres ${p.nama}: ${p.progres}%`});return}}catch(e){if(e&&e.name==='AbortError')return}
   const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
  },'image/png')
 };
 const anchor=q('.lapor',d)||q('.d-kv',d);if(anchor)anchor.after(b)
}
/* 3. Progres tertimbang nilai kontrak + tenggat per bulan */
function bobot(){
 if(!D||!D.length)return;const box=q('#plus');if(!box||q('.wgt',box))return;
 const tot=D.reduce((a,p)=>a+(+p.nilai||0),0);
 const wp=tot?Math.round(D.reduce((a,p)=>a+(+p.nilai||0)*p.progres,0)/tot):0;
 const av=Math.round(D.reduce((a,p)=>a+p.progres,0)/D.length);
 const M={};D.filter(p=>p.progres<100&&p.target).forEach(p=>{const m=p.target.slice(0,7);M[m]=(M[m]||0)+1});
 const ks=Object.keys(M).sort().slice(0,8),mx=Math.max(1,...ks.map(k=>M[k]));
 const bl=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
 const el=document.createElement('div');el.className='wgt';
 el.innerHTML=`<div><small>Progres tertimbang nilai kontrak</small><b>${wp}%</b><small>rata-rata biasa ${av}%</small></div>`+(ks.length?`<div style="flex:3;min-width:220px"><small>Jumlah proyek jatuh tempo per bulan</small><div class="mbars" style="margin-bottom:16px">${ks.map(k=>`<i style="height:${M[k]/mx*100}%" title="${M[k]} proyek"><em>${bl[+k.slice(5)-1]} ${M[k]}</em></i>`).join('')}</div></div>`:'');
 const g=q('.pgrid',box);if(g)g.before(el);else box.append(el)
}
const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const r=f.apply(this,arguments);try{const p=D.find(x=>x.id==sel);if(n==='show'||n==='render'){setTimeout(()=>{bobot();if(p&&q('#detail .d-kv')){kartu(p);hujan(p)}},120)}}catch(e){}return r}};
['render','show'].forEach(wrap);
})();

/* v3.11 — QR tautan proyek (untuk papan proyek / cetak) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const SRC=['https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js','https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'];
const load=()=>new Promise((ok,no)=>{if(window.qrcode)return ok();let i=0;const t=()=>{if(i>=SRC.length)return no();const s=document.createElement('script');s.src=SRC[i++];s.onload=ok;s.onerror=t;document.head.appendChild(s)};t()});
const dlg=document.createElement('dialog');dlg.className='kp';dlg.setAttribute('aria-label','Kode QR proyek');document.body.appendChild(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
async function buka(p){
 const url=location.origin+location.pathname+'#p'+p.id;
 dlg.innerHTML='<div style="padding:18px;text-align:center"><b>Memuat QR…</b></div>';dlg.showModal();
 try{await load();const c=qrcode(0,'M');c.addData(url);c.make();const svg=c.createSvgTag({cellSize:8,margin:2,scalable:true});
  dlg.innerHTML=`<div style="padding:18px;text-align:center"><b>${esc(p.nama)}</b><div style="width:260px;max-width:70vw;margin:12px auto;background:#fff;padding:6px;border-radius:10px">${svg}</div><small style="display:block;opacity:.7;word-break:break-all">${esc(url)}</small><div style="margin-top:12px;display:flex;gap:8px;justify-content:center"><button class="btn" id="qpr"><i class="bi bi-printer"></i> Cetak</button><button class="btn" id="qx">Tutup</button></div></div>`;
  q('#qx',dlg).onclick=()=>dlg.close();
  q('#qpr',dlg).onclick=()=>{const w=open('','_blank');if(!w)return;w.document.write(`<title>QR ${esc(p.nama)}</title><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>${esc(p.nama)}</h2><p>Pindai untuk melihat progres terbaru</p><div style="width:420px;margin:auto">${svg}</div><p>${esc(url)}</p>`);w.document.close();w.focus();setTimeout(()=>w.print(),300)};
 }catch(e){dlg.innerHTML='<div style="padding:18px">Kode QR gagal dimuat (pustaka CDN tidak dapat diakses). Coba lagi saat online.<div style="margin-top:10px"><button class="btn" id="qx">Tutup</button></div></div>';q('#qx',dlg).onclick=()=>dlg.close()}
}
function tambah(){const p=D.find(x=>x.id==sel),d=q('#detail');if(!p||!d||q('.qrbtn',d))return;
 const b=document.createElement('button');b.className='btn sharecard qrbtn';b.innerHTML='<i class="bi bi-qr-code"></i> Kode QR proyek';b.onclick=()=>buka(p);
 const a=q('.sharecard',d)||q('.lapor',d)||q('.d-kv',d);if(a)a.after(b)}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{tambah()}catch(e){}},220);return r};
})();
