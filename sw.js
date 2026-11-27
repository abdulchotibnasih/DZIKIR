// Service worker Dzikir Harian
// Naikkan angka versi setiap kali index.html diubah, supaya HP mengambil versi baru.
const VERSION = 'dzikir-v2';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './amiri-400.woff2',
  './amiri-700.woff2',
  './jakarta-400.woff2',
  './jakarta-600.woff2',
  './jakarta-800.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin !== location.origin) return;

  // Halaman: coba internet dulu supaya selalu terbaru, kalau offline pakai cache
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // File lain (ikon, font, manifest): cache dulu
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
