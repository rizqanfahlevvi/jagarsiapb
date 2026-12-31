// ===== CONFIG =====
// PUB: id "Publikasikan ke web" dari Google Sheets jadwal jaga (bagian setelah /d/e/ di link publikasi).
// TABS: daftar tab bulan yang dibaca, [nama tab persis seperti di Sheets, gid tab].
//   gid ada di link tab (…#gid=123456). Tab bulan baru kini terbaca otomatis lewat /api/tabs di Vercel;
//   daftar ini tetap dipakai sebagai cadangan (mis. saat dibuka di luar Vercel).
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
  `<div class="mr"><span>${BUL[Mo-1]} ${Y}</span><b>${tot} shift · P ${cnt[0]} · S ${cnt[1]} · M ${cnt[2]}</b></div>`+
  (view=='minggu'||view=='bulan'?`<div class="mr mcp"><span>Kirim jadwal ${view=='minggu'?'minggu yang tampil':'bulan ini'}</span><span class="mbt"><button type="button" class="cpb" data-cp="copy">${IC2.copy}<span>Salin</span></button><button type="button" class="cpb wa" data-cp="wa">${IC2.wa}<span>WhatsApp</span></button></span></div>`:'')+`</div>`;
 el.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>sendSched(b,sel))}
// Teks jadwal siap kirim (WA/japri): satu dokter, atau semua dokter bila r<0. Minggu = minggu yang tampil, Bulan = bulan yang tampil.
const IC2={copy:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9.3 9.2c.2 2.6 2.5 5 5.4 5.4l1-1.2-1.7-.9-.8.7a4 4 0 0 1-2.4-2.4l.7-.8-.9-1.7z"/></svg>'};
function schedText(r){const [Y,Mo]=cur.split('-').map(Number),mo=DATA.months[cur],D=mo.d,HRx=mo.h||BH,days=new Date(Y,Mo,0).getDate(),BL=BUL[Mo-1];
 const hr=c=>((HRx.find(x=>x[0]==c)||[])[1]||'');let a=1,b=days,per=`${BL} ${Y}`;
 if(view=='minggu'){const first=(new Date(Y,Mo-1,1).getDay()+6)%7,n=Math.ceil((first+days)/7),k=Math.max(0,Math.min(n-1,curWeek));a=Math.max(1,k*7-first+1);b=Math.min(days,k*7-first+7);per=`Minggu ${k+1} · ${a}${a==b?'':'–'+b} ${BL} ${Y}`}
 const dl=d=>`${HLs[new Date(Y,Mo-1,d).getDay()].slice(0,3)} ${d} ${BL.slice(0,3)}`,L=[];
 if(r>=0){const p=D[r],cnt={P:0,S:0,M:0};
  L.push(`*Jadwal jaga ${p.n}*`,`RSIA Permata Bunda · ${per}`,'');
  for(let d=a;d<=b;d++){const cs=['P','S','M'].filter(c=>(p.s[d-1]||'').includes(c));if(!cs.length)continue;cs.forEach(c=>cnt[c]++);L.push(`${dl(d)} · ${cs.map(c=>`${c} ${hr(c)}`).join(', ')}`)}
  const t=cnt.P+cnt.S+cnt.M;if(!t)L.push('Tidak ada jadwal jaga.');else L.push('',`Total ${t} shift (P ${cnt.P} · S ${cnt.S} · M ${cnt.M})`)}
 else{L.push('*Jadwal jaga dokter umum*',`RSIA Permata Bunda · ${per}`,'');
  for(let d=a;d<=b;d++){L.push(`${dl(d)} · `+['P','S','M'].map(c=>`${c} ${D.filter(p=>(p.s[d-1]||'').includes(c)).map(p=>p.n.replace(/^dr\.\s*/,'')).join(', ')||'–'}`).join(' | '))}
  L.push('',`Jam: ${['P','S','M'].map(c=>`${c} ${hr(c)}`).join(' · ')}`)}
 return L.join('\n')}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.cssText='position:fixed;opacity:0;top:0';document.body.append(x);x.select();let ok=false;try{ok=document.execCommand('copy')}catch(e2){}x.remove();return ok}}
