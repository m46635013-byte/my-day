function bnote(){let t;try{t=localStorage.getItem('myday-lastbackup')}catch{};$('bn').textContent=t?'Last backup: '+new Date(t).toLocaleString():'No backup saved yet.'}
bnote();
let dp=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('inst').hidden=false});
$('inst').onclick=async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;$('inst').hidden=true};
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)$('upd').hidden=false});
 navigator.serviceWorker.register('sw.js').catch(()=>{})}

let qtm;
function qmsg(t){$('qt').textContent=t;clearTimeout(qtm);qtm=setTimeout(()=>$('qt').textContent='',2500)}
$('qadd').onclick=()=>{const a=parseFloat($('qa').value),n=$('qn').value.trim();if(!a||a<=0||!n){qmsg('Enter a name and an amount.');return}
 const s=parseInt($('qk').value);S.q.push({d:n,a,s,c:s>0?'Income':$('qc').value,ac:vacc($('qac').value)});$('qn').value=$('qa').value='';save()};
function qpost(i){const q=S.q[i];if(!q)return;S.m.unshift({d:q.d,a:q.a*q.s,t:today(),c:q.c,ac:vacc(q.ac)});save();qmsg(`Added ${q.d}: ${fmt(q.a*q.s)}`)}
function renderQuick(){
 $('qb').innerHTML=S.q.map((q,i)=>`<button type="button" onclick="qpost(${i})" style="background:${q.s>0?'var(--ok)':'var(--ac)'}">${q.s>0?'+':'-'} ${esc(q.d)} · ${fmt(q.a)}</button>`).join('')||'<span class="mut">No shortcuts yet. Open "Manage shortcuts" to add one.</span>';
 $('ql').innerHTML=S.q.map((q,i)=>`<li><span>${esc(q.d)} <span class="mut">${esc(q.c)}</span></span><span><b class="${q.s>0?'inc':'exp'}">${fmt(q.a)}</b><button class="x" aria-label="Delete shortcut" onclick="S.q.splice(${i},1);save()">✕</button></span></li>`).join('')}

function fillCats(){['mc','rc','lc','e4','qc'].forEach(id=>{const el=$(id);if(!el)return;const v=el.value,list=id=='e4'?[...S.cats,'Income']:S.cats;
 el.innerHTML=list.map(c=>`<option>${c}</option>`).join('');if(list.includes(v))el.value=v})}
function cmsg(t){$('cm').textContent=t}
$('cadd').onclick=()=>{const n=$('cn').value.trim().replace(/\s+/g,' ');
 if(!/^[\p{L}\p{N} &-]{1,20}$/u.test(n)){cmsg('Use 1-20 letters, numbers, spaces, & or -.');return}
 if(n.toLowerCase()==='income'||S.cats.some(c=>c.toLowerCase()===n.toLowerCase())){cmsg('That category already exists.');return}
 S.cats.push(n);$('cn').value='';cmsg('Added '+n+'.');save()};
function cdel(i){const c=S.cats[i];if(!c||c==='Other')return;S.cats.splice(i,1);save();cmsg('Removed '+c+'.')}
function renderCategories(){
 $('cl').innerHTML=S.cats.map((c,i)=>`<span class="streak" style="padding:4px 10px">${esc(c)}${c==='Other'?'':` <button class="x" style="padding:0 0 0 6px" aria-label="Remove ${esc(c)}" onclick="cdel(${i})">✕</button>`}</span>`).join('')}

$('dadd').onclick=()=>{const a=parseFloat($('da').value),p=$('dp').value.trim();if(!a||a<=0||!p)return;
 S.d.push({p,a,s:parseInt($('dk').value),due:$('dd').value||'',paid:0,t:today()});$('dp').value=$('da').value=$('dd').value='';save()};
