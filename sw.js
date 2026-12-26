// Çevrimdışı çalışma: oyun dosyaları ilk açılışta saklanır; ağ varsa güncel sürüm alınır.
const CACHE = 'catlak-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['s1', 's2', 's3', 's4', 's5', 's6', 'roll', 'kick', 'tom', 'crash', 'choke', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'b1', 'b2', 'b3', 'fall'].map(n => 'snd/' + n + '.mp3')];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
