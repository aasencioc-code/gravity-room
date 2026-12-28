// Service worker de Gravity Room: permite instalar la app y abrirla aunque la señal sea mala.
// Si cambias index.html, sube el número de versión para que los celulares se actualicen.
const VERSION = 'gr-v10';
const ARCHIVOS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Las reservas y pautas siempre van directo a internet (nunca se guardan en caché).
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Primero internet (para recibir actualizaciones); si no hay señal, la copia guardada.
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
