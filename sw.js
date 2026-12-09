/* UPSCMON service worker: app opens offline, live APIs are never cached */
const V = 'upscmon-v58';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const CDN = /^(cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|tessdata\.projectnaptha\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const LIVE = /(script\.google\.com|script\.googleusercontent\.com|ntfy\.sh|generativelanguage\.googleapis\.com|aiplatform\.googleapis\.com|pollinations\.ai|formsubmit\.co|emailjs\.com|ipapi\.co|geojs\.io|translate|mymemory|lingva|tmpfiles|catbox|corsproxy|allorigins|codetabs|thehindu|bhaskar|pib\.gov|economictimes|wikipedia)/;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (LIVE.test(u.hostname) || /\/version\.json$/i.test(u.pathname)) return;                       // always live, never cached
  if (u.origin === location.origin) {                      // app files: network first, cache fallback
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
    return;
  }
  if (CDN.test(u.hostname)) {                              // libraries: cached after first use
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
