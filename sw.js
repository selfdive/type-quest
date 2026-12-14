const VERSION='1.5.1';
const PREFIX='typequest:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const ROOT=new URL('./',self.location.href).href;
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','about.html','privacy.html','ogp.png'];
const url=f=>new URL(f,ROOT).href;
// A release is usable only once every essential file is fetched and the HTML version matches.
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const responses=await Promise.all(FILES.map(async f=>{const r=await fetch(url(f),{cache:'reload'});if(!r.ok)throw Error('Missing release file: '+f);return r;}));
 if(!(await responses[0].clone().text()).includes('<meta name="typequest-version" content="'+VERSION+'">'))throw Error('Release is not yet consistent');
 const c=await caches.open(CACHE);
 await Promise.all(FILES.map((f,i)=>c.put(url(f),responses[i])));
 // Do not skip waiting automatically: the page requests activation at HOME.
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='TQ_ACTIVATE')e.waitUntil(self.skipWaiting());
 if(e.data?.type==='TQ_VERSION')e.source?.postMessage({type:'TQ_VERSION',version:VERSION});
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 // Only remove this application's old caches; never touch localStorage or other sites.
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
 const u=new URL(r.url);let f=null;
 if(r.mode==='navigate'){
  if(u.pathname===new URL(ROOT).pathname||u.pathname===new URL(url('index.html')).pathname)f='index.html';
  else for(const p of ['about.html','privacy.html'])if(u.pathname===new URL(url(p)).pathname)f=p;
 }else f=FILES.find(p=>r.url===url(p));
 if(!f)return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),saved=await c.match(url(f));if(saved)return saved;
  // Recovery if the browser evicted cache data. Do not silently mix versions into the cache.
  try{return await fetch(r);}catch{return new Response('Offline: online access is required to restore the app.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