function dpay(i){const el=document.getElementById('dy'+i),v=parseFloat(el.value),d=S.d[i];if(!d||!v||v<=0)return;
 const amt=Math.min(v,d.a-d.paid);if(amt<=0)return;d.paid+=amt;
 if($('dlog').checked)S.m.unshift({d:(d.s>0?'Repayment from ':'Repaid ')+d.p,a:d.s>0?amt:-amt,t:today(),c:d.s>0?'Income':'Other',ac:vacc($('dac').value)});save()}
function ddays(d){return d.due?Math.ceil((new Date(d.due+'T00:00')-new Date(today()+'T00:00'))/864e5):null}
function renderDebts(){
 const open=S.d.filter(d=>d.paid<d.a),rem=d=>d.a-d.paid;
 const to=open.filter(d=>d.s>0).reduce((a,d)=>a+rem(d),0),ow=open.filter(d=>d.s<0).reduce((a,d)=>a+rem(d),0);
 $('d1').textContent=fmt(to);$('d2').textContent=fmt(ow);$('d3').textContent=fmt(to-ow);
 $('dw').innerHTML=open.map(d=>({d,n:ddays(d)})).filter(o=>o.n!==null&&o.n<=3).map(({d,n})=>`<div style="background:${n<0?'#d6454522':'#e8a33a22'};border-left:4px solid ${n<0?'#d64545':'#e8a33a'};padding:8px;border-radius:6px;margin:8px 0">${n<0?'⚠️ Overdue by '+(-n)+' day(s)':n==0?'⏰ Due today':'⏰ Due in '+n+' day(s)'}: ${esc(d.p)} (${d.s>0?'owes you':'you owe'} ${fmt(rem(d))})</div>`).join('');
 $('dl').innerHTML=S.d.map((d,i)=>{const p=Math.min(100,d.paid/d.a*100),done=d.paid>=d.a,n=ddays(d);
  const due=done?'✅ Settled':d.due?(n<0?`Overdue by ${-n} day(s)`:n==0?'Due today':`Due ${d.due} (${n} days)`):'No due date';
  return `<div style="margin:12px 0;padding-top:8px;border-top:1px solid #8883"><div style="display:flex;justify-content:space-between"><b>${esc(d.p)}</b><span><span class="${d.s>0?'inc':'exp'}">${d.s>0?'owes you':'you owe'} ${fmt(rem(d))}</span><button class="x" aria-label="Delete" onclick="S.d.splice(${i},1);save()">✕</button></span></div>
  <div style="height:10px;border-radius:5px;background:#8882;margin:6px 0"><div style="height:10px;border-radius:5px;background:${done?'#1e9e5a':d.s>0?'#0d9466':'#e8833a'};width:${p}%"></div></div>
  <div class="mut">${fmt(d.paid)} of ${fmt(d.a)} paid · ${due}</div>
  ${done?'':`<div class="row" style="margin-top:6px"><input id="dy${i}" type="number" min="0" step="any" placeholder="Payment amount"><button type="button" onclick="dpay(${i})">Record</button></div>`}</div>`}).join('')||'<div class="mut">No debts or loans yet.</div>'}

$('crn').onclick=()=>{const from=$('cr').value,to=$('cnn').value.trim().replace(/\s+/g,' ');
 if(!from||from==='Other'){cmsg('"Other" can\'t be renamed or merged.');return}
 if(!/^[\p{L}\p{N} &-]{1,20}$/u.test(to)){cmsg('Use 1-20 letters, numbers, spaces, & or -.');return}
 if(to.toLowerCase()==='income'){cmsg('"Income" is reserved.');return}
 const ex=S.cats.find(c=>c.toLowerCase()===to.toLowerCase()),target=ex||to;
 if(target===from){cmsg('Pick a different name.');return}
 if(ex&&!confirm(`Merge "${from}" into "${ex}"? Past transactions, limits and shortcuts will move to "${ex}".`))return;
 const rn=o=>{if(o&&o.c===from)o.c=target};
 S.m.forEach(rn);(S.rec||[]).forEach(rn);(S.q||[]).forEach(rn);
 if(S.lim&&from in S.lim){S.lim[target]=(S.lim[target]||0)+S.lim[from];delete S.lim[from]}
 const i=S.cats.indexOf(from);if(ex)S.cats.splice(i,1);else S.cats[i]=target;
 $('cnn').value='';save();cmsg(ex?`Merged ${from} into ${target}.`:`Renamed ${from} to ${target}.`)};
