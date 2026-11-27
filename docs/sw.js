// Offline support. The tide math runs on the device, so the app works with no signal
// once these files are cached. 82546bf393 changes on every build, which swaps in the new files.
const CACHE = "tides-82546bf393";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./catalog.json", "./icons/icon-192.png",
  "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-32.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages: try the network first so updates show up, fall back to the cache offline.
// Everything else (icons, Google Fonts): cache first, then keep a copy of what we fetch.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Station downloads from NOAA go straight to the network; the app saves what it needs.
  if (new URL(req.url).hostname.endsWith("noaa.gov")) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { caches.open(CACHE).then((c) => c.put("./index.html", res.clone())); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") caches.open(CACHE).then((c) => c.put(req, res.clone()));
      return res;
    }))
  );
});
