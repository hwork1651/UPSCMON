/* UPSCMON service worker: scope-isolated cache per GitHub Pages repo, live APIs never cached */
const SCOPE_TAG = (self.registration && self.registration.scope
  ? new URL(self.registration.scope).pathname
  : '/').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase() || 'root';
const V = 'upscmon-v316-release-' + SCOPE_TAG;
const SHELL = ['./index.html', './ai-config.js', './manifest.webmanifest', './manifest-android.webmanifest', './icon-192.png?v=80', './icon-512.png?v=80', './maskable-512.png?v=80', './apple-touch-icon.png?v=80','./upsc-data-270-a.js','./upsc-data-270-b.js','./upsc-app-310.js','./whiteboard-config.js','./whiteboard-314.js', './live-ai-classroom.html'];
const CDN = /^(cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|tessdata\.projectnaptha\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
const LIVE = /(script\.google\.com|script\.googleusercontent\.com|ntfy\.sh|generativelanguage\.googleapis\.com|aiplatform\.googleapis\.com|pollinations\.ai|formsubmit\.co|emailjs\.com|ipapi\.co|geojs\.io|ipwho\.is|translate|mymemory|lingva|tmpfiles|catbox|corsproxy|allorigins|codetabs|thehindu|bhaskar|pib\.gov|economictimes|wikipedia)/;
const BUILD = 'upscmon-20261229-v316';
const SCOPE = new URL(self.registration.scope);
const scopedVersions=async()=>(await caches.keys()).filter(k=>/^upscmon-v\d+-release-/.test(k)&&k.endsWith('-release-'+SCOPE_TAG)).sort((a,b)=>Number(b.match(/v(\d+)/)[1])-Number(a.match(/v(\d+)/)[1]));
async function prune(){const old=(await scopedVersions()).filter(k=>k!==V);await Promise.all(old.slice(2).map(k=>caches.delete(k).catch(()=>false)));}
async function report(phase,message,percent){
 try{const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of clients){const u=new URL(c.url);if(u.origin===SCOPE.origin&&u.pathname.startsWith(SCOPE.pathname))c.postMessage({type:'UPSCMON_UPDATE_PROGRESS',build:BUILD,phase,message:percent==null?message:percent+"% · "+message,percent});}}catch(e){}
}
async function boundedFetch(file,ms=60000,retries=2){
 let lastErr;
 for(let attempt=0;attempt<=retries;attempt++){
   if(attempt>0)await new Promise(r=>setTimeout(r,attempt===1?600:1400));
   const c=new AbortController(), u=new URL(file,SCOPE);u.searchParams.set('_u',Date.now()+'-'+Math.random().toString(36).slice(2));
   let timer;
   try{
     return await Promise.race([(async()=>{
       const r=await fetch(u,{cache:'no-store',signal:c.signal});
       if(!r.ok){
         const err=Error('HTTP '+r.status+' for '+file);
         err.retryable=r.status>=500||r.status===429||r.status===408;
         throw err;
       }
       const bytes=await r.arrayBuffer();
       const headers=new Headers(r.headers);headers.delete('content-encoding');headers.delete('content-length');
       return new Response(bytes,{status:r.status,statusText:r.statusText,headers});
     })(),new Promise((_,reject)=>{timer=setTimeout(()=>{c.abort();const e=Error('Download timed out: '+file);e.retryable=true;reject(e);},ms);})]);
   }catch(e){
     lastErr=e;
     if(attempt>=retries||e.retryable===false)throw e;
   }finally{clearTimeout(timer);}
 }
 throw lastErr||Error('Download failed: '+file);
}
async function hash(r){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');}
async function release(){
 const manifest=await boundedFetch('./version.json',25000,2).then(r=>r.json());
 if(manifest.buildSig!==BUILD||manifest.versionNum!==316||!SHELL.every(f=>/^[a-f0-9]{64}$/i.test(manifest.shellHashes?.[f]||'')))throw Error('Release metadata mismatch. Publish sw.js, index.html and version.json together.');
 return manifest;
}
self.addEventListener('install', e=>{
 e.waitUntil((async()=>{
   let wrote=false,preexisting=false;
   try{
     await report('downloading','Checking release metadata…',2);
     const m=await release(),previous=await scopedVersions();preexisting=previous.includes(V);
     const c=await caches.open(V);wrote=true;
     let n=0;
     // Sequential (1-by-1) verify & cache write prevents Android WebView/mobile-data RAM spikes & parallel timeouts.
     for(const file of SHELL){
       const expected=m.shellHashes[file].toLowerCase();
       let verified=null;
       for(const key of previous.slice(0,3)){
         const r=await (await caches.open(key)).match(file);
         if(r&&await hash(r)===expected){verified=r;break;}
       }
       if(!verified){
         const timeoutMs=/\.(?:html|js)(?:\?|$)/i.test(file)?90000:45000;
         let r=await boundedFetch(file,timeoutMs,2);
         if(await hash(r)!==expected){
           // Retry once on transient proxy/CDN mismatch before rejecting
           r=await boundedFetch(file,timeoutMs,1);
           if(await hash(r)!==expected)throw Error('Hosted release mismatch: '+file);
         }
         verified=r;
       }
       // Hashes alone do not prove the HTML reports the same version as the manifest.
       // Reject inconsistent releases before activation, even if their hashes are valid.
       if(file==='./index.html'){
         const html=await verified.clone().text();
         const version=html.match(/const APP_RUNNING_VERSION_NUM\s*=\s*(\d+)\s*;/);
         const signature=html.match(/const CURRENT_APP_BUILD_SIG\s*=\s*"([^"]+)"/);
         const updater=html.match(/const version=recovery\?0:(\d+), build=recovery\?'':"([^"]+)"/);
         if(!version||Number(version[1])!==m.versionNum||!signature||signature[1]!==m.buildSig||!updater||Number(updater[1])!==m.versionNum||updater[2]!==m.buildSig)throw Error('Hosted HTML version mismatch. Publish a consistent release.');
       }
       await c.put(file,verified.clone());
       await report('verifying','Verified & saved '+(++n)+' of '+SHELL.length+' files',5+Math.floor(n*84/SHELL.length));
     }
     const latest=await release();if(SHELL.some(f=>latest.shellHashes[f]!==m.shellHashes[f]))throw Error('Hosted files changed during installation. Retry.');
     await report('ready','All '+SHELL.length+' release files verified and saved.',92);
   }catch(err){
     if(wrote&&!preexisting)await caches.delete(V).catch(()=>false);
     await report('error',String(err.message||err).slice(0,240));throw err;
   }
 })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();try{await prune();}catch(e){}})()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Optional language packs are verified and managed in a dedicated persistent cache.
  if(u.origin===SCOPE.origin&&(u.pathname.startsWith(SCOPE.pathname+'voice/')||u.pathname.startsWith(SCOPE.pathname+'voice-')))return;
  if (LIVE.test(u.hostname) || /\/(brain-config\.json|version\.json|sw\.js|update-recovery\.html)$/i.test(u.pathname)) return;
  // Version verification and explicit update downloads must never fall back to stale shell.
  if (u.origin === location.origin && u.searchParams.has("_u")) { e.respondWith(fetch(r, {cache: "no-store"})); return; }
  if (u.origin === location.origin) {
    const shellURL = SHELL.find(x=>new URL(x,self.registration.scope).pathname===u.pathname);
    if((r.mode==='navigate' && (u.pathname===new URL('./',self.registration.scope).pathname || u.pathname===new URL('./index.html',self.registration.scope).pathname))||shellURL){e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'./index.html':shellURL)).then(m=>m||fetch(r,{cache:'no-store'})));return;}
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

// Deliver only an internal tab name. The signed-in page decides when it can open it.
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=String(event.notification.data?.targetNav||'');
  const path=new URL('./',SCOPE);
  const valid=['syllabus','pyq','future','ai-paper','ca','dailypaper','ncert','lens','faculty','planner'].includes(target);
  event.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const page=list.find(c=>{
      const u=new URL(c.url);
      return u.origin===path.origin&&(u.pathname===path.pathname||u.pathname===path.pathname+'index.html');
    });
    if(page){
      if(valid)page.postMessage({type:'UPSCMON_OPEN_NOTICE',target});
      return page.focus();
    }
    if(valid)path.searchParams.set('upscmon-notice',target);
    return self.clients.openWindow(path.href);
  })());
});

// UPSCMON Live AI Classroom v315