function renderCatPicker(){const v=$('cr').value;
 $('cr').innerHTML=S.cats.filter(c=>c!=='Other').map(c=>`<option>${esc(c)}</option>`).join('');if(S.cats.includes(v))$('cr').value=v}

const PK='myday-pin';
const getPin=()=>{try{return JSON.parse(localStorage.getItem(PK)||'null')}catch{return null}};
async function hashPin(pin,salt){const d=new TextEncoder().encode(salt+':'+pin);
 if(crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',d);return 's'+[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 let a=2166136261;for(const c of d){a^=c;a=Math.imul(a,16777619)>>>0}return 'f'+a.toString(16)}
const okPin=async p=>{const s=getPin();return !!s&&(await hashPin(p,s.salt))===s.hash};
let fails=0,until=0;
function lockUI(){const s=getPin();
 $('pst').textContent=s?'PIN lock is on.':'PIN lock is off.'}
function lockNow(){if(!getPin())return;$('lk').hidden=false;document.documentElement.dataset.locked='1';$('lkp').value='';$('lke').textContent='';setTimeout(()=>$('lkp').focus(),50)}
function unlock(){$('lk').hidden=true;document.documentElement.dataset.locked='';fails=0}
$('lkf').addEventListener('submit',async e=>{e.preventDefault();const now=Date.now();
 if(now<until){$('lke').textContent=`Too many tries. Wait ${Math.ceil((until-now)/1000)}s.`;return}
 if(await okPin($('lkp').value)){unlock();render()}else{fails++;$('lkp').value='';$('lke').textContent='Wrong PIN.';if(fails>=5){until=Date.now()+30000;fails=0;$('lke').textContent='Too many tries. Wait 30s.'}}});
const pmsg=t=>$('pm').textContent=t;
$('pset').onclick=async()=>{const n=$('pn').value,c=$('pc').value;
 if(!/^\d{4,8}$/.test(n)){pmsg('PIN must be 4-8 digits.');return}
 if(n!==c){pmsg('The two PINs do not match.');return}
 if(getPin()&&!(await okPin($('po').value))){pmsg('Current PIN is wrong.');return}
 const salt=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
 localStorage.setItem(PK,JSON.stringify({salt,hash:await hashPin(n,salt)}));$('pn').value=$('pc').value=$('po').value='';lockUI();pmsg('PIN saved.')};
$('prm').onclick=async()=>{if(!getPin()){pmsg('No PIN is set.');return}
 if(!(await okPin($('po').value))){pmsg('Current PIN is wrong.');return}
 localStorage.removeItem(PK);$('po').value='';lockUI();pmsg('PIN removed.')};
$('plk').onclick=()=>{if(!getPin()){pmsg('Set a PIN first.');return}lockNow()};
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>30000)lockNow()});
lockUI();if(getPin())lockNow();

const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
function nextMonthly(day,from){const n=new Date(from+'T00:00');for(let k=0;k<2;k++){const dm=new Date(n.getFullYear(),n.getMonth()+k+1,0).getDate(),d=new Date(n.getFullYear(),n.getMonth()+k,Math.min(day,dm));if(ymd(d)>=from)return ymd(d)}}
function upcoming(win){const t=today(),out=[];
 S.rem.forEach((r,i)=>{const d=r.rep=='m'?nextMonthly(+r.date.slice(8),t):(r.date>=t?r.date:null);if(d)out.push({d,l:'🔔 '+r.n})});
 (S.rec||[]).forEach(r=>{const d=nextMonthly(r.day,t);if(d>t)out.push({d,l:`💸 ${r.d} (${fmt(r.a)})`})});
 (S.inc||[]).filter(r=>r.k=='m').forEach(r=>{const d=nextMonthly(r.day,t);if(d>t)out.push({d,l:`💰 ${r.d} expected (${fmt(r.a)})`})});
 (S.d||[]).filter(x=>x.due&&x.paid<x.a&&x.due>=t).forEach(x=>out.push({d:x.due,l:`🤝 ${x.s>0?x.p+' owes you':'You owe '+x.p} ${fmt(x.a-x.paid)}`}));
 const lim=ymd(new Date(Date.now()+win*864e5));return out.filter(o=>o.d<=lim).sort((a,b)=>a.d.localeCompare(b.d))}
