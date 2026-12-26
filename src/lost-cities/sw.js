// Opens from cache so it works offline, and refreshes the cache for next time.
const CACHE = 'lost-cities-app-v1';
const FILES = ['./', './manifest.webmanifest', './fjalla-one.woff2', './cabin.woff2', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('lost-cities-app-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : r;
  const fresh = caches.open(CACHE).then(c =>
    fetch(r.url, { cache: 'no-cache' }).then(res => res.ok ? c.put(key, res.clone()).then(() => res) : res));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then(hit => hit || fresh));
});
