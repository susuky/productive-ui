const cacheName = 'fitline-v1-' + self.registration.scope
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(['./','./index.html','./fit.css','./sample.js','./fit.js','./fit.svg'])))
})
self.addEventListener('fetch', event => {
  event.respondWith(caches.open(cacheName).then(cache => cache.match(event.request).then(hit => hit || fetch(event.request))))
})
