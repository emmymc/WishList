// Offline support. App files: try the network first (so updates show up right away),
// fall back to the saved copy when offline. Photos: use the saved copy first.
const CACHE = 'shoplists-v12';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/fonts.css',
  'js/app.js', 'js/store.js', 'js/store-local.js', 'js/store-firebase.js', 'js/defaults.js',
  'js/firebase-config.js', 'js/vendor/firebase.js',
  'invite/index.html', 'share/index.html', 'share/share.js', 'icons/icon-rounded-256.png', 'icons/favicon-64.png', 'icons/icon-192.png',
  'fonts/manrope-latin-300-normal.woff2', 'fonts/manrope-latin-400-normal.woff2', 'fonts/manrope-latin-500-normal.woff2',
  'fonts/manrope-latin-600-normal.woff2', 'fonts/manrope-latin-700-normal.woff2', 'fonts/manrope-latin-800-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('shoplists-') && k !== CACHE && k !== 'shoplists-photos').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'firebasestorage.googleapis.com' && req.destination === 'image') {
    e.respondWith(caches.open('shoplists-photos').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== location.origin) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
