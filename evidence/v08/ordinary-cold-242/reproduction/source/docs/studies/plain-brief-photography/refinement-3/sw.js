'use strict';

const CACHE = 'manri-refinement-3-shell-v1';
const SCOPE = new URL(self.registration.scope);
const FILES = [
  './', 'index.html', 'credits.html',
  'style.css?v=refinement1v2', 'app.js?v=refinement1v2', 'offline.js',
  'assets/favicon.svg',
  'assets/portrait-sun.jpg', 'assets/portrait-smile.jpg',
  'assets/family-breakfast.jpg', 'assets/family-kitchen.jpg',
  'assets/brand-hands.jpg', 'assets/brand-studio.jpg',
  'assets/noto-serif-tc-display.woff2',
  'assets/cormorant-normal.woff2', 'assets/cormorant-italic.woff2',
  'assets/OFL-NotoSerifTC.txt', 'assets/OFL-CormorantGaramond.txt',
  'assets/ATTRIBUTION.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES.map(path => new Request(new URL(path, SCOPE), {cache: 'reload'}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(event.request, {ignoreSearch: true});
      return cached || fetch(event.request);
    })
  );
});
