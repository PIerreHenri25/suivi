// Garde la dernière version pour ouvrir l'application sans réseau. Réseau d'abord, copie si rien ne vient en 3 secondes.
const CACHE = 'suivi-1', BASE = ['./', 'porte.js', 'manifest.webmanifest', 'icone-192.png', 'icone-180.png', 'contenu.bin'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? './' : e.request;
  const reseau = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) (await caches.open(CACHE)).put(cle, r.clone()); return r; });
  const delai = new Promise(f => setTimeout(f, 3000));
  e.respondWith(Promise.race([reseau, delai]).catch(() => null).then(async r => r || (await caches.match(cle)) || reseau));
});
