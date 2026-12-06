/* Admin v4.12: PROYEKSI SELESAI — perkiraan tanggal selesai tiap proyek dari kecepatan progres (riwayat pembaruan),
   dibandingkan dengan target. Murni di browser; hanya proyek wilayah admin yang belum 100%. */
(()=>{
const q=s=>document.querySelector(s);
const sc=()=>typeof scope==='function'?scope():[];
const H=864e5,hari=s=>Date.parse(s+'T00:00:00Z');
const fd=t=>new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const hariIni=()=>hari(new Date().toLocaleDateString('sv'));
let FIL='semua',URUT='selisih';
function hitung(p){
 const R=(p.riwayat||[]).filter(r=>r&&/^\d{4}-\d\d-\d\d$/.test(r.t)&&isFinite(+r.p)).map(r=>({t:hari(r.t),p:+r.p})).sort((a,b)=>a.t-b.t);
 const now=hariIni(),tg=/^\d{4}-\d\d-\d\d$/.test(p.target||'')?hari(p.target):null,sisa=Math.max(0,100-(+p.progres||0));
 const o={p,tg,sisa,v:null,est:null,sel:null,k:'na'};
 if(!sisa){o.k='selesai';return o}
 if(R.length>=2){const a=R[0],b=R[R.length-1],d=(b.t-a.t)/H;if(d>0&&b.p>a.p){o.v=(b.p-a.p)/d*30;o.est=now+sisa/((b.p-a.p)/d)*H}}
 if(o.est!=null&&tg!=null){o.sel=Math.round((o.est-tg)/H);o.k=o.sel<=0?'aman':o.sel<=30?'risiko':'telat'}
 else if(o.est==null)o.k=tg!=null&&tg<now?'telat':'na';
 else o.k='na';
 return o;
}
const KET={aman:['Sesuai target','success'],risiko:['Berisiko (≤30 hr)','warning'],telat:['Melewati target','danger'],na:['Data belum cukup','secondary'],selesai:['Selesai','primary']};
function gambar(){
 const S=sc(),A=(typeof D!=='undefined'?D:[]).filter(p=>!S.length||S.includes(p.kecamatan)).map(hitung);
 const cnt=k=>A.filter(x=>x.k===k).length;
 const rk={aman:0,risiko:1,telat:2,na:3,selesai:4};
 let L=A.filter(x=>x.k!=='selesai'&&(FIL==='semua'||x.k===FIL));
 L.sort(URUT==='selisih'?(a,b)=>(b.sel==null?-1e9:b.sel)-(a.sel==null?-1e9:a.sel):URUT==='nama'?(a,b)=>a.p.nama.localeCompare(b.p.nama):(a,b)=>(a.sisa)-(b.sisa));
 const chip=(k,l,c)=>`<button class="btn btn-sm ${FIL===k?'btn-primary':'btn-outline-secondary'} px-pj" data-f="${k}">${l} <b>${c}</b></button>`;
 q('#v-proyeksi').innerHTML=`<div class="card p-3"><div class="fw-bold mb-1">Proyeksi Selesai</div><div class="small text-muted mb-3">Perkiraan tanggal selesai dari kecepatan progres antara pembaruan pertama dan terakhir, dibanding target. Perkiraan, bukan jaminan.</div>
 <div class="d-flex flex-wrap gap-2 mb-3">${chip('semua','Semua',A.filter(x=>x.k!=='selesai').length)}${chip('telat','Melewati target',cnt('telat'))}${chip('risiko','Berisiko',cnt('risiko'))}${chip('aman','Sesuai target',cnt('aman'))}${chip('na','Data kurang',cnt('na'))}
 <select id="pjU" class="form-select form-select-sm ms-auto" style="width:auto" aria-label="Urutkan"><option value="selisih"${URUT==='selisih'?' selected':''}>Urut: paling terlambat</option><option value="sisa"${URUT==='sisa'?' selected':''}>Urut: sisa pekerjaan</option><option value="nama"${URUT==='nama'?' selected':''}>Urut: nama</option></select></div>
 <div class="table-responsive"><table class="table table-sm align-middle mb-0"><thead><tr><th>Proyek</th><th class="text-end">Progres</th><th class="text-end">Kecepatan</th><th>Perkiraan selesai</th><th>Target</th><th>Selisih</th><th>Status</th></tr></thead><tbody>${
 L.map(x=>{const k=KET[x.k];return `<tr><td><b>${esc(x.p.nama)}</b><div class="small text-muted">${esc(x.p.kecamatan||'')}</div></td><td class="text-end">${+x.p.progres||0}%</td><td class="text-end">${x.v==null?'–':x.v.toFixed(1)+'%/bln'}</td><td>${x.est==null?'–':fd(x.est)}</td><td>${x.tg==null?'–':fd(x.tg)}</td><td>${x.sel==null?'–':(x.sel>0?'+':'')+x.sel+' hr'}</td><td><span class="badge text-bg-${k[1]}">${k[0]}</span></td></tr>`}).join('')||'<tr><td colspan="7" class="text-muted text-center py-3">Tidak ada proyek pada filter ini.</td></tr>'}</tbody></table></div></div>`;
 q('#v-proyeksi').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FIL=b.dataset.f;gambar()});
 q('#pjU').onchange=e=>{URUT=e.target.value;gambar()};
}
window.loadProyeksi=()=>{if(q('#v-proyeksi'))gambar()};
})();
