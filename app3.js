
function forecast(horizon){const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),dd=now.getDate(),dimNow=new Date(y,mo+1,0).getDate();
 const N=horizon==='month'?dimNow-dd:parseInt(horizon,10);
 const cur=S.acc.reduce((s,a)=>s+accBal(a.id),0);
 const cut=lymd(new Date(y,mo,dd-29)),spend=TX().filter(x=>x.a<0&&!x.r&&x.t>=cut&&x.t<=today());
 let first;for(const x of TX())if(x.t<=today()&&(first===undefined||x.t<first))first=x.t;
 const span=first?Math.round((new Date(today()+'T00:00')-new Date(first+'T00:00'))/864e5)+1:0;
 const win=Math.min(30,Math.max(7,span)),avg=spend.reduce((s,x)=>s-x.a,0)/win;
 let bal=cur,inc=0,exp=0,debts=0,var_=0;const pts=[{d:today(),v:cur}];
 for(let i=1;i<=N;i++){const d=new Date(y,mo,dd+i),k=lymd(d),dom=d.getDate(),dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  S.inc.filter(r=>r.k=='m'&&Math.min(r.day,dim)==dom).forEach(r=>{inc+=r.a;bal+=r.a});
  S.rec.filter(r=>Math.min(r.day,dim)==dom).forEach(r=>{exp+=r.a;bal-=r.a});
  S.d.filter(x=>x.s<0&&x.paid<x.a&&x.due===k).forEach(x=>{const r=x.a-x.paid;debts+=r;bal-=r});
  var_+=avg;bal-=avg;pts.push({d:k,v:bal})}
 const low=pts.reduce((m,p)=>p.v<m.v?p:m,pts[0]);
 const neg=pts.find(p=>p.v<0);
 return {N,cur,inc,exp,debts,var_,avg,bal,pts,low,neg,win,hasData:spend.length>0}}
$('fch').onchange=()=>renderForecast();
function renderForecast(){const hz=$('fch').value,F=forecast(hz),g=$('fcc').getContext('2d');g.clearRect(0,0,640,320);
 const endTxt=F.N?shortDate(F.pts[F.N].d):'today';
 $('fct').textContent=F.N?`Projected balance on ${endTxt}`:'Balance today';
 $('fcv').textContent=fmt(F.bal);$('fcv').className='big '+(F.bal<0?'exp':'');
 $('fcd').textContent=F.N?`${F.bal-F.cur>=0?'Up':'Down'} ${fmt(Math.abs(F.bal-F.cur))} from today's ${fmt(F.cur)}`:'Today is the last day of the month. Pick "Next 30 days" to look ahead.';
 $('fcw').innerHTML=F.neg?`<div style="background:#d6454522;border-left:4px solid #d64545;padding:8px;border-radius:6px;margin:8px 0">⚠️ Your balance could go below zero around ${esc(shortDate(F.neg.d))}. The lowest point is ${fmt(F.low.v)}.</div>`:'';
 const rows=[['Balance today',F.cur],['Scheduled income',F.inc],['Recurring expenses',-F.exp],['Debts you owe, due',-F.debts],[`Typical spending (${fmt(F.avg)}/day)`,-F.var_],['Projected balance',F.bal]];
 $('fcl').innerHTML=rows.map(([k,v],i)=>`<li><span${i==5?' style="font-weight:700"':''}>${k}</span><b class="${v<0?'exp':v>0&&i&&i<5?'inc':''}">${fmt(v)}</b></li>`).join('');
 if(F.N>0)line(g,F.pts.map(p=>shortDate(p.d)),F.pts.map(p=>p.v),640,320,F.neg?'#d64545':'#0d9466');
 else{g.fillStyle=dk().mu;g.font='14px system-ui';g.textAlign='center';g.fillText('No days left in this month',320,160)}
 $('fcn').textContent=(F.hasData?`Typical spending is your average over the last ${F.win} days, leaving out recurring items and transfers. `:'No recent spending found, so no daily spending is assumed. ')+'Income you haven\'t scheduled and money owed to you are not counted. This is an estimate, not a guarantee.'}

