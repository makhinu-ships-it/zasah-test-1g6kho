/* ZÁSAH! – service worker: hra funguje i bez internetu.
   Když je síť, bere se vždy nejnovější verze; bez sítě se použije uložená.
   VERZE se mění automaticky skriptem verze.py při každé úpravě hry. */
var VERZE = 'bojovka-c95152361e';
var SOUBORY = [
  './',
  'index.html',
  'manifest.webmanifest',
  'ikony/ikona-32.png',
  'ikony/ikona-180.png',
  'ikony/ikona-192.png',
  'ikony/ikona-512.png',
  'ikony/ikona-maskable-512.png',
  'ikony/gemma-games.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERZE).then(function (c) { return c.addAll(SOUBORY); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERZE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERZE).then(function (c) { c.put(req, copy); });
      }
      return res;
    })['catch'](function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    })
  );
});
