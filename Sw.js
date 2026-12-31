self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sfc-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',()=>{});
