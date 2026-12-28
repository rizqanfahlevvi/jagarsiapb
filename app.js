// ===== CONFIG =====
// PUB: id "Publikasikan ke web" dari Google Sheets jadwal jaga (bagian setelah /d/e/ di link publikasi).
// TABS: daftar tab bulan yang dibaca, [nama tab persis seperti di Sheets, gid tab].
//   gid ada di link tab (…#gid=123456). Untuk bulan baru, tambahkan satu baris di paling atas.
const PUB="2PACX-1vSCuGxy85osaiolY0BVCovhO3oRBHrrSSId1kVtq3-BHU_cmUfk7Qm7bt7l1RZ3u2TmxvpDInq-Q_XM";
const TABS=[
  ["DES 2026", 180718234],
  ["NOV 2026", 1701588548],
  ["OKT 2026", 1171348857],
  ["SEP 2026", 1558588353],
  ["AGT 2026", 1253475818],
  ["JULI 26", 860562066],
  ["JUNI 26", 1720494116],
  ["MEI 26", 2003373105],
  ["APR 26", 579601674],
  ["MAR 26", 2044165089],
  ["FEB 26", 483132540],
  ["JAN 26", 2101838438]
];
// ===== akhir CONFIG =====

{
const SID='1gEFMP0zqNJfSO2KKSz0lW8umeJiM8FHSGN4BrDyRKMs',SRV='Google Sheets';
const BUL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const AB={JAN:0,FEB:1,MAR:2,APR:3,MEI:4,JUN:5,JUL:6,AGT:7,AGU:7,AGS:7,SEP:8,OKT:9,NOV:10,DES:11};
const csv=t=>{const R=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!='\r')f+=c}if(f||r.length){r.push(f);R.push(r)}return R};
function tabKey(title,rows){
 let m=null,y=null;const w=String(title).toUpperCase().trim().split(/\s+/);
 if(w[0])for(const a in AB)if(w[0].startsWith(a)){m=AB[a];break}
 const yy=(w[1]||'').match(/\d+/);if(yy)y=+yy[0]<100?2000+ +yy[0]:+yy[0];
 if(m===null||!y){const b=rows.map(r=>(r||[]).join(' ')).find(s=>/Bulan\s*:/i.test(s))||'';const mm=b.match(/:\s*([A-Za-z]+)\s+(\d{4})/);if(mm){const i=BUL.findIndex(n=>n.toLowerCase()==mm[1].toLowerCase());if(i>=0){m=i;y=+mm[2]}}}
 return m===null||!y?null:`${y}-${String(m+1).padStart(2,'0')}`;
}
function parseTab(rows){
 const di=rows.findIndex(r=>r&&r[2]=='1'&&r[3]=='2');if(di<0)return null;
 let nd=0;for(const v of rows[di].slice(2)){if(v==String(nd+1))nd++;else break}
 const d=[];for(let i=di+1;i<rows.length;i++){const r=rows[i]||[],n=String(r[1]||'').trim();if(!/^(\d+\.\s*)?dr\./i.test(n))break;
  d.push({n:n.replace(/^\d+\.\s*/,''),s:Array.from({length:nd},(_,k)=>{const v=String(r[2+k]||'').toUpperCase();return ['P','S','M'].filter(c=>v.includes(c)).join('')})})}
 const ph={};for(const r of rows){const n=String(r?.[1]||'').trim(),v=String(r?.[2]||'');if(/^dr\./i.test(n)&&/^:\s*\d/.test(v)){const x=v.replace(/\D/g,'');ph[n]=x.length>=10?`${x.slice(0,4)}-${x.slice(4,8)}-${x.slice(8)}`:v.replace(/^:\s*/,'').trim()}}
 const flat=rows.flat().map(v=>String(v||'')),hr=[];
 for(const [c,w] of [['P','Pagi'],['S','Siang'],['M','Malam']]){const i=flat.findIndex(v=>v.startsWith(w));if(i<0)continue;let s=flat[i].includes(':')?flat[i]:flat.slice(i+1,i+5).find(v=>v.trim().startsWith(':'))||'';const m=s.match(/(\d{1,2}[.:]\d{2})\s*-\s*(\d{1,2}[.:]\d{2})/);if(m)hr.push([c,`${m[1]}–${m[2]}`])}
 return d.length?{d,ph,hr:hr.length==3?hr:null}:null;
}

