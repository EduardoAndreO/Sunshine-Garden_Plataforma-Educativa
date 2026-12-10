// Service worker de Sunshine Garden (entregable 10).
// Estrategia principal: network-first. Los datos del jardín cambian y deben verse frescos; la caché solo
// sirve cuando no hay red. Los estáticos con nombre fijo se precachean al instalar.
// Frontera offline: sin red se ven las páginas ya visitadas y la página offline; nada se escribe sin red todavía
// (la cola offline idempotente llega con ADR-003).
const CACHE = 'sunshine-garden-v1';
// Sin .html: es la URL que usa el sitio (vercel.json la reescribe a /offline.html). Con cleanUrls, /offline.html
// respondía un 308 y una respuesta redirigida no sirve para una navegación.
const PAGINA_OFFLINE = '/offline';

const PRECACHE = [
  '/',
  '/login',
  PAGINA_OFFLINE,
  '/css/app.css',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

// Al cambiar el nombre de la caché (v1 → v2) se borran las viejas para no servir archivos obsoletos.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

const esMismoOrigen = (url) => url.origin === self.location.origin;

// Guardar en caché es un extra: si falla (por ejemplo, sin espacio), la respuesta igual llega a la usuaria.
const guardarEnCache = (cache, peticion, respuesta) =>
  cache.put(peticion, respuesta).catch((error) => console.warn('No se pudo guardar en caché', error));

// El portal privado y la API nunca se guardan: los datos de menores no quedan en la caché del teléfono.
const esPrivado = (url) => url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin');

async function primeroLaRed(peticion) {
  const cache = await caches.open(CACHE);
  try {
    const respuesta = await fetch(peticion);
    if (respuesta.ok) guardarEnCache(cache, peticion, respuesta.clone());
    return respuesta;
  } catch {
    const guardada = await cache.match(peticion, { ignoreSearch: true });
    if (guardada) return guardada;
    if (peticion.mode === 'navigate') return cache.match(PAGINA_OFFLINE);
    return Response.error();
  }
}

// Los archivos de /assets/ llevan hash en el nombre: si el nombre no cambió, el contenido tampoco.
async function primeroLaCache(peticion) {
  const guardada = await caches.match(peticion);
  if (guardada) return guardada;
  const respuesta = await fetch(peticion);
  if (respuesta.ok) {
    const cache = await caches.open(CACHE);
    guardarEnCache(cache, peticion, respuesta.clone());
  }
  return respuesta;
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !esMismoOrigen(url)) return;
  if (esPrivado(url)) {
    if (request.mode === 'navigate') {
      evento.respondWith(fetch(request).catch(() => caches.match(PAGINA_OFFLINE)));
    }
    return;
  }
  if (url.pathname.startsWith('/assets/')) {
    evento.respondWith(primeroLaCache(request));
    return;
  }
  evento.respondWith(primeroLaRed(request));
});
