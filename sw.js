// Overnight: keeps the app on the phone so it opens with no signal. Audio never passes through here.
const V = 'overnight-230';
const SHELL = ['./', './index.html', './app.css?v=230', './app.js?v=230', './fonts/bricolage.woff2', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './img/grain.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = () => fetch(e.request, { cache:'no-cache' }).then(r => { if(r.ok){ const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  if(e.request.mode === 'navigate'){ e.respondWith(net().catch(() => caches.match('./index.html'))); return; }
  if(u.pathname.endsWith('.json')){ e.respondWith(net().catch(() => caches.match(e.request))); return; }   // show list and search: newest when online
  e.respondWith(caches.match(e.request).then(hit => { const n = net().catch(() => hit); return hit || n; }));
});