const dl=d=>{const n=Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5);return n==0?'Today':n==1?'Tomorrow':`In ${n} days`}
$('radd2').onclick=()=>{const n=$('rn').value.trim(),d=$('rdt').value;if(!n||!d){$('rmsg').textContent='Enter what to remember and a date.';return}
 S.rem.push({n,date:d,rep:$('rrp').value});$('rn').value=$('rdt').value='';$('rmsg').textContent='';save()};
function notifyDue(){if(typeof Notification==='undefined'||Notification.permission!=='granted')return;let seen;try{seen=JSON.parse(localStorage.getItem('myday-notified')||'{}')}catch{seen={}}
 const t=today();Object.keys(seen).forEach(k=>{if(seen[k]!==t)delete seen[k]});
 upcoming(1).forEach(o=>{const k=o.d+'|'+o.l;if(seen[k]!==t){seen[k]=t;try{new Notification('My Day · '+dl(o.d),{body:o.l.replace(/^\S+\s/,'')})}catch{}}});
 try{localStorage.setItem('myday-notified',JSON.stringify(seen))}catch{}}
$('rnot').onclick=async()=>{if(typeof Notification==='undefined'){$('rmsg').textContent='This browser does not support notifications.';return}
 const p=await Notification.requestPermission();$('rmsg').textContent=p==='granted'?'Notifications are on while My Day is open.':'Notifications were not allowed.';notifyDue()};
setInterval(notifyDue,3600000);
function renderReminders(){const u=upcoming(7);
 $('ru').innerHTML=u.length?`<div class="mut">Next 7 days</div><ul>`+u.map(o=>`<li><span>${esc(o.l)}</span><span class="mut">${dl(o.d)} · ${o.d}</span></li>`).join('')+'</ul>':'<div class="mut" style="margin-bottom:8px">Nothing due in the next 7 days.</div>';
 $('rcl').innerHTML=S.rem.map((r,i)=>`<div class="mut" style="display:flex;justify-content:space-between;margin-top:6px"><span>${esc(r.n)} · ${r.date}${r.rep=='m'?' · monthly':''}</span><button class="x" aria-label="Delete reminder" onclick="S.rem.splice(${i},1);save()">✕</button></div>`).join('')}
