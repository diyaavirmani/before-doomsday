// Audio is the only clock. A seek samples exactly the same frame as uninterrupted playback.
window.Cinema = (() => {
  const calls = [
    [1,2,"What does the grenade test tell us about Steve?",["He runs faster than the others","He risks himself to protect others"],1,"Steve dives on it before he has powers. The serum comes later."],
    [0,5,"Ultron’s job is to defend Earth. What does he identify as the threat?",["Human beings","A second portal"],0,"He takes the instruction literally, with no concern for the people it was meant to protect."],
    [3,2,"Wanda has destroyed the last Stone. What can still go wrong?",["The glove makes a replacement","Thanos has the Time Stone"],1,"He can undo the destruction locally and take the restored Stone."],
    [1,1,"If you stopped Thanos as a child, who would benefit?",["People in a different history","Your missing friends at home"],0,"Your past already happened. You need a plan that saves people in your present."],
    [3,4,"A larger Loom survives the first surge. Can you fix time by scaling it up?",["Yes, just double it again","No finite opening is enough"],1,"You can add capacity forever and still leave out lives as possibilities multiply."],
    [3,5,"The woman beside Monica looks just like her mother. Will she recognize her?",["Yes, they share memories","No, they lived different lives"],1,"A familiar face can belong to someone who never met you."],
    [3,4,"Namor is beaten. What could end the fighting on both sides?",["Protect Talokan’s secret","Reveal the kingdom to the world"],0,"The secret is what Namor was fighting to protect. Shuri offers him a way out."],
    [2,4,"Punching the Void makes things worse. What can reach Bob?",["A stronger weapon","Someone who stays with him"],1,"The Void isolates Bob inside his worst moments. Yelena changes that."],
    [2,2,"The team can no longer move Earth. What else fits through a smaller portal?",["Galactus","The solar system"],0,"Leave Earth where it is. Move the threat instead."],
    [3,2,"Two Earths face destruction. Whose heroes get to decide?",["Ours","Theirs"],-1,"Each group has people to protect. Would your answer change if you woke up on the other Earth?"]
  ];
  const hooks=[
    ["Why would a weapons maker give up his best business?","What makes Steve special before the serum?","What can’t Loki prove to his father?","Keep an eye on the prisoner and the blue cube."],
    ["What happens when a computer gets to define a threat?","How does a weapon become a teammate?","Who should decide when heroes step in?","Watch how Zemo wins without throwing a punch."],
    ["Which two Stones have we already seen?","Would undoing the Snap save Loki?","Why give up a Stone to save one man?","What can reverse a sacrifice?"],
    ["Who would lose a family if time ran backwards?","What if the past you fix belongs to someone else?","Listen for a phone call from someone who disappeared.","Why is the man on the bench so much older?"],
    ["Where do the most dangerous objects in the universe end up?","Where can you hide from someone who sees every choice?","Who benefits from a single timeline?","How big must a machine be to hold infinity?"],
    ["Could another version help you live with a loss?","When does a visit become a collision?","Which students does each friend want to save?","Who’s waiting on the other side?"],
    ["What can Sam do that a stronger fighter can’t?","Who is the voice behind the gate?","Why would finding more vibranium put a student in danger?","What could Shuri offer her enemy?"],
    ["What do all the targets have in common?","Who controls Bob’s powers?","What happens when Bob fights back?","Who else is using that name?"],
    ["Which member of this family has escaped Reed’s notice?","Who gets to decide the price of survival?","If Earth won’t fit, what will?","What’s missing from the shot of the ship?"],
    ["Is a familiar actor evidence of a shared past?","Which clues were added after the original releases?","How many Avengers teams share the same Earth?","Who gets to choose which world survives?"]
  ];
  const chapterTime=i=>episodes[i].duration;
  const total=episodes.reduce((sum,e)=>sum+e.duration,0);
  const stamp=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
  const bookmark="rewind.films.1";
  const read=()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(bookmark));
      if(saved && Number.isInteger(saved.n)&&episodes[saved.n]&&saved.t>=0&&saved.t<chapterTime(saved.n)) return saved;
    }catch{}
    return null;
  };
  function mount(root,options){
    const abort=new AbortController();
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal});
    const $=q=>root.querySelector(q);
    const button=(act,label,content)=>'<button type="button" data-film="'+act+'" aria-label="'+label+'" title="'+label+'">'+content+'</button>';
    root.innerHTML=`
      <div class="theater">
        <div class="projection">
          <div class="frame">
            <canvas aria-hidden="true" width="1280" height="720"></canvas>
            <button class="screenToggle" data-film="toggle" aria-label="Pause animation"><span></span></button>
            <div class="prediction" hidden></div>
          </div>
          <div class="subtitles" aria-live="off"></div>
          <div class="transportFilm">
            <div class="filmTrack"><input type="range" aria-label="Seek in animated chapter" step=".01" min="0" value="0"><div></div></div>
            <div class="filmRow">
              ${button("toggle","Pause",icon("pause"))}
              ${button("back","Back 10 seconds",icon("rewind"))}
              <time></time>
              <div class="filmSpacer"></div>
              ${button("sound","Mute narration",icon("voice"))}
              ${button("cc","English captions","CC")}
              ${button("rate","Change speed","1×")}
              ${button("wide","Expand player",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>')}
            </div>
          </div>
        </div>
        <aside class="reels">
          <div class="filmMeta"><button data-film="prev">${icon("left")} Previous</button><span></span><button data-film="next">Next ${icon("right")}</button></div>
          <div class="scenesFilm"></div>
          <div class="sourceFilm"><strong></strong><p></p></div>
          <div class="playMode">
            <label title="Make one prediction per chapter"><input type="checkbox" name="predict"> Play along</label>
            <label><input type="checkbox" name="auto"> Autoplay</label>
          </div>
        </aside>
      </div>
      <div class="filmNotes"><div role="status"></div>
      <details><summary>Why these scenes &amp; sources</summary><div></div></details></div>`;
    const audio=new Audio(), canvas=$("canvas"), frame=$(".frame"), cc=$(".subtitles"),
      controls=$(".filmRow"), progress=$(".filmTrack input"), step=$(".scenesFilm"), info=$(".sourceFilm"),
      playMode=$("[name=predict]"),auto=$("[name=auto]"),overlay=$(".prediction"),
      status=$(".filmNotes [role=status]"),sources=$(".filmNotes details"),
      head=document.querySelector("#panelTitle"),dlg=root.closest("dialog");
    const el=act=>root.querySelector('.filmRow [data-film="'+act+'"]')||root.querySelector('[data-film="'+act+'"]');
    let n,ep,draw,currentCue,activeScene=-1,raf=0,lastPaint=-1,animation,checked=false,checkpoint,
      previewTime=null,closed=false,ended=false,rate=1,from=options.t||0,failed=false;
    const counter=controls.querySelector("time");
    let nextFrame=0,lastUpdate=-1;
    // With reduced motion, sample a settled illustration once per spoken beat.
    // Time and captions still follow the audio, including after a seek.
    const frameMs=options.quiet?100:1000/30;
    let beatStarts, stillAt=-1;
    function paint(t){
      if(!options.quiet)return draw(t);
      let i=0;
      while(i+1<beatStarts.length&&beatStarts[i+1]<=t)i++;
      if(i===stillAt&&currentCue)return currentCue;
      stillAt=i;
      const at=beatStarts[i], end=beatStarts[i+1]??ep.duration;
      return draw(at+(end-at)*.45);
    }
    // Keep the artwork in 1280x720 coordinates, but only rasterize the pixels
    // the player can display. The expanded player can grow back to full size.
    function fitStage(width){
      if(!width||closed)return;
      const scale=Math.min(width<640?1.5:1.25,window.devicePixelRatio||1);
      const w=Math.min(1280,Math.ceil(width*scale/16)*16);
      if(w===canvas.width)return;
      canvas.width=w;
      canvas.height=w*9/16;
      if(draw){
        stillAt=-1;
        tick(true);
      }
    }
    // Size the backing store before the first paint, including on phones.
    fitStage(frame.clientWidth);
    const resize=window.ResizeObserver&&new ResizeObserver(([entry])=>fitStage(entry.contentRect.width));
    resize?.observe(frame);
    const shortRoute=options.quick;
    auto.checked=options.all||!!shortRoute;
    const next=()=>shortRoute&&n===4?null:n+1<episodes.length?n+1:null;
    const cap=s=>Math.max(0,Math.min(ep.duration-.01,s));
    const mark=()=>{
      if(shortRoute||closed||failed)return;
      try{
        if(ended&&n===9)localStorage.removeItem(bookmark);
        else localStorage.setItem(bookmark,JSON.stringify(ended?{n:n+1,t:0}:{n,t:cap(audio.currentTime)}));
      }catch{}
    };
    const showScene=i=>{
      activeScene=i;
      const scene=ep.scenes[i];
      [...step.children].forEach((b,j)=>b.setAttribute("aria-current",String(j===i)));
      info.querySelector("strong").textContent=scene.film;

      if(!options.quiet&&info.animate){
        animation?.cancel();
        animation=info.animate([{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"none"}],
          {duration:220,easing:"ease-out"});
      }
    };
    function tick(force=false){
      const t=previewTime??audio.currentTime;
      if(!force&&t===lastPaint)return;
      if(!checked&&playMode.checked&&lastPaint>=0&&lastPaint<checkpoint&&t>=checkpoint&&t-checkpoint<.65&&!audio.seeking&&!audio.paused){
        checked=true;
        predict();
        return;
      }
      lastPaint=t;
      const cue=paint(t);
      if(cue!==currentCue){
        currentCue=cue;
        cc.textContent=cue.speech;
        if(activeScene!==cue.scene)showScene(cue.scene);
        const last=cue.index===ep.scenes[activeScene].beats.length-1;
        info.querySelector("p").textContent=last?ep.scenes[activeScene].reason:hooks[n][activeScene];
        info.querySelector("p").hidden=false;
      }
      // Controls move by less than one screen pixel per tenth of a second.
      if(force||Math.abs(t-lastUpdate)>=.1||Math.floor(t)!==Math.floor(lastUpdate)){
        if(!progress.matches(":active"))progress.value=t;
        progress.style.setProperty("--played",(Math.min(1,t/ep.duration)*100)+"%");
        if(force||Math.floor(t)!==Math.floor(lastUpdate)){
          const time=stamp(t)+" / "+stamp(ep.duration);
          counter.textContent=time;
          progress.setAttribute("aria-valuetext",time);
        }
        lastUpdate=t;
      }
    }
    function loop(now){
      raf=0;
      if(closed||audio.paused||document.hidden)return;
      // Sample the latest audio position at 30 fps, dropping missed frames.
      if(now>=nextFrame-1){
        nextFrame=(now-nextFrame<frameMs?nextFrame:now)+frameMs;
        tick();
      }
      if(!audio.paused)raf=requestAnimationFrame(loop);
    }
    function drawControls(){
      const stopped=audio.paused, label=ended?"Replay":stopped?"Play":"Pause";
      for(const b of root.querySelectorAll("[data-film=toggle]")){
        b.setAttribute("aria-label",label+" animation");b.title=label;
        (b.querySelector("span")||b).innerHTML=icon(stopped?"play":"pause");
      }
      frame.classList.toggle("paused",stopped);
      el("sound").setAttribute("aria-pressed",String(!audio.muted));
      el("sound").title=audio.muted?"Unmute narration":"Mute narration";
      el("sound").setAttribute("aria-label",el("sound").title);
      el("cc").setAttribute("aria-pressed",String(!cc.hidden));
      el("rate").textContent=rate+"×";
    }
    function play(){
      if(closed||failed)return;
      overlay.hidden=true;
      if(ended){ended=false;audio.currentTime=0;checked=false}
      audio.playbackRate=rate;
      audio.play().catch(err=>{
        if(err.name!=="AbortError"&&!closed&&!failed){drawControls();status.textContent="Press play to start the English narration."}
      })
    }
    function seek(t,resume=false){
      overlay.hidden=true;ended=false;
      previewTime=cap(t);
      if(!failed)audio.currentTime=previewTime;
      tick(true);
      if(!failed)previewTime=null;
      if(resume)play()
    }
    function predict(){
      dlg.scrollTop=0;
      audio.pause();
      const [,,question,answers]=calls[n];
      overlay.hidden=false;
      overlay.innerHTML='<small>YOUR CALL</small><strong>'+question+'</strong>'+
        answers.map((a,i)=>button("try"+i,a,a)).join("")+button("continue","Keep watching","Keep watching →");
      el("try0").focus({preventScroll:true});
    }
    function start(chapter,at){
      audio.pause();
      cancelAnimationFrame(raf);raf=0;
      overlay.hidden=true;status.textContent="";
      failed=ended=false;
      n=chapter;ep=episodes[n];
      // Start loading the requested track before building the scene list.
      audio.src="media/episode-"+num(n+1)+".m4a";
      if(at)audio.currentTime=at;
      const [i,b]=calls[n];
      checkpoint=ep.scenes[i].beats[b][0]-.08;
      checked=at>=checkpoint;
      head.textContent=num(n+1)+"   /   "+guide[n].title;
      $(".filmMeta span").textContent=shortRoute?"Quick route":num(n+1)+" / 10";
      el("next").disabled=next()===null;el("prev").disabled=n===(shortRoute?3:0);
      step.innerHTML=ep.scenes.map((s,j)=>button("jump"+j,"Watch "+s.title,'<span>'+num(j+1)+'</span><b>'+s.title+'</b><time>'+stamp(s.at)+'</time>')).join("");
      progress.max=ep.duration;
      $(".filmTrack div").innerHTML=ep.scenes.slice(1).map(s=>'<i style="left:'+s.at/ep.duration*100+'%"></i>').join("");
      sources.open=false;
      sources.querySelector("div").innerHTML=ep.scenes.map(s=>'<h4>'+s.film+'</h4><p>'+s.reason+'</p>').join("")+srcs(n);
      draw=makeChapter(canvas,n+1,ep);
      if(options.quiet)beatStarts=ep.scenes.flatMap(s=>s.beats.map(beat=>beat[0]));
      lastPaint=activeScene=stillAt=-1;
      previewTime=at;
      tick(true);
      drawControls();
      dlg.scrollTop=0;
      play();
    }
    function action(a){
      if(a.startsWith("jump")){
        seek(ep.scenes[Number(a.at(-1))].at,true);dlg.scrollTop=0;
      }else if(a.startsWith("try")){
        const answer=calls[n], correct=answer[3], selected=Number(a.at(-1));
        overlay.innerHTML='<small>'+(correct===-1?"A QUESTION OF PERSPECTIVE":correct===selected?"THAT’S IT":"HERE’S THE CATCH")+'</small><strong>'+answer[4]+'</strong>'+button("continue","See what happens","See what happens →");
        el("continue").focus({preventScroll:true});
      }else switch(a){
        case "prev":if(!el("prev").disabled)start(n-1,0);break;
        case "next":if(next()!=null)start(next(),0);break;
        case "continue":case "toggle":
          if(overlay.contains(document.activeElement))el("toggle").focus({preventScroll:true});
          if(audio.paused)play();else audio.pause();
          break;
        case "rate": rate=rate===1?1.25:rate===1.25?1.5:rate===1.5?.85:1;audio.playbackRate=rate;drawControls();break;
        case "sound":audio.muted=!audio.muted;drawControls();break;
        case "cc":cc.hidden=!cc.hidden;drawControls();break;
        case "back":seek(audio.currentTime-10);break;
        case "wide":{
          const wide=dlg.classList.toggle("wide");
          el("wide").title=wide?"Show scene list":"Expand player";
          el("wide").setAttribute("aria-label",el("wide").title);
          el("wide").setAttribute("aria-pressed",String(wide));dlg.scrollTop=0;
          break;
        }
      }
    }
    on(root,"click",e=>{
      const b=e.target.closest("[data-film]");
      if(b){e.stopPropagation();action(b.dataset.film)}
    });
    on(document,"keydown",e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,summary,select")||!overlay.hidden)return;
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();seek(audio.currentTime+(e.key==="ArrowLeft"?-5:5))}
      else if(e.key.toLowerCase()==="k"||(e.code==="Space"&&!e.target.closest("button,a"))){e.preventDefault();action("toggle")}
    });
    on(progress,"input",()=>seek(Number(progress.value)));
    on(playMode,"change",()=>{
      if(failed)return;
      if(playMode.checked)dlg.scrollTop=0;
      if(playMode.checked)status.textContent=audio.currentTime<checkpoint&&!checked?"One prediction before the reveal.":"The reveal has passed. Replay this chapter for the prediction.";
      else{status.textContent="";if(!overlay.hidden)play()}
    });
    // Show the opening frame immediately, even while the decoder starts.
    on(audio,"play",drawControls);
    on(audio,"playing",()=>{
      previewTime=null;
      status.textContent="";
      drawControls();
      nextFrame=0;
      if(!raf)raf=requestAnimationFrame(loop);
    });
    on(audio,"loadedmetadata",()=>{previewTime=null});
    on(audio,"seeked",()=>tick());
    function stopDrawing(){
      cancelAnimationFrame(raf);raf=0;
    }
    on(audio,"waiting",stopDrawing);
    on(audio,"pause",()=>{
      stopDrawing();
      drawControls();mark()
    });
    on(audio,"error",()=>{
      failed=true;previewTime=0;
      if(dlg.classList.contains("wide"))action("wide");
      status.innerHTML="Narration unavailable. Reconnect to watch or "+jumpButton(n*5,"read this chapter")+".";
      drawControls()
    });
    on(audio,"ended",()=>{
      ended=true;tick(true);mark();dlg.scrollTop=0;
      if(auto.checked&&next()!=null)start(next(),0);
      else{
        drawControls();overlay.hidden=false;
        overlay.innerHTML='<small>CHAPTER '+num(n+1)+' COMPLETE</small><strong>'+ep.scenes[3].reason+'</strong>'+
          (next()!==null?button("next","Next chapter","Next chapter →"):"")+
          button("toggle","Watch again","Watch again");
        if(next()===null)overlay.innerHTML+='<button data-action="close">Finish</button>';
      }
    });
    on(document,"visibilitychange",()=>{if(document.hidden){audio.pause();mark()}});
    on(window,"pagehide",mark);
    start(options.n,from);
    return {destroy(){
      mark();closed=true;resize?.disconnect();abort.abort();cancelAnimationFrame(raf);
      animation?.cancel();audio.pause();audio.removeAttribute("src");audio.load();dlg.classList.remove("wide")
    }};
  }
  return {mount,read,stamp,total};
})();
