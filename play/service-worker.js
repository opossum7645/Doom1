// The build fills in VERSION and FILES (see vite.config.ts). Cache first: after one visit the game runs with no network.
const VERSION = "a80e80503f", CACHE = 'doomforge-' + VERSION, FILES = ["assets/germania-one-latin-400-normal-CGDQoG8m.woff2","assets/index-B45YNQDH.js","assets/index-BtfzC84R.css","assets/phaser-0YPJO2g1.js","assets/saira-semi-condensed-latin-500-normal-CiaVVmmg.woff2","assets/saira-semi-condensed-latin-600-normal-ByFdcYtH.woff2","assets/saira-semi-condensed-latin-700-normal-Dob09zZV.woff2","audio/absorb.wav","audio/apoc.wav","audio/back.wav","audio/battle1.mp3","audio/battle2.mp3","audio/battle3.mp3","audio/bigdie.wav","audio/blade.wav","audio/blaster.wav","audio/boom.wav","audio/boss1.mp3","audio/boss2.mp3","audio/bossdown.wav","audio/buy.wav","audio/cannon.wav","audio/card.wav","audio/chest.wav","audio/coin.wav","audio/combo.wav","audio/crit.wav","audio/dash.wav","audio/defeat.wav","audio/die.wav","audio/error.wav","audio/evolve.wav","audio/fusion.wav","audio/gauntlets.wav","audio/heal.wav","audio/hit.wav","audio/hurt.wav","audio/laser.wav","audio/levelup.wav","audio/loops.json","audio/menu.mp3","audio/open.wav","audio/p_barrier.wav","audio/p_core.wav","audio/p_dragon.wav","audio/p_gravity.wav","audio/p_inferno.wav","audio/p_nova.wav","audio/p_plasma.wav","audio/p_soul.wav","audio/p_thunder.wav","audio/p_time.wav","audio/p_titanfist.wav","audio/p_warp.wav","audio/reactor.wav","audio/repeater.wav","audio/roar.wav","audio/rockets.wav","audio/shotgun.wav","audio/slam.wav","audio/teleport.wav","audio/ui.wav","audio/ult.wav","audio/victory.wav","audio/warn.wav","audio/xp.wav","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/shot-phone.png","icons/shot-wide.png","index.html","manifest.json"];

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
