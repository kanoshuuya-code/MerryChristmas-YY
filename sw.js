const STATIC = 'yy-snow-v3-' + self.registration.scope;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // Clear only this site's legacy files, including any cached video.
  for (const key of ['xmas-static-v1', 'xmas-static-v2']) {
    if (!(await caches.has(key))) continue;
    const cache = await caches.open(key);
    const entries = await cache.keys();
    await Promise.all(entries.filter(r => r.url.startsWith(self.registration.scope)).map(r => cache.delete(r)));
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope) || req.headers.has('range')) return;
  const file = req.url.slice(self.registration.scope.length).split('?')[0];
  if (!/^(?:wasm\/[^/]+|gesture_recognizer\.task|tasks-vision\.js|assets\/[^/]+|index\.html|letters\.js|hands\.js|lights\.js|christmas\.js|winter\.css|(?:park|crystal)\.(js|css))?$/.test(file)) return;
  const immutable = /^(?:wasm\/|gesture_recognizer|tasks-vision|assets\/)/.test(file);
  event.respondWith((async () => {
    const cache = await caches.open(STATIC).catch(() => null);
    const hit = await cache?.match(req);
    if (immutable && hit) return hit;
    try {
      const res = await fetch(req, {cache: 'no-cache'});
      if (res.ok && cache) await cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (error) {
      if (hit) return hit;
      throw error;
    }
  })());
});
