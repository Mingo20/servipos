const CACHE = "servipos-v1";
const ARCHIVOS = ["", "index.html", "css/servipos.css?v=1", "js/vista.js?v=1", "js/ruta.js?v=1", "js/sound.js?v=1",
  "js/sectores.js?v=1", "js/datos.js?v=1", "js/ui.js?v=1", "js/pantallas.js?v=1", "js/app.js?v=1", "icon.svg", "manifest.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)).catch(() => {}); return res;
  }).catch(() => caches.match("index.html"))));
});