async function sendSched(btn,r){if(!cur)return;const t=schedText(r);
 if(btn.dataset.cp=='wa'){const D=DATA.months[cur].d,ph=r>=0&&DATA.phones[D[r].n];let n=ph?String(ph).replace(/\D/g,''):'';if(n.startsWith('0'))n='62'+n.slice(1);open(`https://wa.me/${n}?text=${encodeURIComponent(t)}`,'_blank','noopener');return}
 const ok=await copyText(t),lb=btn.querySelector('b')||btn.querySelector('span:not(.av)')||btn,o=lb.textContent;btn.classList.add('ok');lb.textContent=ok?'Tersalin':'Gagal menyalin';clearTimeout(btn._t);btn._t=setTimeout(()=>{lb.textContent=o;btn.classList.remove('ok')},1600)}
// Mode mini (widget): jendela sempit/pendek di komputer, atau ?mini=1. HP (layar sentuh) tidak terpengaruh.
const miniQ=matchMedia('(pointer:fine) and (max-width:560px), (pointer:fine) and (max-height:460px)');
const miniP=new URLSearchParams(location.search).get('mini');
const isMini=()=>miniP=='1'?true:miniP=='0'?false:sessionStorage.getItem('jadwal-mini')!='0'&&miniQ.matches;
function renderMini(){let el=document.getElementById('mini');const on=isMini();document.body.classList.toggle('mini',on);
 if(!on){if(el)el.hidden=true;return}
 if(!el){el=document.createElement('section');el.id='mini';el.setAttribute('aria-live','polite');document.querySelector('main').prepend(el)}
 el.hidden=false;const mv=localStorage.getItem('jadwal-mini-v')=='minggu'?'minggu':'hari';
 const now=new Date(),L=around(now),cur1=L.filter(s=>s.st<=now&&now<s.en),nx=L.find(s=>s.st>now),T=shiftsOn(now);
 const row=(s,sub)=>`<div class="mi-r"><i class="c">${s.c}</i><div><b>${names(s.who)}</b><small>${sub}</small></div></div>`;
 const seg=`<div class="mi-s" role="group" aria-label="Pilih tampilan">${['hari','minggu'].map(v=>`<button type="button" data-mv="${v}" aria-pressed="${v==mv}">${v=='hari'?'Hari':'Minggu'}</button>`).join('')}</div>`;
 let body;
 if(mv=='hari'){body=`<div class="mi-g"><div class="mi-c"><p class="nl"><span class="live"></span>Sedang jaga</p>${cur1.length?cur1.map(s=>row(s,'sampai '+hhmm(s.en))).join(''):'<p class="nn">Tidak ada shift saat ini</p>'}</div>
 <div class="mi-c"><p class="nl">Berikutnya</p>${nx?row(nx,`${fmtD(nx.st,now)} · ${hhmm(nx.st)}`):'<p class="nn">Belum ada</p>'}</div>
 <div class="mi-c mi-t"><p class="nl">Hari ini</p><div class="mi-tl">${T.length?T.map(s=>row(s,esc(s.hr||''))).join(''):'<p class="nn">Jadwal bulan ini belum ada</p>'}</div></div></div>`}
 else{const mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));
  const sn=w=>w.length?w.map(n=>esc(String(n).replace(/^dr\.?\s*/i,''))).join(', '):'<span class="mi-e">–</span>';
  const rows=Array.from({length:7},(_,i)=>{const dt=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i),S=shiftsOn(dt),g=c=>(S.find(x=>x.c==c)||{who:[]}).who,td=dt.toDateString()==now.toDateString();
   return `<tr class="${td?'td':''}${dt.getDay()==0?' su':''}"><th><span>${HLs[dt.getDay()].slice(0,3)}</span><b>${dt.getDate()}</b></th>${['P','S','M'].map(c=>`<td>${sn(g(c))}</td>`).join('')}</tr>`}).join('');
  const end=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6);
  body=`<div class="mi-c mi-w"><p class="nl">Minggu ini · ${mon.getDate()} ${BUL[mon.getMonth()].slice(0,3)}–${end.getDate()} ${BUL[end.getMonth()].slice(0,3)}</p><table><colgroup><col class="d"><col><col><col></colgroup><thead><tr><th></th><th><i class="c">P</i></th><th><i class="c">S</i></th><th><i class="c">M</i></th></tr></thead><tbody>${rows}</tbody></table></div>`}
 el.innerHTML=`<div class="mi-h"><div class="mi-tt"><b>Jadwal Jaga</b><span>${HLs[now.getDay()]}, ${now.getDate()} ${BUL[now.getMonth()].slice(0,3)} · ${hhmm(now)}</span></div>${seg}<button type="button" class="mi-x" id="miniX" aria-label="Buka jadwal lengkap" title="Buka jadwal lengkap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div>${body}`;
 el.dataset.v=mv;
 el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{localStorage.setItem('jadwal-mini-v',b.dataset.mv);renderMini()});
 el.querySelector('#miniX').onclick=()=>{sessionStorage.setItem('jadwal-mini','0');if(appWin())try{resizeTo(Math.min(1200,screen.availWidth),Math.min(860,screen.availHeight))}catch(e){}renderMini();typeof render=='function'&&render()};
 requestAnimationFrame(fitWin)}
