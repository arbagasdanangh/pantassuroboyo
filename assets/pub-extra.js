/* Pantas Suroboyo v3.13 — (1) "Yang berubah sejak kunjungan terakhir", (2) tenggat ke kalender (.ics) */
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const go=p=>{tab(wide()?'map':'list');setTimeout(()=>{show(p);if(typeof map!=='undefined'&&map&&wide())map.flyTo([p.lat,p.lng],15,{duration:.5})},60)};
/* 1. ringkasan perubahan */
function simpan(){const p={};D.forEach(x=>p[x.id]=x.progres);ls('pantas-seen',JSON.stringify({t:Date.now(),p}))}
function cek(){
 let S=null;try{S=JSON.parse(ls('pantas-seen')||'null')}catch(e){}
 if(location.search.includes('demo=1'))return;
 if(!S||!S.p){simpan();return}
 const C=[];D.forEach(p=>{const o=S.p[p.id];if(o==null)C.push({p,n:1});else if(o!==p.progres)C.push({p,d:p.progres-o})});
 if(!C.length){simpan();return}
 const since=new Date(S.t).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
 const t=document.createElement('div');t.className='chg-t';t.setAttribute('role','status');
 t.innerHTML=`<span><b>${C.length} proyek berubah</b> sejak ${since}</span><button class="go">Lihat</button><button class="x" aria-label="Tutup">✕</button>`;document.body.appendChild(t);
 const tutup=()=>{t.remove();simpan()};q('.x',t).onclick=tutup;
 q('.go',t).onclick=()=>{tutup();
  const d=document.createElement('dialog');d.className='kp';d.setAttribute('aria-label','Perubahan terbaru');
  C.sort((a,b)=>Math.abs(b.d||0)-Math.abs(a.d||0));
  d.innerHTML=`<div style="padding:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b><i class="bi bi-bell-fill"></i> Sejak ${since}</b><button class="xb" aria-label="Tutup" style="border:0;background:none;font-size:1.2rem;cursor:pointer;color:inherit">✕</button></div><div class="chg-l" style="max-height:60vh;overflow:auto">${C.slice(0,15).map(c=>`<button class="r" data-id="${c.p.id}"><span><b>${esc(c.p.nama)}</b><small>Kec. ${esc(c.p.kecamatan)} · ${esc(LBL[st(c.p)])}</small></span><span class="${c.n?'up':c.d>0?'up':'dn'}">${c.n?'Baru':(c.d>0?'+':'')+c.d+'%'}</span></button>`).join('')}${C.length>15?`<div style="padding:8px;opacity:.7">…dan ${C.length-15} lainnya.</div>`:''}</div></div>`;
  document.body.appendChild(d);d.showModal();d.onclose=()=>d.remove();q('.xb',d).onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
  d.querySelectorAll('.r').forEach(b=>b.onclick=()=>{d.close();go(D.find(x=>x.id==b.dataset.id))})};
 setTimeout(()=>{if(document.body.contains(t))t.style.opacity='.95'},100);
}
const iv=setInterval(()=>{if(typeof D!=='undefined'&&D&&D.length){clearInterval(iv);try{cek()}catch(e){}}},400);
/* 2. tenggat ke kalender */
const ics=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
function kal(p){
 const d1=p.target.replace(/-/g,''),n=new Date(p.target+'T00:00:00Z');n.setUTCDate(n.getUTCDate()+1);const d2=n.toISOString().slice(0,10).replace(/-/g,'');
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pantas Suroboyo//ID','BEGIN:VEVENT','UID:proyek'+p.id+'@'+location.host,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+d1,'DTEND;VALUE=DATE:'+d2,'SUMMARY:'+ics('Target selesai: '+p.nama),'DESCRIPTION:'+ics(`Progres saat ini ${p.progres}% (Kec. ${p.kecamatan}). ${location.origin}${location.pathname}#p${p.id}`),'BEGIN:VALARM','TRIGGER:-P7D','ACTION:DISPLAY','DESCRIPTION:Tenggat proyek 7 hari lagi','END:VALARM','END:VEVENT','END:VCALENDAR'];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download='tenggat-proyek-'+p.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function tambah(){const p=D.find(x=>x.id==sel),d=q('#detail');if(!p||!d||q('.icsbtn',d)||!p.target||p.progres>=100)return;
 const b=document.createElement('button');b.className='btn sharecard icsbtn';b.innerHTML='<i class="bi bi-calendar-plus"></i> Tambah tenggat ke kalender';b.onclick=()=>kal(p);
 const a=q('.qrbtn',d)||q('.sharecard',d)||q('.d-kv',d);if(a)a.after(b)}
const f=window.show;if(typeof f==='function')window.show=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{tambah()}catch(e){}},320);return r};
})();