function app(DATA,fresh){
let sheetSt=fresh?'ok':'loading';
const emptyK=()=>sheetSt=='loading'?'Memuat kontak dari Google Sheets…':sheetSt=='fail'?'Kontak belum bisa dibaca dari Google Sheets. Coba muat ulang halaman saat sinyal bagus.':'Belum ada kontak untuk bulan ini.';
const H=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keys=()=>Object.keys(DATA.months).sort();
const t=new Date(),tk=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}`;
let cur=DATA.months[tk]?tk:keys().at(-1),sel=-1;
try{const s=localStorage.getItem('jadwal-sel');if(s!==null)sel=+s}catch(e){}
const g=document.getElementById('grid'),pk=document.getElementById('pick'),sg=document.getElementById('seg');
const vw=document.getElementById('views'),info=document.getElementById('info');
let view;try{view=localStorage.getItem('jadwal-view')}catch(e){}
if(!['hari','minggu','bulan'].includes(view))view=matchMedia('(min-width:900px)').matches?'bulan':'hari';
const DEF={theme:'auto',size:'m',dens:'n',start:'auto',short:false,rk:true,leg:true,ct:true};
let cfg={...DEF};try{Object.assign(cfg,JSON.parse(localStorage.getItem('jadwal-cfg')||'{}'))}catch(e){}
if(cfg.start!='auto')view=cfg.start;
const ICON={auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',light:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',dark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'};
const TN={auto:'otomatis',light:'terang',dark:'gelap'};
const dlgE=document.getElementById('cfg');
function saveCfg(){try{localStorage.setItem('jadwal-cfg',JSON.stringify(cfg))}catch(e){}}
function applyCfg(){const r=document.documentElement;cfg.theme=='auto'?r.removeAttribute('data-theme'):r.setAttribute('data-theme',cfg.theme);
 document.querySelector('main').style.zoom={s:.9,m:1,l:1.15}[cfg.size]||1;r.style.setProperty('--rh',{c:'38px',n:'46px',w:'56px'}[cfg.dens]||'46px');
 const tb=document.getElementById('themeBtn');tb.innerHTML=ICON[cfg.theme];tb.setAttribute('aria-label','Tema: '+TN[cfg.theme]+'. Ketuk untuk ganti');tb.title='Tema '+TN[cfg.theme];
 dlgE.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(cfg[s.dataset.c]==b.dataset.o))));
 dlgE.querySelectorAll('input[data-c]').forEach(i=>i.checked=!!cfg[i.dataset.c])}
function setTheme(th,from){const go=()=>{cfg.theme=th;saveCfg();applyCfg();const tb=document.getElementById('themeBtn');tb.classList.remove('spin');void tb.offsetWidth;tb.classList.add('spin')};
 if(!document.startViewTransition||RM()||!from){go();return}
 const r=from.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 document.startViewTransition(go).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:520,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
document.getElementById('themeBtn').onclick=e=>setTheme({auto:'light',light:'dark',dark:'auto'}[cfg.theme],e.currentTarget);
document.getElementById('cfgBtn').onclick=()=>{applyCfg();dlgE.showModal?dlgE.showModal():dlgE.setAttribute('open','');document.getElementById('cfgBtn').setAttribute('aria-expanded','true');requestAnimationFrame(thumbs)};
dlgE.addEventListener('close',()=>document.getElementById('cfgBtn').setAttribute('aria-expanded','false'));
document.getElementById('cfgX').onclick=()=>dlgE.close?dlgE.close():dlgE.removeAttribute('open');
dlgE.addEventListener('click',e=>{if(e.target==dlgE)dlgE.close();const b=e.target.closest('.seg button');if(!b)return;const k=b.parentElement.dataset.c;if(k=='theme'){setTheme(b.dataset.o,b);requestAnimationFrame(thumbs);return}cfg[k]=b.dataset.o;saveCfg();applyCfg();thumbs();if(k=='start'&&cfg.start!='auto'){view=cfg.start;render()}});
dlgE.addEventListener('change',e=>{const i=e.target.closest('input[data-c]');if(!i)return;cfg[i.dataset.c]=i.checked;saveCfg();applyCfg();render()});
document.getElementById('cfgR').onclick=()=>{cfg={...DEF};saveCfg();applyCfg();render()};
const nm=n=>cfg.short?n.replace(/^dr\.\s*/,''):n;
const port=matchMedia('(orientation:portrait) and (max-width:699px)');
const wide=matchMedia('(min-width:1100px)');port.addEventListener?.('change',()=>{if(view=='bulan')render()});

const BH=[['P','08.00–14.30'],['S','14.30–21.00'],['M','21.00–08.00']];
const mk=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`;
const hm=s=>{const m=String(s).match(/(\d{1,2})[.:](\d{2})\D+(\d{1,2})[.:](\d{2})/);return m?[+m[1],+m[2],+m[3],+m[4]]:null};
function shiftsOn(dt){const k=mk(dt),mo=DATA.months[k];if(!mo)return[];const d=dt.getDate(),HRx=mo.h||BH;
 return ['P','S','M'].map(c=>{const t=hm((HRx.find(x=>x[0]==c)||[])[1]);if(!t)return null;
  const st=new Date(dt.getFullYear(),dt.getMonth(),d,t[0],t[1]);let en=new Date(dt.getFullYear(),dt.getMonth(),d,t[2],t[3]);if(en<=st)en=new Date(en.getTime()+864e5);
  return {c,st,en,hr:(HRx.find(x=>x[0]==c)||[])[1],who:mo.d.filter(p=>(p.s[d-1]||'').includes(c)).map(p=>p.n)}}).filter(Boolean)}
function around(now){const out=[];for(let o=-1;o<=1;o++){const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);out.push(...shiftsOn(dt))}return out.sort((a,b)=>a.st-b.st)}
const HLs=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const fmtD=(dt,now)=>{const a=new Date(now.getFullYear(),now.getMonth(),now.getDate()),b=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()),df=Math.round((b-a)/864e5);
 return (df==0?'Hari ini':df==1?'Besok':HLs[dt.getDay()])+`, ${dt.getDate()} ${BUL[dt.getMonth()].slice(0,3)}`};
const hhmm=dt=>`${String(dt.getHours()).padStart(2,'0')}.${String(dt.getMinutes()).padStart(2,'0')}`;
const names=w=>w.length?w.map(n=>esc(nm(n))).join(', '):'<em>belum ada</em>';
function renderNow(){const el=document.getElementById('now'),now=new Date(),L=around(now);
 const on=L.filter(s=>s.st<=now&&now<s.en),nx=L.find(s=>s.st>now);
 if(!on.length&&!nx){el.hidden=true;return}el.hidden=false;
 el.innerHTML=`<div class="nc"><p class="nl"><span class="live"></span>Sedang jaga</p>${on.length?on.map(s=>`<div class="nr"><i class="c">${s.c}</i><div><b>${names(s.who)}</b><small>sampai ${hhmm(s.en)}</small></div></div>`).join(''):'<p class="nn">Tidak ada shift saat ini</p>'}</div>`+
  (nx?`<div class="nc"><p class="nl">Berikutnya</p><div class="nr"><i class="c">${nx.c}</i><div><b>${names(nx.who)}</b><small>${fmtD(nx.st,now)} · ${hhmm(nx.st)}</small></div></div></div>`:'')}