// Di jendela aplikasi terpasang (bukan tab browser), jendela mode mini mengecil pas dengan isinya
const appWin=()=>matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: minimal-ui)').matches;
let fitW0=0;
function fitWin(){if(!appWin()||!document.body.classList.contains('mini'))return;const b=document.body;b.classList.add('mi-fit');
 const h=Math.ceil(document.querySelector('main').scrollHeight);b.classList.remove('mi-fit');
 const ch=outerHeight-innerHeight,cw=outerWidth-innerWidth,w=innerWidth>440?420:innerWidth,H=Math.min(h,screen.availHeight-ch);
 if(Math.abs(innerHeight-H)<6&&w==innerWidth)return;try{resizeTo(w+cw,H+ch)}catch(e){}}
document.fonts&&document.fonts.ready.then(()=>fitWin());
miniQ.addEventListener('change',()=>{if(!miniQ.matches)sessionStorage.removeItem('jadwal-mini');renderMini();if(!isMini()&&typeof fitMo=='function')fitMo()});
// Jangan munculkan ajakan "pasang aplikasi" otomatis (HP tetap seperti tab Chrome biasa); pasang manual tetap bisa dari menu browser
addEventListener('beforeinstallprompt',e=>e.preventDefault());
setInterval(()=>{renderNow();renderMe();renderMini();typeof fitMo=='function'&&fitMo()},60000);

const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Di HP (<700px) jendela tidak pernah digulir: yang digulir adalah <main> (lihat style.css), supaya bar alamat Chrome tidak naik-turun
const phoneShell=()=>matchMedia('(max-width:699px)').matches;
const toTop=()=>{const m=document.querySelector('main');if(phoneShell()){if(m.scrollTop)m.scrollTop=0}else if(scrollY)scrollTo(0,0)};
function fitMo(){const on=tab=='jadwal'&&view=='bulan';document.body.classList.toggle('fit',on);if(!on)return;const el=document.querySelector('#grid .mp,#grid .mo');if(!el)return;toTop();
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
 if(anim&&prev!=t&&!RM()){const O=['jadwal','rekap','kontak'],el=t=='jadwal'?g:document.getElementById(t=='rekap'?'pRekap':'pKontak');el.classList.remove('vin-r','vin-l');void el.offsetWidth;el.classList.add(O.indexOf(t)>O.indexOf(prev)?'vin-r':'vin-l');toTop()}
 if(t=='jadwal')requestAnimationFrame(thumbs);fitMo()}
