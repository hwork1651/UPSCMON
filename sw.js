/* UPSCMON service worker: scope-isolated cache per GitHub Pages repo, live APIs never cached */
const SCOPE_TAG = (self.registration && self.registration.scope
  ? new URL(self.registration.scope).pathname
  : '/').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase() || 'root';
const V = 'upscmon-v94-' + SCOPE_TAG;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png?v=36', './icon-512.png?v=36', './maskable-512.png?v=36', './apple-touch-icon.png?v=36'];
const CDN = /^(cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|tessdata\.projectnaptha\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const LIVE = /(script\.google\.com|script\.googleusercontent\.com|ntfy\.sh|generativelanguage\.googleapis\.com|aiplatform\.googleapis\.com|pollinations\.ai|formsubmit\.co|emailjs\.com|ipapi\.co|geojs\.io|translate|mymemory|lingva|tmpfiles|catbox|corsproxy|allorigins|codetabs|thehindu|bhaskar|pib\.gov|economictimes|wikipedia)/;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, {cache: 'reload'}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V && (k.startsWith('upscmon-') && k.endsWith('-' + SCOPE_TAG) || /^upscmon-v\d+$/.test(k))).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (LIVE.test(u.hostname) || /\/version\.json$/i.test(u.pathname)) return;
  // Version verification and explicit update downloads must never fall back to stale shell.
  if (u.origin === location.origin && u.searchParams.has("_u") && r.mode !== "navigate") { e.respondWith(fetch(r, {cache: "no-store"})); return; }
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r, {cache: 'no-store'}).then(res => {
        if (res.status >= 500) throw new Error('Temporary server failure');
        if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)).catch(() => {}); }
        return res;
      }).catch(() => caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? c.match('./index.html') : Response.error()))))
    );
    return;
  }
  if (CDN.test(u.hostname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const net = fetch(r, {cache: 'no-store'}).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net.then(res => res || Response.error());
    })));
  }
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