$('rpm').value=today().slice(0,7);
const hh=s=>esc(String(s));
$('rpo').onclick=()=>{const m=$('rpm').value||today().slice(0,7),L=TX().filter(x=>x.t.slice(0,7)==m);
 const inc=L.filter(x=>x.a>0).reduce((a,x)=>a+x.a,0),out=L.filter(x=>x.a<0).reduce((a,x)=>a-x.a,0),net=inc-out;
 const by={};L.filter(x=>x.a<0).forEach(x=>{const c=x.c||'Other';by[c]=(by[c]||0)-x.a});const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const src={};L.filter(x=>x.a>0).forEach(x=>{const s=x.s||x.d;src[s]=(src[s]||0)+x.a});
 const top=L.filter(x=>x.a<0).sort((a,b)=>a.a-b.a).slice(0,5);
 const name=new Date(m+'-01T00:00').toLocaleString(undefined,{month:'long',year:'numeric'});
 const rows=(arr,f)=>arr.length?arr.map(f).join(''):'<tr><td colspan="4">None</td></tr>';
 const sr=inc?Math.round(net/inc*100)+'%':'n/a';
 $('rptwrap').innerHTML=`<div class="noprint" style="display:flex;gap:8px;justify-content:flex-end"><button type="button" id="rpp">Print / Save as PDF</button><button type="button" class="g" id="rpx" style="color:#111">Close</button></div>
 <h1>My Day report: ${hh(name)}</h1><div style="color:#555">Currency: ${hh(S.cur)} · Created ${today()}</div>
 <div class="rk"><div>Income<br><b>${fmt(inc)}</b></div><div>Spent<br><b>${fmt(out)}</b></div><div>Net<br><b>${fmt(net)}</b></div><div>Savings rate<br><b>${sr}</b></div></div>
 <h3>Spending by category</h3><table><tr><th>Category</th><th class="n">Amount</th><th class="n">Share</th><th style="width:30%"></th></tr>${rows(cats,([c,v])=>`<tr><td>${hh(c)}</td><td class="n">${fmt(v)}</td><td class="n">${Math.round(v/out*100)}%</td><td><div class="rbar" style="width:${v/out*100}%"></div></td></tr>`)}</table>
 <h3>Budget limits</h3><table><tr><th>Category</th><th class="n">Spent</th><th class="n">Limit</th><th>Status</th></tr>${rows(Object.entries(S.lim||{}),([c,l])=>{const s=by[c]||0;return `<tr><td>${hh(c)}</td><td class="n">${fmt(s)}</td><td class="n">${fmt(l)}</td><td>${s>l?'Over by '+fmt(s-l):s>=l*.8?'Near limit':'On track'}</td></tr>`})}</table>
 <h3>Income by source</h3><table>${rows(Object.entries(src),([c,v])=>`<tr><td>${hh(c)}</td><td class="n">${fmt(v)}</td><td></td><td></td></tr>`)}</table>
 <h3>Largest expenses</h3><table>${rows(top,x=>`<tr><td>${hh(x.d)}</td><td>${hh(x.c||'')}</td><td>${x.t}</td><td class="n">${fmt(-x.a)}</td></tr>`)}</table>
 <h3>Net worth (current)</h3><table>${(()=>{const n=nwNow();return rows([['Accounts',n.acc],...(S.ng?[['Savings goals',n.goals]]:[]),['Owed to you',n.owed],['You owe',-n.owe],['Net worth',n.total]],([k,v])=>`<tr><td>${hh(k)}</td><td class="n">${fmt(v)}</td><td></td><td></td></tr>`)})()}</table>
 <h3>Accounts (current balances)</h3><table>${rows(S.acc,a=>`<tr><td>${hh(a.n)}</td><td class="n">${fmt(accBal(a.id))}</td><td></td><td></td></tr>`)}</table>
 <h3>Savings goals (current)</h3><table>${rows(S.g||[],g=>`<tr><td>${hh(g.n)}</td><td class="n">${fmt(g.s)} of ${fmt(g.t)}</td><td class="n">${Math.round(Math.min(100,g.s/g.t*100))}%</td><td></td></tr>`)}</table>
 <h3>Open debts (current)</h3><table>${rows((S.d||[]).filter(d=>d.paid<d.a),d=>`<tr><td>${hh(d.p)}</td><td>${d.s>0?'Owes you':'You owe'}</td><td>${d.due||''}</td><td class="n">${fmt(d.a-d.paid)}</td></tr>`)}</table>`;
 $('rptwrap').hidden=false;document.body.classList.add('rp');$('rptwrap').scrollTop=0;
 $('rpp').onclick=()=>window.print();$('rpx').onclick=()=>{$('rptwrap').hidden=true;document.body.classList.remove('rp')}};
notifyDue();