document.getElementById('tabbar').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)setTab(b.dataset.t,1)});
const HL=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
function render(){
 const ks=keys();
 {const ci=ks.indexOf(cur),ys=[...new Set(ks.map(k=>k.slice(0,4)))],wasOpen=sg.classList.contains('open');
  const grid=ys.map(y=>`<p class="yr">${y}</p><div class="mg">${BUL.map((b,i)=>{const k=`${y}-${String(i+1).padStart(2,'0')}`,ok=ks.includes(k);return `<button type="button" role="option" data-k="${k}" aria-selected="${k==cur}" ${ok?'':'disabled'} class="${k==tk?'tm':''}">${b.slice(0,3)}</button>`}).join('')}</div>`).join('');
  sg.innerHTML=`<button type="button" class="mar" data-k="${ks[ci-1]||''}" ${ci>0?'':'disabled'} aria-label="Bulan sebelumnya">‹</button><button type="button" class="mdd" id="mBtn" aria-haspopup="listbox" aria-expanded="${wasOpen}" aria-label="Pilih bulan"><b>${cur?BUL[+cur.slice(5)-1]+' '+cur.slice(0,4):'-'}</b><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><button type="button" class="mar" data-k="${ks[ci+1]||''}" ${ci<ks.length-1?'':'disabled'} aria-label="Bulan berikutnya">›</button><div class="ddm mm" role="listbox" aria-label="Pilih bulan">${grid}</div>`;}
 vw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v==view)));vw.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.v==view)));{const L=document.getElementById('vLbl'),o=vw.querySelector(`[data-v="${view}"] span`);if(L&&o)L.textContent=o.textContent}{const db=document.getElementById('dlBtn');if(db){const off=view=='hari';db.style.visibility=off?'hidden':'';db.disabled=off;db.setAttribute('aria-hidden',String(off))}}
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
  const head=D.map((p,r)=>`<th data-r="${r}" class="pn" title="${esc(nm(p.n))}">${esc(sh(p.n))}</th>`).join('');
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
 apply();renderNow();renderMe();renderMini();fitMo();
 requestAnimationFrame(thumbs);
 if(view=='minggu'){
  const wks=document.getElementById('wks'),cards=[...wks.children],wl=document.getElementById('wl');
  let wi=Math.max(0,cards.findIndex(c=>c.dataset.w=='1'));
  const go=(i,sm)=>{wi=Math.max(0,Math.min(cards.length-1,i));curWeek=wi;wks.scrollTo({left:cards[wi].offsetLeft-wks.offsetLeft,behavior:sm?'smooth':'auto'});wl.textContent=`Minggu ${wi+1} dari ${cards.length}`};
  document.getElementById('wp').onclick=()=>go(wi-1,1);document.getElementById('wn').onclick=()=>go(wi+1,1);
  wks.onkeydown=e=>{if(e.key=='ArrowLeft')go(wi-1,1);if(e.key=='ArrowRight')go(wi+1,1)};
  let tm;wks.onscroll=()=>{clearTimeout(tm);tm=setTimeout(()=>{const x=wks.scrollLeft;wi=curWeek=cards.reduce((b,c,i)=>Math.abs(c.offsetLeft-wks.offsetLeft-x)<Math.abs(cards[b].offsetLeft-wks.offsetLeft-x)?i:b,0);wl.textContent=`Minggu ${wi+1} dari ${cards.length}`},80)};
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
function apply(){const on=sel>=0&&view!='hari';[g,info].forEach(x=>x.classList.toggle('dim',sel>=0&&(x==info||on)));document.querySelectorAll('tr[data-r]').forEach(tr=>tr.classList.toggle('on',+tr.dataset.r===sel));document.querySelectorAll('.mp [data-r]').forEach(c=>c.classList.toggle('on',+c.dataset.r===sel));{const L=document.getElementById('docList');L.querySelectorAll('[role=option]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.i===sel)));const s=L.querySelector(`[role=option][data-i="${sel}"]`);if(s){document.getElementById('ddName').textContent=s.querySelector('.on').textContent.replace(/^dr\.\s*/,'');document.getElementById('ddAv').innerHTML=s.querySelector('.av').innerHTML;document.getElementById('ddBtn').classList.toggle('sel',sel>=0)}}}
const docS=document.getElementById('docSheet');
const docOpen=()=>{docS.showModal?docS.showModal():docS.setAttribute('open','');const s=docS.querySelector('[aria-selected=true]');s&&s.focus({preventScroll:true})};
const docClose=()=>docS.close?docS.close():docS.removeAttribute('open');
document.getElementById('docX').onclick=docClose;
docS.addEventListener('click',e=>{if(e.target==docS){docClose();return}const b=e.target.closest('.so');if(!b)return;docClose();pick(+b.dataset.i)});
let ty=null;docS.addEventListener('touchstart',e=>{if(e.target.closest('.grab,h2'))ty=e.touches[0].clientY},{passive:true});docS.addEventListener('touchend',e=>{if(ty!=null&&e.changedTouches[0].clientY-ty>60)docClose();ty=null});
pk.addEventListener('click',e=>{if(e.target.closest('#ddBtn'))docOpen()});
function pick(i){const t=document.getElementById('ddBtn');if(!RM()&&t){t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}sel=i;try{localStorage.setItem('jadwal-sel',sel)}catch(x){}view=='hari'?render():(apply(),renderMe())}
const mSet=o=>{sg.classList.toggle('open',o);requestAnimationFrame(fitMo);const b=document.getElementById('mBtn');if(b)b.setAttribute('aria-expanded',String(o));if(o){const s=sg.querySelector('[aria-selected=true]');s&&s.focus({preventScroll:true})}};
document.addEventListener('click',e=>{if(sg.classList.contains('open')&&!sg.contains(e.target))mSet(false)});
sg.addEventListener('keydown',e=>{if(e.key=='Escape'&&sg.classList.contains('open')){mSet(false);document.getElementById('mBtn').focus()}});
sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='mBtn'){mSet(!sg.classList.contains('open'));return}if(!b.dataset.k||b.dataset.k==cur){mSet(false);return}sg.classList.remove('open');window.__vin=b.dataset.k>cur?'vin-r':'vin-l';cur=b.dataset.k;render();const n=document.getElementById('mBtn');if(n&&!RM())n.classList.add('pop')});
// ===== Unduh jadwal (JPG / PDF / Bagikan) dari Mingguan dan Bulanan =====
// Gambar dibuat ulang di canvas dengan gaya cetak baku (A4 portrait 300 dpi, gaya flat iOS), bukan tangkapan layar.
let curWeek=0;
const dlBtn=document.getElementById('dlBtn');
async function makeImg(key,only){
 const mo=DATA.months[key];const [Y,MO]=key.split('-').map(Number),D=mo.d,ND=D.length,BLN=BUL[MO-1],HRx=mo.h||BH;
 try{await Promise.all(['400','500','600','700'].map(w=>document.fonts&&document.fonts.load(`${w} 40px Inter`)))}catch(e){}
 const FF='Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
 const C={bg:'rgb(242,242,247)',card:'#fff',txt:'rgb(20,20,22)',sec:'rgb(110,110,118)',sep:'rgb(222,222,228)',red:'rgb(230,45,35)',tint:'rgb(206,226,255)',tintt:'rgb(0,74,180)',sun:'rgb(255,242,241)',out:'rgb(247,247,250)'};
 const W=2480,M=110,G=50,first=(new Date(Y,MO-1,1).getDay()+6)%7,days=new Date(Y,MO,0).getDate();
 let weeks=[],w=Array(first).fill(0);for(let d=1;d<=days;d++){w.push(d);if(w.length==7){weeks.push(w);w=[]}}if(w.length){while(w.length<7)w.push(0);weeks.push(w)}
 const ONLY=only!=null;let WN=weeks.map((_,i)=>i+1);if(ONLY){WN=[only+1];weeks=[weeks[only]]}
 const CW=ONLY?W-2*M:(W-2*M-G)/2,NW=280,DW=(CW-NW-30)/7,HH=130,LBL=70,si=weeks.length,side=!ONLY&&si%2==1;
 const ph=D.filter(p=>DATA.phones[p.n]),fw=side?CW:W-2*M,ncol=fw>1500?3:1,kh=ph.length?Math.ceil(ph.length/ncol)*86+30:0;
 const lay=rh=>{const CH=HH+rh*ND+20,step=LBL+CH+40,rows=ONLY?1:Math.ceil(si/2),gridEnd=320+rows*step,fy=side?320+Math.floor(si/2)*step+LBL:gridEnd,fe=fy+(ph.length?240+70+kh:190);return {CH,step,gridEnd,fy,end:Math.max(gridEnd,fe)}};
 let RH=128;if(!ONLY)while(RH>80&&lay(RH).end+M>3508)RH-=4;
 const L=lay(RH),H=ONLY?Math.round(L.end+M):Math.max(3508,Math.round(L.end+M));
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const rr=(x1,y1,x2,y2,r,fill)=>{x.beginPath();x.moveTo(x1+r,y1);x.arcTo(x2,y1,x2,y2,r);x.arcTo(x2,y2,x1,y2,r);x.arcTo(x1,y2,x1,y1,r);x.arcTo(x1,y1,x2,y1,r);x.closePath();x.fillStyle=fill;x.fill()};
 const tx=(px,py,t,wt,sz,fill,al)=>{x.font=`${wt} ${sz}px ${FF}`;x.fillStyle=fill;x.textAlign=al||'center';x.textBaseline='middle';x.fillText(t,px,py)};
 const ln=(x1,y1,x2,y2)=>{x.strokeStyle=C.sep;x.lineWidth=3;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};
 x.fillStyle=C.bg;x.fillRect(0,0,W,H);
 tx(W/2,170,'Jadwal Jaga Dokter Umum',700,78,C.txt);tx(W/2,262,`RSIA Permata Bunda  ·  ${BLN} ${Y}`,500,46,C.sec);
 const pos=i=>ONLY?[M,320+i*L.step]:[M+(i%2)*(CW+G),320+Math.floor(i/2)*L.step];
 const hari=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
 weeks.forEach((wk,wi)=>{let [x0,y]=pos(wi);const ds=wk.filter(Boolean);
  tx(x0+20,y+LBL/2,`MINGGU ${WN[wi]}  ·  ${ds[0]}–${ds.at(-1)} ${BLN.slice(0,3).toUpperCase()}`,600,34,C.sec,'left');
  y+=LBL;rr(x0,y,x0+CW,y+L.CH,36,C.card);
  wk.forEach((dn,i)=>{const cx=x0+NW+DW*i+DW/2;
   if(i==6&&dn)rr(cx-DW/2+6,y+14,cx+DW/2-6,y+L.CH-14,24,C.sun);if(!dn)rr(cx-DW/2+6,y+14,cx+DW/2-6,y+L.CH-14,24,C.out);
   tx(cx,y+48,hari[i],500,30,i==6?C.red:C.sec);if(dn)tx(cx,y+92,String(dn),700,46,i==6?C.red:C.txt)});
  for(let i=0;i<7;i++)ln(x0+NW+DW*i,y+14,x0+NW+DW*i,y+L.CH-14);
  D.forEach((p,r)=>{const ry=y+HH+RH*r,cy=ry+RH/2;ln(x0+30,ry,x0+CW-24,ry);tx(x0+36,cy,p.n,600,38,C.txt,'left');
   wk.forEach((dn,i)=>{if(!dn)return;const v=p.s[dn-1]||'';if(!v||v=='-')return;const cx=x0+NW+DW*i+DW/2,bw=Math.max(66,30+26*v.length);
    rr(cx-bw/2,cy-32,cx+bw/2,cy+32,32,C.tint);tx(cx,cy+1,v,700,34,C.tintt)})})});
 const fx=side?pos(si)[0]:M,fy=L.fy;
 tx(fx+20,fy+30,'KETERANGAN JAM',600,34,C.sec,'left');rr(fx,fy+70,fx+fw,fy+190,36,C.card);
 HRx.forEach(([s,t],i)=>{const xx=fx+40+i*(fw-40)/3,yy=fy+130;rr(xx,yy-32,xx+66,yy+32,32,C.tint);tx(xx+33,yy+1,s,700,34,C.tintt);tx(xx+86,yy,t,500,36,C.txt,'left')});
 if(ph.length){const y=fy+240;tx(fx+20,y+30,'KONTAK',600,34,C.sec,'left');rr(fx,y+70,fx+fw,y+70+kh,36,C.card);
  ph.forEach((p,i)=>{const c=i%ncol,r=Math.floor(i/ncol),xx=fx+36+c*fw/ncol,yy=y+70+15+r*86+43;if(c==0&&r>0)ln(fx+30,yy-43,fx+fw-24,yy-43);
   tx(xx,yy,p.n,600,36,C.txt,'left');tx(xx+235,yy,DATA.phones[p.n],400,36,C.sec,'left')})}
 const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));cv.width=cv.height=0;return {blob,w:W,h:H};
}
const toAB=b=>b.arrayBuffer?b.arrayBuffer():new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsArrayBuffer(b)});
function jpgToPdf(bytes,w,h){const enc=new TextEncoder(),PW=595.28,PH=841.89,s=Math.min(PW/w,PH/h),iw=w*s,ih=h*s,ix=(PW-iw)/2,iy=PH-ih;
 const parts=[],offs=[];let len=0;const push=b=>{const u=typeof b=='string'?enc.encode(b):b;parts.push(u);len+=u.length};
 push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));
 const obj=(n,f)=>{offs[n]=len;push(`${n} 0 obj\n`);f();push('\nendobj\n')};
 const cs=`q ${iw.toFixed(2)} 0 0 ${ih.toFixed(2)} ${ix.toFixed(2)} ${iy.toFixed(2)} cm /Im0 Do Q`;
 obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
 obj(3,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
 obj(4,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);push(bytes);push('\nendstream')});
 obj(5,()=>push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
 const xo=len;let xr='xref\n0 6\n0000000000 65535 f \n';for(let i=1;i<=5;i++)xr+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 push(xr+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'})}
const dlS=document.createElement('dialog');dlS.className='sheet';dlS.id='dlSheet';dlS.setAttribute('aria-labelledby','dlT');
const IC={jpg:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20 16l-5-5-8 8.5"/></svg>',pdf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M9.5 13h5M9.5 16.5h5"/></svg>',share:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 12v7.5h12V12"/></svg>'};
const canShareFiles=(()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.jpg',{type:'image/jpeg'})]}))}catch(e){return false}})();
dlS.innerHTML=`<div class="grab"></div><h2><span id="dlT">Unduh atau kirim jadwal</span><button type="button" id="dlX">Tutup</button></h2><p class="dls" id="dlSub"></p><div class="grp" role="group" aria-label="Pilih format">`+
 `<button type="button" class="so" data-k="jpg"><span class="av">${IC.jpg}</span><span class="tx"><b>Gambar (JPG)</b><small>Untuk dikirim lewat WhatsApp atau dicetak</small></span></button>`+
 `<button type="button" class="so" data-k="pdf"><span class="av">${IC.pdf}</span><span class="tx"><b>PDF</b><small>Ukuran A4, siap cetak</small></span></button>`+
 (canShareFiles?`<button type="button" class="so" data-k="share"><span class="av">${IC.share}</span><span class="tx"><b>Bagikan</b><small>Kirim gambar langsung ke aplikasi lain</small></span></button>`:'')+
 `</div><p class="lbl dlt">Teks jadwal</p><div class="grp" id="dlTxt" role="group" aria-label="Kirim sebagai teks">`+
 `<button type="button" class="so" data-cp="copy"><span class="av">${IC2.copy}</span><span class="tx"><b>Salin teks</b><small id="dlTs">Untuk ditempel di WhatsApp</small></span></button>`+
 `<button type="button" class="so" data-cp="wa"><span class="av">${IC2.wa}</span><span class="tx"><b>Kirim ke WhatsApp</b><small>Buka WhatsApp dengan teks jadwal</small></span></button>`+
 `</div><p class="dlm" id="dlMsg" aria-live="polite"></p>`;
document.body.append(dlS);
const dlClose=()=>dlS.close?dlS.close():dlS.removeAttribute('open');
dlS.querySelector('#dlX').onclick=dlClose;dlS.addEventListener('click',e=>{if(e.target==dlS)dlClose()});
function dlTarget(){const [Y,Mo]=cur.split('-').map(Number),ab=BUL[Mo-1].slice(0,3).toLowerCase();
 if(view=='minggu'){const first=(new Date(Y,Mo-1,1).getDay()+6)%7,days=new Date(Y,Mo,0).getDate(),n=Math.ceil((first+days)/7),k=Math.max(0,Math.min(n-1,curWeek));
  const a=Math.max(1,k*7-first+1),b=Math.min(days,k*7-first+7);return {only:k,name:`jadwal-jaga-${ab}-${Y}-minggu-${k+1}`,sub:`Minggu ${k+1} · ${a}–${b} ${BUL[Mo-1]} ${Y}`}}
 return {only:null,name:`jadwal-jaga-${ab}-${Y}`,sub:`${BUL[Mo-1]} ${Y} · satu bulan`}}
dlS.querySelector('#dlTxt').addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(b)sendSched(b,sel)});
dlBtn.onclick=()=>{if(!cur)return;const t=dlTarget();document.getElementById('dlSub').textContent=t.sub;document.getElementById('dlTs').textContent=sel>=0?`Jadwal ${nm(DATA.months[cur].d[sel].n)}, untuk ditempel di WhatsApp`:'Jadwal semua dokter, untuk ditempel di WhatsApp';document.getElementById('dlMsg').textContent='';dlS.querySelectorAll('.so').forEach(b=>b.disabled=false);dlS.showModal?dlS.showModal():dlS.setAttribute('open','')};
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
dlS.querySelector('.grp').addEventListener('click',async e=>{const b=e.target.closest('.so');if(!b||b.disabled)return;const k=b.dataset.k,t=dlTarget(),msg=document.getElementById('dlMsg');
 dlS.querySelectorAll('.so').forEach(x=>x.disabled=true);msg.textContent='Menyiapkan…';
 try{const {blob,w,h}=await makeImg(cur,t.only);if(!blob)throw 0;
  if(k=='pdf')save(jpgToPdf(new Uint8Array(await toAB(blob)),w,h),t.name+'.pdf');
  else if(k=='share'){const f=new File([blob],t.name+'.jpg',{type:'image/jpeg'});try{await navigator.share({files:[f],title:'Jadwal jaga '+t.sub})}catch(err){if(err&&err.name=='AbortError'){msg.textContent='';dlS.querySelectorAll('.so').forEach(x=>x.disabled=false);return}throw err}}
  else save(blob,t.name+'.jpg');
  msg.textContent='Selesai.';setTimeout(dlClose,600)}
 catch(err){msg.textContent='Gagal menyiapkan file. Coba lagi.'}
 finally{dlS.querySelectorAll('.so').forEach(x=>x.disabled=false)}});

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
// Pilihan tampilan Harian/Mingguan/Bulanan sebagai menu tarik-turun
const vdd=document.getElementById('vdd'),vBtn=document.getElementById('vBtn');
const vSet=o=>{vdd.classList.toggle('open',o);vBtn.setAttribute('aria-expanded',String(o));if(o){const s=vw.querySelector('[aria-selected=true]');s&&s.focus({preventScroll:true})}};
vBtn.addEventListener('click',()=>vSet(!vdd.classList.contains('open')));
document.addEventListener('click',e=>{if(vdd.classList.contains('open')&&!vdd.contains(e.target))vSet(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&vdd.classList.contains('open')){vSet(false);vBtn.focus()}});
vw.addEventListener('keydown',e=>{if(e.key!='ArrowDown'&&e.key!='ArrowUp')return;e.preventDefault();const bs=[...vw.querySelectorAll('[data-v]')],i=bs.indexOf(document.activeElement);bs[(i+(e.key=='ArrowDown'?1:bs.length-1))%bs.length].focus()});
vw.addEventListener('click',e=>{if(e.target.closest('[data-v]'))vSet(false)});
vw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v==view)return;const O=['hari','minggu','bulan'],dir=O.indexOf(b.dataset.v)>O.indexOf(view)?'vin-r':'vin-l';view=b.dataset.v;window.__vin=dir;try{localStorage.setItem('jadwal-view',view)}catch(x){}render()});
render();
const pay=r=>{let p=r?.payload;if(typeof p=='string'){try{p=JSON.parse(p)}catch(e){}}if(!p&&r?.content){for(const c of r.content){if(c.type=='text'){try{p=JSON.parse(c.text);break}catch(e){}}}}return p?.content??p};
function useData(next){const hadTk=!!DATA.months[tk];DATA.months=next.months;if(!hadTk&&DATA.months[tk])cur=tk;DATA.phones=next.phones;const ks=keys();if(!DATA.months[cur])cur=DATA.months[tk]?tk:ks.at(-1);render()}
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
 // Tab bulan baru dibaca otomatis dari /api/tabs (fungsi Vercel). Bila tidak ada (mis. bukan di Vercel), pakai TABS di CONFIG.
 let list=TABS.slice();
 try{const j=JSON.parse(await get('/api/tabs',8000)||'null');if(j&&Array.isArray(j.tabs))for(const [n,gd] of j.tabs)if(n&&gd!=null&&!list.some(t=>String(t[1])==String(gd)))list.push([String(n),gd])}catch(e){}
 const res=await Promise.all(list.map(([ti,gid])=>get(`https://docs.google.com/spreadsheets/d/e/${PUB}/pub?gid=${gid}&single=true&output=csv`,15000).then(t=>[ti,t]).catch(()=>[ti,null])));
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
