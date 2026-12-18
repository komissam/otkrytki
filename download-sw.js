const cacheName = 'otkrytki-downloads-v1';
const downloadPath = new URL('_download/', self.registration.scope).href;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(downloadPath)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(event.request.url);
    for (const key of await cache.keys()) {
      const entry = await cache.match(key);
      if (Date.now() - Number(entry?.headers.get('X-Download-Created')) > 1800000) {
        await cache.delete(key);
      }
    }
    return response || new Response('Выберите формат заново, чтобы скачать открытку', {status: 404});
  })());
});
