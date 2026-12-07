const V='lln-v30';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).then(()=>c.add(LIB).catch(()=>{}))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fromCache=req=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./')).then(r=>r||caches.match('index.html'));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
    if(self.navigator&&self.navigator.onLine===false){e.respondWith(fromCache(e.request).then(c=>c||fetch(e.request)));return}
    // network first, but give up after 3 s (slow or no connection) and use the saved copy
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
    e.respondWith(Promise.race([net,new Promise(res=>setTimeout(res,3000))]).then(r=>r||fromCache(e.request).then(c=>c||net)).catch(()=>fromCache(e.request)));
    return;
  }
  // saved copy first; otherwise network, but never hang longer than 5 s
  e.respondWith(caches.match(e.request,{ignoreSearch:u.origin===location.origin}).then(r=>r||Promise.race([
    fetch(e.request).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}),
    new Promise(res=>setTimeout(()=>res(Response.error()),5000))]).catch(()=>Response.error())));
});
