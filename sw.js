/* Mi Español – funcționare offline. Schimbă VERSION când actualizezi fișierele. */
const VERSION = "mi-espanol-v2";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/data/weeks.js", "js/data/lessons.js", "js/platform.js", "js/core.js",
  "js/lessons.js", "js/games.js", "js/auth.js", "js/main.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // AI, fonturi: direct din rețea
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
