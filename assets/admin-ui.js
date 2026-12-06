/* Admin v3.41: tampilan baru — sapaan, Pusat Komando (superuser), Ringkasan Wilayah & daftar tugas (admin), label menu, login */
(()=>{
const q=s=>document.querySelector(s);
const jam=()=>+new Intl.DateTimeFormat('id-ID',{hour:'numeric',hour12:false,timeZone:'Asia/Jakarta'}).format(new Date());
const sapa=h=>h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam';
const tglIni=()=>new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'});
const lalu=t=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(t))/6e4));return m<1?'baru saja':m<60?m+' mnt lalu':m<1440?Math.round(m/60)+' jam lalu':Math.round(m/1440)+' hari lalu'};
const jf=async u=>{try{const r=await api(u);return r.ok?await r.json():null}catch(e){return null}};
const isSu=()=>typeof SES!=='undefined'&&SES&&SES.role==='superuser';
const IK={proyek:'bi-pencil-square',akun:'bi-person-gear',laporan:'bi-megaphone',pompa:'bi-lightning-charge',jadwal:'bi-wrench-adjustable',info:'bi-bell',kunjungan:'bi-geo-alt',lapangan:'bi-cone-striped'};

function tandai(){
 const su=isSu();document.body.classList.toggle('role-su',su);document.body.classList.toggle('role-ad',!su);
 const nav=q('#side nav');if(nav&&!q('.nv-l',nav)){
  const L=(t,sel,suOnly)=>{const a=q(sel,nav)||nav.querySelector(sel);if(!a)return;const d=document.createElement('div');d.className='nv-l';d.textContent=t;if(suOnly){d.dataset.su='';}a.before(d);return d};
  L('Utama','[data-v=dash]');L('Operasional & warga','[data-v=lapor]');L('Superuser','[data-v=admins]',true);L('Akun','[data-v=akun]');
  nav.querySelectorAll('.nv-l[data-su]').forEach(e=>e.classList.toggle('d-none',!su))}
 const w=q('#who');if(w&&!q('.who-crown',w)&&su)w.insertAdjacentHTML('afterbegin','<span class="who-crown" title="Superuser"><i class="bi bi-gem"></i></span>')}

function login(){
 const c=q('#login .card');if(!c||q('.lg-hero',c))return;
 c.insertAdjacentHTML('afterbegin','<div class="lg-hero"><span class="lg-logo"><i class="bi bi-droplet-half"></i></span><div class="lg-t">Pantas Suroboyo</div><div class="lg-s">Panel pengelola proyek rumah pompa &amp; drainase</div></div>');
 const old=c.querySelector('.text-center.mb-4');if(old)old.classList.add('d-none')}

function tugas(laporBaru,pompaBelum,ekstra){
 const A=D,T=new Date().toLocaleDateString('sv'),hari=t=>Math.floor((Date.parse(T)-Date.parse(String(t).slice(0,10)))/864e5);
 const mandek=A.filter(p=>{if(p.progres>=100)return false;const R=(p.riwayat||[]).filter(r=>r&&r.t).slice().sort((a,b)=>a.t<b.t?-1:1);let g=R.length?R[0].t:(p.upd?String(p.upd).slice(0,10):null);for(let i=1;i<R.length;i++)if(R[i].p!==R[i-1].p)g=R[i].t;return g&&hari(g)>=30}).length;
 const noCat=A.filter(p=>st(p)==='terlambat'&&!String(p.catatan||'').trim()).length;
 const lewat=A.filter(p=>p.progres<100&&p.target&&p.target<T).length;
 const X=[];
 if(laporBaru)X.push(['bi-megaphone-fill','danger',`${laporBaru} laporan warga menunggu verifikasi`,'lapor']);
 if(noCat)X.push(['bi-chat-left-text-fill','warning',`${noCat} proyek terlambat belum punya catatan lapangan`,'list']);
 if(mandek)X.push(['bi-hourglass-split','warning',`${mandek} proyek tidak bergerak ≥ 30 hari`,'list']);
 if(lewat)X.push(['bi-calendar-x-fill','danger',`${lewat} proyek melewati target selesai`,'list']);
 if(pompaBelum)X.push(['bi-lightning-charge-fill','primary',`${pompaBelum} rumah pompa selesai belum dilaporkan statusnya`,'pompa']);
 (ekstra||[]).forEach(e=>X.push(e));
 return X}

