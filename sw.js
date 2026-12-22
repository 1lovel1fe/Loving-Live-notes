const V='lln-v54';
const KEEP='lln-shell'; // fixed name: always holds the last working app, never deleted
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(SHELL);await c.add(LIB).catch(()=>{});
  const k=await caches.open(KEEP);for(const r of await c.keys()){const res=await c.match(r);if(res)await k.put(r,res.clone())}
})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==KEEP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const OFFLINE=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0;background:#16191d;color:#ddd;font:16px system-ui;display:grid;place-items:center;height:100svh;text-align:center;padding:24px"><div><p>Loving Live notes kon niet laden zonder internet.<br>Open de app één keer mét internet, dan werkt hij daarna ook offline.</p><button onclick="location.reload()" style="font:inherit;padding:10px 18px;border-radius:10px;border:1px solid #444;background:#222;color:#eee">Opnieuw proberen</button></div>`;
const fromCache=req=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./')).then(r=>r||caches.match('index.html'));
const wait=(ms,v)=>new Promise(res=>setTimeout(()=>res(v),ms));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
  if(e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
    // network first, but after 3 s (or when offline) use the saved copy; never a black screen
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone(),k=r.clone();caches.open(V).then(x=>x.put(e.request,c));caches.open(KEEP).then(x=>x.put(e.request,k))}return r});
    const offline=self.navigator&&self.navigator.onLine===false;
    e.respondWith((async()=>{
      const first=offline?null:await Promise.race([net.catch(()=>null),wait(3000,null)]);
      if(first)return first;
      const c=await fromCache(e.request);if(c)return c;
      const late=await Promise.race([net.catch(()=>null),wait(5000,null)]);
      return late||new Response(OFFLINE,{headers:{'Content-Type':'text/html; charset=utf-8'}});
    })());
    return;
  }
  // saved copy first; otherwise network, but never hang longer than 5 s
  e.respondWith(caches.match(e.request,{ignoreSearch:u.origin===location.origin}).then(r=>r||Promise.race([
    fetch(e.request).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}),
    wait(5000).then(()=>Response.error())]).catch(()=>Response.error())));
});
