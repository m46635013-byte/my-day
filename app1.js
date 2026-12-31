
(()=>{const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:d.get,set(v){v=String(v);if(this.__h===v)return;this.__h=v;d.set.call(this,v)},configurable:true})})();
const $=id=>document.getElementById(id);
let ready=false;
const DEFAULTS=()=>({cur:'NGN',m:[],h:[],t:[],f:{},lim:{},rec:[],inc:[],g:[],q:[],d:[],rem:[],cats:['Food','Transport','Bills','Health','Fun','Other'],acc:[{id:'a1',n:'Cash',o:0}],nw:{},ng:false});
function normalize(src){const s=Object.assign(DEFAULTS(),src&&typeof src==='object'?src:{});
 ['m','h','t','rec','inc','g','q','d','rem'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});
 ['f','lim'].forEach(k=>{if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={}});
 if(!Array.isArray(s.cats)||!s.cats.length)s.cats=DEFAULTS().cats;
 if(typeof s.cur!=='string')s.cur='NGN';
 s.ng=s.ng===true;
 if(!s.nw||typeof s.nw!=='object'||Array.isArray(s.nw))s.nw={};
 Object.keys(s.nw).forEach(k=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!Number.isFinite(Number(s.nw[k])))delete s.nw[k];else s.nw[k]=Number(s.nw[k])});
 if(!Array.isArray(s.acc)||!s.acc.length)s.acc=DEFAULTS().acc;
 s.acc=s.acc.filter(a=>a&&typeof a.id==='string'&&a.id).map(a=>({id:a.id,n:String(a.n||'Account').slice(0,24),o:Number(a.o)||0}));
 if(!s.acc.length)s.acc=DEFAULTS().acc;
 s.m.forEach(x=>{if(!s.acc.some(a=>a.id===x.ac))x.ac=s.acc[0].id;if(x.rc!==undefined&&!/^[a-z0-9]{6,24}$/.test(String(x.rc)))delete x.rc});return s}
const IS_NEW=(()=>{try{return localStorage.getItem('myday')===null&&!localStorage.getItem('myday-welcomed')}catch{return false}})();
let RECOVERED='';
function loadState(){let raw=null;try{raw=localStorage.getItem('myday')}catch{}
 try{return normalize(JSON.parse(raw||'{}'))}catch{}
 try{localStorage.setItem('myday-corrupt',raw)}catch{}
 try{const a=localStorage.getItem('myday-auto');if(a){const s=normalize(JSON.parse(a));RECOVERED='auto';return s}}catch{}
 RECOVERED='empty';return normalize({})}
const S=loadState();const RECOVERED0=RECOVERED;
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);
let MEMO={};
const TX=()=>MEMO.tx||(MEMO.tx=S.m.filter(x=>!x.x));
const vacc=id=>S.acc.some(a=>a.id===id)?id:S.acc[0].id;
const accName=id=>(S.acc.find(a=>a.id===id)||S.acc[0]).n;
function persist(){MEMO={};try{try{snapNW()}catch{}
 const str=JSON.stringify(S);
 try{const t=today();if(localStorage.getItem('myday-autod')!==t){const prev=localStorage.getItem('myday');if(prev&&prev.length<1.5e6&&!RECOVERED)localStorage.setItem('myday-auto',prev);localStorage.setItem('myday-autod',t)}}catch{}
 localStorage.setItem('myday',str);RECOVERED='';return true}
 catch{alert('Could not save. Browser storage may be full or blocked. Export a backup, then free some space.');return false}}