function insights(){const out=[],add=(p,t,i,x)=>out.push({p,t,i,x});
 const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),dom=now.getDate(),dim=new Date(y,mo+1,0).getDate();
 const ym=today().slice(0,7),pmD=new Date(y,mo-1,1),pm=lymd(pmD).slice(0,7),pdim=new Date(y,mo,0).getDate(),cut=Math.min(dom,pdim);
 const dayOf=x=>parseInt(x.t.slice(8,10),10),X=TX();
 const exCur=X.filter(x=>x.a<0&&x.t.slice(0,7)==ym),exPrev=X.filter(x=>x.a<0&&x.t.slice(0,7)==pm&&dayOf(x)<=cut);
 const sum=a=>a.reduce((s,x)=>s+Math.abs(x.a),0),cur=sum(exCur),prev=sum(exPrev);
 const inc=X.filter(x=>x.a>0&&x.t.slice(0,7)==ym).reduce((s,x)=>s+x.a,0);
 const by=l=>{const m={};l.forEach(x=>{const c=x.c||'Other';m[c]=(m[c]||0)+Math.abs(x.a)});return m},bc=by(exCur),bp=by(exPrev);
 if(!exCur.length)add(5,'info','📝','No spending logged yet this month.');
 if(exCur.length&&dom>=5&&prev>0){const p=Math.round((cur-prev)/prev*100);
  if(Math.abs(p)>=10)add(p>0?2:3,p>0?'warn':'good',p>0?'📈':'📉',`You've spent ${fmt(cur)} this month so far, ${Math.abs(p)}% ${p>0?'more':'less'} than the same point last month (${fmt(prev)}).`);
  else add(4,'info','⚖️',`Your spending is about the same as this point last month (${fmt(cur)} vs ${fmt(prev)}).`)}
 if(dom>=5&&cur>0){const ent=Object.keys(bc).map(k=>({k,c:bc[k],p:bp[k]||0,d:bc[k]-(bp[k]||0)}));
  const up=ent.filter(e=>e.p>0&&e.d>=cur*.1&&e.d/e.p>=.2).sort((a,b)=>b.d-a.d)[0];
  if(up)add(2,'warn','🔺',`${esc(up.k)} is up ${Math.round(up.d/up.p*100)}% on last month's pace: ${fmt(up.c)} against ${fmt(up.p)}.`);
  const dn=Object.keys(bp).map(k=>({k,c:bc[k]||0,p:bp[k],d:bp[k]-(bc[k]||0)})).filter(e=>e.d>=prev*.1&&e.d/e.p>=.2).sort((a,b)=>b.d-a.d)[0];
  if(dn)add(3,'good','🟢',`You're spending less on ${esc(dn.k)}: ${fmt(dn.c)} against ${fmt(dn.p)} at this point last month.`);
  const top=ent.sort((a,b)=>b.c-a.c)[0];if(top&&ent.length>1)add(4,'info','🥇',`${esc(top.k)} is your biggest category this month, ${Math.round(top.c/cur*100)}% of your spending.`)}
 if(inc>0&&exCur.length){const r=Math.round((inc-cur)/inc*100);
  if(r<0)add(1,'warn','🚨',`You've spent ${fmt(cur-inc)} more than you earned this month.`);
  else add(r>=20?3:4,r>=20?'good':'info','💰',`You've kept ${r}% of this month's income so far (${fmt(inc-cur)}).`)}
 Object.entries(S.lim).forEach(([k,l])=>{const s=bc[k]||0;
  if(s>=l)add(1,'warn','⛔',`${esc(k)} is already over its limit by ${fmt(s-l)}.`);
  else if(dom>=5&&s>0){const pr=s/dom*dim;if(pr>l*1.05)add(1,'warn','⏱️',`At this pace ${esc(k)} will reach about ${fmt(pr)} by month end, over your ${fmt(l)} limit.`)}});
 if(exCur.length>=5){const b=exCur.slice().sort((a,c)=>a.a-c.a)[0];add(4,'info','🧾',`Your largest expense this month was ${esc(b.d)}: ${fmt(-b.a)} on ${b.t}.`)}
 const rec=S.rec.reduce((s,r)=>s+r.a,0),mi=S.inc.filter(r=>r.k=='m').reduce((s,r)=>s+r.a,0);
 if(rec>0&&mi>0){const p=Math.round(rec/mi*100);add(p>=50?2:4,p>=50?'warn':'info','🔁',`Recurring expenses take ${p}% of your monthly income (${fmt(rec)} of ${fmt(mi)}).`)}
 if(dom>=7){let n=0;const days=new Set(X.filter(x=>x.a<0&&!x.r&&x.t.slice(0,7)==ym).map(dayOf));for(let d=1;d<=dom;d++)if(!days.has(d))n++;
  if(n>=3&&exCur.length)add(3,'good','🧘',`You had ${n} no-spend days this month so far.`)}
 const c90=lymd(new Date(y,mo,dom-89)),w=X.filter(x=>x.a<0&&!x.r&&x.t>=c90&&x.t<=today());
 if(w.length>=10){const s=Array(7).fill(0),n=Array(7).fill(0);w.forEach(x=>s[new Date(x.t+'T00:00').getDay()]+=-x.a);
  for(let i=0;i<90;i++)n[new Date(y,mo,dom-i).getDay()]++;
  const nm=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'],avg=s.map((v,i)=>v/n[i]),mean=avg.reduce((a,b)=>a+b,0)/7,mx=avg.indexOf(Math.max(...avg));
  if(avg[mx]>mean*1.3)add(4,'info','📅',`${nm[mx]} are your biggest spending day, about ${fmt(avg[mx])} each.`)}
 const c60=lymd(new Date(y,mo,dom-59));
 S.g.filter(g=>g.s<g.t).forEach(g=>{const dep=(g.h||[]).filter(e=>e.a>0&&e.t>=c60).reduce((s,e)=>s+e.a,0),rem=g.t-g.s;
  if(dep>0){const rate=dep/(60/30.4),mon=rem/rate,txt=mon<1?'less than a month':`about ${Math.round(mon)} month${Math.round(mon)==1?'':'s'}`;
   let late=false;if(g.due){const left=(new Date(g.due+'T00:00')-new Date(today()+'T00:00'))/864e5/30.4;late=left>0&&mon>left*1.1}
   add(late?2:3,late?'warn':'good','🎯',late?`At your recent pace, ${esc(g.n)} is ${txt} from done, which is later than your target date.`:`At your recent pace, ${esc(g.n)} is ${txt} from done.`)}
  else if(g.s>0||g.h&&g.h.length)add(4,'info','💤',`Nothing added to ${esc(g.n)} in the last 60 days.`)});
 return out.sort((a,b)=>a.p-b.p)}
