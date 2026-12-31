self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e =>
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(n => n.startsWith('sfc-')).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener('fetch', () => {});
