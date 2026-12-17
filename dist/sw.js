const VERSION='rewind-static-recaps-10',ASSETS=["./media/covers/battle1.webp", "./media/covers/bolts3.webp", "./media/covers/doom35.webp", "./media/covers/fantastic3.webp", "./media/covers/iron5.webp", "./media/covers/loki6.webp", "./media/covers/samB0.webp", "./media/covers/steve3.webp", "./media/covers/strange1.webp", "./media/covers/thanos2.webp","./cinema/stage.js","./cinema/watchlist.js","./cinema/player.css","./cinema/player.js","./","./app.js","./clips.js","./credits.js","./early.js","./finale.js","./grain.svg","./guide.js","./index.html","./mark.svg","./episodes.js","./vendor/gsap.min.js","./media/anton-OFL.txt","./media/anton.ttf","./media/battle1.webp","./media/bob5.webp","./media/bolts3.webp","./media/branches0.webp","./media/buck2.webp","./media/doom35.webp","./media/doom5.webp","./media/fantastic3.webp","./media/fantastic7.webp","./media/galactus1.webp","./media/iron5.webp","./media/loki2.webp","./media/loki6.webp","./media/lokiA1.webp","./media/lokiA2.webp","./media/lokiB0.webp","./media/lokiB2.webp","./media/mag0.webp","./media/mag3.webp","./media/namor3.webp","./media/nat0.webp","./media/nat1.webp","./media/ny0.webp","./media/odin1.webp","./media/peggy2.webp","./media/peter0.webp","./media/reed0.webp","./media/samB0.webp","./media/sans-OFL.txt","./media/sans.woff2","./media/sent0.webp","./media/shang4.webp","./media/shuriB0.webp","./media/snap0.webp","./media/steve1.webp","./media/steve3.webp","./media/strange1.webp","./media/sue4.webp","./media/tesseract1.webp","./media/thanos2.webp","./media/thor2.webp","./media/thor4.webp","./media/time0.webp","./media/titan1.webp","./media/tony5.webp","./media/ultron2.webp","./media/wanda0.webp","./media/wanda2.webp","./media/wanda20.webp","./media/xmen1.webp","./media/yelena1.webp","./media/starry.webp","./media/starry-portrait.webp","./media/hood.svg","./style.css","./worlds.js"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 for(let i=0;i<ASSETS.length;i+=3){
   await cache.addAll(ASSETS.slice(i,i+3).map(u=>new Request(u,{cache:'no-cache',priority:'low'})));
 }
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('rewind-static-')&&k!==VERSION)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('message',event=>{if(event.data==='status')event.source?.postMessage('available')});
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==location.origin)return;
 event.respondWith((async () => {
   const cache = await caches.open(VERSION);
   const saved = await cache.match(event.request, {ignoreSearch:true});
   if (!saved) {
     if (!/\/media\/episode-\d{2}\.m4a$/.test(u.pathname)) return fetch(event.request);
     // Let Safari probe the first bytes or resume a partial transfer directly.
     const range = event.request.headers.get('range');
     if (range && range !== 'bytes=0-') return fetch(event.request);
     // Keep the first viewing streaming. Only cache films the reader actually opens.
     const film = await fetch(u.href);
     if (film.status !== 200) return film;
     event.waitUntil(cache.put(u.href, film.clone()).catch(() => {}));
     const size = Number(film.headers.get('Content-Length'));
     if (!range || !size) return film;
     return new Response(film.body, {status:206, headers:{
       'Content-Type':'audio/mp4', 'Content-Range':'bytes 0-'+(size-1)+'/'+size,
       'Content-Length':String(size), 'Accept-Ranges':'bytes'
     }});
   }
   return serveMovie(saved,event.request);
 })())
});
async function serveMovie(saved,request) {
   // Media elements may seek with byte-range requests, even during offline playback.
   const range = request.headers.get('range');
   if (!range || !new URL(request.url).pathname.endsWith('.m4a')) return saved;
   const pos = /^bytes=(\d*)-(\d*)$/.exec(range);
   if (!pos || !(pos[1] || pos[2])) return saved;
   const data = await saved.blob();
   const total = data.size;
   const from = pos[1] ? Number(pos[1]) : Math.max(0,total-Number(pos[2]));
   const to = pos[1] && pos[2] ? Math.min(total-1,Number(pos[2])) : total-1;
   if (from > to) return new Response(null, {status:416, headers:{'Content-Range':'bytes */'+total}});
   return new Response(data.slice(from,to+1), {status:206,headers:{
     'Content-Type':'audio/mp4',
     'Accept-Ranges':'bytes',
     'Content-Range':'bytes '+from+'-'+to+'/'+total,
     'Content-Length':String(to-from+1)
   }});
}
