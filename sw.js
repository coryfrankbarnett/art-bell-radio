// Overnight: keeps the app itself on the phone so it opens with no signal.
// Shows you keep are stored separately (IndexedDB); audio never goes through here.
const V = 'overnight-1';
const SHELL = ['./', './index.html', './log.css?v=1', './log.js?v=1', './fonts/schibsted-grotesk.woff2', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = () => fetch(e.request, { cache:'no-cache' }).then(r => { if(r.ok){ const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  if(e.request.mode === 'navigate'){ e.respondWith(net().catch(() => caches.match('./index.html'))); return; }
  if(u.pathname.endsWith('.json')){ e.respondWith(net().catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then(hit => { const n = net().catch(() => hit); return hit || n; }));
});
