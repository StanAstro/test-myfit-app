/* Service Worker MyFit — rend l'app utilisable hors-ligne.
   Stratégie :
   - navigation (le document HTML) : network-first, fallback cache (toujours une app à jour si en ligne, dispo hors-ligne sinon)
   - CDN (Chart.js, Google Fonts) : stale-while-revalidate, mis en cache à la 1re visite en ligne
   - YouTube : jamais mis en cache (lecture en ligne uniquement, respect vie privée)
   Les DONNÉES utilisateur ne passent pas par là : elles vivent en localStorage. */
const VERSION = 'myfit-calendar-v2';
const CORE = VERSION + '-core';
const RUNTIME = VERSION + '-runtime';

const CORE_ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('myfit-') && k !== CORE && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Ne jamais intercepter YouTube (lecture en ligne seulement)
  if (/youtube(-nocookie)?\.com|ytimg\.com/.test(url.hostname)) return;

  // Navigation : network-first
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); caches.open(CORE).then(c => c.put('./index.html', copy)).catch(() => {}); return res; })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // CDN & polices : stale-while-revalidate
  if (/jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    e.respondWith(
      caches.open(RUNTIME).then(cache => cache.match(req).then(cached => {
        const network = fetch(req).then(res => { if (res && res.status === 200) cache.put(req, res.clone()); return res; }).catch(() => cached);
        return cached || network;
      }))
    );
    return;
  }

  // Reste : cache-first avec mise en cache opportuniste
  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res && res.status === 200 && url.origin === self.location.origin) { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => cached))
  );
});
