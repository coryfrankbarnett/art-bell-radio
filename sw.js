// Art Bell Tapes — keeps the app itself on the phone so it opens with no signal.
// Audio is never cached here: downloaded shows live in IndexedDB.
const VERSION = 'abt-v100';
const SHELL = ['./', './index.html', './app.css?v=100', './app.js?v=100', './manifest.webmanifest', './brand/icon-192.png', './brand/icon-512.png', './brand/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;   // archive.org and GitHub go straight to the network
  const fresh = () => fetch(e.request, { cache:'no-cache' }).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; });
  // the page and the show lists: newest from the network, the saved copy when offline
  if(e.request.mode === 'navigate'){ e.respondWith(fresh().catch(() => caches.match('./index.html'))); return; }
  if(/\.json$/.test(url.pathname)){ e.respondWith(fresh().catch(() => caches.match(e.request))); return; }
  // everything else: the saved copy first, refreshed in the background
  e.respondWith(caches.match(e.request).then(hit => { const net = fresh().catch(() => hit); return hit || net; }));
});