const accBal=id=>{if(!MEMO.bal){const m={};S.acc.forEach(a=>m[a.id]=a.o);S.m.forEach(x=>{if(x.ac in m)m[x.ac]+=x.a});MEMO.bal=m}return MEMO.bal[id]??0};
function delTx(i){const x=S.m[i];if(!x)return;if(x.rc)RDB.del(x.rc).catch(()=>{});if(x.tr)S.m=S.m.filter(y=>y.tr!==x.tr);else S.m.splice(i,1);save()}
const AMSG=t=>$('am').textContent=t;
$('aadd').onclick=()=>{const n=$('an').value.trim().replace(/\s+/g,' '),o=parseFloat($('ao').value)||0;
 if(!n){AMSG('Enter an account name.');return}
 if(S.acc.some(a=>a.n.toLowerCase()===n.toLowerCase())){AMSG('You already have an account with that name.');return}
 if(S.acc.length>=12){AMSG('You can have up to 12 accounts.');return}
 S.acc.push({id:uid(),n:n.slice(0,24),o});$('an').value=$('ao').value='';AMSG('Added '+n+'.');save()};
function accRename(i){const a=S.acc[i];if(!a)return;const n=(prompt('Rename account',a.n)||'').trim().replace(/\s+/g,' ').slice(0,24);
 if(!n||n===a.n)return;if(S.acc.some((c,j)=>j!==i&&c.n.toLowerCase()===n.toLowerCase())){AMSG('That name is already used.');return}
 a.n=n;save()}
function accDel(i){const a=S.acc[i];if(!a)return;
 if(S.acc.length<2){AMSG('You need at least one account.');return}
 if(S.m.some(x=>x.ac===a.id)){AMSG(`"${a.n}" has transactions, so it can't be removed.`);return}
 if(!confirm(`Remove the account "${a.n}"?`))return;
 S.acc.splice(i,1);save();AMSG('Account removed.')}
$('tgo').onclick=()=>{const f1=$('tf').value,t1=$('tt').value,a=parseFloat($('ta').value);
 if(!a||a<=0){AMSG('Enter an amount above zero.');return}
 if(!f1||!t1||f1===t1){AMSG('Pick two different accounts.');return}
 const tr=uid(),t=today();
 S.m.unshift({d:'Transfer to '+accName(t1),a:-a,t,c:'Transfer',x:1,tr,ac:f1},{d:'Transfer from '+accName(f1),a,t,c:'Transfer',x:1,tr,ac:t1});
 $('ta').value='';AMSG(`Moved ${fmt(a)} from ${accName(f1)} to ${accName(t1)}.`);save()};
function fillAcc(){const opts=S.acc.map(a=>`<option value="${a.id}">${esc(a.n)}</option>`).join('');
 ['mac','rac','iac','qac','dac','e6','tf','tt','lacc'].forEach(id=>{const el=$(id);if(!el)return;const v=el.value;
  el.innerHTML=(id=='lacc'?'<option value="">All accounts</option>':'')+opts;
  if(id=='tt'&&!v&&S.acc[1])el.value=S.acc[1].id;else if([...el.options].some(o=>o.value===v))el.value=v});
 const multi=S.acc.length>1;document.querySelectorAll('.acsel').forEach(e=>e.hidden=!multi)}
function renderAccounts(){
 $('at').textContent=fmt(S.acc.reduce((s,a)=>s+accBal(a.id),0));
 $('al').innerHTML=S.acc.map((a,i)=>`<li><span>${esc(a.n)}</span><span><b class="${accBal(a.id)<0?'exp':''}">${fmt(accBal(a.id))}</b><button class="x" aria-label="Rename ${esc(a.n)}" onclick="accRename(${i})">✎</button><button class="x" aria-label="Remove ${esc(a.n)}" onclick="accDel(${i})">✕</button></span></li>`).join('')}

function nwNow(){const acc=S.acc.reduce((s,a)=>s+accBal(a.id),0),goals=S.ng?S.g.reduce((s,g)=>s+g.s,0):0,open=S.d.filter(d=>d.paid<d.a);
 const owed=open.filter(d=>d.s>0).reduce((s,d)=>s+d.a-d.paid,0),owe=open.filter(d=>d.s<0).reduce((s,d)=>s+d.a-d.paid,0);
 return {acc,goals,owed,owe,total:acc+goals+owed-owe}}
