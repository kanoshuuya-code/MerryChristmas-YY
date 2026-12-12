/* 星愿水晶球 · 静态资源永久缓存
   策略：大文件（模型/wasm/引擎/音乐/视频）缓存优先，下载一次终身有效；
   页面本身（index.html）永远走网络，保证更新即时生效。 */
const C = "xmas-static-v2";
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  /* 网页本体：网络优先；GitHub 抽风打不开时，回退到本地存档 */
  if(u.origin === location.origin && (u.pathname.endsWith("/") || /index\.html$/.test(u.pathname))){
    e.respondWith((async function(){
      const c = await caches.open(C);
      try{
        const r = await fetch(e.request);
        if(r.ok) c.put(e.request, r.clone());
        return r;
      }catch(err){
        const hit = await c.match(e.request);
        if(hit) return hit;
        throw err;
      }
    })());
    return;
  }
  /* 只缓存本站 + 两个 CDN */
  const hostOK = u.origin === location.origin
    || /(^|\.)jsdelivr\.net$/.test(u.hostname)
    || /(^|\.)npmmirror\.com$/.test(u.hostname);
  if(!hostOK) return;
  /* 只缓存大文件类型 */
  if(!/\.(task|wasm|mjs|js|m4a|mp4|mov|png|jpe?g|woff2?)$/.test(u.pathname)) return;
  e.respondWith(caches.open(C).then(async function(c){
    const hit = await c.match(e.request);
    if(hit) return hit;
    const r = await fetch(e.request);
    if(r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
