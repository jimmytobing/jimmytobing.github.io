const CACHE='family-trip-v2-preview-74';
const THUMBS='family-trip-v2-thumbnails-1';
const CORE = [
	'./',
	'./index.html',
	'./assets/app.css',
	'./assets/photo-unavailable.svg',
	'./assets/tailwind.min.css',
	'./vendor/daisyui.css',
	'./vendor/lucide.min.js',
	'./assets/Quicksand.woff2',
	'./src/app.js',
	'./src/scheduler.js',
	'./src/xperince.js',
	'./src/components.js',
	'./src/pages.js',
	'./src/extras.js',
	'./data/home.json',
	'./data/accommodation.json',
	'./data/food.json',
	'./data/classic.json',
	'./data/transport.json',
	'./data/budget.json',
	'./data/preparation.json',
	'./data/memories.json',
	'./data/sources.json',
	'./data/queue.json',
	'./assets/icon.svg',
	'./assets/icon-192.png',
	'./assets/icon-512.png',
	'./assets/icon-maskable-512.png',
	'./assets/apple-touch-icon.png',
	'./src/storage.js',
	'./src/legacy.js',
	'./vendor/react.production.min.js',
	'./vendor/react-dom.production.min.js',
	'./vendor/htm.umd.js',
	'./manifest.webmanifest',
	'./data/days.json',
	...Array.from({length:8},(_,i)=>'./data/day-'+String(i+1).padStart(2,'0')+'.json')
];
const base=new URL('./',self.location);
const entry=new URL('index.html',base).href;
const coreUrls=new Set(CORE.map(p=>new URL(p,base).href));
self.addEventListener('install',event=>{
	event.waitUntil(caches.open(CACHE).then(async cache => {
		await cache.addAll(CORE.map(p => new Request(new URL(p, base), { cache: 'reload' })));
		await self.skipWaiting();
	}));
});
self.addEventListener('activate',event=>{
	event.waitUntil((async () => {
		const keys = await caches.keys();
		await Promise.all(keys.filter(k => k.startsWith('family-trip-v2-preview-') && k !== CACHE).map(k => caches.delete(k)));
		await self.clients.claim();
	})());
});
async function cachedCore(key,request){
	const cache=await caches.open(CACHE);
	const hit=await cache.match(key);
	return hit||fetch(request);
}
async function thumbnail(request){
	const cache=await caches.open(THUMBS);
	const hit=await cache.match(request);
	if(hit)return hit;
	try{
		const response=await fetch(request);
		if(response.ok)return response;
	}catch{
		// An uncached optional photo is unavailable; the itinerary must remain usable.
	}
	const fallback=await caches.match(new URL('assets/photo-unavailable.svg',base).href,{cacheName:CACHE});
	if(!fallback)return new Response('Thumbnail unavailable',{status:503});
	return new Response(await fallback.blob(),{status:200,headers:{'Content-Type':'image/svg+xml','X-Family-Photo-Fallback':'1','Cache-Control':'no-store'}});
}
self.addEventListener('fetch',event=>{
	const request=event.request,u=new URL(request.url);
	if(request.method!=='GET'||u.origin!==base.origin)return;
	if(u.pathname.startsWith(new URL('../foto/thumb/',base).pathname)){
		event.respondWith(thumbnail(request));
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
