const ROOT = self.registration.scope;
const CACHE = `sabura-${ROOT}-__BUILD_ID__`;
const indexURL = new URL('index.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch(indexURL, {cache:'reload'});
    if (!response.ok) throw Error('Cannot cache app');
    const html = await response.text();
    const assets = [...html.matchAll(/(?:src|href)="([^\"]+\.(?:js|css))"/g)].map(m=>new URL(m[1], indexURL).href);
    if (!assets.length) throw Error('Production assets missing');
    await cache.addAll(assets);
    await cache.put(indexURL, new Response(html,{headers:{'Content-Type':'text/html'}}));
    // Activate on the next visit, not in the middle of a user's entry.
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(`sabura-${ROOT}-`) && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method!=='GET' || !event.request.url.startsWith(ROOT)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(CACHE);
    // Pin the shell and its assets to one build. A new worker installs updates atomically.
    if (event.request.mode==='navigate') return (await cache.match(indexURL)) || fetch(event.request);
    const cached=await cache.match(event.request,{ignoreVary:true});
    return cached || fetch(event.request);
  })());
});

self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting())});
