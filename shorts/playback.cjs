// Usage: SITE=http://127.0.0.1:8000 node shorts/playback.cjs
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const site=process.env.SITE;
if(!site)throw Error("Set SITE to the origin serving dist/");
(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];
    page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
    await page.addInitScript(()=>{
      // Returning visitors must not load the intro player again.
      sessionStorage.setItem("rewind.intro", "1");
      window.Audio=new Proxy(Audio,{construct(T,args){return window.track=new T(...args)}});
    });
    page.setDefaultTimeout(10000);
    await page.goto(site);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await page.locator("#pages article").count(),0,"Defer the reader on the overview");
    assert(!await page.evaluate(async()=>!!await caches.match("media/tony5.webp")),"Don't prefetch the whole gallery");
    await page.waitForFunction(()=>document.readyState==="complete");
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0,"Idle overview must stop animating");
    assert(!await page.evaluate(()=>performance.getEntriesByType("resource").some(r=>r.name.includes("youtube"))));
    // Manual replay still works if the embedded player is blocked.
    await page.route("https://www.youtube-nocookie.com/embed/**",r=>r.fulfill({body:"",contentType:"text/html"}));
    await page.route("https://www.youtube.com/iframe_api",r=>r.fulfill({body:"",contentType:"application/javascript"}));
    await page.click(".preview");
    const preview=new URL(await page.locator("iframe.video").getAttribute("src"));
    assert.equal(preview.pathname,"/embed/X1aFkAkFASk");
    assert.equal(preview.searchParams.get("start"),"94");
    assert.equal(preview.searchParams.get("end"),"103");
    assert.equal(new URL(await page.locator("#inside a").getAttribute("href")).searchParams.get("t"),"94s");
    await page.evaluate(()=>{
      window.YT={
        PlayerState:{BUFFERING:3,PLAYING:1,PAUSED:2,ENDED:0},
        Player:class {
          constructor(frame,{events}){window.previewEvents=events}
          destroy(){}
        }
      };
      window.onYouTubeIframeAPIReady();
    });
    await page.waitForFunction(()=>!!window.previewEvents);
    await page.evaluate(()=>previewEvents.onAutoplayBlocked());
    assert.match(await page.locator("#previewStatus").innerText(),/1:34–1:43/);
    await page.evaluate(()=>previewEvents.onStateChange({data:3}));
    assert.match(await page.locator("#previewStatus").innerText(),/Loading/);
    await page.evaluate(()=>previewEvents.onStateChange({data:1}));
    assert.equal(await page.locator("#previewStatus").textContent(),"");
    await page.evaluate(()=>previewEvents.onError({data:5}));
    await page.waitForSelector("#previewStatus.unavailable");
    assert.equal(await page.locator("iframe").count(),0);
    await page.keyboard.press("Escape");
    await page.click("#start");
    await page.waitForFunction(()=>window.track?.currentTime>.35);
    let count=0;
    for(let n=0;n<10;n++){
      await page.waitForFunction(n=>track.src.endsWith("episode-"+String(n+1).padStart(2,"0")+".m4a")&&track.readyState>=2&&track.currentTime>.08,n);
      assert(await page.evaluate(n=>Math.abs(track.duration-episodes[n].duration)<.15,n));
      assert.equal(await page.locator('input[type="range"]:visible').count(),1);
      assert.deepEqual(await page.locator(".filmNotes summary").allTextContents(),["Why these scenes & sources"]);
      assert.equal(await page.locator(".filmNotes details[open]").count(),0);
      assert.equal(await page.locator(".filmNotes h4").count(),4);
      assert.equal(await page.locator("[data-film^=jump]").count(),4);
      assert(await page.evaluate(n=>document.querySelector(".filmNotes h4").textContent===episodes[n].scenes[0].film,n));
      for(let j=0;j<4;j++){
        await page.locator(".scenesFilm button").nth(j).click();
        await page.waitForFunction(([n,j])=>!track.seeking&&!track.paused&&Math.abs(track.currentTime-episodes[n].scenes[j].at)<1.6,[n,j]);
        assert(await page.evaluate(([n,j])=>document.querySelector(".subtitles").textContent===episodes[n].scenes[j].beats[0][3],[n,j]));
        count++;
      }
      await page.click(".filmRow [data-film=toggle]");
      if(!n){
        await page.click("[data-film=rate]");assert.equal(await page.evaluate(()=>track.playbackRate),1.25);
        await page.click("[data-film=cc]");assert.equal(await page.locator(".subtitles:visible").count(),0);
        await page.click("[data-film=cc]");await page.click("[data-film=sound]");assert(await page.evaluate(()=>track.muted));
        await page.click("[data-film=sound]");
        const time=await page.evaluate(()=>track.currentTime);
        await page.keyboard.press("Escape");
        assert(await page.evaluate(()=>track.paused));
        await page.click("#start");
        await page.waitForFunction(t=>Math.abs(track.currentTime-t)<1&&track.readyState>1&&track.currentTime>t,time);
      }
      await page.click(".filmNotes summary");
      assert(await page.locator(".filmNotes .links a").first().isVisible());
      if(n<9)await page.click(".filmMeta [data-film=next]");
    }
    console.log(count+" scene starts matched the audio and captions");
    await page.keyboard.press("Escape");
    for(const selector of ["people","terms","chapters"]){
      await page.click("#top nav [data-panel="+selector+"]");
      assert(await page.locator("#inside").innerText());
      await page.keyboard.press("Escape");
    }
    await page.click(".card");
    await page.waitForFunction(()=>document.querySelector("#still").naturalWidth>0);
    assert.equal(await page.locator(".stage canvas, .stage input, #map").count(),0);
    const frame=await page.locator(".stagepic").boundingBox();
    assert(Math.abs(frame.width/frame.height - 16/9)<.01);
    assert(frame.height < page.viewportSize().height * .65);
    const top=await page.locator("#top").boundingBox();
    const player=await page.locator("#player").boundingBox();
    assert(Math.abs(frame.y+frame.height/2-(top.y+top.height+player.y)/2)<1, "Center the frame between bars");
    const disc=await page.locator(".playDisc").boundingBox();
    assert(Math.abs(frame.x+frame.width/2-disc.x-disc.width/2)<1);
    assert(Math.abs(frame.y+frame.height/2-disc.y-disc.height/2)<1);
    await page.click("#shortPlay");
    await page.waitForFunction(()=>!track.paused&&track.currentTime>.12);
    assert.equal(await page.locator('input[type="range"]:visible').count(),1);
    await page.keyboard.press("Escape");
    const report=await page.evaluate(async()=>{
      const res=await fetch("media/episode-01.m4a",{headers:{Range:"bytes=53-83"}});
      return [res.status,(await res.arrayBuffer()).byteLength,res.headers.get("content-type")];
    });
    assert.deepEqual(report,[206,31,"audio/mp4"]);
    await page.waitForFunction(async()=>!!await caches.match("media/episode-01.m4a"));
    await page.waitForFunction(async()=>!!await caches.match("media/tony5.webp"));
    // The characters menu may have loaded this still. Simulate an unseen one.
    await page.evaluate(async()=>{
      for(const key of await caches.keys()) await (await caches.open(key)).delete("media/steve1.webp");
    });
    await page.context().setOffline(true);
    await page.reload();
    await page.click("#shortPlay");
    await page.waitForFunction(()=>track.readyState>=2&&track.currentTime>.3);
    await page.keyboard.press("Escape");
    await page.click("#player [data-action=forward]");
    await page.waitForFunction(()=>{
      const img=document.querySelector("#still");
      return img.complete&&img.naturalWidth>0&&img.src.endsWith("media/covers/iron5.webp");
    });
    assert.equal(errors.length,0);
    console.log("Resume, menus, transport, single timeline, byte ranges and offline chapter replay passed.");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
