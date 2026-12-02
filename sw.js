/* Frontier Watch: works offline with the last loaded brief. Always tries the network first. */
const C="fw-v1";
const CORE=["/","/index.html","/favicon.svg","/manifest.webmanifest","/icon-192.png","/brief.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    const key=u.pathname.endsWith("/brief.json")?"/brief.json":(r.mode==="navigate"?"/":r);
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res})
      .catch(()=>caches.match(key,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("/index.html"):null)).then(m=>m||Response.error())));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>m);return m||f})));
  }
});