function renderInsights(){const l=insights().slice(0,8),col={warn:'#e8a33a',good:'#1e9e5a',info:'#5b7a99'};
 $('isl').innerHTML=l.length?l.map(i=>`<div style="border-left:4px solid ${col[i.t]};background:${col[i.t]}18;padding:8px 10px;border-radius:6px;margin-bottom:8px">${i.i} ${i.x}</div>`).join(''):'<div class="mut">Add a few transactions and insights will appear here.</div>';
 $('isn').textContent='Comparisons use the same days of last month, and appear once the month is at least 5 days old.'}

const RDB={db:null,open(){return new Promise((res,rej)=>{if(typeof indexedDB==='undefined'){rej(new Error('no idb'));return}const r=indexedDB.open('myday-receipts',1);r.onupgradeneeded=()=>r.result.createObjectStore('r');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))})},
 async run(mode,fn){const db=this.db||(this.db=await this.open());return new Promise((res,rej)=>{const t=db.transaction('r',mode),rq=fn(t.objectStore('r'));t.oncomplete=()=>res(rq?rq.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 put(id,b){return this.run('readwrite',s=>s.put(b,id))},get(id){return this.run('readonly',s=>s.get(id))},del(id){return this.run('readwrite',s=>s.delete(id))},
 keys(){return this.run('readonly',s=>s.getAllKeys())},clear(){return this.run('readwrite',s=>s.clear())}};
const blobURL=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
async function restoreReceipts(rec,used){const ok=new Set();await RDB.clear();
 for(const [id,u] of Object.entries(rec&&typeof rec==='object'?rec:{})){
  if(!used.has(id)||!/^[a-z0-9]{6,24}$/.test(id)||typeof u!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(u))continue;
  try{await RDB.put(id,await (await fetch(u)).blob());ok.add(id)}catch{}}
 return ok}
async function compress(file){const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('That image could not be read. Try a JPEG or PNG.'));i.src=url});
  const sc=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*sc)),hh2=Math.max(1,Math.round(img.naturalHeight*sc));
  const c=document.createElement('canvas');c.width=w;c.height=hh2;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,hh2);g.drawImage(img,0,0,w,hh2);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('Could not compress that image.')),'image/jpeg',.72))}
 finally{URL.revokeObjectURL(url)}}
