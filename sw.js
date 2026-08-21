// Service worker del Sistema de Vida: la app abre aunque no haya servidor
// ni internet (los datos viven en el navegador y se sincronizan al volver).
const CACHE = 'sistema-vida-v3';
const A = p => new URL(p, self.location).href;
const BASE = [A('./'), A('index.html'), A('manifest.json'), A('icono.svg'), A('kairos-plan.json')];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // la sincronización de datos nunca se sirve de caché
  if (e.request.method !== 'GET') return;
  if (url.pathname.endsWith('/datos') || url.pathname.endsWith('/datos.json')) return;
  if (url.hostname === 'api.github.com') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match(A('index.html'))))
  );
});
