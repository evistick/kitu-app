const CACHE_NAME = 'kitu-v4';
const assets = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './store.js',
    './config.js',
    './data.js',
    './manifest.json',
    './standalone-app.js',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/apple-touch-icon.png'
];

// Install: cache all app assets
self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(assets))
    );
    self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
            );
        })
    );
    self.clients.claim();
});

// Fetch: solo recursos propios de la app (no mapas, rutas ni CDNs externos).
// Estrategia: red primero (siempre fresca) y caché como respaldo sin conexión.
self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET') return;

    let url;
    try { url = new URL(req.url); } catch (err) { return; }
    if (url.origin !== self.location.origin) return;

    e.respondWith(
        fetch(req)
            .then(response => {
                if (response && response.ok) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
                }
                return response;
            })
            .catch(() => {
                return caches.match(req).then(hit => {
                    if (hit) return hit;
                    if (req.mode === 'navigate') return caches.match('./index.html');
                    return Response.error();
                });
            })
    );
});