function renderMe(){const el=document.getElementById('me');if(!cur||sel<0){el.innerHTML='';el.hidden=true;return}
 const D=DATA.months[cur].d,p=D[sel];if(!p){el.hidden=true;return}el.hidden=false;
 const now=new Date();let on=null,nx=null;
 for(let o=-1;o<=62&&!nx;o++){const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o);for(const s of shiftsOn(dt)){if(!s.who.includes(p.n))continue;if(s.st<=now&&now<s.en)on=s;else if(s.st>now&&!nx)nx=s}}
 const cnt=['P','S','M'].map(k=>p.s.reduce((n,v)=>n+((v||'').includes(k)?1:0),0)),tot=cnt[0]+cnt[1]+cnt[2];
 const [Y,Mo]=cur.split('-').map(Number);
 el.innerHTML=`<div class="mc"><p class="mn">${esc(nm(p.n))}</p>`+(on?`<div class="mr now1"><span>Sedang jaga</span><b><i class="c">${on.c}</i> sampai ${hhmm(on.en)}</b></div>`:'')+
  `<div class="mr"><span>Shift berikutnya</span><b>${nx?`${fmtD(nx.st,now)} · <i class="c">${nx.c}</i> ${esc(nx.hr)}`:'Belum ada'}</b></div>`+
  `<div class="mr"><span>${BUL[Mo-1]} ${Y}</span><b>${tot} shift · P ${cnt[0]} · S ${cnt[1]} · M ${cnt[2]}</b></div></div>`}
setInterval(()=>{renderNow();renderMe();typeof fitMo=='function'&&fitMo()},60000);

const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function fitMo(){const on=tab=='jadwal'&&view=='bulan';document.body.classList.toggle('fit',on);if(!on)return;const el=document.querySelector('#grid .mp,#grid .mo');if(!el)return;if(scrollY)scrollTo(0,0);
 const z={s:.9,m:1,l:1.15}[cfg.size]||1,tbE=document.getElementById('tabbar'),bot=getComputedStyle(tbE).position=='fixed'?tbE.getBoundingClientRect().top-12:innerHeight-16,top=el.getBoundingClientRect().top,pad=el.classList.contains('mo')?20:8;
 const av=Math.max(220,(bot-top)/z-pad);el.style.height=av+'px';
 // Layar lebar: baris dokter direnggangkan supaya tabel mengisi tinggi kartu, kartu berhenti di bawah tabel
 if(el.classList.contains('mo')&&matchMedia('(min-width:700px)').matches){const tb=el.querySelector('table'),hd=el.querySelector('thead'),n=el.querySelectorAll('tbody tr').length;if(tb&&hd&&n){
  const sb=el.offsetHeight-el.clientHeight,rh=Math.max(46,Math.min(96,Math.floor((av-hd.offsetHeight-sb-2)/n)));tb.style.setProperty('--rh',rh+'px');tb.classList.toggle('big',rh>=60);
  el.style.height=Math.min(av,hd.offsetHeight+rh*n+sb+2)+'px'}}}
addEventListener('resize',()=>requestAnimationFrame(fitMo));
try{document.fonts&&document.fonts.ready.then(()=>requestAnimationFrame(fitMo))}catch(e){}
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
function thumbs(){document.querySelectorAll('.seg').forEach(s=>{let t=s.querySelector(':scope>.thumb');if(!t){t=document.createElement('span');t.className='thumb';s.prepend(t);requestAnimationFrame(()=>place(s,t,true))}else place(s,t)})}
function place(s,t,first){const b=s.querySelector('button[aria-pressed=true]');if(!b||!s.offsetParent){t.style.opacity=0;return}t.style.opacity=1;
 if(first)t.style.transition='none';t.style.width=b.offsetWidth+'px';t.style.transform=`translateX(${b.offsetLeft}px)`;if(first){void t.offsetWidth;t.style.transition=''}
 if(s.scrollWidth>s.clientWidth){const x=b.offsetLeft-(s.clientWidth-b.offsetWidth)/2;s.scrollTo({left:x,behavior:first||RM()?'auto':'smooth'})}}
addEventListener('resize',()=>document.querySelectorAll('.seg').forEach(s=>{const t=s.querySelector(':scope>.thumb');if(t)place(s,t,true)}));
document.addEventListener('click',e=>{if(e.target.closest('button,.chk input'))buzz()},true);
let tab='jadwal';try{tab=sessionStorage.getItem('jadwal-tab')||'jadwal'}catch(e){}
function setTab(t,anim){const prev=tab;tab=t;try{sessionStorage.setItem('jadwal-tab',t)}catch(e){}document.body.dataset.tab=t;
 const bar=document.getElementById('tabbar'),bs=[...bar.querySelectorAll('[role=tab]')],k=bs.findIndex(b=>b.dataset.t==t);
 bs.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t==t)));bar.style.setProperty('--ti',k);
 if(anim&&prev!=t&&!RM()){const O=['jadwal','rekap','kontak'],el=t=='jadwal'?g:document.getElementById(t=='rekap'?'pRekap':'pKontak');el.classList.remove('vin-r','vin-l');void el.offsetWidth;el.classList.add(O.indexOf(t)>O.indexOf(prev)?'vin-r':'vin-l');scrollTo({top:0,behavior:'smooth'})}
 if(t=='jadwal')requestAnimationFrame(thumbs);fitMo()}
