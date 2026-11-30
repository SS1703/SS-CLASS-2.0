/* SS Class 2.0 Service Worker — Instant Cache-First + Background Sync */
var SHELL_CACHE = 'ss-class-shell-v12';
var CDN_CACHE = 'ss-class-cdn-v12';

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(SHELL_CACHE).then(function (c) {
      return Promise.allSettled([c.add('./'), c.add('./index.html')]);
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k !== SHELL_CACHE && k !== CDN_CACHE;
        }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

function isApiHost(url) {
  return /firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|firebaseinstallations\.googleapis\.com|generativelanguage\.googleapis\.com|api\.cloudinary\.com/i.test(url);
}

function isCdnAsset(url) {
  return /gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(url);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  if (isApiHost(url)) return;

  // Navigation / index.html: Instant Stale-While-Revalidate (0ms from cache, background update)
  if (req.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(url)) {
    e.respondWith(
      caches.open(SHELL_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return cached; });
          return cached || caches.match('./index.html').then(function (m) { return m || net; });
        });
      })
    );
    return;
  }

  // CDN assets: Cache-first (instant), lazy background refresh
  if (isCdnAsset(url)) {
    e.respondWith(
      caches.open(CDN_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          if (cached) return cached;
          return fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }

  if (url.indexOf(self.location.origin) === 0) {
    e.respondWith(
      caches.open(SHELL_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return cached; });
          return cached || net;
        });
      })
    );
  }
});