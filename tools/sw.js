// Versioned per build and isolated to the app's own scope.
const prefix='open-ww:'+self.registration.scope+':';
const name=prefix+'__REVISION__';
const files=__FILES__;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(name).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==name) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  const base=self.registration.scope;
  const path=url.href===base?'index.html':url.href.slice(base.length);
  if(!url.href.startsWith(base)||!files.includes(path)) return;
  event.respondWith(caches.open(name).then(async cache=>(await cache.match(path))||fetch(event.request)));
});