document.getElementById('tabbar').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)setTab(b.dataset.t,1)});
const HL=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
function render(){
 const ks=keys();
 {const ci=ks.indexOf(cur),ys=[...new Set(ks.map(k=>k.slice(0,4)))],wasOpen=sg.classList.contains('open');
  const grid=ys.map(y=>`<p class="yr">${y}</p><div class="mg">${BUL.map((b,i)=>{const k=`${y}-${String(i+1).padStart(2,'0')}`,ok=ks.includes(k);return `<button type="button" role="option" data-k="${k}" aria-selected="${k==cur}" ${ok?'':'disabled'} class="${k==tk?'tm':''}">${b.slice(0,3)}</button>`}).join('')}</div>`).join('');
  sg.innerHTML=`<button type="button" class="mar" data-k="${ks[ci-1]||''}" ${ci>0?'':'disabled'} aria-label="Bulan sebelumnya">‹</button><button type="button" class="mdd" id="mBtn" aria-haspopup="listbox" aria-expanded="${wasOpen}" aria-label="Pilih bulan"><b>${cur?BUL[+cur.slice(5)-1]+' '+cur.slice(0,4):'-'}</b><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><button type="button" class="mar" data-k="${ks[ci+1]||''}" ${ci<ks.length-1?'':'disabled'} aria-label="Bulan berikutnya">›</button><div class="ddm mm" role="listbox" aria-label="Pilih bulan">${grid}</div>`;}
 vw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v==view)));
 if(!cur){g.innerHTML='<p class="empty">Belum ada jadwal.</p>';return}
 const [Y,Mo]=cur.split('-').map(Number),M=Mo-1,D=DATA.months[cur].d;
 const days=new Date(Y,M+1,0).getDate(),first=(new Date(Y,M,1).getDay()+6)%7,wd=d=>(first+d-1)%7;
 const today=(t.getFullYear()==Y&&t.getMonth()==M)?t.getDate():0,ab=BUL[M].slice(0,3);
 if(sel>=D.length)sel=-1;
 const ini=n=>n.replace(/^dr\.\s*/,'').slice(0,1).toUpperCase();
 const opt=(n,i)=>`<li><button type="button" role="option" data-i="${i}" aria-selected="${i===sel}"><span class="av">${i<0?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5M15 14.6c2.6-.3 5 1.2 5.6 4.4"/></svg>':esc(ini(n))}</span><span class="on">${esc(i<0?'Semua dokter':nm(n))}</span><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></li>`;
 pk.innerHTML=`<button type="button" class="pk" id="ddBtn" aria-haspopup="dialog"><span class="av" id="ddAv"></span><span id="ddName" class="pkn"></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
 {const cntOf=p=>p.s.filter(v=>v).reduce((n,v)=>n+v.length,0);
  const so=(n,i,sub)=>`<button type="button" class="so" role="option" data-i="${i}" aria-selected="${i===sel}"><span class="av">${i<0?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5M15 14.6c2.6-.3 5 1.2 5.6 4.4"/></svg>':esc(ini(n))}</span><span class="tx"><b class="on">${esc(i<0?'Semua dokter':nm(n))}</b><small>${sub}</small></span><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`;
  document.getElementById('docList').innerHTML=`<div class="grp" role="listbox" aria-label="Pilih dokter">${so('',-1,`${D.length} dokter · ${BUL[M]}`)}</div><div class="grp" role="listbox" aria-label="Pilih dokter">${D.map((p,i)=>so(p.n,i,`${cntOf(p)} shift di ${BUL[M]}`)).join('')}</div>`;}
 const chip=v=>v?`<span class="c">${esc(v)}</span>`:'';
 let html='';
 if(view=='hari'){
  const HR0=DATA.months[cur].h||[['P','08.00–14.30'],['S','14.30–21.00'],['M','21.00–08.00']];
  const has=d=>sel>=0&&(D[sel].s[d-1]||'');
  const it=Array.from({length:days},(_,k)=>{const d=k+1;return `<button type="button" class="ri${wd(d)==6?' su':''}${d==today?' td':''}" data-d="${d}" aria-label="${HL[wd(d)]} ${d} ${BUL[M]}"><span>${H[wd(d)]}</span><b>${d}</b><i class="dot${has(d)?' on':''}"></i></button>`}).join('');
  html=`<div class="rollw"><div class="roll" id="roll">${it}</div><div class="rmark"></div></div>
  <div class="dnav"><button type="button" id="dp" aria-label="Hari sebelumnya">‹</button><button type="button" id="dtoday" class="tdb">Hari ini</button><button type="button" id="dn" aria-label="Hari berikutnya">›</button></div>
  <div class="dcard" id="dcard" aria-live="polite"></div>`;
  window.__dayCard=d=>{
   const rows=['P','S','M'].map(k=>{const w=D.map((p,r)=>[p,r]).filter(([p])=>(p.s[d-1]||'').includes(k));const hr=(HR0.find(x=>x[0]==k)||[,''])[1];
    return `<div class="sr"><i class="c">${k}</i><div><small>${esc(hr)}</small><b>${w.length?w.map(([p,r])=>`<span class="${r==sel?'me':''}">${esc(nm(p.n))}</span>`).join(', '):'<em>belum ada</em>'}</b></div></div>`}).join('');
   return `<p class="dh2${wd(d)==6?' su':''}">${HL[wd(d)]}, ${d} ${BUL[M]} ${Y}${d==today?' <span class="tg">Hari ini</span>':''}</p>${rows}`};

 }else if(view=='minggu'){
  const weeks=[];let w=Array(first).fill(0);
  for(let d=1;d<=days;d++){w.push(d);if(w.length==7){weeks.push(w);w=[]}}
  if(w.length){while(w.length<7)w.push(0);weeks.push(w)}
  const card=(wk,i)=>{const ds=wk.filter(Boolean);
   const head=wk.map((d,j)=>`<th class="${!d?'out':''} ${j==6&&d?'sun':''} ${d&&d==today?'now':''}">${H[j]}<b>${d||'&nbsp;'}</b></th>`).join('');
   const body=D.map((p,r)=>`<tr data-r="${r}"><td class="nm">${esc(nm(p.n))}</td>${wk.map((d,j)=>`<td class="${!d?'out':''} ${j==6&&d?'sun':''}">${d?chip(p.s[d-1]):''}</td>`).join('')}</tr>`).join('');
   return `<section class="wk" data-w="${ds.includes(today)?1:0}"><p class="lbl">Minggu ${i+1} · ${ds[0]}–${ds.at(-1)} ${ab}</p><div class="card"><table><colgroup><col class="nm">${'<col>'.repeat(7)}</colgroup><thead><tr><th class="nm"></th>${head}</tr></thead><tbody>${body}</tbody></table></div></section>`};
  html=`<div class="wnav"><button type="button" id="wp" aria-label="Minggu sebelumnya">‹</button><span id="wl"></span><button type="button" id="wn" aria-label="Minggu berikutnya">›</button></div><div class="wks" id="wks">${weeks.map(card).join('')}</div>`;
 }else if(port.matches){
  const sh=n=>nm(n).replace(/^dr\.\s*/,'');
  // Nama singkat (awalan unik, min. 3 huruf) dipakai saat layar sempit; nama lengkap ada di kartu sel
  const full=D.map(p=>sh(p.n)),abbr=full.map((n,i)=>{for(let L=3;L<=n.length;L++){const a=n.slice(0,L);if(full.every((m,j)=>j==i||!m.toLowerCase().startsWith(a.toLowerCase())))return a}return n});
  const head=D.map((p,r)=>`<th data-r="${r}" class="pn" title="${esc(nm(p.n))}"><span class="fn">${esc(full[r])}</span><span class="ab">${esc(abbr[r])}</span></th>`).join('');
  const body=Array.from({length:days},(_,k)=>{const d=k+1;return `<tr id="m${d}" class="${wd(d)==6?'sun':wd(d)==5?'sat':''} ${d==today?'tdr':''}"><th class="dc"><b>${d}</b>${H[wd(d)]}</th>${D.map((p,r)=>`<td data-r="${r}">${chip(p.s[k])}</td>`).join('')}</tr>`}).join('');
  html=`<div class="card mp"><table><colgroup><col style="width:64px">${'<col>'.repeat(D.length)}</colgroup><thead><tr><th class="dc"></th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
 }else{
  const head=Array.from({length:days},(_,i)=>{const d=i+1;return `<th class="${wd(d)==6?'sun':''} ${d==today?'now':''}" id="m${d}">${H[wd(d)]}<b>${d}</b></th>`}).join('');
  const body=D.map((p,r)=>`<tr data-r="${r}"><td class="nm name">${esc(nm(p.n))}</td>${Array.from({length:days},(_,i)=>`<td class="${wd(i+1)==6?'sun':''} ${i+1==today?'tdc':''}">${chip(p.s[i])}</td>`).join('')}</tr>`).join('');
  const fw=wide.matches;
  html=`<div class="card"><div class="scroll mo${fw?' fw':''}" id="mo"><table style="${fw?`width:100%;min-width:${120+days*29}px`:`width:${180+days*52}px`}"><colgroup><col style="width:${fw?120:180}px">${(fw?'<col>':'<col style="width:52px">').repeat(days)}</colgroup><thead><tr><th class="nm name"></th>${head}</tr></thead><tbody>${body}</tbody></table></div></div>`;
 }
 g.className='view-'+view;g.innerHTML=html;if(window.__vin&&!RM()){g.classList.add(window.__vin);info.classList.remove('vin-r','vin-l')}window.__vin=null;
 const cnt=D.map(p=>{const a=['P','S','M'].map(k=>p.s.reduce((n,v)=>n+((v||'').includes(k)?1:0),0));return [...a,a[0]+a[1]+a[2]]});
 const tot=[0,1,2,3].map(i=>cnt.reduce((n,c)=>n+c[i],0));
 const rk=`<section><p class="lbl">Rekap shift</p><div class="card rk"><table><colgroup><col class="nm"><col><col><col><col></colgroup><thead><tr><th class="nm"></th><th>P</th><th>S</th><th>M</th><th>Jlh</th></tr></thead><tbody>${D.map((p,r)=>`<tr data-r="${r}"><td class="nm">${esc(nm(p.n))}</td>${cnt[r].map((v,i)=>`<td class="${i==3?'j':''}">${v}</td>`).join('')}</tr>`).join('')}<tr class="t"><td class="nm">Total</td>${tot.map(v=>`<td>${v}</td>`).join('')}</tr></tbody></table></div></section>`;
 const HR=DATA.months[cur].h||[['P','08.00–14.30'],['S','14.30–21.00'],['M','21.00–08.00']];
 const leg=`<section><p class="lbl">Keterangan jam</p><div class="card leg">${HR.map(([a,b])=>`<span><i class="c">${esc(a)}</i>${esc(b)}</span>`).join('')}</div></section>`;
 const ph=D.filter(p=>DATA.phones[p.n]);
 const ct=ph.length?`<section><p class="lbl">Kontak</p><div class="card ct">${ph.map(p=>`<div><b>${esc(nm(p.n))}</b><span>${esc(DATA.phones[p.n])}</span></div>`).join('')}</div></section>`:'';
 info.innerHTML=cfg.leg?leg:'';
 document.getElementById('pRekap').innerHTML=rk+`<div style="margin-top:22px">${leg}</div>`;
 const wa=n=>{const x=String(n).replace(/\D/g,'');return x.startsWith('0')?'62'+x.slice(1):x};
 document.getElementById('pKontak').innerHTML=ph.length?`<section><p class="lbl">Kontak dokter · ${BUL[M]} ${Y}</p><div class="card kt">${ph.map(p=>`<div class="kr"><span class="av">${esc(ini(p.n))}</span><span class="tx"><b>${esc(nm(p.n))}</b><small>${esc(DATA.phones[p.n])}</small></span><a class="kb" href="tel:${esc(DATA.phones[p.n].replace(/[^\d+]/g,''))}" aria-label="Telepon ${esc(nm(p.n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></a><a class="kb wa" href="https://wa.me/${wa(DATA.phones[p.n])}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(nm(p.n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg></a></div>`).join('')}</div></section>`:`<p class="empty" id="kEmpty">${emptyK()}</p>`;
 apply();renderNow();renderMe();fitMo();
 requestAnimationFrame(thumbs);
 if(view=='minggu'){
  const wks=document.getElementById('wks'),cards=[...wks.children],wl=document.getElementById('wl');
  let wi=Math.max(0,cards.findIndex(c=>c.dataset.w=='1'));
  const go=(i,sm)=>{wi=Math.max(0,Math.min(cards.length-1,i));wks.scrollTo({left:cards[wi].offsetLeft-wks.offsetLeft,behavior:sm?'smooth':'auto'});wl.textContent=`Minggu ${wi+1} dari ${cards.length}`};
  document.getElementById('wp').onclick=()=>go(wi-1,1);document.getElementById('wn').onclick=()=>go(wi+1,1);
  wks.onkeydown=e=>{if(e.key=='ArrowLeft')go(wi-1,1);if(e.key=='ArrowRight')go(wi+1,1)};
  let tm;wks.onscroll=()=>{clearTimeout(tm);tm=setTimeout(()=>{const x=wks.scrollLeft;wi=cards.reduce((b,c,i)=>Math.abs(c.offsetLeft-wks.offsetLeft-x)<Math.abs(cards[b].offsetLeft-wks.offsetLeft-x)?i:b,0);wl.textContent=`Minggu ${wi+1} dari ${cards.length}`},80)};
  requestAnimationFrame(()=>{const w0=wi;go(0,0);if(w0)setTimeout(()=>go(w0,!RM()),380)});
 }else if(view=='bulan'){requestAnimationFrame(()=>{fitMo();const sc=document.querySelector('#grid .mp,#grid .mo');if(!sc||!today)return;const c=document.getElementById('m'+today);if(!c)return;
  const B=RM()?'auto':'smooth';if(port.matches){const tb=sc.querySelector('table'),hd=sc.querySelector('thead'),y=Math.max(0,tb.offsetTop+c.offsetTop-hd.offsetHeight-c.offsetHeight);sc.scrollTop=0;setTimeout(()=>sc.scrollTo({top:y,behavior:B}),380)}else{const x=Math.max(0,c.offsetLeft-180-52*2);sc.scrollLeft=0;setTimeout(()=>sc.scrollTo({left:x,behavior:B}),380)}})}
 else if(view=='hari'){
  const roll=document.getElementById('roll'),items=[...roll.children],card=document.getElementById('dcard');
  let ci=-1,raf=0,auto=true;
  const W=()=>items[0].offsetWidth+8,span=()=>Math.max(3.2,roll.clientWidth/W()/2*.95);
  const paint=()=>{raf=0;const c=roll.scrollLeft+roll.clientWidth/2;let best=0,bd=1e9;
   items.forEach((el,k)=>{const x=el.offsetLeft+el.offsetWidth/2-c,dd=Math.abs(x);if(dd<bd){bd=dd;best=k}
    const sp=span(),f=Math.min(dd/(W()*sp),1);el.style.transform=`perspective(500px) rotateY(${Math.max(-60,Math.min(60,x/W()*-18*3.2/sp))}deg) scale(${1.18-f*.42})`;el.style.opacity=String(1-f*.75)});
   if(best!==ci){ci=best;items.forEach((el,k)=>el.classList.toggle('cur',k==ci));
    card.classList.remove('in');void card.offsetWidth;card.innerHTML=window.__dayCard(ci+1);card.classList.add('in');if(!auto)try{sessionStorage.setItem('jadwal-day',cur+':'+(ci+1))}catch(e){}}};
  const user=()=>{auto=false};['pointerdown','touchstart','wheel','keydown'].forEach(ev=>roll.addEventListener(ev,user,{passive:true}));
  roll.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
  const go=(k,sm)=>{k=Math.max(0,Math.min(items.length-1,k));const el=items[k];roll.scrollTo({left:el.offsetLeft+el.offsetWidth/2-roll.clientWidth/2,behavior:sm&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'});if(!sm||matchMedia('(prefers-reduced-motion:reduce)').matches)paint()};
  roll.onclick=e=>{const b=e.target.closest('.ri');if(b)go(+b.dataset.d-1,1)};
  roll.onkeydown=e=>{if(e.key=='ArrowLeft'){e.preventDefault();go(ci-1,1)}if(e.key=='ArrowRight'){e.preventDefault();go(ci+1,1)}};
  document.getElementById('dp').onclick=()=>{user();go(ci-1,1)};document.getElementById('dn').onclick=()=>{user();go(ci+1,1)};
  const tb=document.getElementById('dtoday');tb.hidden=!today;tb.onclick=()=>{user();go(today-1,1)};
  let sx=null;card.ontouchstart=e=>{sx=e.touches[0].clientX};card.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50){user();go(ci+(dx<0?1:-1),1)}};
  let start=today||1;try{const s=(sessionStorage.getItem('jadwal-day')||'').split(':');if(s[0]==cur&&+s[1])start=+s[1]}catch(e){}
  requestAnimationFrame(()=>{go(0,0);if(start>1){setTimeout(()=>{if(auto)go(start-1,1)},380);setTimeout(()=>{if(auto&&roll.isConnected&&ci!==start-1)go(start-1,0)},1400)}});
 }
}
function apply(){const on=sel>=0&&view!='hari';[g,info].forEach(x=>x.classList.toggle('dim',sel>=0&&(x==info||on)));document.querySelectorAll('tr[data-r]').forEach(tr=>tr.classList.toggle('on',+tr.dataset.r===sel));document.querySelectorAll('.mp [data-r]').forEach(c=>c.classList.toggle('on',+c.dataset.r===sel));{const L=document.getElementById('docList');L.querySelectorAll('[role=option]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.i===sel)));const s=L.querySelector(`[role=option][data-i="${sel}"]`);if(s){document.getElementById('ddName').textContent=s.querySelector('.on').textContent;document.getElementById('ddAv').innerHTML=s.querySelector('.av').innerHTML;document.getElementById('ddBtn').classList.toggle('sel',sel>=0)}}}
const docS=document.getElementById('docSheet');
const docOpen=()=>{docS.showModal?docS.showModal():docS.setAttribute('open','');const s=docS.querySelector('[aria-selected=true]');s&&s.focus({preventScroll:true})};
const docClose=()=>docS.close?docS.close():docS.removeAttribute('open');
document.getElementById('docX').onclick=docClose;
docS.addEventListener('click',e=>{if(e.target==docS){docClose();return}const b=e.target.closest('.so');if(!b)return;docClose();pick(+b.dataset.i)});
let ty=null;docS.addEventListener('touchstart',e=>{if(e.target.closest('.grab,h2'))ty=e.touches[0].clientY},{passive:true});docS.addEventListener('touchend',e=>{if(ty!=null&&e.changedTouches[0].clientY-ty>60)docClose();ty=null});
pk.addEventListener('click',e=>{if(e.target.closest('#ddBtn'))docOpen()});
function pick(i){const t=document.getElementById('ddBtn');if(!RM()&&t){t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}sel=i;try{localStorage.setItem('jadwal-sel',sel)}catch(x){}view=='hari'?render():(apply(),renderMe())}
const mSet=o=>{sg.classList.toggle('open',o);const b=document.getElementById('mBtn');if(b)b.setAttribute('aria-expanded',String(o));if(o){const s=sg.querySelector('[aria-selected=true]');s&&s.focus({preventScroll:true})}};
document.addEventListener('click',e=>{if(sg.classList.contains('open')&&!sg.contains(e.target))mSet(false)});
sg.addEventListener('keydown',e=>{if(e.key=='Escape'&&sg.classList.contains('open')){mSet(false);document.getElementById('mBtn').focus()}});
sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='mBtn'){mSet(!sg.classList.contains('open'));return}if(!b.dataset.k||b.dataset.k==cur){mSet(false);return}sg.classList.remove('open');window.__vin=b.dataset.k>cur?'vin-r':'vin-l';cur=b.dataset.k;render();const n=document.getElementById('mBtn');if(n&&!RM())n.classList.add('pop')});
// Bulanan: ketuk sel berisi shift untuk melihat tanggal, dokter, jam shift dan tombol Telepon/WhatsApp
const cpw=document.createElement('div');cpw.className='cpw';cpw.hidden=true;cpw.innerHTML='<div class="cpb"></div><div class="cp" role="dialog" aria-modal="false" aria-label="Detail shift" tabindex="-1"></div>';document.body.append(cpw);
const cpEl=cpw.querySelector('.cp');let cpFrom=null;
function cpClose(){if(cpw.hidden)return;cpw.hidden=true;cpw.classList.remove('wide');if(cpFrom&&cpFrom.isConnected)cpFrom.classList.remove('cpon');cpFrom&&cpFrom.focus?.({preventScroll:true});cpFrom=null}
cpw.querySelector('.cpb').addEventListener('click',cpClose);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!cpw.hidden)cpClose()});
document.addEventListener('scroll',e=>{if(!cpw.hidden&&cpw.classList.contains('wide')&&!cpw.contains(e.target))cpClose()},true);
addEventListener('resize',()=>cpClose());
function cpOpen(td,r,d){const mo=DATA.months[cur];if(!mo)return;const p=mo.d[r];if(!p)return;const v=p.s[d-1]||'';if(!v)return;
 const [Y,Mo]=cur.split('-').map(Number),dt=new Date(Y,Mo-1,d),wdI=(dt.getDay()+6)%7,HRx=mo.h||[['P','08.00–14.30'],['S','14.30–21.00'],['M','21.00–08.00']];
 const ph=DATA.phones[p.n],wa=n=>{const x=String(n).replace(/\D/g,'');return x.startsWith('0')?'62'+x.slice(1):x};
 cpEl.innerHTML=`<div class="cph"><div><p class="cpd${wdI==6?' su':''}">${HL[wdI]}, ${d} ${BUL[Mo-1]} ${Y}</p><p class="cpn">${esc(nm(p.n))}</p></div><button type="button" class="cpx" aria-label="Tutup">✕</button></div>`+
  ['P','S','M'].filter(c=>v.includes(c)).map(c=>`<div class="cpr"><i class="c">${c}</i><b>${esc((HRx.find(x=>x[0]==c)||[,''])[1])}</b></div>`).join('')+
  (ph?`<div class="cpa"><a class="kb" href="tel:${esc(ph.replace(/[^\d+]/g,''))}" aria-label="Telepon ${esc(nm(p.n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg><span>Telepon</span></a><a class="kb wa" href="https://wa.me/${wa(ph)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(nm(p.n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg><span>WhatsApp</span></a></div>`:'');
 cpEl.querySelector('.cpx').onclick=cpClose;
 if(cpFrom&&cpFrom.isConnected)cpFrom.classList.remove('cpon');cpFrom=td;td.classList.add('cpon');
 const W=matchMedia('(min-width:700px)').matches;cpw.classList.toggle('wide',W);cpw.hidden=false;cpEl.style.left=cpEl.style.top='';
 if(W){const rc=td.getBoundingClientRect(),w=cpEl.offsetWidth,h=cpEl.offsetHeight;let x=Math.min(Math.max(12,rc.left+rc.width/2-w/2),innerWidth-w-12),y=rc.bottom+8;if(y+h>innerHeight-12)y=Math.max(12,rc.top-h-8);cpEl.style.left=x+'px';cpEl.style.top=y+'px'}
 cpEl.classList.remove('in');void cpEl.offsetWidth;cpEl.classList.add('in');cpEl.focus({preventScroll:true})}
