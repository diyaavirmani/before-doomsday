const VERSION = "rewind-static-recaps-15";
const MEDIA = "rewind-scenes-v1";
// Everything needed to read offline, plus one small cover per chapter.
// Cache the full-resolution stills and audio only when viewers request them.
const ASSETS = [
  "./media/covers/battle1.webp",
  "./media/covers/bolts3.webp",
  "./media/covers/doom35.webp",
  "./media/covers/fantastic3.webp",
  "./media/covers/iron5.webp",
  "./media/covers/loki6.webp",
  "./media/covers/samB0.webp",
  "./media/covers/steve3.webp",
  "./media/covers/strange1.webp",
  "./media/covers/thanos2.webp",
  "./cinema/stage.js",
  "./cinema/watchlist.js",
  "./cinema/player.css",
  "./cinema/player.js",
  "./",
  "./app.js",
  "./clips.js",
  "./credits.js",
  "./early.js",
  "./finale.js",
  "./media/wordmark.svg",
  "./guide.js",
  "./mark.svg",
  "./episodes.js",
  "./media/anton.woff2",
  "./media/doom5.webp",
  "./media/sans.woff2",
  "./media/starry.webp",
  "./media/starry-portrait.webp",
  "./media/hood.svg",
  "./style.css",
  "./worlds.js"
];
const home = new URL("./", self.registration.scope).href;

self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  const upgrading = !!self.registration.active;
  for (let i = 0; i < ASSETS.length; i += 6) {
    await cache.addAll(ASSETS.slice(i, i + 6).map(url => new Request(url, {
      cache: upgrading ? "no-cache" : "force-cache", priority: "low",
    })));
  }
  await self.skipWaiting();
})()));

self.addEventListener("activate", event => event.waitUntil((async () => {
  const older = (await caches.keys()).filter(k => k.startsWith("rewind-static-") && k !== VERSION);
  const media = await caches.open(MEDIA);
  // Only these four recordings changed. Old audio would drift from the new captions.
  const revised = /\/episode-0[1345]\.m4a$/;
  let legacy = false;
  for (const key of older) {
    const old = await caches.open(key);
    const html = await old.match(home);
    if (html && !(await html.text()).includes('data-edition="emerald"')) legacy = true;
    for (const request of await old.keys()) {
      if (!/\/episode-\d{2}\.m4a$/.test(request.url) || revised.test(request.url) || await media.match(request)) continue;
      const recording = await old.match(request);
      if (recording?.status === 200) await media.put(request, recording);
    }
    await caches.delete(key);
  }
  if (legacy) {
    for (const request of await media.keys()) {
      if (revised.test(request.url)) await media.delete(request);
    }
  }
  await self.clients.claim();
  if (older.length) {
    const windows = await self.clients.matchAll({type:"window"});
    // A navigation fetch must wait for activation to finish. Do not wait
    // for that fetch inside the activation event itself.
    for (const client of windows) {
      const url = new URL(client.url);
      // The previous shell doesn't recognise direct glossary links.
      if (!legacy && url.hash !== "#glossary") continue;
      if (url.origin === self.location.origin && ["/", "/index.html"].includes(url.pathname))
        client.navigate(client.url).catch(() => {});
    }
  }
})()));

self.addEventListener("message", event => {
  if (event.data === "status") event.source?.postMessage("available");
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(load(event, url));
});
async function load(event, url) {
  const request = event.request;
  const path = url.pathname;
  const shell = await caches.open(VERSION);
  const saved = await shell.match(path === "/index.html" ? home : request, {ignoreSearch:true});
  if (saved) return saved;
  const audio = /\/media\/episode-\d{2}\.m4a$/.test(path);
  if (!audio && !/\/media\/[\w-]+\.webp$/.test(path)) return fetch(request);
  const media = await caches.open(MEDIA);
  const hit = await media.match(url.href);
  if (hit) return audio ? serveMovie(hit, request) : hit;
  const range = request.headers.get("range");
  // Let Safari probe the first bytes or resume a partial transfer directly.
  if (range && range !== "bytes=0-") return fetch(request);
  const response = audio ? await fetch(url.href, {cache: "no-cache"}) : await fetch(request);
  if (response.status !== 200) return response;
  event.waitUntil(media.put(url.href, response.clone()).catch(() => {}));
  const size = Number(response.headers.get("Content-Length"));
  if (!range || !audio || !size) return response;
  return new Response(response.body, {status:206, headers:{
    "Content-Type":"audio/mp4", "Content-Range":"bytes 0-"+(size-1)+"/"+size,
    "Content-Length":String(size), "Accept-Ranges":"bytes",
  }});
}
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
