const V='my-day-v7',SHELL=['my-day.html','app1.js','app2.js','app3.js','manifest.json','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const nav=r.mode==='navigate',key=nav?new Request(new URL('my-day.html',self.registration.scope).href):r;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(nav?key:r).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||(nav?await c.match(key,{ignoreSearch:true}):null)||Response.error()})())});
