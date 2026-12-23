/* Carte Rando Pro : ouverture de l'appli sans réseau. */
const V = '40.1.0', CACHE = 'rando-' + V;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([new Request('./', { cache: 'reload' }), new Request('index.html', { cache: 'reload' })]).then(() => c.add('icon-180.png').catch(() => {}))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rando-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') {
    // Page : réseau d'abord (toujours la dernière version), copie locale si ça ne répond pas en 3 s
    e.respondWith((async () => {
      const local = () => caches.match('index.html').then(r => r || caches.match('./'));
      const t = new Promise(r => setTimeout(r, 3000));
      const n = fetch(e.request).then(r => r.ok ? r : null).catch(() => null);
      return (await Promise.race([n, t])) || (await local()) || (await n) || Response.error();
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
