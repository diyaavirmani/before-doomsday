const VERSION='rewind-static-1797368869997',ASSETS=["./","./app.js","./clips.js","./credits.js","./early.js","./finale.js","./grain.svg","./guide.js","./index.html","./mark.svg","./media/anton-OFL.txt","./media/anton.ttf","./media/battle1.webp","./media/bob5.webp","./media/bolts3.webp","./media/branches0.webp","./media/buck2.webp","./media/doom35.webp","./media/doom5.webp","./media/fantastic3.webp","./media/fantastic7.webp","./media/galactus1.webp","./media/iron5.webp","./media/loki2.webp","./media/loki6.webp","./media/lokiA1.webp","./media/lokiA2.webp","./media/lokiB0.webp","./media/lokiB2.webp","./media/mag0.webp","./media/mag3.webp","./media/namor3.webp","./media/nat0.webp","./media/nat1.webp","./media/ny0.webp","./media/odin1.webp","./media/peggy2.webp","./media/peter0.webp","./media/reed0.webp","./media/samB0.webp","./media/sans-OFL.txt","./media/sans.woff2","./media/sent0.webp","./media/shang4.webp","./media/shuriB0.webp","./media/snap0.webp","./media/steve1.webp","./media/steve3.webp","./media/strange1.webp","./media/sue4.webp","./media/tesseract1.webp","./media/thanos2.webp","./media/thor2.webp","./media/thor4.webp","./media/time0.webp","./media/titan1.webp","./media/tony5.webp","./media/ultron2.webp","./media/wanda0.webp","./media/wanda2.webp","./media/wanda20.webp","./media/xmen1.webp","./media/yelena1.webp","./motion.js","./style.css","./worlds.js"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 for(let i=0;i<ASSETS.length;i+=6)await cache.addAll(ASSETS.slice(i,i+6).map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('rewind-static-')&&k!==VERSION)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{if(event.data==='status')event.source?.postMessage('available')});
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==location.origin)return;
 event.respondWith((async()=>{const cache=await caches.open(VERSION),saved=await cache.match(event.request,{ignoreSearch:true});return saved||fetch(event.request)})())
});