g.addEventListener('click',e=>{const td=e.target.closest('.mp td,.mo td');if(!td||td.classList.contains('nm'))return;const tr=td.parentElement;let r,d;
 if(td.closest('.mp')){r=+td.dataset.r;d=+String(tr.id).slice(1)}else{r=+tr.dataset.r;d=td.cellIndex}
 if(!(d>0)||!(r>=0)){cpClose();return}if(cpFrom===td&&!cpw.hidden){cpClose();return}cpOpen(td,r,d)});

// Layar lebar (>=700px): menu samping mengambang (judul, Jadwal/Rekap/Kontak). Tombol tema dan pengaturan tetap di atas.
const tabw=matchMedia('(min-width:700px)'),big=matchMedia('(min-width:1024px)');
const sb=document.createElement('aside');sb.className='sidebar';sb.setAttribute('aria-label','Menu samping');
sb.innerHTML=`<div class="sbh"><div class="sbt"><b></b><small></small></div><button type="button" class="sbx" id="sbX"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M9.5 4.5v15"/></svg></button></div><div class="sbn"></div>`;
sb.querySelector('.sbt b').textContent=document.querySelector('header h1').textContent;
sb.querySelector('.sbt small').textContent='RSIA Permata Bunda';
document.querySelectorAll('#tabbar [role=tab]').forEach(b=>b.title=b.textContent.trim());
let sideC=null;try{sideC=localStorage.getItem('jadwal-side')}catch(e){}
const sideOff=()=>sideC?sideC=='c':!big.matches;
function applySide(){const c=sideOff(),x=sb.querySelector('#sbX');document.body.classList.toggle('side-c',c);x.setAttribute('aria-expanded',String(!c));x.setAttribute('aria-label',c?'Lebarkan menu samping':'Ciutkan menu samping');x.title=x.getAttribute('aria-label')}
sb.querySelector('#sbX').onclick=()=>{sideC=sideOff()?'e':'c';try{localStorage.setItem('jadwal-side',sideC)}catch(e){}applySide();setTimeout(()=>{fitMo();thumbs()},460)};
big.addEventListener?.('change',()=>{if(!sideC&&tabw.matches)applySide()});
function layout(){const bar=document.getElementById('tabbar'),mn=document.querySelector('main');
 if(tabw.matches){if(!sb.isConnected)document.body.prepend(sb);sb.querySelector('.sbn').append(bar);document.body.classList.add('has-side');applySide()}
 else{if(sb.isConnected){mn.after(bar);sb.remove()}document.body.classList.remove('has-side','side-c')}}