const save=()=>{persist();render()};
const lymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>lymd(new Date());
const CUR=['NGN','USD','EUR','GBP','GHS','KES','ZAR','INR','BRL','JPY','CNY','CAD','AUD'];
$('cur').innerHTML=CUR.map(c=>`<option ${c==S.cur?'selected':''}>${c}</option>`).join('');
$('cur').onchange=e=>{S.cur=e.target.value;save()};
let NF=null,NFC='';
const fmt=n=>{if(NFC!==S.cur||!NF){NFC=S.cur;NF=new Intl.NumberFormat(undefined,{style:'currency',currency:S.cur})}return NF.format(n)};
const SDF=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'});
const shortDate=s=>SDF.format(new Date(s+'T00:00'));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('madd').onclick=()=>{const a=parseFloat($('ma').value);if(!a)return;const f1=$('mrc').files[0],t={d:$('md').value||'Item',a:a*$('mt').value,t:today(),c:$('mt').value>0?'Income':$('mc').value,ac:vacc($('mac').value)};S.m.unshift(t);$('ma').value=$('md').value='';$('mrc').value='';save();if(f1)attach(t,f1)};
$('hadd').onclick=()=>{const v=$('hn').value.trim();if(v){S.h.push({n:v,days:[]});$('hn').value='';save()}};
$('tadd').onclick=()=>{const v=$('tn').value.trim();if(v){S.t.push({n:v,done:false});$('tn').value='';save()}};
function streak(days){let s=0,d=new Date();if(!days.includes(lymd(d)))d.setDate(d.getDate()-1);
 while(days.includes(lymd(d))){s++;d.setDate(d.getDate()-1)}return s}
function renderMoney(){
 const inc=TX().filter(x=>x.a>0).reduce((a,x)=>a+x.a,0),exp=TX().filter(x=>x.a<0).reduce((a,x)=>a+x.a,0);
 $('bal').textContent=fmt(S.acc.reduce((a,c)=>a+c.o,0)+inc+exp);$('sum').textContent=`In ${fmt(inc)} · Out ${fmt(-exp)}`;
 $('ml').innerHTML=S.m.slice(0,8).map((x,i)=>`<li><span>${esc(x.d)} <span class="mut">${x.r?'🔁 ':''}${x.c||''}${S.acc.length>1?' · '+esc(accName(x.ac)):''} · ${x.t}</span></span><span><b class="${x.a>0?'inc':'exp'}">${fmt(x.a)}</b><button class="x" onclick="delTx(${i})">✕</button></span></li>`).join('');
 $('hl').innerHTML=S.h.map((h,i)=>{const on=h.days.includes(today());return `<li><span><input type="checkbox" ${on?'checked':''} onchange="tog(${i})"> ${esc(h.n)}</span><span><span class="streak">🔥 ${streak(h.days)}</span><button class="x" onclick="S.h.splice(${i},1);save()">✕</button></span></li>`}).join('');
 $('tl').innerHTML=S.t.map((t,i)=>`<li><span style="${t.done?'text-decoration:line-through;opacity:.5':''}"><input type="checkbox" ${t.done?'checked':''} onchange="S.t[${i}].done=this.checked;save()"> ${esc(t.n)}</span><button class="x" onclick="S.t.splice(${i},1);save()">✕</button></li>`).join('');
 $('fc').textContent=`Focus sessions today: ${S.f[today()]||0}`}
function tog(i){const d=S.h[i].days,t=today(),k=d.indexOf(t);k<0?d.push(t):d.splice(k,1);save()}
let left=1500,iv=null;const show=()=>$('tm').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
$('ts').onclick=()=>{if(iv){clearInterval(iv);iv=null;$('ts').textContent='Start';return}
 if(left<=0||$('mins').dataset.set!=='1'&&left===1500)left=Math.max(1,+$('mins').value||25)*60;show();$('ts').textContent='Pause';
 iv=setInterval(()=>{left--;show();if(left<=0){clearInterval(iv);iv=null;$('ts').textContent='Start';S.f[today()]=(S.f[today()]||0)+1;save();alert('Focus session done!')}},1000)};
