const PREFIX='typequest:'+self.registration.scope+':';
const CACHE=PREFIX+'1.3.2';
const ROOT=new URL('./',self.location.href).href;
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','about.html','privacy.html','ogp.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,ROOT),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
if(r.mode==='navigate'){e.respondWith((async()=>{try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)return res;}catch{}const c=await caches.open(CACHE);const u=new URL(r.url);const path=u.pathname;const page=path===new URL('about.html',ROOT).pathname?'about.html':path===new URL('privacy.html',ROOT).pathname?'privacy.html':(path===new URL(ROOT).pathname||path===new URL('index.html',ROOT).pathname)?'index.html':null;return (page&&await c.match(new URL(page,ROOT).href))||new Response('Offline',{status:503});})());return;}
if(FILES.some(f=>r.url===new URL(f,ROOT).href))e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(r))||fetch(r);})());});