layout();tabw.addEventListener?.('change',()=>{layout();setTab(tab,0);requestAnimationFrame(thumbs)});
wide.addEventListener?.('change',()=>{if(view=='bulan')render()});
try{const ro=new ResizeObserver(()=>requestAnimationFrame(thumbs));document.querySelectorAll('.seg').forEach(x=>ro.observe(x))}catch(e){}
try{document.fonts&&document.fonts.ready.then(()=>requestAnimationFrame(thumbs))}catch(e){}
applyCfg();setTab(tab,0);
vw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v==view)return;const O=['hari','minggu','bulan'],dir=O.indexOf(b.dataset.v)>O.indexOf(view)?'vin-r':'vin-l';view=b.dataset.v;window.__vin=dir;try{localStorage.setItem('jadwal-view',view)}catch(x){}render()});
render();
const pay=r=>{let p=r?.payload;if(typeof p=='string'){try{p=JSON.parse(p)}catch(e){}}if(!p&&r?.content){for(const c of r.content){if(c.type=='text'){try{p=JSON.parse(c.text);break}catch(e){}}}}return p?.content??p};
function useData(next){DATA.months=next.months;DATA.phones=next.phones;const ks=keys();if(!DATA.months[cur])cur=DATA.months[tk]?tk:ks.at(-1);render()}
try{const c=JSON.parse(localStorage.getItem('jadwal-cache')||'null');if(c&&c.months&&Object.keys(c.months).length)useData(c)}catch(e){}
(async()=>{if(!PUB||PUB.startsWith('__'))return;
 const box=document.getElementById('sync'),msg=document.getElementById('syncMsg');document.getElementById('syncBtn').hidden=true;
 const kE=()=>{const ke=document.getElementById('kEmpty');if(ke)ke.textContent=emptyK()};
 try{const next=fresh||await loadSheets();if(!next)throw 0;sheetSt='ok';
  try{localStorage.setItem('jadwal-cache',JSON.stringify(next))}catch(e){}
  if(JSON.stringify(next.months)!==JSON.stringify(DATA.months)||JSON.stringify(next.phones)!==JSON.stringify(DATA.phones))useData(next);else kE();
 }catch(e){sheetSt='fail';kE();box.classList.add('on');msg.textContent='Belum bisa membaca jadwal terbaru dari Google Sheets. Yang tampil adalah data terakhir yang tersimpan.'}
})();
}