function rmsg(t){$('rcs').textContent=t;$('mrs').textContent=t}
let busy=false,pending=null,fromViewer=false;
async function attach(tx,file){if(busy){rmsg('Please wait for the current photo to finish.');return}
 if(!file||!/^image\//.test(file.type)){rmsg('Please choose an image file.');return}
 if(file.size>25*1024*1024){rmsg('That photo is over 25 MB.');return}
 busy=true;rmsg('Saving receipt...');
 try{const blob=await compress(file),id=uid()+uid(),old=tx.rc;await RDB.put(id,blob);
  if(!S.m.includes(tx)){await RDB.del(id).catch(()=>{});rmsg('That transaction was deleted.');return}
  tx.rc=id;if(old)RDB.del(old).catch(()=>{});save();rmsg(`Receipt saved (${Math.round(blob.size/1024)} KB).`);
  if(fromViewer){fromViewer=false;openReceipt(tx)}}
 catch(e){rmsg(e&&e.message&&!/idb|blocked/i.test(e.message)?e.message:'Receipts can\'t be stored in this browser (private mode may block them).')}
 finally{busy=false;fromViewer=false}}
function rcpt(i){const tx=S.m[i];if(!tx)return;if(tx.rc)openReceipt(tx);else{pending=tx;fromViewer=false;$('rf').click()}}
$('rf').onchange=e=>{const f1=e.target.files[0];e.target.value='';if(f1&&pending)attach(pending,f1)};
let viewTx=null,viewURL=null;
async function openReceipt(tx){viewTx=tx;if(viewURL){URL.revokeObjectURL(viewURL);viewURL=null}
 $('rvt').textContent=`${tx.d} · ${fmt(tx.a)} · ${tx.t}`;$('rvi').hidden=true;$('rvm').textContent='Loading...';$('rvd').disabled=true;if(!$('rv').open)$('rv').showModal();
 try{const b=await RDB.get(tx.rc);if(!b)throw 0;viewURL=URL.createObjectURL(b);$('rvi').src=viewURL;$('rvi').hidden=false;$('rvm').textContent='';$('rvd').disabled=false}
 catch{$('rvm').textContent='This receipt photo is missing from this browser. You can remove it or replace it.'}}
$('rvc').onclick=()=>$('rv').close();
$('rv').addEventListener('close',()=>{if(viewURL){URL.revokeObjectURL(viewURL);viewURL=null}$('rvi').removeAttribute('src')});
$('rvr').onclick=()=>{pending=viewTx;fromViewer=true;$('rv').close();$('rf').click()};
$('rvd').onclick=()=>{if(!viewURL||!viewTx)return;const a=document.createElement('a');a.href=viewURL;a.download=`receipt-${viewTx.t}-${String(viewTx.d).replace(/[^\w-]+/g,'_').slice(0,30)}.jpg`;a.click()};
$('rvx').onclick=()=>{if(!viewTx||!confirm('Remove this receipt photo?'))return;const id=viewTx.rc;delete viewTx.rc;if(id)RDB.del(id).catch(()=>{});$('rv').close();save();rmsg('Receipt removed.')};
function renderReceipts(){const n=S.m.filter(x=>x.rc).length;$('brn').textContent=n?`${n} receipt photo${n==1?'':'s'} will be included in backups, which makes the file larger.`:''}

function netUI(){$('net').hidden=navigator.onLine!==false}
addEventListener('online',netUI);addEventListener('offline',netUI);netUI();
async function storageUI(){let t='';try{const sz=new Blob([localStorage.getItem('myday')||'']).size;t=`Data on this device: ${(sz/1048576).toFixed(2)} MB`;
 if(sz>3.5*1048576)t+='. This is close to the browser limit, so export a backup soon.'}catch{}
 try{if(navigator.storage&&navigator.storage.persisted){const p=await navigator.storage.persisted();t+=p?'. The browser has promised not to clear it automatically.':'. The browser may clear it if the device runs low on space.';$('spersist').hidden=p}}catch{}
 $('stg').textContent=t}
$('spersist').onclick=async()=>{try{const ok=await navigator.storage.persist();$('stg').textContent=ok?'Done. The browser will keep your data unless you clear it yourself.':'The browser declined. Installing the app to your home screen often helps.'}catch{}storageUI()};
if(RECOVERED0){$('rec').hidden=false;$('rec').textContent=RECOVERED0==='auto'?"Your saved data couldn't be read, so I restored yesterday's automatic copy. The damaged data was kept in case it can be recovered.":"Your saved data couldn't be read and no automatic copy was found, so the app started empty. Restore a backup file if you have one."}
addEventListener('storage',e=>{if(e.key!=='myday'||!e.newValue)return;try{const n=normalize(JSON.parse(e.newValue));Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,n);MEMO={};$('cur').value=S.cur;render();storageUI()}catch{}});
$('updr').onclick=()=>location.reload();
setTimeout(storageUI,0);

