const CACHE = "ss-class-v6";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./logo.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = req.url || "";
  if (
    /firestore\.googleapis\.com|identitytoolkit|securetoken|cloudinary\.com|generativelanguage|groq\.com/i.test(
      url,
    )
  )
    return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const sameOrigin = req.url.startsWith(self.location.origin);
        const staticCdn =
          /^https:\/\/(www\.gstatic\.com|cdnjs\.cloudflare\.com)\//.test(
            req.url,
          );
        const cacheableResponse =
          res && (res.status === 200 || res.type === "opaque");
        if (cacheableResponse && (sameOrigin || staticCdn)) {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches
          .match(req)
          .then(
            (r) =>
              r ||
              (req.mode === "navigate"
                ? caches.match("./index.html")
                : undefined),
          ),
      ),
  );
});

self.addEventListener("push", (e) => {
  let payload = {};
  try {
    payload = e.data ? e.data.json() : {};
  } catch (_) {}
  const info = payload.notification || payload.data || {};
  const title = info.title || "SS Class 2.0";
  const body = info.body || "You have a new update.";
  e.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      data: { url: "./" },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const c of list) {
          if ("focus" in c) return c.focus();
        }
        if (clients.openWindow) return clients.openWindow("./");
      }),
  );
});