$('tr').onclick=()=>{clearInterval(iv);iv=null;left=(+$('mins').value||25)*60;show();$('ts').textContent='Start'};
const COL=['#0d9466','#e8833a','#3b82c4','#d64545','#8e5bd6','#14a3b8','#999'];
$('rng').onchange=()=>render();
function rangeFn(){const r=$('rng').value,ym=today().slice(0,7),n=new Date();return r=='month'?x=>x.t.slice(0,7)==ym:r=='week'?x=>(n-new Date(x.t))/864e5<=7:()=>true}
function chart(){const c=$('ch'),g=c.getContext('2d');g.clearRect(0,0,320,320);
 const L=TX().filter(rangeFn()),ex=L.filter(x=>x.a<0),tot=ex.reduce((a,x)=>a-x.a,0),inc=L.filter(x=>x.a>0).reduce((a,x)=>a+x.a,0);
 const by={};ex.forEach(x=>by[x.c||'Other']=(by[x.c||'Other']||0)-x.a);
 const ent=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const dark=document.documentElement.dataset.theme==='dark';
 if(!tot){g.fillStyle='#8a94a0';g.font='14px system-ui';g.textAlign='center';g.fillText('No expenses in this period',160,160)}
 else{let a=-Math.PI/2;ent.forEach(([k,v],i)=>{const s=v/tot*2*Math.PI;g.beginPath();g.moveTo(160,160);g.arc(160,160,150,a,a+s);g.fillStyle=COL[i%COL.length];g.fill();a+=s});
  g.beginPath();g.arc(160,160,85,0,7);g.fillStyle=dark?'#1a212b':'#fff';g.fill();
  g.fillStyle=dark?'#e8edf3':'#1d2733';g.textAlign='center';g.font='bold 15px system-ui';g.fillText(fmt(tot),160,162);g.font='12px system-ui';g.fillText('spent',160,182)}
 $('lg').innerHTML=ent.map(([k,v],i)=>`<div><span style="color:${COL[i%COL.length]}">●</span> ${k}: ${fmt(v)} (${Math.round(v/tot*100)}%)</div>`).join('');
 const mx=Math.max(inc,tot,1);
 $('bars').innerHTML=[['Income',inc,'#1e9e5a'],['Spent',tot,'#d64545']].map(([n,v,col])=>`<div style="margin-top:8px" class="mut">${n}: ${fmt(v)}<div style="height:10px;border-radius:5px;background:${col};width:${v/mx*100}%"></div></div>`).join('')+(inc?`<div class="mut" style="margin-top:8px">Savings rate: ${Math.round((inc-tot)/inc*100)}%</div>`:'')}

$('lset').onclick=()=>{const v=parseFloat($('la').value);if(v>0)S.lim[$('lc').value]=v;else delete S.lim[$('lc').value];$('la').value='';save()};
function limits(){const ms=today().slice(0,7),sp={};
 TX().filter(x=>x.a<0&&x.t.slice(0,7)==ms).forEach(x=>sp[x.c||'Other']=(sp[x.c||'Other']||0)-x.a);
 const w=[];const rows=Object.entries(S.lim).map(([k,l])=>{const s=sp[k]||0,p=s/l*100;
  const col=p>=100?'#d64545':p>=80?'#e8a33a':'#1e9e5a';
  if(p>=100)w.push(`<b>${k}</b> is over budget by ${fmt(s-l)}.`);else if(p>=80)w.push(`<b>${k}</b> is at ${Math.round(p)}% of its limit (${fmt(l-s)} left).`);
  return `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><span>${k}</span><span class="mut">${fmt(s)} / ${fmt(l)} <button class="x" onclick="delete S.lim['${k}'];save()">✕</button></span></div><div style="height:10px;border-radius:5px;background:#8882"><div style="height:10px;border-radius:5px;background:${col};width:${Math.min(p,100)}%"></div></div></div>`});
 $('ll').innerHTML=rows.join('')||'<div class="mut">No limits yet. Pick a category and set one.</div>';
 $('wn').innerHTML=w.map(t=>`<div style="background:#e8a33a22;border-left:4px solid #e8a33a;padding:8px;border-radius:6px;margin-bottom:8px">⚠️ ${t}</div>`).join('')}

