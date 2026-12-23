/* Service worker del prototipo: cache de la cáscara; red primero con respaldo en caché. */
const CACHE = 'ejercicios-proto-v29';
const CASCARA = ['./', './index.html', './manifest.json', './icon.svg', './manifest-pie.json', './icono-mano-claro-64.png', './icono-mano-oscuro-64.png', './icono-pie-claro-64.png', './icono-pie-oscuro-64.png', './icono-mano-oscuro-192.png', './icono-mano-oscuro-512.png', './icono-pie-oscuro-192.png', './icono-pie-oscuro-512.png', './apple-touch-icon-mano.png', './apple-touch-icon-pie.png', './fonts/barlow-latin-400-normal.woff2', './fonts/barlow-latin-500-normal.woff2', './fonts/barlow-latin-600-normal.woff2', './fonts/barlow-condensed-latin-600-normal.woff2', './fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // videos/enlaces externos: no se tocan
  // Red primero (así las actualizaciones se ven al recargar); sin red, copia en caché.
  e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })
    .catch(() => caches.match(req)));
});
