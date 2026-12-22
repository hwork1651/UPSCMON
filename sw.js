/* UPSCMON service worker: scope-isolated cache per GitHub Pages repo, live APIs never cached */
const SCOPE_TAG = (self.registration && self.registration.scope
  ? new URL(self.registration.scope).pathname
  : '/').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase() || 'root';
const V = 'upscmon-v170-release-' + SCOPE_TAG;
const SHELL = ['./index.html', './ai-config.js', './manifest.webmanifest', './icon-192.png?v=80', './icon-512.png?v=80', './maskable-512.png?v=80', './apple-touch-icon.png?v=80'];
const CDN = /^(cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|tessdata\.projectnaptha\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const LIVE = /(script\.google\.com|script\.googleusercontent\.com|ntfy\.sh|generativelanguage\.googleapis\.com|aiplatform\.googleapis\.com|pollinations\.ai|formsubmit\.co|emailjs\.com|ipapi\.co|geojs\.io|translate|mymemory|lingva|tmpfiles|catbox|corsproxy|allorigins|codetabs|thehindu|bhaskar|pib\.gov|economictimes|wikipedia)/;
const BUILD = 'upscmon-20261222-v170';
async function boundedFetch(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),30000);try{const r=await fetch(url,{cache:'no-store',signal:c.signal});const bytes=await r.arrayBuffer();const headers=new Headers(r.headers);headers.delete("content-encoding");headers.delete("content-length");return new Response(bytes,{status:r.status,statusText:r.statusText,headers});}finally{clearTimeout(t);}}
self.addEventListener('install', e => {
  e.waitUntil((async()=>{
    const manifest = await boundedFetch('./version.json').then(r=>{if(!r.ok)throw Error('Manifest unavailable');return r.json();});
    if(manifest.buildSig!==BUILD) throw Error('Release not ready');
    const previous=(await caches.keys()).filter(k=>/^upscmon-v\d+-release-/.test(k)&&k.endsWith('-release-'+SCOPE_TAG)&&k!==V).sort((a,b)=>Number(b.match(/v(\d+)/)[1])-Number(a.match(/v(\d+)/)[1]));
    async function hash(r){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}
    const responses=await Promise.all(SHELL.map(async u=>{
      const expectedHash=manifest.shellHashes?.[u];
      if(u!=='./index.html'&&expectedHash)for(const key of previous){const cached=await (await caches.open(key)).match(u);if(cached&&await hash(cached)===expectedHash)return [u,cached];}
      const r=await boundedFetch(u); if(!r.ok)throw Error('Missing '+u);
      const key=u==='./'?'./index.html':u;
      const expected=manifest.shellHashes?.[key];
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
      if(!expected||digest!==expected)throw Error('Release mismatch '+u); return [u,r];
    }));
    const c=await caches.open(V); try{await Promise.all(responses.map(([u,r])=>c.put(u,r)));}catch(err){await caches.delete(V);throw err;}
  })());
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (LIVE.test(u.hostname) || /\/version\.json$/i.test(u.pathname)) return;
  // Version verification and explicit update downloads must never fall back to stale shell.
  if (u.origin === location.origin && u.searchParams.has("_u")) { e.respondWith(fetch(r, {cache: "no-store"})); return; }
  if (u.origin === location.origin) {
    const shellURL = SHELL.find(x=>new URL(x,self.registration.scope).pathname===u.pathname);
    if((r.mode==='navigate' && (u.pathname===new URL('./',self.registration.scope).pathname || u.pathname===new URL('./index.html',self.registration.scope).pathname))||shellURL){e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'./index.html':shellURL)).then(m=>m||fetch(r)));return;}
  }
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r, {cache: 'no-store'}).then(res => {
        if (res.status >= 500) throw new Error('Temporary server failure');
        if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)).catch(() => {}); }
        return res;
      }).catch(() => caches.open(V).then(c => c.match(r, { ignoreSearch: false }).then(m => m || (r.mode === 'navigate' ? c.match('./index.html') : Response.error()))))
    );
    return;
  }
  if (CDN.test(u.hostname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(async m => {
      if (!m) {
        const prior = (await caches.keys()).filter(k => /^upscmon-v\d+-release-/.test(k) && k.endsWith("-release-" + SCOPE_TAG) && k !== V).reverse();
        for (const key of prior) { m = await (await caches.open(key)).match(r); if (m) break; }
      }
      const net = fetch(r, {cache: 'no-store'}).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {}); return res; }).catch(() => m);
      return m || net.then(res => res || Response.error());
    })));
  }
});
self.addEventListener('message', e => { if (e.data === 'skip') e.waitUntil(self.skipWaiting()); });

self.addEventListener('message', e => { if(e.data==='UPSCMON_BUILD' && e.ports && e.ports[0]) e.ports[0].postMessage(BUILD); });
