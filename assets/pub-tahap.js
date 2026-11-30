/* Pantas Suroboyo v3.17 — Tahapan pekerjaan rumah pompa & drainase */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const cur=p=>(p.tahap||[]).find(t=>t.s<100);
const hit=p=>{const T=p.tahap||[],b=T.reduce((a,t)=>a+t.b,0);return b?Math.round(T.reduce((a,t)=>a+t.b*t.s,0)/b):null};
const n=x=>(+x).toLocaleString('id-ID',{maximumFractionDigits:1});
function detail(){
 const d=q('#detail'),p=typeof sel!=='undefined'&&D.find(x=>x.id==sel);if(!d||!p||q('.thp',d))return;
 const T=p.tahap||[];if(!T.length&&!(p.vol&&p.vol.t))return;
 const c=cur(p);let h='<h6><i class="bi bi-list-check"></i> Tahapan pekerjaan</h6>';
 if(T.length){h+=`<div class="thn">${c?'Sedang dikerjakan: <b>'+esc(c.k)+'</b> ('+c.s+'%)':'Semua tahapan selesai'}</div><ol class="thl">`+T.map(t=>`<li class="${t.s>=100?'dn':t===c?'cr':''}"><span class="ti">${t.s>=100?'✓':t===c?'▶':'○'}</span><span>${esc(t.k)}<small>bobot ${t.b}%</small></span><span class="tb"><i style="width:${t.s}%"></i></span><span class="tp">${t.s}%</span></li>`).join('')+'</ol>';
  const hh=hit(p);if(hh!=null&&Math.abs(hh-p.progres)>=5)h+=`<small class="thw2">Perhitungan dari tahapan: ${hh}% (progres dilaporkan ${p.progres}%)</small>`}
 if(p.vol&&p.vol.t){const pc=Math.round(p.vol.s/p.vol.t*100);h+=`<div class="thv"><span>Panjang saluran terpasang</span><b>${n(p.vol.s)} / ${n(p.vol.t)} m (${pc}%)</b><span class="tb"><i style="width:${pc}%"></i></span></div>`}
 const s=document.createElement('section');s.className='thp';s.innerHTML=h;const a=q('.d-kv',d);if(a)a.after(s)}
function ringkas(){
 const box=q('#plus');if(!box||q('.thw',box)||typeof D==='undefined'||!D||!D.length)return;
 const G={};D.filter(p=>p.progres<100).forEach(p=>{const c=cur(p);if(!c)return;(G[p.jenis]=G[p.jenis]||{})[c.k]=((G[p.jenis]||{})[c.k]||0)+1});
 const js=Object.keys(G);if(!js.length)return;
 const el=document.createElement('div');el.className='thw';
 el.innerHTML='<h6><i class="bi bi-list-check"></i> Posisi tahapan proyek berjalan</h6>'+js.map(j=>`<div class="thg"><b>${esc(j)}</b>${Object.entries(G[j]).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`<span class="chip">${esc(k)}<em>${c}</em></span>`).join('')}</div>`).join('');
 const a=q('.calbtn',box)||q('.wgt',box)||q('.pgrid',box);a?a.after(el):box.append(el)}
setInterval(()=>{try{ringkas()}catch(e){}},1200);
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{detail()}catch(e){}},380);return r};
})();
