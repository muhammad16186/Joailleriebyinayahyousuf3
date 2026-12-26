const CACHE_NAME = 'joaillerie-pwa-v13';
const BASE_PATH = new URL('.', self.location.href).pathname;
const APP_SHELL_ASSETS = [
  BASE_PATH,
  `${BASE_PATH}manifest.json`,
  `${BASE_PATH}pwa-192x192.png`,
  `${BASE_PATH}pwa-512x512.png`,
  `${BASE_PATH}pwa-maskable-512x512.png`,
  `${BASE_PATH}apple-touch-icon.png`,
  `${BASE_PATH}assets/joaillerie/brand-logo.jpg`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        APP_SHELL_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' }))
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isViteDevRequest(url) {
  const path = url.pathname;
  return (
    path.startsWith('/node_modules/') ||
    path.startsWith('/@vite/') ||
    path.startsWith('/@fs/') ||
    path.startsWith('/@id/') ||
    path.startsWith(`${BASE_PATH}src/`) ||
    path === '/@react-refresh' ||
    path.endsWith('.ts') ||
    path.endsWith('.tsx') ||
    path.endsWith('.jsx') ||
    url.searchParams.has('v') ||
    url.searchParams.has('t') ||
    url.searchParams.has('import')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Never intercept cross-origin requests (e.g. embedded JotForm, fonts)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never cache the service worker script, API endpoints, or Vite dev modules
  if (
    url.pathname === `${BASE_PATH}service-worker.js` ||
    url.pathname.startsWith(`${BASE_PATH}api/`) ||
    isViteDevRequest(url)
  ) {
    return;
  }

  // Network-first for manifest and HTML navigations so updates always arrive cleanly
  if (request.mode === 'navigate' || url.pathname === `${BASE_PATH}manifest.json`) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const cacheKey = url.pathname === `${BASE_PATH}manifest.json` ? `${BASE_PATH}manifest.json` : BASE_PATH;
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(url.pathname === `${BASE_PATH}manifest.json` ? `${BASE_PATH}manifest.json` : BASE_PATH)
        )
    );
    return;
  }

  // Cache-first for same-origin static assets (product photos, icons, production bundles)
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
    })
  );
});