/* tugas dari monitor lapangan & agenda kunjungan */
function tugasLapangan(lpg,knj,tdk,ang,srh){
 const T=new Date().toLocaleDateString('sv'),u=t=>Math.round((Date.parse(T)-Date.parse(t))/864e5),S=(typeof scope==='function'?scope():[]);
 const akt=D.filter(p=>(+p.progres||0)<100&&(!S.length||S.includes(p.kecamatan)));
 const last={};(lpg||[]).forEach(k=>{if(!last[k.pid]||last[k.pid].tgl<k.tgl||(last[k.pid].tgl===k.tgl&&k.dibuat>last[k.pid].dibuat))last[k.pid]=k});
 const X=[],baru=akt.map(p=>last[p.id]).filter(k=>k&&u(k.tgl)<3);
 const bk=baru.filter(k=>k.kondisi==='berhenti'||k.kondisi==='terhambat').length,al=baru.filter(k=>k.alat==='rusak').length,k3=baru.filter(k=>k.k3==='pelanggaran').length,mh=baru.filter(k=>k.material==='habis').length;
 if(bk)X.push(['bi-cone-striped','danger',`${bk} proyek terhambat/berhenti di lapangan`,'lapangan']);
 if(k3)X.push(['bi-shield-exclamation','danger',`${k3} laporan lapangan mencatat pelanggaran K3`,'lapangan']);
 if(al)X.push(['bi-tools','warning',`${al} proyek melaporkan alat rusak`,'lapangan']);
 if(mh)X.push(['bi-box-seam','warning',`${mh} proyek kehabisan material`,'lapangan']);
 const blm=akt.filter(p=>(+p.progres||0)>0&&(!last[p.id]||u(last[p.id].tgl)>=3)).length;
 if(blm&&lpg)X.push(['bi-clipboard-x','secondary',`${blm} proyek berjalan belum dilaporkan ≥3 hari`,'lapangan']);
 const A=(knj||[]).filter(k=>k.status==='rencana'),lw=A.filter(k=>k.tgl<T).length,hr=A.filter(k=>k.tgl===T).length;
 if(lw)X.push(['bi-geo-alt','warning',`${lw} kunjungan lapangan terlewat`,'kunjungan']);
 if(hr)X.push(['bi-geo-alt-fill','primary',`${hr} kunjungan lapangan dijadwalkan hari ini`,'kunjungan']);
 /* tindak lanjut, realisasi anggaran, serah terima */
 const me=(typeof SES!=='undefined'&&SES&&SES.user)||'',tl=(tdk||[]).filter(t=>t.status==='buka'&&t.tenggat<T),tm=tl.filter(t=>t.penanggung===me).length;
 if(tm)X.push(['bi-list-check','danger',`${tm} tugas tindak lanjut Anda melewati tenggat`,'tindak']);
 else if(tl.length)X.push(['bi-list-check','warning',`${tl.length} tugas tindak lanjut melewati tenggat`,'tindak']);
 if(Array.isArray(ang)){const by={};ang.forEach(a=>by[a.pid]=(by[a.pid]||0)+(+a.jumlah||0));
  const rs=D.filter(p=>(!S.length||S.includes(p.kecamatan))&&(+p.nilai>0)&&by[String(p.id)]&&(by[String(p.id)]/(+p.nilai)*100-(+p.progres||0)>10)).length;
  if(rs)X.push(['bi-cash-stack','warning',`${rs} proyek: pembayaran mendahului progres fisik`,'anggaran'])}
 if(srh&&Array.isArray(srh.data)){const n=Object.keys(srh.butir||{}).length||7,by={};srh.data.forEach(x=>by[x.pid]=Object.keys(x.items||{}).length);
  const sr=D.filter(p=>(!S.length||S.includes(p.kecamatan))&&(+p.progres||0)>=100&&(by[String(p.id)]||0)<n).length;
  if(sr)X.push(['bi-patch-check','secondary',`${sr} proyek 100% belum lengkap daftar serah terimanya`,'serah'])}
 return X}