function snapNW(){S.nw[today()]=Math.round(nwNow().total*100)/100;const ks=Object.keys(S.nw).sort();if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete S.nw[k])}
function accSeries(){const n=new Date(),o=S.acc.reduce((s,a)=>s+a.o,0),ends=[],lab=[];
 for(let i=11;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i+1,0);ends.push(i==0?today():lymd(d));lab.push(d.toLocaleString(undefined,{month:'short'}))}
 const add=Array(12).fill(0);S.m.forEach(x=>{if(x.t>ends[11])return;let i=0;while(x.t>ends[i])i++;add[i]+=x.a});
 let run=o;return ends.map((e,i)=>{run+=add[i];return{l:lab[i],v:run}})}
function line(g,labels,vals,W,H,color){const c=dk(),L=56,R=W-14,T=14,B=H-30;let mn=Math.min(...vals,0),mx=Math.max(...vals,0);if(mn==mx)mx=mn+1;
 const X=i=>L+(R-L)*(vals.length==1?.5:i/(vals.length-1)),Y=v=>B-(B-T)*(v-mn)/(mx-mn);
 g.font='12px system-ui';g.lineWidth=1;g.strokeStyle=c.gr;g.fillStyle=c.mu;g.textAlign='right';
 for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4,y=Y(v);g.beginPath();g.moveTo(L,y);g.lineTo(R,y);g.stroke();g.fillText(short(v),L-6,y+4)}
 g.strokeStyle=c.mu;g.beginPath();g.moveTo(L,Y(0));g.lineTo(R,Y(0));g.stroke();
 g.strokeStyle=color;g.lineWidth=2.5;g.beginPath();vals.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.stroke();g.lineWidth=1;
 g.fillStyle=color;if(vals.length<=40)vals.forEach((v,i)=>{g.beginPath();g.arc(X(i),Y(v),3,0,7);g.fill()});
 g.fillStyle=c.mu;g.textAlign='center';const st=Math.max(1,Math.ceil(labels.length/8));labels.forEach((lb,i)=>{if(i%st==0||i==labels.length-1)g.fillText(lb,X(i),H-10)})}
$('nwsel').onchange=()=>renderNetWorth();
$('ngc').onchange=e=>{S.ng=e.target.checked;save()};
function renderNetWorth(){const n=nwNow();$('ngc').checked=S.ng;
 $('nwv').textContent=fmt(n.total);$('nwv').className='big '+(n.total<0?'exp':'');
 const rows=[['Accounts',n.acc]];if(S.ng)rows.push(['Savings goals',n.goals]);rows.push(['Owed to you',n.owed],['You owe',-n.owe]);
 $('nwl').innerHTML=rows.map(([k,v])=>`<li><span>${k}</span><b class="${v<0?'exp':''}">${fmt(v)}</b></li>`).join('');
 const sr=accSeries(),prev=sr[10].v,cur=sr[11].v;
 $('nwchg').textContent=`Accounts ${cur-prev>=0?'up':'down'} ${fmt(Math.abs(cur-prev))} since the end of last month`;
 const cv=$('nwcv'),g=cv.getContext('2d');g.clearRect(0,0,640,320);let note='';
 if($('nwsel').value=='acc'){line(g,sr.map(p=>p.l),sr.map(p=>p.v),640,320,'#0d9466');note='Built from your transactions and opening balances. Debts and goals are not included here.'}
 else{const ks=Object.keys(S.nw).sort();
  if(ks.length<2){g.fillStyle=dk().mu;g.font='14px system-ui';g.textAlign='center';g.fillText('Not enough history yet',320,160);note='A snapshot is saved each day you use the app. Check back tomorrow.'}
  else{line(g,ks.map(k=>shortDate(k)),ks.map(k=>S.nw[k]),640,320,'#1e9e5a');note=`${ks.length} daily snapshots, from ${ks[0]}. Each includes accounts, debts and goals as set at that time.`}}
 $('nwn').textContent=note}
