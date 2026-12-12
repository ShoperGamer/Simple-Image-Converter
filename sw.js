const CACHE_NAME = 'image-converter-v1.03';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './dist/index.js',
  './dist/types.js',
  './dist/i18n.js',
  './dist/libs.js',
  './dist/utils.js',
  './dist/converters.js',
  './bootstrap/css/bootstrap.min.css',
  './bootstrap/Sarabun-Bold.ttf',
  './bootstrap/logo.webp',
  './library/pdf.min.js',
  './library/pdf.worker.min.js',
  './library/jspdf.umd.min.js',
  './library/jszip.min.js',
  './library/pdf-lib.min.js',
  './library/heic2any.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cache) => (cache !== CACHE_NAME ? caches.delete(cache) : undefined))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {});

      return cachedResponse || fetchPromise;
    })
  );
});