const TABS=['home','activity','wealth','focus','more'];
function showTab(t){if(t!=='all'&&!TABS.includes(t))t='home';document.querySelector('main').dataset.tab=t;
 document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===t?'page':'false'));
 try{history.replaceState(null,'','#'+t)}catch{}if(!showTab.first)scrollTo(0,0);showTab.first=0}
showTab.first=1;
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
addEventListener('hashchange',()=>showTab(location.hash.slice(1)));
showTab(location.hash.slice(1));
const HDF=new Intl.DateTimeFormat(undefined,{weekday:'long',day:'numeric',month:'long'});
function renderHero(){const ym=today().slice(0,7);let i=0,o=0;TX().forEach(x=>{if(x.t.slice(0,7)==ym){if(x.a>0)i+=x.a;else o-=x.a}});
 const hr=new Date().getHours();$('hg').textContent=(hr<12?'Good morning':hr<17?'Good afternoon':'Good evening')+' · '+HDF.format(new Date());
 $('hti').textContent=fmt(i);$('hto').textContent=fmt(o);$('htn').textContent=fmt(i-o)}

let wStep=0,wReplay=false;
const wSteps=()=>wReplay?[0,2]:[0,1,2];
function wDone(focusAdd){try{localStorage.setItem('myday-welcomed','1')}catch{}
 $('wl').hidden=true;['main','header','nav'].forEach(s=>{const e=document.querySelector(s);if(e)e.inert=false});
 showTab('home');if(focusAdd)setTimeout(()=>$('md').focus(),50)}
