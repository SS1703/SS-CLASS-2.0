/* SS Class 2.0 Service Worker — Offline Shell & Fast Mobile Network Cache */
var SHELL_CACHE = 'ss-class-shell-v10';
var CDN_CACHE = 'ss-class-cdn-v10';
var SHELL_URLS = [
  './',
  './index.html'
];
var CDN_URLS = [
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then(function (c) {
        return Promise.allSettled(SHELL_URLS.map(function (u) { return c.add(u); }));
      }),
      caches.open(CDN_CACHE).then(function (c) {
        return Promise.allSettled(CDN_URLS.map(function (u) { return c.add(u); }));
      })
    ])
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

function fetchWithTimeout(req, ms) {
  return new Promise(function (resolve, reject) {
    var timer = setTimeout(function () { reject(new Error('timeout')); }, ms);
    fetch(req).then(function (res) {
      clearTimeout(timer);
      resolve(res);
    }, function (err) {
      clearTimeout(timer);
      reject(err);
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  if (isApiHost(url)) return;

  // Navigation / index.html: Network-first with 3.5s timeout, fallback to cache
  if (req.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(url)) {
    e.respondWith(
      fetchWithTimeout(req, 3500).then(function (res) {
        if (res && res.ok) {
          var cp = res.clone();
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, cp); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (m) {
          return m || caches.match('./index.html') || caches.match('./');
        });
      })
    );
    return;
  }

  // CDN assets (Firebase SDKs, PDF.js, Fonts): Cache-first + background refresh
  if (isCdnAsset(url)) {
    e.respondWith(
      caches.open(CDN_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return cached; });
          return cached || net;
        });
      })
    );
    return;
  }

  // Same-origin static assets: Stale-while-revalidate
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