const CACHE='family-trip-v2-preview-8';
const THUMBS='family-trip-v2-thumbnails-1';
const CORE=['./','./index.html','./assets/app.css','./assets/tailwind.min.css','./vendor/daisyui.css','./vendor/lucide.min.js','./assets/Quicksand.woff2','./src/app.js','./src/components.js','./src/pages.js','./src/extras.js','./data/extras.json','./assets/icon.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable-512.png','./assets/apple-touch-icon.png','./src/storage.js','./src/legacy.js','./vendor/react.production.min.js','./vendor/react-dom.production.min.js','./vendor/htm.umd.js','./manifest.webmanifest','./data/days.json',...Array.from({length:8},(_,i)=>'./data/day-'+String(i+1).padStart(2,'0')+'.json')];
const base=new URL('./',self.location);
const entry=new URL('index.html',base).href;
const coreUrls=new Set(CORE.map(p=>new URL(p,base).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('family-trip-v2-preview-')&&k!==CACHE).map(k=>caches.delete(k)))));
});
async function cachedCore(key,request){
  const cache=await caches.open(CACHE);
  const hit=await cache.match(key);
  return hit||fetch(request);
}
self.addEventListener('fetch',event=>{
  const request=event.request,u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==base.origin)return;
  if(u.pathname.startsWith(new URL('../foto/thumb/',base).pathname)){
    event.respondWith(caches.open(THUMBS).then(cache=>cache.match(request)).then(hit=>hit||fetch(request)));
    return;
  }
  if(!u.pathname.startsWith(base.pathname))return;
  // A versioned, precached app shell must not depend on network/reload semantics.
  if(request.mode==='navigate'&&(u.pathname===base.pathname||u.pathname===new URL(entry).pathname)){
    event.respondWith(cachedCore(entry,request));
    return;
  }
  if(coreUrls.has(u.href)){
    event.respondWith(cachedCore(u.href,request));
  }
});