function wOpen(replay){wReplay=!!replay;wStep=0;['main','header','nav'].forEach(s=>{const e=document.querySelector(s);if(e)e.inert=true});$('wl').hidden=false;wRender()}
function wRender(){const st=wSteps(),k=st[wStep],n=st.length,dots=`<div class="wd" role="img" aria-label="Step ${wStep+1} of ${n}">${st.map((_,i)=>`<i class="${i==wStep?'on':''}"></i>`).join('')}</div>`;let b='';
 if(k==0)b=`<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="110" fill="#047857"/><circle cx="256" cy="256" r="150" fill="none" stroke="#fff" stroke-width="40"/><path d="M256 150v110l70 45" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round"/></svg>
 <h1 id="wlt" tabindex="-1">Welcome to My Day</h1><p class="lead">Your money, habits and focus in one place.</p>
 <ul class="pts"><li><span class="ic">💰</span><span><b>Know where your money goes.</b><br><span class="mut">Track income and spending, set budgets and save toward goals.</span></span></li>
 <li><span class="ic">✅</span><span><b>Stay on top of your day.</b><br><span class="mut">Build habits, finish tasks and use the focus timer.</span></span></li>
 <li><span class="ic">🔒</span><span><b>Private by design.</b><br><span class="mut">Everything stays on this phone and works offline. No account needed.</span></span></li></ul>
 <div class="acts"><button type="button" id="wlnx">${wReplay?'Next':'Get started'}</button><button type="button" class="g" id="wlsk">${wReplay?'Close':'Skip for now'}</button></div>`;
 else if(k==1)b=`<h1 id="wlt" tabindex="-1">Set up your money</h1><p class="lead">You can change any of this later.</p>
 <label for="wcur">Currency</label><select id="wcur">${CUR.map(c=>`<option ${c==S.cur?'selected':''}>${c}</option>`).join('')}</select>
 <label for="wan">Your first account (required)</label><input id="wan" maxlength="20" required placeholder="e.g. Cash, GTBank, Opay" value="${esc(S.acc[0]&&S.acc[0].n!=='Cash'?S.acc[0].n:'')}" autocomplete="off"><div class="note">For example Cash, GTBank or Opay. You can add more accounts later.</div>
 <label for="wao">How much is in it right now? (required)</label><input id="wao" type="number" inputmode="decimal" step="any" required placeholder="Enter 0 if it is empty" value="${S.acc[0]&&S.acc[0].o?S.acc[0].o:''}">
 <div class="note" id="wer" role="alert" style="color:var(--bad);min-height:1.2em"></div>
 <div class="acts"><button type="button" id="wlnx">Continue</button><button type="button" class="g" id="wlbk">Back</button></div>`;
 else b=`<h1 id="wlt" tabindex="-1">${wReplay?'Quick tips':"You're all set"}</h1><p class="lead">Here is how to get the most from it.</p>
 <ul class="pts"><li><span class="ic">➕</span><span><b>Add spending on Home.</b><br><span class="mut">Use Quick add for things you buy often, like bus fare or airtime.</span></span></li>
 <li><span class="ic">📊</span><span><b>Open Wealth for the bigger picture.</b><br><span class="mut">Accounts, net worth, savings goals and debts live there.</span></span></li>
 <li><span class="ic">💾</span><span><b>Back up now and then.</b><br><span class="mut">Use More, then Backup. Also add My Day to your home screen from your browser menu.</span></span></li></ul>
 <div class="acts"><button type="button" id="wlnx">${wReplay?'Done':'Add my first transaction'}</button>${wReplay?'':'<button type="button" class="g" id="wlsk">Look around</button>'}<button type="button" class="g" id="wlbk">Back</button></div>`;
 $('wlc').innerHTML=dots+b;
 const nx=$('wlnx'),sk=$('wlsk'),bk=$('wlbk');
 nx.onclick=()=>{if(k==1){const nm=($('wan').value||'').trim().replace(/\s+/g,' ').slice(0,20),raw=($('wao').value||'').trim(),o=parseFloat(raw),er=$('wer');
   if(!nm){er.textContent='Enter a name for your first account.';$('wan').focus();return}
   if(raw===''||!isFinite(o)){er.textContent='Enter how much is in it right now. Use 0 if it is empty.';$('wao').focus();return}
   if(!S.m.length&&S.acc.length){S.cur=$('wcur').value;S.acc[0].n=nm;S.acc[0].o=isFinite(o)?o:0;$('cur').innerHTML=CUR.map(c=>`<option ${c==S.cur?'selected':''}>${c}</option>`).join('');save()}}
  if(wStep<n-1){wStep++;wRender()}else wDone(!wReplay)};
 if(sk)sk.onclick=()=>wDone(false);if(bk)bk.onclick=()=>{wStep--;wRender()};
 const t=$('wlt');if(k==1)$('wan').focus();else if(t)t.focus()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('wl').hidden)wDone(false)});
$('wlshow').onclick=()=>wOpen(true);
if(IS_NEW&&!RECOVERED0)wOpen(false);
function prepare(){fillCats();fillAcc()}
function renderCore(){prepare();renderMoney();renderHero();renderQuick();renderLog()}
function renderRest(){chart();limits();renderRecurring();renderIncome();renderGoals();trends();renderCategories();renderDebts();renderCatPicker();renderReminders();renderAccounts();renderNetWorth();renderForecast();renderInsights();renderReceipts()}
function render(){MEMO={};renderCore();renderRest()}
if(processRec()|processInc())persist();
snapNW();persist();
RDB.keys().then(ks=>{const u=new Set(S.m.map(x=>x.rc));ks.forEach(k=>{if(!u.has(k))RDB.del(k).catch(()=>{})})}).catch(()=>{});
MEMO={};renderCore();
setTimeout(()=>{renderRest();ready=true},0);