async function loadSheets(){
 const months={},phones={};
 // Tiap tab diberi batas waktu 15 detik, supaya satu permintaan yang macet tidak menahan semuanya
 const get=(u,ms)=>{const ac=typeof AbortController=='function'?new AbortController():null,tm=setTimeout(()=>ac&&ac.abort(),ms);return fetch(u,{cache:'no-store',signal:ac?.signal}).then(r=>r.ok?r.text():null).finally(()=>clearTimeout(tm))};
 const res=await Promise.all(TABS.map(([ti,gid])=>get(`https://docs.google.com/spreadsheets/d/e/${PUB}/pub?gid=${gid}&single=true&output=csv`,15000).then(t=>[ti,t]).catch(()=>[ti,null])));
 for(const [ti,t] of res){if(!t)continue;const rows=csv(t),k=tabKey(ti,rows),p=parseTab(rows);if(!k||!p)continue;months[k]=k>='2026-12'||!p.hr?{d:p.d}:{d:p.d,h:p.hr};Object.assign(phones,p.ph)}
 return Object.keys(months).length?{months,phones}:null;
}
const has=o=>!!(o&&o.months&&Object.keys(o.months).length);
// Urutan data: data.json (cadangan) -> cache localStorage -> Google Sheets
(async()=>{
 let base=null,fresh=null;
 try{const r=await fetch('data.json',{cache:'no-cache'});if(r.ok){const j=await r.json();if(has(j))base=j}}catch(e){}
 if(!base){let c=null;try{c=JSON.parse(localStorage.getItem('jadwal-cache')||'null')}catch(e){}
  if(has(c))base={months:c.months,phones:c.phones||{}};
  else if(PUB&&!PUB.startsWith('__')){try{fresh=await loadSheets()}catch(e){}if(fresh)base={months:fresh.months,phones:fresh.phones}}}
 if(!base){document.getElementById('syncBtn').hidden=true;document.getElementById('sync').classList.add('on');document.getElementById('syncMsg').textContent='Belum bisa membaca jadwal dari Google Sheets. Coba buka lagi saat ada sinyal.';return}
 if(!base.phones)base.phones={};
 app(base,fresh);
})();
}
