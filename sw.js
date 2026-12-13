const CACHE="orvex-code-v16";
const FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Stale-while-revalidate: instant start from cache, refresh in the background.
// Query strings are ignored so "index.html?x=1" still works offline.
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||!r.url.startsWith(self.location.origin))return;
  const u=new URL(r.url);u.search="";u.hash="";const key=u.href;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(key);
    const net=fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;
    if(res)return res;
    return(r.mode==="navigate"&&await c.match("./index.html"))||Response.error();
  })());
});
