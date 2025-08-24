/**
 * Service Worker de la PWA del inventario
 *
 * Qué hace:
 * - Precarga (precache) los recursos listados en ASSETS durante la instalación para uso offline.
 * - En la activación elimina cachés antiguas (controladas por la constante CACHE) y toma control inmediato.
 * - Intercepta peticiones (fetch) y aplica estrategias de caché:
 *   · document/script/style → network-first (trae de red y actualiza caché; si falla, usa caché).
 *   · image → cache-first (sirve de caché; si no está, va a red y guarda).
 *   · resto → network-first con fallback a caché.
 * - No intercepta tráfico de Firebase/Google (firebaseio.com / googleapis.com) para no interferir con la
 *   capa offline de Firestore.
 *
 * Notas:
 * - Incrementa la versión de CACHE para forzar actualización de los assets cacheados tras cambios.
 * - La entrada "./" asegura que la URL raíz (/) se precargue y funcione offline.
 */
// sw.js
const CACHE = "pwa-inventario-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./mapas.js",
  "./lista.html",
  "./lista.js",
  "./editor.js",
  "./text-utils.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./Img/icon.webp",
  "./data/synonyms-es.min.norm.reduc.json",
  "./Img/Casa.webp",
  "./Img/Habitacion/Habitacion.webp",
  "./Img/Habitacion/Habitacion_Armario.webp",
  "./Img/Habitacion/Habitacion_Cama.webp",
  "./Img/Habitacion/Habitacion_Mesillas.webp",
  "./Img/Habitacion/Habitacion_Mueble.webp",
  "./Img/Pasillo.webp",
  "./Img/Baño.webp",
  "./Img/Cocina.webp",
  "./Img/Salon.webp",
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
      const destination = request.destination;
      const isNavOrCode = destination === "document" || destination === "script" || destination === "style";
      const isImage = destination === "image";

      // Network-first for docs and JS/CSS to avoid stale code
      if (isNavOrCode) {
        try {
          const fresh = await fetch(new Request(request, { cache: "no-store" }));
          const cache = await caches.open(CACHE);
          cache.put(request, fresh.clone());
          return fresh;
        } catch {
          const cached = await caches.match(request);
          return cached || Response.error();
        }
      }

      // Cache-first for images (good for offline) — prefer .webp
      if (isImage) {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const fresh = await fetch(request);
          // Solo cachea imágenes
          const cache = await caches.open(CACHE);
          cache.put(request, fresh.clone());
          return fresh;
        } catch {
          return cached || Response.error();
        }
      }

      // Default: network-first with cache fallback
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE);
        cache.put(request, fresh.clone());
        return fresh;
      } catch {
        const cached = await caches.match(request);
        return cached || Response.error();
      }
    })()
  );
});
