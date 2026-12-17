/* راتبي — service worker (v2: network-first للصفحات، cache-first للملفات الثابتة) */
const V='ratby-v2';
const CORE=['./','index.html','sources.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  const isDoc = req.mode==='navigate' || (req.headers.get('accept')||'').includes('text/html');
  if(isDoc){
    // network-first: التحديثات توصل فورًا، والكاش شبكة أمان لما مفيش نت
    e.respondWith(
      fetch(req).then(res=>{
        if(res&&res.status===200){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp));}
        return res;
      }).catch(()=>caches.match(req).then(hit=>hit||caches.match('index.html')))
    );
    return;
  }
  // cache-first للملفات الثابتة
  e.respondWith(
    caches.match(req).then(hit=>hit||fetch(req).then(res=>{
      if(res&&res.status===200){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp));}
      return res;
    }))
  );
});
