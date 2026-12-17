// Short physical demonstrations between the wide, cinematic establishing shots.
function makeActions(k, chapter){
  const {c,sin,cos,PI,tau,min,max,abs,black,paper,gold,ice,red,mint,clamp,mix,ease,wave,rnd,group,end,alpha,fill,path,line,oval,grad,glow,text,flare,particles,spark,stars,rays,back,city,planet,rift,crystal}=k;
  const draw=makePlayers(k);
  const palettes=[
    ["#271732","#e85831",gold],["#181936","#884399","#ff8584"],["#25153a","#6151ba",gold],
    ["#101940","#296199",ice],["#071e2c","#007662",mint],["#141133","#5740b5","#ffb6ff"],
    ["#0a2432","#297885",gold],["#18142e","#593675","#fd6469"],["#102853","#1182a9","#ffcc76"],["#09192d","#116466",mint]
  ];
  return (key,t,u,tag,scene,index)=>{
    // Keep the same performers across connected cuts. Color identifies each part.
    const cast=[[0,2,3,0],[0,1,0,2],[3,3,5,1],[3,0,1,2],[3,3,3,3],[0,1,5,4],[5,2,4,4],[1,3,1,1],[0,0,4,4],[5,5,5,5]];
    const [top,mid,accent]=palettes[chapter-1], side=cast[chapter-1][scene];
    const show=(a,b)=>ease((u-a)/(b-a));
    const fly=show(.09,.43), punch=show(.36,.45), bounce=wave((u-.43)/.25), after=show(.45,.78);
    const wobble=sin(6*t), jitter=7*bounce*sin(46*t);
    const hero=(x,pose="idle",mood="calm",size=1.13,y=596,dir=1,f=1,tilt=0,id=side)=>{
      oval(x,603,125*size,15,"#0205137a");
      draw(x,y,size,dir,t+index*.29,id,pose,mood,f,tilt)
    };
    const other=(x,p,m,s,y=596,dir=-1,id=(side+1)%6)=>hero(x,p,m,s,y,dir,1,0,id);
    function word(label,x,y,scale=1,color=paper,angle=-.09){
      if(scale<=.001)return;
      group(x,y,angle,scale);c.font="94px Anton";c.textAlign="center";c.textBaseline="middle";
      c.lineWidth=20;c.strokeStyle=black;c.strokeText(label,1,7);text(label,0,0,94,color);end()
    }
    function pop(x,y,v,label,size=1){
      if(v<=0)return;
      group(x,y,.1*sin(9*v),size*(ease(v*6)+.13*wave((v-.1)*5)));
      let d="";for(let j=0;j<32;j++){
        let a=j*PI/16, r=j%2?108:147+52*rnd(j);
        d+=(j?"L":"M")+r*1.32*cos(a)+" "+r*.94*sin(a);
      }
      path(d+"Z",accent,9);word(label,0,0,min(1.1,5.5/label.length));end()
    }
    function note(txt,x,y,z=1,rot=0,col=paper) {
      group(x,y,rot,z);
      path("M-149 -48H149L142 47H-155Z",col,8);text(txt,0,1,min(54,520/txt.length),black);end()
    }
    const beatscale=after+.14*bounce;
    function globe(x,y,r=100,hue=ice){planet(x,y,r,t,hue,side%3)}
    function button(x,y,d,caption) {
      group(x,y);path("M-135 40H130L164 94H-164Z","#43516d",8);
      fill(-164,95,328,85,black);text(caption,0,137,min(45,504/caption.length),paper);
      group(0,d*40);
      path("M-76 -25Q0 -60 76 -25V23Q0 62 -76 23Z","#a42035",8);
      oval(0,-25,76,23,red,8);oval(-19,-32,37,6,"#fff4aa");end();end()
    }
    function clock(x,y,r,spin) {
      group(x,y,0,r/140);
      oval(0,0,152,152,accent,10);oval(0,0,131,131,paper,7);
      for(let j=0;j<12;j++){group(0,0,j*PI/6);fill(-4,-121,8,15,black);end()}
      group(0,0,spin);line("M0 14V-99",10);end();
      group(0,0,spin/12);line("M0 10V-74",13,red);end();oval(0,0,12,12,black);end()
    }
    function pulseHeart(x,y,r){
      group(x,y,0,r*(1+.11*sin(t*9)));path("M0 86Q-122 1 -80 -54Q-45 -87 0 -43Q42 -87 80 -54Q122 1 0 86Z",red,8);
      line("M-59 0H-21L-8 -24L11 37L24 0H57",8,paper);end()
    }
    function hammer(x,y,r,s) {
      group(x,y,r,s);path("M-18 -190H18V35H-18Z","#bc6235",7);
      for(let j=-164;j<-31;j+=27)line("M-18 "+j+"l36 -14",6,gold);
      path("M-117 -81H117V14H-117Z","#a2b9ce",9);fill(-110,-74,220,16,paper);line("M-85 -74V6M85 -74V6",6);end()
    }
    const moody=key==="loss"||key==="home"||key==="hug";
    back(moody?"#140f2b":top,moody?"#89385c":mid,top);
    if(!moody)rays(635,355,t*.48,accent,35);
    else stars(t);
    glow(627,335,514,accent+"4b");
    fill(-60,596,1450,195,grad(0,598,0,780,top,"#030411"));fill(-60,596,1450,5,accent);
    group(jitter,0);
if(tag==="Even an alligator"){
      hero(328,"shrug",u<.32?"calm":"shock",1.13,596,1,1,-.13*fly);
      group(1420-581*fly,507-66*abs(sin(t*6))*(1-fly),-.06,-1,1);
      path("M16 27Q-90 87 -297 -36Q-242 92 -88 78L69 63Z","#43c878",8);
      for(let i=0;i<5;i++){group(-80+i*32,20);path("M-21 0L-2 -32L20 0Z","#84e563",6);end()}
      for(let i of [-76,25])oval(i,74,41,18,"#6dd267",7);
      group(78,5,.36*after);path("M-71 -12H206Q230 10 160 48H-29Z","#ee7d6a",8);end();
      group(64,-2,-.13-.22*after);
      path("M-86 34Q-130 -93 -23 -104Q50 -113 51 -65L202 -64Q269 -72 227 7L-24 -12Z","#53ce6b",7);
      for(let i=0;i<7;i++){group(39+i*27,-8);path("M-14 0L0 24L12 0Z",paper,4);end()}
      oval(-7,-89,39,54,paper,6);oval(16,-84,12,18,black);oval(202,-45,8,6,black);
      end();end();word("ALSO LOKI",854,201,beatscale*.89,accent)
    }else if(tag==="It won't budge"||tag==="No big deal"){
      const fail=chapter===1, force=fail?.025*sin(t*24):show(.3,.72);
      hero(458+(fail?jitter:0),fail?"reach":"cheer",fail?"grit":"joy",1.17,598,1,1,.08);
      hammer(692,567-force*321,.05+force*2.64,1.18);
      word(fail?"NNNGH!":"EASY.",960,205,.82+force*.1,accent)
    }else if(tag==="She does it"||tag==="Except…"||tag==="What stones?"){
      const reverse=key==="rewind",v=reverse?1-show(.16,.83):show(.28,.8);
      if(reverse)clock(267,334,120,-33*u);
      const x=reverse?807:650;
      for(let i=0;i<22;i++){
        const a=i*tau/22;
        group(x+v*(350+111*rnd(i))*cos(a),330+v*337*sin(a),a+v*3);
        alpha(1-.86*v);
        path("M0 0L159 -27L188 20Z",i%2?gold:paper,5,"#b26d32");end()
      }
      group();alpha(1-ease(v*3));crystal(x,330,gold,t,2.2);end();
      spark(x,325,v,gold,75);
      if(reverse)word("DO-OVER",263,522,.68,accent)
    }else if(tag==="Pick a side"||tag==="Click"){
      const shut=tag==="Click"?show(.12,.71):0;
      fill(682,0,660,599,"#061234");stars(t,105);
      globe(1069,403,135,ice);globe(202,381,172,gold);
      const x=tag==="Click"?829:386+443*ease((u-.1)/.69);
      hero(x,"reach","grit",.89,561,tag==="Click"?-1:1);
      fill(653,0,25,148,black);fill(652,554,26,44,black);
      fill(653,135,25,429*shut,black);
      flare(665,140+410*shut,77,accent);spark(667,558,(u-.69)*3);
      note("HOME",238,182,.69,-.06);note("OTHER SIDE",1014,182,.82,.06)
    }else if(tag==="Dry land"){
      group(936,185);rays(0,0,t,gold);oval(0,0,90,90,"#ffe99c");end();
      path("M-50 468Q266 393 737 517Q1035 567 1340 401V823H-50Z","#e88f43");
      hero(519,"cower","shock",1.16);
      group(844,496);
      path("M0 -190Q130 -19 0 7Q-130 -19 0 -190Z","#e9c087",6);
      group(0,0,0,1,1-.97*fly);path("M0 -182Q112 -17 0 -2Q-112 -17 0 -182Z",ice);end();
      word(Math.round(100*(1-fly))+"%",0,57,.72,paper,0);end()
    }else if(tag==="Punch harder?"){
      hero(379,"punch","grit",1.07,596,1,.5+.5*sin(t*11));
      group(801,576,0,1+u);oval(0,-114,83,127,black);
      for(let j=0;j<17;j++)oval(91*cos(t+j*2),-150+91*sin(t+j*2),45+u*13,51,black);
      oval(-28,-166,14,8,paper);oval(14,-169,14,8,paper);end()
    }else if(tag==="Move the giant"||tag==="A third option"){
      const giant=tag==="Move the giant";
      globe(293,349,174,ice);
      rift(1036,330,1.24,t,gold);
      const amount=giant?show(.24,.87):0;
      group(636+402*amount,385,0,1-amount*.94);
      draw(0,261,1.52,1,t,3,giant?"flail":"idle","shock");
      end();
      if(giant)word("THIS WAY!",746,195,.73*wave(u),paper)
    }else if(tag==="The plan"||tag==="His arithmetic"){
      for(let j=0;j<10;j++){
        const v=j%2?show(.39,.79):0;
        group();alpha(1-v);draw(164+j*103,528-v*118,.63,1,t+j,side+j,j%2?"flail":"shrug",u>.44?"shock":"calm");end()
      }
      word(u>.55?"5 LEFT":"10 LIVES",643,161,1,accent)
    }else if(tag==="A new job"||tag==="Build us a missile"||tag==="One more suit"){
      hero(288,"point",fly>.8?"joy":"calm",1.16);
      group(846,340,-.06,.98);
      path("M-282 -221H282V221H-282Z","#144872",8);
      for(let j=0;j<14;j++){fill(-256+j*39,-210,1,419,"#ffffff44");fill(-268,-197+30*j,539,1,"#ffffff44")}
      group(0,0,0,1,1-fly*.99);path("M-188 -45H83L220 0L83 45H-188Z",null,6,paper);end();
      group(0,-18,0,.01+fly);
      line("M-42 -56L-52 -122L-24 -163H24L52 -122L42 -56ZM-48 -42L-112 -9L-73 94H73L112 -9L48 -42ZM-38 100L-74 188M38 100L74 188M-122 -4L-159 112M122 -4L159 112",9,paper);
      oval(0,11,27,27,null,8,ice);end();end()
    }else if(tag==="A tiny hand"){
      hero(448,"sad",after>.6?"joy":"sad",1.11);
      pulseHeart(848,337,.18+after*1.43+.27*bounce);spark(853,337,(u-.44)*2,accent);
      word("THUMP",858,548,.68*beatscale,paper)
    }else if(key==="stamp"||tag==="That too?"){
      const stack=tag==="That too?"||tag==="Sign here", count=stack?1+Math.floor(36*ease(u*1.35)):3;
      hero(320,u>.32?"shrug":"idle",u>.36?"shock":"calm",1.19);
      group(803,569);
      for(let j=0;j<count;j++){
        group(18*sin(j*8),-9*j,.026*cos(j*9));
        path("M-191 -20H192V10H-196Z",j%3?paper:"#ffd39e",4);end()
      }
      if(stack){
        group(0,-count*9-197*(1-abs(sin(t*6))),sin(t*6)*.12);note("+1 PAGE",0,0,.96);end()
      }else{
        group(0,-410+265*wave((u-.07)*1.6));
        path("M-114 75H114V32H37L59 -51Q0 -92 -59 -51L-37 32H-114Z",red,9);end();
        pop(11,-204,u-.43,chapter===8?"ERASE":chapter===9?"LIVE!":chapter===5?"WIPED!":"FILED",.85)
      }end()
    } else if(key==="rewind"||key==="time"){
      const undo=key==="rewind";
      clock(875,341,196,(undo?-1:1)*(27*u+13*fly));
      hero(364,undo?"reach":"shrug",u>.55?"shock":"grit",1.21);
      if(undo){button(509,412,punch,"UNDO");}
      else word(chapter===5?"100+ YEARS":chapter===9?"4 YEARS":"5 SECONDS",853,550,.74,accent);
    } else if(key==="split"){
      hero(253,u<.42?"reach":"shrug",u<.42?"joy":"shock");
      button(419,417,punch,chapter===4?"UNDO":chapter===5&&scene===3?"EXPAND":"COPY");
      group(0,0);alpha(punch);
      for(let j=0;j<(scene===3?5:2);j++){
        const y=scene===3?124+111*j:207+273*j, a=show(.38+j*.048,.68+j*.05);
        group(545,384,0,max(.001,a),1);
        line("M0 0C179 0 124 "+(y-384)+" 352 "+(y-384),9,j%2?gold:ice);end();
        if(a>.01){globe(950,y,a*(scene===3?44:89),j%2?gold:ice);
          if(scene!==3)note(j?"BRANCH":"HOME",1094,y+53,.68,-.07)}
      }end()
    } else if(key==="run"||key==="escape"){
      const x=234+809*ease(u);
      if(key==="escape"&&chapter===10)rift(1011,352,1.36,t,mint);
      for(let j=0;j<22;j++)fill(1480-(t*900+1536*rnd(j))%1780,45+531*rnd(j+43),52+229*rnd(j+3),3,"#fff6");
      hero(x,"sprint",u<.5?"grit":"shock",chapter===10?1.07-.95*show(.7,1):1.12,590);
      if(chapter===5&&key==="escape"){
        for(let i=0;i<3;i++){
          group(x-184-i*141,528-55*abs(sin(8*t+i)),.1*sin(12*t));
          for(let j of [-1,1])line("M"+j*36+" 17l"+(j*26*cos(t*12))+" 42",12);
          oval(0,0,62,35,paper,7);oval(47,-38,31,34,paper,6);
          line("M31 -62l-10 -29M55 -60l5 -20",7);oval(59,-43,5,6,black);end()
        }
      }else if(chapter===1&&scene===1)note("REJECTED",875,143,.86+wave(u)*.2,.1,red)
    } else if(key==="gift"||key==="catch"){
      const catchIt=key==="catch", phase=show(.14,.7);
      if(!catchIt)hero(248,"reach",phase>.4?"joy":"grit",1.03);
      other(1003,phase>.95?"hug":"reach",phase>.95?"joy":"shock",1.05);
      const x=mix(catchIt?534:383,866,phase), y=mix(catchIt?-211:361,379,phase)-(catchIt?0:187*wave(phase));
      if(catchIt)draw(x,y+92,.67,1,t,side,"flail",phase>.95?"joy":"shock",1,1.16-.5*phase);
      else if(chapter===1||chapter===9)pulseHeart(x,y,1);
      else if(chapter===7)for(let i=0;i<10;i++)oval(x-73+16*i,y+8*sin(t+i),16,54,null,7,gold);
      else crystal(x,y,chapter===6?ice:mint,t,1.21);
      spark(860,359,(u-.67)*3,accent)
    } else if(key==="hit"||key==="fight"||key==="smash"){
      const smash=key==="smash", impact=show(.29,.44)*(1-show(.6,.84)), drift=show(.43,.95);
      const x=smash?697:743;
      if(smash){
        for(let j=0;j<24;j++){
          const dx=cos(j)*drift*455,dy=-sin(j*4)*drift*277+183*drift**2;
          group(x+(j%4)*70+dx,552-63*Math.floor(j/4)+dy,drift*8*rnd(j));alpha(1-drift);
          path("M-35 -31H35V31H-35Z",j%3?shadeColor():accent,6);end()
        }
      }else other(x+521*drift,drift?"flail":"guard",drift?"shock":"grit",1.04,590-wave(drift)*205);
      hero(250+240*fly-68*after,"punch","grit",1.12,595,1,impact);
      spark(706,361,(u-.41)*2.1,accent);
      pop(766,259,u-.41,smash?"KRASH!":chapter===4?"BONK!":"WHAM!",1-show(.84,1));
      if(chapter===4&&!smash){group(672+438*drift,503+43*drift,drift*6.28);path("M-45 -45H45V45H-45Z",ice,9);end()}
    } else if(key==="fall"){
      const v=ease(u);
      fill(-20,422,440,426,black);fill(935,422,440,426,black);
      for(let j=0;j<20;j++)fill(420+507*rnd(j),780-((j*94+t*680)%890),3,116,"#fff6");
      draw(285,418,.82,1,t,side,"reach","shock",1,.32);
      draw(725,185+678*v,1,-1,t,side+1,"flail","shock",1,-.28+v*2);
    } else if(key==="lift"){
      

      const power=show(.23,.64);
      if(tag==="Pass the salt"){
        hero(297,"reach","joy",1.09);
        boneReach(429,363,439+540*fly,359);
        group(456+540*fly,301);path("M-42 48L-32 -43H32L44 48Z",paper,8);oval(0,-46,33,15,"#9899aa",7);text("S",0,5,36,black);end();
      }else{
        hero(645,"heave",power>.65?"joy":"grit",1.05,598,1,power);
        group(645,219-98*power);line("M-365 0H365",28);
        for(let j of [-1,1]){group(j*293,0);path("M-49 -92H49V92H-49Z",accent,10);end()}end()
      }
    } else if(key==="choice"||key==="turn"){
      const labels={
        "Two princes":["THOR","LOKI"],"Tony says yes":["SIGN","REFUSE"],"His arithmetic":["KEEP","ERASE"],
        "Why Tony?":["TIME","TONY"],"Bring them here":["ROLL BACK","RESTORE"],"His offer":["CONTROL","CHOICE"],
        "Two old friends":["CHARLES","ERIK"],"Join or fight":["JOIN","FIGHT"],"The deal":["EARTH","FRANKLIN"],
        "Two clues":["VISITOR","SHIP"],"Watch the bargain":["SAFETY","FREEDOM"],"Three":["CHARLES","ERIK"],
        "Your call":["PRESS","WAIT"],"A new job":["WEAPONS","RESCUE"],"Switching sides":["ULTRON","AVENGERS"],
        "New assignment":["FUGITIVE","DETECTIVE"],"What the boys see":["DANGER","MOM"],"Reverse the target":["MUTANTS","HUMANS"],
        "Talk him home":["FIGHT","FAMILY"],"Compare instructions":["HUNTER","TARGET"]
      }[tag];
      if(!labels)throw Error("Missing choice "+tag);
      const spin=show(.33,.62);
      hero(640,key==="turn"&&spin>.5?"point":"shrug",spin>.52&&key==="choice"?"shock":"calm",1.12,599,spin<.5?-1:1);
      for(let j of [0,1]){
        const x=j?1009:257,y=354+28*sin(t*3+j*PI);
        if(tag==="Your call")button(x,y,0,labels[j]);
        else{
          note(labels[j],x,y,1.04+.13*(j?spin:1-spin),j?-.086:.077,j?accent:paper);
          word(j?"→":"←",x,y-130,1.15,j?accent:paper,0)
        }
      }
    }else if(key==="door"||key==="trap"){
      const bars=key==="trap",v=show(.16,.74);
      if(bars){
        hero(640,"flail",u>.39?"shock":"grit",1.1);
        group(0,-682+679*fly-48*bounce);
        for(let i=0;i<6;i++){fill(306+i*132,73,30,528,black);fill(311+i*132,77,9,526,accent)}
        fill(253,70,773,58,black);fill(253,556,773,58,black);end();
        spark(355,576,(u-.4)*2,accent)
      }else{
        fill(669,106,346,491,black);fill(685,123,314,472,accent);
        if(tag==="Encore footage"||tag==="Endgame Encore"||tag==="Surprise!")other(846,"shrug","joy",.91);
        else rift(844,358,.77,t,paper);
        group(689,120,0,.99-1.39*v,1);
        path("M0 0H316V475H0Z",mid,12);line("M31 33H283V433H31Z",6,accent);
        oval(269,246,23,23,gold,6);end();
        hero(357+98*fly,"reach",v>.4?"shock":"calm",1.04);
        if(tag.includes("Encore"))word("KNOCK!",885,180,.86*(1-v),gold)
      }
    }else if(key==="machine"||key==="ring"){
      hero(294,"point",after>.5?"shock":"calm",1.1);
      const signal=key==="ring";
      group(832,348);
      for(let j=0;j<5;j++){
        group(0,0,t*(.55+j*.124)+j*2);
        const r=67+((j*46+t*78)%207);
        alpha(1-(r-67)/211);oval(0,0,r,r,null,6,accent);
        if(!signal)for(let i=0;i<6;i++){
          group(0,0,i*PI/3);fill(r-18,-8,37,16,paper);end()
        }end()
      }
      if(tag==="A cosmic bottleneck"){
        for(let i=0;i<45;i++){
          c.beginPath();c.moveTo(-380,i*9-200);
          c.bezierCurveTo(-80,i*18-406,0,0,332,26*sin(t+i));c.strokeStyle=i%3?mint:gold;c.lineWidth=2;c.stroke()
        }
        oval(155,0,33,145,null,16,paper);
      }else if(signal)word("?",0,0,1.45+wave(u*4)*.32,paper);
      else {crystal(0,0,accent,t,1.11);spark(0,0,(u-.5)*2,accent)}
      end()
    }else if(key==="look"||key==="wake"){
      if(tag==="Which Peter?"){
        for(let j=0;j<3;j++){
          const v=show(j*.2,j*.2+.3);
          hero(282+354*j,v>.8?"point":"idle","shock",.95,1090-499*v,j===0?1:-1,1,0,(side+j)%6)
        }
      }else{
        const seeing=show(.14,.43);
        hero(419+32*seeing,seeing>.6?"point":"idle",seeing>.6?"shock":"calm",1.94,937,1,1,-.05-.17*seeing);
        const answer={
          "One win":"1 IN 14M","A second heartbeat":"", "It's a dummy":"TEST!", "It's Loki":"LOKI?!",
          "Who's Bob?":"BOB?", "Late for a date":"70 YEARS?", "Bucky survived":"BUCKY?",
          "One clue":"BEAST?", "An uneasy peace":"TRUCE?", "The family secret":"ADOPTED?",
          "A terrible preview":"NO!", "A familiar face":"WANTED", "New assignment":"?!", "VisionQuest":"AWAKE"
        }[tag];
        if(answer==="")pulseHeart(874,318,1.6*seeing+.01);
        else pop(872,335,u-.25,answer||"?!",1.35)
      }
    }else if(key==="twin"||key==="hug"){
      const together=key==="hug",delta=together?327*fly:72*fly;
      hero(243+delta,together?"hug":"point",together?"joy":"shock",1.16);
      other(1037-delta,together?"hug":"point",together?"joy":"shock",1.12,595,-1,chapter===5&&scene===1?1:together?(side+2)%6:side);
      if(together)pulseHeart(640,112,.68*after+.01);
      else{
        if(chapter===10)button(640,390,0,"DECIDE");
        else word(chapter===8?"≠":"?!",640,336,1.66+.1*wobble,accent)
      }
    }else if(key==="protect"){
      if(tag==="Grenade!"){
        group(mix(1256,697,fly),547-204*wave(fly),fly*11);
        oval(0,0,44,55,"#738533",8);line("M-34 -42L-45 -71H21L53 -37",9);end();
        draw(277+226*fly,564-wave(fly)*126,.99,1,t,side,"reach","grit",1,1.35*fly);
        pop(803,243,u-.59,"…?",1)
      }else{
        other(386,"cower","shock",.85);
        hero(594,"guard","grit",1.14);
        const p=(t*.69)%1;
        oval(730,384,68,224,accent+"56",11,accent);
        flare(1222-422*p,372,87,accent);spark(791,361,(p-.69)*3.22,accent);
        if(chapter===3)crystal(449,253,gold,t,.48);
      }
    }else if(moody){
      const gone=key==="loss", fade=gone?show(.17,.89):0;
      fill(672,80,383,451,black);fill(685,94,357,424,grad(0,99,0,499,"#341d57","#ee8953"));
      oval(800,302,78,78,"#ffe19f");fill(854,89,15,436,black);fill(683,303,365,14,black);
      hero(402,gone?"sad":"idle",gone?"sad":"joy",1.12,590,1,1,.04+.18*fade);
      group();alpha(1-fade);other(821,"reach",gone?"sad":"joy",.94,596-105*fade);end();
      if(gone){group();alpha(wave(u));particles(t,paper,104,2);end()}
    }else if(key==="book"){
      group(635,376,-.08+.07*fly,.94+.08*fly);
      for(const d of [-1,1]){
        group(0,0,0,d,1);path("M0 -197Q90 -249 393 -229V207Q177 188 0 236Z",paper,11);
        for(let i=0;i<5;i++)fill(37,-14+40*i,275-15*(i%3),14,black);
        fill(36,-175,317,138,mid);end()
      }
      text(chapter===9?"FOUR":tag==="Open a comic"?"VICTOR":tag==="Close the book"?"THE END":"TIME",-193,-104,73,paper);
      text(chapter===9?"828":tag==="Open a comic"?"DOOM":tag==="Close the book"?"?":"RUNS OUT",196,-104,62,paper);
      const page=cos(PI*show(.1,.8));group(0,0,0,page||.001,1);
      path("M0 -197Q105 -276 372 -242V190Q182 154 0 236Z","#ffd8a7",7);
      for(let j=0;j<10;j++)fill(33,-173+36*j,294-j%3*36,10,"#5f4040");end();end()
    }else throw Error("Unknown cue "+key);
    end();
    function shadeColor(){return ["#bd4940","#abe3ff","#8d6ace"][side%3]}
    function boneReach(x,y,tx,ty){
      line("M"+x+" "+y+"L"+tx+" "+ty,47);line("M"+x+" "+y+"L"+tx+" "+ty,31,accent);oval(tx,ty,31,28,paper,7)
    }
  }
}
