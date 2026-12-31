'use strict';
const CACHE_NAME = 'fantasy-realm-offline-v101-dragonwater';
const APP_SHELL = [
  './', './index.html', './style.css', './game.js',
  './manifest.webmanifest', './icon.svg', './icon192.png', './icon512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // có mạng thì luôn lấy bản mới (hỏi lại server), mất mạng mới xài bản đã lưu
  const key = req.mode === 'navigate' ? './index.html' : req;
  event.respondWith(fetch(req.url, { cache: 'no-cache' }).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(key, copy)));
    }
    return response;
  }).catch(() => caches.match(key)));
});