function pad(n){return String(n).padStart(2,'0')}
function processRec(){const n=new Date(),cy=n.getFullYear(),cm=n.getMonth(),cd=n.getDate();let ch=false;
 S.rec.forEach(r=>{let [y,m]=r.last.split('-').map(Number);m--;
  while(true){m++;if(m>11){m=0;y++}if(y>cy||(y==cy&&m>cm))break;
   const dim=new Date(y,m+1,0).getDate(),d=Math.min(r.day,dim);
   if(y==cy&&m==cm&&d>cd)break;
   S.m.unshift({d:r.d,a:-r.a,t:`${y}-${pad(m+1)}-${pad(d)}`,c:r.c,r:1,ac:vacc(r.ac)});r.last=`${y}-${pad(m+1)}`;ch=true}});
 if(ch)S.m.sort((a,b)=>b.t.localeCompare(a.t));return ch}
$('radd').onclick=()=>{const a=parseFloat($('ra').value),day=Math.min(31,Math.max(1,parseInt($('rday').value)||1));if(!a||a<=0)return;
 const n=new Date(),ym=`${n.getFullYear()}-${pad(n.getMonth()+1)}`,pm=new Date(n.getFullYear(),n.getMonth()-1,1);
 S.rec.push({d:$('rd').value||'Recurring',a,c:$('rc').value,ac:vacc($('rac').value),day,last:`${pm.getFullYear()}-${pad(pm.getMonth()+1)}`});
 $('rd').value=$('ra').value='';processRec();save()};
function renderRecurring(){
 $('rl').innerHTML=S.rec.map((r,i)=>`<li><span>${esc(r.d)} <span class="mut">${r.c} · day ${r.day}</span></span><span><b class="exp">${fmt(r.a)}</b><button class="x" onclick="S.rec.splice(${i},1);save()">✕</button></span></li>`).join('')||'<li class="mut">None yet</li>'}
if(processRec())persist();

function processInc(){const n=new Date(),cy=n.getFullYear(),cm=n.getMonth(),cd=n.getDate();let ch=false;
 S.inc.filter(r=>r.k=='m').forEach(r=>{let [y,m]=r.last.split('-').map(Number);m--;
  while(true){m++;if(m>11){m=0;y++}if(y>cy||(y==cy&&m>cm))break;
   const dim=new Date(y,m+1,0).getDate(),d=Math.min(r.day,dim);
   if(y==cy&&m==cm&&d>cd)break;
   S.m.unshift({d:r.d,a:r.a,t:`${y}-${pad(m+1)}-${pad(d)}`,c:'Income',r:1,s:r.d,ac:vacc(r.ac)});r.last=`${y}-${pad(m+1)}`;ch=true}});
 if(ch)S.m.sort((a,b)=>b.t.localeCompare(a.t));return ch}
$('iadd').onclick=()=>{const a=parseFloat($('iamt').value),day=Math.min(31,Math.max(1,parseInt($('iday').value)||1));if(!a||a<=0)return;
 const n=new Date(),pm=new Date(n.getFullYear(),n.getMonth()-1,1);
 S.inc.push({d:$('in').value||'Salary',a,day,k:$('ik').value,ac:vacc($('iac').value),last:`${pm.getFullYear()}-${pad(pm.getMonth()+1)}`});
 $('in').value=$('iamt').value='';processInc();save()};
