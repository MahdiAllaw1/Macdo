const scope = self.registration.scope;
const cachePrefix = 'shift-atelier-' + scope + ':';
const release = '__SHIFT_RELEASE__';
const cacheName = cachePrefix + release;
const shell = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const page = await fetch(shell, { cache: 'reload' });
    if (!page.ok) throw new Error('Shell unavailable');
    const html = await page.clone().text();
    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)]
      .map(match => new URL(match[1], shell).href).filter(url => url.startsWith(scope));
    await cache.addAll([...new Set([...assets,'icon.svg','manifest.webmanifest'].map(path => new URL(path, scope).href))]);
    await cache.put(shell, page);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const stale = (await caches.keys()).filter(key => key.startsWith(cachePrefix) && key !== cacheName);
    await Promise.all(stale.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch {}
      return (await cache.match(shell)) ?? Response.error();
    }
    return (await cache.match(request)) ?? fetch(request);
  })());
});
