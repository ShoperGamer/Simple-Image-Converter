const CACHE_NAME = 'image-converter-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './index.js',
  './bootstrap/css/bootstrap.min.css',
  './bootstrap/Sarabun-Bold.ttf',
  './bootstrap/logo.webp',
  './library/pdf.min.js',
  './library/pdf.worker.min.js',
  './library/jspdf.umd.min.js',
  './library/jszip.min.js',
  './library/pdf-lib.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            // 🟢 โคลน Response ทันทีที่ได้จาก Network ก่อนส่งเข้า Async operation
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