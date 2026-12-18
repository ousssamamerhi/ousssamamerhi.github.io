/* NPA IM Tools: keeps the launcher page available when the network is slow or offline.
   Only this folder's own files are cached; ArcGIS requests and the tools themselves always go to the network. */
const CACHE = "im-tools-v3";
const SHELL = ["./", "./index.html", "./get-started.html", "./migration.html", "./status-cascade.html", "./validator.html", "./notebooks.html", "./site.css", "./site.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL("./", self.registration.scope).pathname)) return;
  // network first, so a new version is used as soon as it is uploaded; the cache is only the fallback
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
});