function renderIncome(){
 const ms=today().slice(0,7),exp=S.inc.reduce((a,r)=>a+r.a,0);
 const got=TX().filter(x=>x.a>0&&x.t.slice(0,7)==ms).reduce((a,x)=>a+x.a,0);
 $('ie').textContent=fmt(exp);$('ir').textContent=`Received so far: ${fmt(got)}`+(exp?` (${Math.round(got/exp*100)}%)`:'');
 $('ib').style.width=Math.min(100,exp?got/exp*100:0)+'%';
 $('il').innerHTML=S.inc.map((r,i)=>{const rc=TX().filter(x=>x.a>0&&x.t.slice(0,7)==ms&&(x.s==r.d||x.d==r.d)).reduce((a,x)=>a+x.a,0);
  return `<li><span>${esc(r.d)} <span class="mut">${r.k=='m'?'monthly · day '+r.day:'one-off'} · got ${fmt(rc)}</span></span><span><b class="inc">${fmt(r.a)}</b><button class="x" onclick="S.inc.splice(${i},1);save()">✕</button></span></li>`}).join('')||'<li class="mut">None yet</li>'}
if(processInc())persist();

$('gadd').onclick=()=>{const t=parseFloat($('gt').value);if(!t||t<=0)return;
 S.g.push({n:$('gn').value||'Goal',t,s:0,due:$('gd').value||'',h:[]});$('gn').value=$('gt').value=$('gd').value='';save()};
function gdep(i){const el=document.getElementById('gi'+i),v=parseFloat(el.value);if(!v)return;
 const g=S.g[i];g.s=Math.max(0,g.s+v);g.h.push({a:v,t:today()});save()}
function renderGoals(){
 $('gl').innerHTML=S.g.map((g,i)=>{const p=Math.min(100,g.s/g.t*100),done=g.s>=g.t,col=done?'#1e9e5a':'#0d9466';
  let note='';if(done)note='🎉 Goal reached!';else if(g.due){const days=Math.ceil((new Date(g.due)-new Date(today()))/864e5);
   if(days<0)note=`Past due by ${-days} day(s). ${fmt(g.t-g.s)} short.`;
   else{const mo=Math.max(1,days/30.4);note=`${days} days left · save about ${fmt((g.t-g.s)/mo)}/month`}}
  else note=`${fmt(g.t-g.s)} to go`;
  return `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between"><b>${esc(g.n)}</b><span><span class="mut">${Math.round(p)}%</span><button class="x" onclick="S.g.splice(${i},1);save()">✕</button></span></div>
  <div style="height:12px;border-radius:6px;background:#8882;margin:6px 0"><div style="height:12px;border-radius:6px;background:${col};width:${p}%;transition:width .3s"></div></div>
  <div class="mut">${fmt(g.s)} of ${fmt(g.t)} · ${note}</div>
  <div class="row" style="margin-top:6px"><input id="gi${i}" type="number" placeholder="Add or subtract"><button onclick="gdep(${i})">Update</button></div></div>`}).join('')||'<div class="mut">No goals yet. Add one above.</div>'}
const themeMedia=matchMedia('(prefers-color-scheme:dark)');
let themeOverride;try{themeOverride=localStorage.getItem('myday-theme')}catch{}
function setTheme(value){document.documentElement.dataset.theme=value;$('theme').setAttribute('aria-pressed',String(value==='dark'));$('theme').textContent=value==='dark'?'☀ Light':'☾ Dark';if(ready)render()}
$('theme').onclick=()=>{themeOverride=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('myday-theme',themeOverride)}catch{};setTheme(themeOverride)};
themeMedia.addEventListener('change',e=>{if(!['dark','light'].includes(themeOverride))setTheme(e.matches?'dark':'light')});
setTheme(document.documentElement.dataset.theme);

let logN=15;
function logList(){const q=$('lq').value.trim().toLowerCase(),t=$('lt').value,r=$('lm').value,n=new Date(),ym=today().slice(0,7);
 const ac=$('lacc').value;
 return S.m.filter(x=>{if(ac&&x.ac!==ac)return false;if(t=='in'&&(x.a<=0||x.x))return false;if(t=='out'&&(x.a>=0||x.x))return false;
  if(r=='month'&&x.t.slice(0,7)!=ym)return false;if(r=='week'&&(n-new Date(x.t))/864e5>7)return false;
  return !q||(x.d+' '+(x.c||'')).toLowerCase().includes(q)})}
