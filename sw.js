/* SS Class 2.0 Service Worker — 0ms Instant Cache + Pre-cached Firebase + Push */
var SHELL_CACHE = 'ss-class-shell-v21';
var CDN_CACHE = 'ss-class-cdn-v21';

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all([
    caches.open(SHELL_CACHE).then(function (c) {
      return Promise.allSettled([
        c.add('./'),
        c.add('./index.html'),
        c.add('./manifest.webmanifest'),
        c.add('./icon-192.png'),
        c.add('./icon-512.png')
      ]);
    }),
    caches.open(CDN_CACHE).then(function (c) {
      return Promise.allSettled([
        c.add('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js'),
        c.add('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js'),
        c.add('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js')
      ]);
    })
  ]));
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
  return /firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com|firebaseinstallations\.googleapis\.com|generativelanguage\.googleapis\.com|api\.groq\.com|api\.cloudinary\.com/i.test(url);
}

function isCdnAsset(url) {
  return /gstatic\.com\/firebasejs|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(url);
}

function offlineFallback() {
  return new Response('Offline', { status: 503, statusText: 'Offline' });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  if (isApiHost(url)) return;

  if (req.mode === 'navigate' || /\/(index\.html)?(\?.*)?$/.test(url)) {
    e.respondWith(
      caches.open(SHELL_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return cached || offlineFallback(); });
          return cached || caches.match('./index.html').then(function (m) { return m || net; });
        });
      })
    );
    return;
  }

  if (isCdnAsset(url)) {
    e.respondWith(
      caches.open(CDN_CACHE).then(function (c) {
        return c.match(req).then(function (cached) {
          if (cached) return cached;
          return fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return offlineFallback(); });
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
          }).catch(function () { return cached || offlineFallback(); });
          return cached || net;
        });
      })
    );
  }
});

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data.json(); } catch (x) {}
  var p = d.data || d.notification || d;
  e.waitUntil(
    self.registration.showNotification(p.title || 'SS Class 2.0', {
      body: p.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { url: './' }
    })
  );
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUninstalled: false }).then(function (l) {
      for (var i = 0; i < l.length; i++) {
        if ('focus' in l[i]) return l[i].focus();
      }
      return clients.openWindow('./');
    })
  );
});