async function dashboard(){
 const v=q('#v-dash');if(!v||typeof SES==='undefined'||!SES||typeof D==='undefined')return;
 let el=q('#uxd');if(!el){el=document.createElement('div');el.id='uxd';v.prepend(el)}
 const su=isSu(),nama=SES.nama||SES.user,scp=(typeof scope==='function'?scope():[]);
 const [lap,inf,jad,pmp,adm,log,lpg,knj,tdk,ang,srh]=await Promise.all([jf('/api/laporan'),jf('/api/info?semua=1'),fetch('/api/jadwal').then(r=>r.json()).catch(()=>null),fetch('/api/pompa').then(r=>r.json()).catch(()=>null),su?jf('/api/admins'):null,su?jf('/api/log'):null,jf('/api/lapangan'),jf('/api/kunjungan'),jf('/api/tindak'),jf('/api/anggaran'),jf('/api/serah')]);
 const lb=(lap||[]).filter(r=>r.status==='baru').length,T=new Date().toLocaleDateString('sv'),b7=new Date(Date.now()+7*864e5).toLocaleDateString('sv');
 const infAktif=(inf||[]).filter(i=>Date.parse(i.sampai)>Date.now()).length;
 const j7=(jad||[]).filter(j=>j.status!=='batal'&&j.status!=='selesai'&&(j.tglSelesai||j.tgl)>=T&&j.tgl<=b7).length;
 const pelum=D.filter(p=>p.jenis==='Rumah Pompa'&&p.progres>=100&&!(pmp&&pmp[p.id])).length;
 const X=tugas(lb,pelum,tugasLapangan(lpg,knj,tdk,ang,srh));
 const avgp=D.length?Math.round(D.reduce((s,p)=>s+p.progres,0)/D.length):0;
 const kartu=(ic,c,n,l,go)=>`<button type="button" class="kp-c" style="--c:${c}" ${go?`data-go="${go}"`:''}><span class="kp-i"><i class="bi ${ic}"></i></span><b>${n}</b><small>${l}</small></button>`;
 const cards=su?[kartu('bi-people-fill','#6366f1',(adm||[]).filter(a=>a.aktif).length+'/'+(adm||[]).length,'Admin aktif','admins'),kartu('bi-megaphone-fill','#ef4444',lb,'Laporan baru','lapor'),kartu('bi-bell-fill','#f59e0b',infAktif,'Pengumuman tayang','info'),kartu('bi-wrench-adjustable','#10b981',j7,'Jadwal 7 hari','jadwal')]
  :[kartu('bi-collection-fill','#2563eb',D.length,'Proyek di wilayah','list'),kartu('bi-graph-up-arrow','#10b981',avgp+'%','Rata-rata progres'),kartu('bi-megaphone-fill','#ef4444',lb,'Laporan baru','lapor'),kartu('bi-wrench-adjustable','#f59e0b',j7,'Jadwal 7 hari','jadwal')];
 el.className='uxd '+(su?'su':'ad');
 el.innerHTML=`<div class="uxd-h"><div><div class="uxd-d">${esc(tglIni())}</div><h2>${sapa(jam())}, ${esc(nama)}</h2><div class="uxd-r">${su?'<span class="rl su"><i class="bi bi-gem"></i> Superuser · akses penuh</span>':`<span class="rl"><i class="bi bi-shield-check"></i> Admin</span><span class="rl w"><i class="bi bi-geo-alt-fill"></i> ${scp.length?esc(scp.join(', ')):'Semua kecamatan'}</span>`}</div></div>
  <div class="uxd-a"><button type="button" data-act="tambah"><i class="bi bi-plus-lg"></i> Proyek baru</button><button type="button" data-go="lapor"><i class="bi bi-megaphone"></i> Laporan${lb?` <em>${lb}</em>`:''}</button><button type="button" data-go="info"><i class="bi bi-bell"></i> Umumkan</button></div></div>
  <div class="uxd-k">${cards.join('')}</div>
  <div class="uxd-g"><section class="uxd-p"><h3><i class="bi bi-check2-square"></i> Perlu dikerjakan</h3>${X.length?X.map(([ic,c,t,go])=>`<button type="button" class="tg ${c}" data-go="${go}"><i class="bi ${ic}"></i><span>${esc(t)}</span><i class="bi bi-chevron-right"></i></button>`).join(''):'<div class="tg-ok"><i class="bi bi-emoji-smile"></i> Semua beres. Tidak ada tugas mendesak.</div>'}</section>
  ${su?`<section class="uxd-p"><h3><i class="bi bi-activity"></i> Aktivitas terbaru</h3>${(log||[]).length?(log||[]).slice(0,6).map(l=>`<div class="ac"><span class="ac-i"><i class="bi ${IK[l.aksi]||'bi-pencil-square'}"></i></span><div><b>${esc(l.u)}</b> ${esc(l.ringkas||'')}<small>${esc(lalu(l.t))}</small></div></div>`).join(''):'<div class="tg-ok">Belum ada aktivitas.</div>'}<button type="button" class="uxd-m" data-go="log">Lihat semua log →</button></section>`
  :`<section class="uxd-p"><h3><i class="bi bi-lightbulb"></i> Tips cepat</h3><div class="ac"><span class="ac-i"><i class="bi bi-keyboard"></i></span><div>Tekan <b>Ctrl/⌘ + K</b> untuk mencari proyek atau menu.<small>Ctrl/⌘ + S menyimpan ke server.</small></div></div><div class="ac"><span class="ac-i"><i class="bi bi-camera"></i></span><div>Unggah foto lokasi dari kamera ponsel langsung di formulir proyek.</div></div><div class="ac"><span class="ac-i"><i class="bi bi-chat-left-text"></i></span><div>Isi catatan lapangan agar warga tahu penyebab keterlambatan.</div></div></section>`}</div>`;
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goto(b.dataset.go));
 const t=el.querySelector('[data-act=tambah]');if(t)t.onclick=()=>{goto('list');setTimeout(()=>{const a=q('#add');if(a)a.click()},80)}}

function pasang(){
 const _e=window.enter;window.enter=async function(){const r=await _e.apply(this,arguments);try{tandai();dashboard()}catch(e){console.warn(e)}return r};
 const _g=window.goto;window.goto=function(v){const r=_g.apply(this,arguments);if(v==='dash')try{dashboard()}catch(e){}return r};
 login()}
pasang();
})();