['lq','lt','lm','lacc'].forEach(id=>$(id).addEventListener('input',()=>{logN=15;renderLog()}));
$('lmore').onclick=()=>{logN+=15;renderLog()};
$('lcsv').onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const rows=[['Date','Description','Category','Account','Amount','Currency','Receipt'],...logList().map(x=>[x.t,x.d,x.c||'',accName(x.ac),x.a,S.cur,x.rc?'yes':''])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));
 a.download='my-day-transactions.csv';a.click();URL.revokeObjectURL(a.href)};
function renderLog(){const L=logList(),inc=L.filter(x=>x.a>0&&!x.x).reduce((a,x)=>a+x.a,0),out=L.filter(x=>x.a<0&&!x.x).reduce((a,x)=>a-x.a,0);
 $('ls').textContent=`${L.length} transaction${L.length==1?'':'s'} · In ${fmt(inc)} · Out ${fmt(out)}`;
 $('lg2').innerHTML=L.slice(0,logN).map(x=>`<li><span>${esc(x.d)} <span class="mut">${x.r?'🔁 ':''}${esc(x.c||'')}${S.acc.length>1?' · '+esc(accName(x.ac)):''} · ${x.t}</span></span><span><b class="${x.a>0?'inc':'exp'}">${fmt(x.a)}</b><button class="x" aria-label="Edit" onclick="editTx(${S.m.indexOf(x)})"${x.x?' hidden':''}>✎</button><button class="x" aria-label="${x.rc?'View receipt':'Add receipt photo'}" onclick="rcpt(${S.m.indexOf(x)})"${x.x?' hidden':''}>${x.rc?'🧾':'📎'}</button><button class="x" onclick="delTx(${S.m.indexOf(x)})">✕</button></span></li>`).join('')||'<li class="mut">No matching transactions</li>';
$('lmore').style.display=L.length>logN?'':'none'}

$('tv').onchange=()=>trends();
const dk=()=>({tx:document.documentElement.dataset.theme==='dark'?'#e8edf3':'#1d2733',mu:'#8a94a0',gr:'#8884'});
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(1)+'M':Math.abs(n)>=1e3?(n/1e3).toFixed(1)+'k':String(Math.round(n));
function bars(g,labels,series,cols,W,H){const c=dk(),L=46,B=H-30,T=14,R=W-10,mx=Math.max(1,...series.flat());
 g.font='12px system-ui';g.textAlign='right';g.fillStyle=c.mu;g.strokeStyle=c.gr;
 for(let i=0;i<=4;i++){const y=B-(B-T)*i/4;g.beginPath();g.moveTo(L,y);g.lineTo(R,y);g.stroke();g.fillText(short(mx*i/4),L-6,y+4)}
 const gw=(R-L)/labels.length,bw=Math.max(2,Math.min(34,gw*.8/series.length));
 labels.forEach((lb,i)=>{series.forEach((s,k)=>{const hh=(B-T)*s[i]/mx,x=L+gw*i+(gw-bw*series.length)/2+bw*k;g.fillStyle=cols[k];g.fillRect(x,B-hh,bw-1,hh)});
  if(labels.length<=12||i%5==0){g.fillStyle=c.mu;g.textAlign='center';g.fillText(lb,L+gw*(i+.5),H-10)}})}
