// The build fills in VERSION and FILES (see vite.config.ts). Cache first: after one visit the game runs with no network.
const VERSION = '__VERSION__', CACHE = 'doomforge-' + VERSION, FILES = [/*__FILES__*/];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('doomforge-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/** Safari asks for audio in byte ranges and rejects a plain 200 answer. */
async function ranged(req, res) {
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), a = +m[1], z = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(a, z + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${a}-${z}/${buf.byteLength}`, 'Content-Length': String(z - a + 1) } });
}
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true, ignoreVary: true });
    if (hit) return ranged(r, hit);
    return fetch(r);
  })());
});
