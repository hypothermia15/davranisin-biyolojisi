'use strict';
const CACHE = 'davranisin-biyolojisi-v2026-a3';
const CORE = [
  "./",
  "./index.html",
  "./rehber.css",
  "./rehber.js",
  "./atlas-ek.css?v=2026-a3",
  "./atlas-ek.js?v=2026-a3",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./assets/img/kapak-levha.jpg",
  "./assets/img/zaman-levha.jpg"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy));
        }
        return resp;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true })
          .then(cached => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
  );
});
