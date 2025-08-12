// sw.js
const CACHE = "pwa-inventario-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./img/plano.jpg",
  "./img/icon.webp",
  "./data/synonyms-es.min.json",
  "./Img/Casa.webp",
  "./Img/Habitacion/Habitacion.webp",
  "./Img/Habitacion/Habitacion_Armario.webp",
  "./Img/Habitacion/Habitacion_Cama.webp",
  "./Img/Habitacion/Habitacion_Mesillas.webp",
  "./Img/Habitacion/Habitacion_Mueble.webp",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => (k !== CACHE ? caches.delete(k) : null)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  // Para Firestore, deja pasar (usa su propia capa offline)
  const url = new URL(request.url);
  if (url.hostname.endsWith("firebaseio.com") || url.hostname.endsWith("googleapis.com")) {
    return; // no interceptar
  }
  e.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE);
        cache.put(request, fresh.clone());
        return fresh;
      } catch {
        return cached || Response.error();
      }
    })()
  );
});
