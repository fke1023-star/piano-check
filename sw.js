/* Offline support. Page and code: newest first, saved copy when offline. Large fixed files: saved copy first. */
const C='piano-check-1',BIG=/\/(model|piano|vendor|icons)\//;
const FILES=['./','index.html','app.js','music.js','score.js','listen.js','mic-worklet.js','library.json','manifest.webmanifest','vendor/tf.min.js','model/graph.json','model/weights.json','icons/icon-192.png',...['A1','Ds2','A2','Ds3','A3','Ds4','A4','Ds5','A5','Ds6','A6','Ds7'].map(n=>`piano/${n}.mp3`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('piano-check-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const saved=()=>caches.match(e.request,{ignoreSearch:true}),net=()=>fetch(e.request).then(r=>{if(r.ok&&r.status===200){const x=r.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,x))}return r});
  e.respondWith(BIG.test(u.pathname)?saved().then(r=>r||net()):net().catch(()=>saved().then(r=>r||Response.error())))});
