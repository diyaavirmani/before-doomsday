function makeChapter(canvas,chapter,episode) {
  const kit=art(canvas),shots=makeShots(kit),actions=makeActions(kit,chapter);
  const {c,sin,min,max,PI,paper,black,fill,grad,group,end,text,alpha,ease,path,wave}=kit;
  const cues=episode.scenes.flatMap((s,scene)=>s.beats.map(([at,key,tag,speech],index)=>({at,key,tag,speech,scene,index})));
  const tile=document.createElement("canvas");tile.width=tile.height=8;
  const pen=tile.getContext("2d");pen.fillStyle="#0003";
  for(let j of [1,5]){pen.beginPath();pen.arc(j,j,1.2,0,PI*2);pen.fill()}
  // Print texture and lens shading never move. Composite one cached layer.
  const texture=document.createElement("canvas");
  texture.width=1280;texture.height=720;
  const ink=texture.getContext("2d");
  ink.fillStyle=ink.createPattern(tile,"repeat");
  ink.fillRect(0,0,1280,720);
  const vignette=ink.createRadialGradient(640,330,230,640,330,756);
  vignette.addColorStop(0,"#00000000");vignette.addColorStop(1,"#0105119c");
  ink.fillStyle=vignette;ink.fillRect(0,0,1280,720);
  return (time)=>{
    let i=0;
    while(i+1<cues.length&&time>=cues[i+1].at)i++;
    const cue=cues[i],{at,key,tag,scene,index}=cue;
    const dt=max(0,time-at),dur=(cues[i+1]?.at??episode.duration)-at;
    const u=min(.9999,dt/dur);
    c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
    c.lineJoin="round";c.lineCap="round";
    fill(0,0,1280,720,black);
    const zoom=1+.06*(i%2?1-u:u)+.031*(1-ease(dt/.29));
    group(640+(i%2?1:-1)*12*sin(PI*u),360,0,zoom);c.translate(-640,-360);
    if(/^[1-9A][0-4]$/.test(key)) shots[parseInt(key[0],16)](+key[1],u*4,u);
    else actions(key,dt,u,tag,scene,index);
    end();
    c.drawImage(texture,0,0);
    const label=tag.toUpperCase();
    group(55-640*(1-ease(dt/.25)),53,-.025,.99+.04*wave((dt-.18)/.35));
    c.font="36px Anton";
    const width=c.measureText(label).width+48;
    path("M-4 -4H"+(width+8)+"l-11 67H-13Z",black);
    path("M0 0H"+width+"l-10 55H-10Z",index?paper:"#72ffb5");
    text(label,17,29,36,black,"Anton","left");end();
    if(!index&&dt<.28&&i>0){
      group(-320+dt*7900,0);path("M0 0H760L522 720H-300Z",paper);
      path("M771 0H820L582 720H533Z",black);end()
    }
    return cue;
  }
}
