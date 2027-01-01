// Keeps the TV slideshow running through Wi-Fi drops: the page, its code and every flyer are kept on the device.
const SW = `
const CACHE = "triveni-tv-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - 250; i++) await cache.delete(keys[i]);
}
async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (e) {
    const hit = await cache.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    throw e;
  }
}
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) { cache.put(req, res.clone()); trim(cache); }
  return res;
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const p = url.pathname;
  if (p === "/tv" || p === "/tv/data" || e.request.mode === "navigate") return e.respondWith(networkFirst(e.request));
  if (p.startsWith("/_next/static/") || p.startsWith("/_next/image") || p.startsWith("/img/") || /\\.(woff2?|png|jpe?g|webp|svg)$/.test(p)) return e.respondWith(cacheFirst(e.request));
});
`;

export function GET() {
  return new Response(SW, {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache", "Service-Worker-Allowed": "/" },
  });
}