function trends(){const cv=$('tc'),g=cv.getContext('2d'),W=640,H=360;g.clearRect(0,0,W,H);const v=$('tv').value,n=new Date();let note='';
 const key=d=>lymd(d);
 if(v=='daily'){const days=[],sp={};for(let i=29;i>=0;i--){const d=new Date(n);d.setDate(d.getDate()-i);days.push(key(d))}
  TX().filter(x=>x.a<0).forEach(x=>sp[x.t]=(sp[x.t]||0)-x.a);const s=days.map(d=>sp[d]||0),tot=s.reduce((a,b)=>a+b,0);
  bars(g,days.map(d=>d.slice(8)),[s],['#d64545'],W,H);note=`Total: ${fmt(tot)} · Average per day: ${fmt(tot/30)} · Highest day: ${fmt(Math.max(...s))}`}
 else if(v=='monthly'){const ms=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1);ms.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
  const inc=ms.map(()=>0),out=ms.map(()=>0);TX().forEach(x=>{const i=ms.indexOf(x.t.slice(0,7));if(i>=0){if(x.a>0)inc[i]+=x.a;else out[i]-=x.a}});
  bars(g,ms.map(m=>new Date(m+'-01T00:00').toLocaleString(undefined,{month:'short'})),[inc,out],['#1e9e5a','#d64545'],W,H);
  note='<span style="color:#1e9e5a">■</span> Income  <span style="color:#d64545">■</span> Spending'}
 else{const sp=[0,0,0,0,0,0,0],ct=[0,0,0,0,0,0,0];TX().filter(x=>x.a<0).forEach(x=>{const d=new Date(x.t+'T00:00').getDay();sp[d]-=x.a});
  const names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];bars(g,names,[sp],['#0d9466'],W,H);const i=sp.indexOf(Math.max(...sp));note=sp[i]?`You spend the most on ${names[i]} (${fmt(sp[i])} in total).`:'No expenses yet.'}
 $('tn2').innerHTML=note}


let editing=null;
function editTx(i){const x=S.m[i];if(!x)return;if(x.c&&!S.cats.includes(x.c)&&x.c!=='Income'&&!Array.from($('e4').options).some(o=>o.value===x.c)){const o=document.createElement('option');o.textContent=x.c;$('e4').appendChild(o)}editing=x;$('e1').value=x.d;$('e2').value=Math.abs(x.a);$('e3').value=x.a>0?1:-1;$('e4').value=x.c||(x.a>0?'Income':'Other');$('e5').value=x.t;$('e6').value=vacc(x.ac);$('ed').showModal()}
$('ecn').onclick=()=>$('ed').close();
$('edf').addEventListener('submit',e=>{const a=parseFloat($('e2').value);if(!editing||!a||a<=0||!$('e5').value){e.preventDefault();return}
 const s=parseInt($('e3').value);editing.d=$('e1').value||'Item';editing.a=a*s;editing.c=s>0?'Income':($('e4').value=='Income'?'Other':$('e4').value);editing.t=$('e5').value;editing.ac=vacc($('e6').value);delete editing.r;editing=null;S.m.sort((p,q)=>q.t.localeCompare(p.t));save()});
$('bx').onclick=async()=>{const rec={};for(const x of S.m){if(!x.rc)continue;try{const bl=await RDB.get(x.rc);if(bl)rec[x.rc]=await blobURL(bl)}catch{}}
 const b=new Blob([JSON.stringify({app:'my-day',v:2,saved:new Date().toISOString(),data:S,receipts:rec},null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-day-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);
 try{localStorage.setItem('myday-lastbackup',new Date().toISOString())}catch{};bnote()};
$('bi').onclick=()=>$('bf').click();
$('bf').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
 try{const j=JSON.parse(await file.text()),d=j&&j.app==='my-day'?j.data:null;
  if(!d||!Array.isArray(d.m))throw 0;
  if(!confirm(`Replace your current data with this backup (${d.m.length} transactions)?`))return;
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,normalize(d));
  let okIds=new Set();try{okIds=await restoreReceipts(j.receipts,new Set(S.m.filter(x=>x.rc).map(x=>x.rc)))}catch{}
  S.m.forEach(x=>{if(x.rc&&!okIds.has(x.rc))delete x.rc});
  $('cur').value=S.cur;save();$('bn').textContent='Backup restored.'}catch{alert('That file is not a valid My Day backup.')}};

