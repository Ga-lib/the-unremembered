// Keeps the whole game on the device. scripts/build-sw.mjs fills in the version and the file list.
const PREFIX = 'the-unremembered:';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;

// 'no-cache' asks the server whether each file has changed, so an update only downloads what is new.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'no-cache' })))));
});

// Other sites can share this address, so only this game's old caches are removed. Saves are not kept in a cache.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

// A new version waits until the player chooses to update.
self.addEventListener('message', (event) => { if (event.data === 'update') self.skipWaiting(); });

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const stored = await cache.match(request, { ignoreSearch: true });
    if (stored) return stored;
    if (request.mode === 'navigate') return (await cache.match('index.html')) ?? fetch(request);
    return fetch(request);
  })());
});
