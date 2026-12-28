// Generated into dist/sw.js by scripts/build.mjs. Other apps live on this origin (timelessp.github.io) and share its Cache Storage:
// this worker only ever touches caches whose names start with "Dimensions-".
const PAGE_CACHE = 'Dimensions-v__APP_VERSION__';
const HANDS_CACHE = 'Dimensions-hands-__HANDS_VERSION__'; // 22 MB, kept from one version of the page to the next
const PRECACHE = __PRECACHE_LIST__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(PAGE_CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'no-store' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('Dimensions-') && key !== PAGE_CACHE && key !== HANDS_CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function answer(request, url) {
  if (url.pathname.includes('/assets/vendor/mediapipe/')) { // hand tracking: fetched when first asked for, then never again
    const cache = await caches.open(HANDS_CACHE), hit = await cache.match(url.href, { ignoreSearch: true });
    if (hit) return hit;
    const fresh = await fetch(request);
    if (fresh.status === 200) await cache.put(url.href, fresh.clone());
    return fresh;
  }
  const cache = await caches.open(PAGE_CACHE), key = request.mode === 'navigate' ? './index.html' : url.href;
  const network = fetch(request, { cache: 'no-store' }).then(async (r) => { if (r.status === 200) await cache.put(key, r.clone()); return r; });
  const hit = await cache.match(key, { ignoreSearch: true });
  if (!hit) return network;
  // the network, but never wait more than 2 seconds when there is a copy
  return Promise.race([network.then((r) => (r.ok ? r : hit)).catch(() => hit), new Promise((resolve) => { setTimeout(() => resolve(hit), 2000); })]);
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;
  event.respondWith(answer(event.request, url));
});
