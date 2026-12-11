// sw.js — makes posters/backdrops load instantly on repeat visits. It ONLY touches image files in /posters/ and /backdrops/.
// Shows the saved copy first, then quietly refreshes it, so replaced posters still update. Pages, scripts and data are never touched.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || !/\/(posters|backdrops)\/[^/]+\.(png|jpe?g|webp)$/i.test(new URL(r.url).pathname)) return;
  e.respondWith(caches.open('mv-img-v1').then(function (c) {
    return c.match(r).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && res.status === 200) c.put(r, res.clone()); return res; })
                        .catch(function () { return hit || Response.error(); });
      return hit || net;
    });
  }));
});
