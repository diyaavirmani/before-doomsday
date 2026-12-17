// Generated with node shorts/episodes.cjs
(()=>{
// Original motion-comic art. Draw on a 1280 x 720 stage in camera coordinates.
function art(canvas){
  const c=canvas.getContext("2d",{alpha:false}), {sin,cos,PI,min,max,pow,abs}=Math, tau=2*PI;
  const black="#050813",paper="#fff3d5",gold="#ffad3d",ice="#68e0ff",red="#ff4229",mint="#53ffd4";
  const clamp=x=>max(0,min(1,x)), mix=(a,b,u)=>a+(b-a)*u;
  const ease=u=>(u=clamp(u),u*u*(3-2*u)), wave=u=>sin(PI*clamp(u));
  const rnd=i=>{const d=sin(i*127.83+11.7)*9007;return d-Math.floor(d)};
  function group(x=0,y=0,r=0,s=1,h=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)}
  function end(){c.restore()}
  function alpha(a){c.globalAlpha*=clamp(a)}
  function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function paint(p,f,w,stroke=black){
    if(f){c.fillStyle=f;c.fill(p)}
    if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  // Reuse the fixed ink outlines. Coordinates that change each frame bypass
  // the cache, so a long viewing session cannot keep growing it.
  const outlines=new Map();
  function path(d,...opts){
    let p=outlines.get(d);
    if(!p){
      p=new Path2D(d);
      if(outlines.size<384&&!d.includes("."))outlines.set(d,p);
    }
    paint(p,...opts)
  }
  function line(d,w=4,col=black){path(d,null,w,col)}
  function oval(x,y,rx,ry,f,w,col){
    const p=new Path2D();p.ellipse(x,y,max(.001,rx),max(.001,ry),0,0,tau);paint(p,f,w,col)
  }
  function grad(x,y,xx,yy,...cols){
    const g=c.createLinearGradient(x,y,xx,yy);
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
  }
  function glow(x,y,r,col,scale=1){
    group(x,y,0,1,scale);c.globalCompositeOperation='lighter';
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-r,-r,2*r,2*r,g);end()
  }
  function text(s,x,y,size,col=paper,font="Anton",align="center"){
    c.font=(font==="DM"?"650 ":"")+size+"px "+font;c.fillStyle=col;c.textAlign=align;c.textBaseline="middle";c.fillText(s,x,y)
  }
  function back(a,b,d=black){fill(-2000,-1300,5400,3400,grad(0,-40,0,830,a,b,d))}
  function flare(x,y,r,col=ice) {
    glow(x,y,r,col+'85');glow(x,y,3*r,col+'b3',.02);
    oval(x,y,r*.075,r*.067,"white")
  }
  function particles(t,col,n=68,speed=1){
    group();c.globalCompositeOperation="lighter";
    for(let i=0;i<n;i++){
      const v=rnd(i+11),q=(rnd(i+897)+t*(.03+v*.15)*speed)%1;
      group(1530*rnd(i*37)-116+68*sin(q*5+i+3*t),745-q*805,t*3+i);
      alpha(.72*wave(q));fill(0,0,1+v*2,2+v*v*8,col);end()
    }end()
  }
  function spark(x,y,u,col=gold,n=54){
    if(u<0||u>1)return;
    group(x,y);alpha(1-u*u);
    for(let i=0;i<n;i++){
      const a=tau*rnd(i),r=(1-(1-u)**2)*(64+441*rnd(i+24));
      group(cos(a)*r,sin(a)*r+u*u*142,a);
      fill(0,0,1+27*rnd(i+52)*(1-u),1+3*rnd(i+44),i%3?col:paper);end()
    }end()
  }
  function stars(t,count=160){
    group();for(let i=0;i<count;i++){
      const x=rnd(i)*1660-160,y=rnd(440+i)*1000-120,r=.36+rnd(i+75)**5*2;
      c.globalAlpha=.43+.45*sin(i+2*t);
      oval(x,y,r,r,paper);
      if(i%23===0)fill(x-9,y-.5,18,1,ice)
    }end()
  }
  function rays(x,y,time,col=paper,n=58){
    group(x,y);
    for(let i=0;i<n;i++){
      group(0,0,rnd(i)*tau);alpha(.06+rnd(i+98)*.33);
      const r=247+(time*490+i*185.7)%540;
      c.beginPath();c.moveTo(r,0);c.lineTo(1050,-5);c.lineTo(1050,5);
      c.fillStyle=col;c.fill();end()
    }end()
  }
  // Independent skyline planes, with a third plane drawn in silhouette in the foreground.
  function city(t,dark=false,floor=670,depth=1){
    for(let layer=0;layer<3;layer++){
      const w=62+layer*28,shift=t*(7+layer*17)*depth;
      group(-shift,0);
      for(let i=Math.floor((shift-140)/w);i*w<shift+1420;i++){
        const j=i+layer*37,x=i*w,y=floor-54-(1.1*layer+2)*66*rnd(j+72)-155*(2-layer);
        const col=dark?["#243146","#121c31",black][layer]:["#9a4b43","#422539","#0b1020"][layer];
        fill(x,y,w+1,1200,col);fill(x,y,w*.29,1200,"#09091b55");
        if(i%3===1){fill(x+8,y-22,33,23,col);fill(x+19,y-73,3,57,col)}
        if(i%4===2){fill(x+8,y-15,w-19,21,col);fill(x+24,y-37,w-45,25,col);fill(x+w*.5,y-108,3,100,col)}
        fill(x,y,w,3,dark?"#82bbcf77":"#ffc174aa");fill(x+w-3,y+3,3,117,"#ffffff28");
        for(let b=0;b<4;b++)for(let a=0;a<min(22,(850-y)/17);a++){
          if(rnd(j+27*b+17*a)<.68)continue;
          fill(x+6+w*b/4,y+9+17*a,w*.115,7,dark?"#78d7ec9e":"#ffc467a1")
        }
      }
      end()
    }
  }
  function planet(x,y,r,t,col=ice,kind=0){
    group(x,y,t*.025-.36, r/230);
    glow(0,-10,334,col+'40');oval(0,0,231,231,black,6,col);
    c.save();c.beginPath();c.arc(0,0,230,0,tau);c.clip();
    fill(-240,-240,480,480,grad(10,-226,-33,212,col,"#244570","#070920"));
    group(0,0,kind*2+t*.036);
    for(let i=0;i<3;i++){
      group(-210+207*i,-105+96*i,.4*i+kind*.8);
      path('M-127 -23L-84 -72L-53 -59L-48 -91L14 -87L34 -51L78 -49L100 -10L47 -14L23 15L26 43L-2 67L-28 124L-57 76L-88 41L-103 56L-148 15Z',col+'66');
      for(let k=0;k<55;k++) fill(151*rnd(k)-96,99*rnd(k+989)-62,1+3*rnd(k+45),2,"#ffde9a")
      end()
    }end()
    for(let j=0;j<17;j++){
      group(380*rnd(j)-231,420*rnd(j+765)-212,-.11);
      path("M-70 0Q-25 -14 4 -7L17 -14L54 -3L149 11L25 6Z","#fffae854");end()
    }
    const g=c.createRadialGradient(-151,-152,38,-169,-217,415);
    g.addColorStop(0,"#ffffff41");g.addColorStop(.42,"#1324321a");g.addColorStop(1,"#05051cf9");fill(-245,-245,490,490,g);
    c.restore();line('M-228 -8A227 227 0 0 1 110 -198',4,paper);end()
  }
  function rift(x,y,r,t,col=ice){
    group(x,y,-.22,r,r*.67);
    glow(0,0,248,col+'88');
    oval(0,0,181,181,black,12,col);oval(0,0,170,170,"#061529",4,paper);
    for(let k=0;k<34;k++){
      group(0,0,t*(k%2?1:-1)+k*2.41);alpha(.33+.5*rnd(k));
      const a=145+rnd(k)*67;
      line('M'+a+' 0q0 39 -19 76',1+5*rnd(k+11),k%2?paper:col);end()
    }
    for(let k=0;k<35;k++){
      const a=k*2.07+.5*t,d=(k*83+t*68)%147;
      oval(cos(a)*d,sin(a)*d,2,2,paper)
    }end()
  }
  function crystal(x,y,col,t,s=1){
    group(x,y,t*.5,s*(.48+.52*abs(cos(t))),s);
    glow(0,0,157,col+'b9');
    path('M-62 -25L-26 -77L37 -68L70 -25L44 53L-3 81L-53 45Z',col,7,black);
    path('M-62 -25L-26 -77L4 -42L-24 -16L-53 45Z',paper+'bc');
    path('M37 -68L70 -25L44 53L-3 81L11 39L32 9L23 -35Z','#16081e96');
    line('M-62 -25L-24 -16L11 39L44 53M-26 -77L4 -42L23 -35L70 -25M-24 -16L4 -42',3,'#ffffffaa');flare(-20,-44,51,col);end()
  }
  // Backlit extras. Leg swing, shoulder attitude and coat follow-through are keyed separately.
  function figure(x,y,s,t,walk=0,lean=0,light=ice,pose=0){
    group(x,y,0,s,s);
    oval(0,0,79,8,'#0008');
    const stride=sin(t*8)*walk,lift=cos(t*8)*walk;
    for(let i of [-1,1]){
      const foot=i*((29+pose*2)*(1-walk)+stride*48),knee=i*16+lift*i*11;
      line('M'+(12*i)+' -94L'+knee+' -55L'+foot+' '+(-8-max(0,lift*i)*21),23);
      group(foot,-8-max(0,lift*i)*21,i*stride*.3);oval(3,0,17,8,black);end()
    }
    group(0,-97-abs(lift)*5,lean+.02*sin(t*3));
    path('M-20 13L-27 -51L-35 -76L-11 -83L-7 -99L8 -99L13 -82L36 -72L19 -20L22 14Z',black);
    path('M-16 -110L-13 -124L0 -130L14 -124L17 -107L9 -92L-5 -90Z',black,3);
    line('M-13 -124L-4 -130L7 -128 M-11 -83L-35 -76L-37 -64',2,light);
    for(let i of [-1,1]){
      group(i*(pose===2?40:31),-66,i*.17+stride*.46+(pose===5?.26:pose===3?-.19:0));
      line('M0 0L0 33L4 72',16);oval(4,74,8,11,black);end()
    }
    path('M-29 -65L-4 -32L-16 -42L-15 -15Z',light+'58');
    end();end()
  }
  return {c,sin,cos,PI,tau,min,max,pow,abs,black,paper,gold,ice,red,mint,clamp,mix,ease,wave,rnd,group,end,alpha,fill,paint,path,line,oval,grad,glow,text,flare,particles,spark,stars,rays,back,city,planet,rift,crystal,figure}
}

// Inked players for the visual explanations. All poses are keyed from the audio clock.
function makePlayers(k) {
  const {c,sin,cos,PI,black,paper,gold,ice,red,mint,mix,group,end,path,line,oval,fill,grad,clamp}=k;
  const wardrobe=[
    ["#fff0cd","#f89e6d","#e43351","#80224c","#171226"],
    ["#ed9663","#ad503a","#75e0ff","#1f5b9c","#22132c"],
    ["#f6c095","#c87851","#ffb229","#a7412d","#432037"],
    ["#b9674c","#773329","#29ecc1","#147774","#171324"],
    ["#ffd9a9","#eb885e","#bf93ff","#5c48b4","#8b3730"],
    ["#bd7153","#753227","#ff7880","#af2559","#251c37"]
  ];
  // Local origin at the feet. Bones follow independent arcs so a hard stop
  // can compress the knees while the head and hair are still in motion.
  return function actor(x,y,s,dir,t,id,pose,mood,amount=1,tilt=0) {
    const [skin,shadow,dye,shade,hair]=wardrobe[id%6];
    const run=pose==="sprint", low=pose==="cower", air=pose==="flail", punch=pose==="punch";
    const step=sin(15*t), bob=5*sin(t*5)+(run?24*Math.abs(step):0);
    const crouch=(low?65:0)+amount*(pose==="heave"?26:pose==="land"?46:0);
    const lean=(run?.29:low?.22:air?-.18:punch?.2*amount:0)+tilt;
    group(x,y,lean,dir*s,s);
    function bone(a,b,m,n,d,e,w,tint){
      const shape="M"+a+" "+b+"Q"+m+" "+n+" "+d+" "+e;
      line(shape,w+14);line(shape,w,tint);
    }
    const hip=-124+crouch-bob;
    for(const side of [-1,1]) {
      let fx=side*(run?step*108:air?80:low?89:57),fy=run?-Math.max(0,-side*cos(15*t))*86:air?side*29-44:0;
      bone(side*26,hip,fx*.35+(run?90:low?75:14)+crouch,-80,fx,fy-18,39,side<0?"#20203f":"#3d3966");
      group(fx,fy,run?side*step*.45:side*.1,side>0?1:-1,1);
      path("M-30 -34H17Q28 -19 47 -20L59 -9V4H-31Z",side<0?shade:dye,7);
      line("M-29 -5H53",8,paper);end()
    }
    group(0,hip+124);
    const hands={
      sprint:[-119-41*step,-175+60*step,98+60*step,-218-91*step],
      cower:[-96,-299,101,-307], flail:[-122,-308+55*sin(t*19),136,-315-58*sin(t*19)],
      shrug:[-141,-222+13*sin(t*6),149,-218+10*sin(t*6)],reach:[71,-187,176,-211+11*sin(t*5)],
      hug:[110,-152,139,-220],heave:[-114,-347-83*amount,124,-347-83*amount],
      punch:[-97,-153,93+140*amount,-205-33*amount],point:[-55,-112,157,-261+9*sin(t*6)],
      cheer:[-98,-143,120,-333-20*sin(8*t)], sad:[-69,-94,82,-90],
      land:[-98,-100,117,-134],guard:[-78,-235,124,-242],idle:[-84,-128,89,-137]
    }[pose]||[-94,-144,89,-112];
    function arm(side) {
      let [hx,hy]=hands.slice(side===-1?0:2);
      const ex=side*(run?140:104),ey=hy<-260?-240:-144;
      bone(38*side,-218,punch&&side===1?126:ex,punch&&side===1?hy:ey,hx,hy,34,side<0?shade:dye);
      group(hx,hy,side*.22);
      oval(0,0,25,25,skin,7);oval(-14,-9,12,11,skin,4);
      if(pose==="point"&&side===1)bone(7,-5,22,-30,40,-37,16,skin);
      end()
    }
    arm(-1);
    path("M-47 -238Q-77 -186 -53 -117Q-7 -103 61 -117L56 -214Q38 -248 -47 -238Z",shade,8);
    path("M-9 -227L51 -220L57 -134L-16 -130Z",dye);
    path("M-51 -230L1 -187L50 -219L34 -249L-38 -250Z",paper,6);
    line("M9 -185L14 -125",5);line("M20 -175L40 -177",7,paper);
    if(hands[3]>-254) arm(1);
    const wobble=.047*sin(t*4.7+id);
    group(1,-300+sin(t*5)*2+(low?17:0),wobble-lean*.54+(mood==="sad"?.23:mood==="shock"?-.09:0),1.05,1+.023*cos(t*9));
    if(id%3===1)path("M-45 -58Q-144 -100 -102 -18Q-86 0 -133 24Q-87 49 -59 12Z",hair,7);
    if(id%3===2)for(let j=-3;j<=3;j++)oval(j*23,-60+j*j*5,35,35,hair,6);
    path("M-72 -14Q-73 -88 11 -85Q94 -83 93 -18L104 3L94 15Q100 73 27 79Q-68 81 -72 -14Z",shadow,8);
    path("M-41 -40Q-14 -74 33 -74Q91 -67 89 -13L99 3L86 13Q90 68 38 66Q-48 58 -41 -40Z",skin);
    oval(-64,13,24,27,skin,6);line("M-70 18q-1 -17 13 -10",5,shadow);
    const big=mood==="shock"||mood==="yell",sad=mood==="sad",angry=mood==="grit";
    const blink=(t+id*.2)%2.33<.095;
    for(const i of [-1,1]){
      group(23+i*35,-6,i*.04);
      if(blink||mood==="joy")line("M-19 4Q-1 -18 18 3",8);
      else{
        oval(0,0,25,big?34:27,"#fff",5);
        oval(9+i*3+sin(t*3.5)*4,4+7*sad,big?5:10,big?8:16,black);
        oval(10,0,3.2,3.2,paper)
      }
      group(0,big?-43:-32,(angry?-.51:sad?.4:-.12)*i);
      line("M-22 0Q-6 -8 15 -3",10,hair);end();end()
    }
    group(31,42);
    if(big){
      oval(0,0,21+9*sin(t*12)**2,19+8*sin(t*9),black);
      oval(2,8,13,6,"#ef5069")
    }else if(mood==="joy"||angry){
      path(angry?"M-30 7Q-15 -22 29 -9L32 4Z":"M-35 -7H34Q4 36 -35 -7Z","#fff",5)
    }else line(sad?"M-26 8Q-7 -9 22 4":"M-24 -3Q9 10 27 -6",6);
    end();
    group(0,-63,sin(t*6)*.035);
    path(id%3===0?"M-69 57Q-107 2 -86 -23L-112 -46Q-71 -33 -19 -60L-29 -36Q44 -70 108 -35Q73 0 20 0L47 11Q7 21 -34 11L-43 55Z":
      id%3===1?"M-62 60Q-106 19 -86 -21Q-27 -78 41 -35Q75 -36 92 13Q59 7 35 -6Q-6 22 -40 23L-43 63Z":
      "M-61 57Q-89 5 -70 -25Q-25 -52 59 -29L88 3Q-1 20 -36 8L-41 58Z",hair,7);
    path("M-63 -9Q-7 -42 54 -29L-2 -21L9 -16Z","#ffffff35");end();
    if(big)path("M-83 -56Q-117 -12 -91 -18Q-77 -18 -83 -56Z",ice,4);
    end();
    if(hands[3]<=-254) arm(1);
    end();end()
  }
}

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

// Original compositions. The first chapter's closed helmet uses the supplied red/gold armor reference.
function makeShots(kit) {
  const {c,sin,cos,PI,tau,min,max,pow,abs,black,paper,gold,ice,red,mint,clamp,mix,ease,wave,rnd,group,end,alpha,fill,path,line,oval,grad,glow,text,flare,particles,spark,stars,rays,back,city,planet,rift,crystal,figure}=kit;
  const fire="#ff671c",purple="#aa76ff",stones=[purple,ice,red,gold,mint,"#ff7711"];
  function space(t,col=purple){
    back("#09091b","#151833","#080819");stars(t);
    glow(920,328,593,col+'39');glow(389,98,486,col+'1e')
  }
  function blast(x,y,u){
    group(x,y);alpha(1-clamp((u-.7)*3));
    for(let i=0;i<38;i++){
      const a=rnd(i)*tau,r=(87+253*rnd(i+17))*ease(u*1.5);
      const s=(39+72*rnd(i+413))*wave(u*.91);
      oval(r*cos(a),r*sin(a)*.76-94*u,s,s,grad(0,-r,0,r,"#381d38","#ff7623","#ffe781"),3)
    }
    glow(0,0,620*max(u,.01),"#ff7724");spark(0,0,u,fire,120);end()
  }
  function armor(t,x=655,y=340,scale=1){
    group(x,y,-.05+.043*sin(t*1.3),scale);
    const shell=grad(-222,0,216,0,"#410b23","#b91826","#ff6337","#981024","#480b1c");
    const plate=grad(-138,-136,165,110,"#fffcd7","#ffbf3f","#b9480c","#ffd76a","#7a280a");
    path("M-382 424L-366 292L-189 226L-125 147H135L212 222L360 284L410 432Z",shell,10);
    path("M-295 266L-162 200L-148 147H155L178 218L300 271L165 245L102 336L-96 336L-191 242Z",black);
    line("M-351 291L-206 239L-151 253M187 249L242 237L349 284",6,gold);
    for(const k of [-1,1]){
      group(0,0,0,k,1);
      path("M144 -124L200 -77L205 84L151 162L123 9Z",shell,9);
      oval(184,9,31,75,"#841328",6);oval(190,8,16,53,black,3);end()
    }
    path("M-181 -47L-169 -154Q-132 -243 -8 -245Q131 -252 176 -150L184 -20L154 123L87 211L45 237H-57L-149 136Z",shell,9);
    path("M-163 -146Q-78 -235 40 -224L92 -209L-14 -206L-82 -178Z","#ffba73");
    path("M-157 1L-109 99L-56 174H59L113 106L156 2L90 -57H-128Z",black,7);
    const shut=ease((t-.22)/.43);
    group(0,-66*(1-shut));
    path("M-154 -92L-92 -180L-58 -168L-44 -92H38L60 -172L110 -176L160 -97L135 -4L90 66L79 127L43 161H-54L-91 126L-102 62L-139 4Z",plate,8);
    path("M-155 -91L-92 -180L-60 -169L-107 -111L-133 -34Z","#fff5b7");
    path("M-132 5L-93 59L-86 124L-39 151L-61 87Z","#993b10");
    path("M138 1L91 62L79 126L47 153L71 68Z","#662219");
    path("M-53 -163L-41 -96H34L56 -162L41 -62H-54Z","#67311c");
    line("M-78 123L-52 108H48L72 120M-102 53L-77 59L-54 101M105 49L79 62L58 98",6);
    path("M-54 158L-39 130H39L48 157Z",shell,5);
    for(const k of [-1,1]){
      group(0,0,0,k,1);
      path("M17 2L127 -19L105 14L38 28Z",black,6);
      const light=ease((t-.72)/.24);
      group();alpha(light);
      path("M28 5L116 -11L98 9L41 19Z","#edffff");
      glow(72,3,111,ice+"9e",.46);glow(73,5,377,ice+"73",.012);
      end();line("M19 -4L120 -30L143 -71",4,"#fff5ad");end()
    }
    end();end()
  }
  function jet(x,y,r,s){
    group(x,y,r,s);
    path("M-216 -10L-301 -50L-314 -10L-290 0L-314 15L-277 42L-212 11L35 0Z",grad(-313,0,15,0,"#56c8ff00",ice,"#fff"),0);
    path("M-99 -10L-152 -62L-70 -27L-39 -32L22 -19L110 -65L72 -7L139 0L71 10L108 61L15 20L-49 38L-68 20L-160 63L-97 7Z",black,3,ice);
    path("M-90 -8L29 -9L67 0L-27 7Z","#406287");flare(-88,0,53,ice);end()
  }
  function newYork(t){
    back("#0b2547","#dd7346",gold);glow(790,209,405,fire+"aa");
    city(t,false,769);
    rift(722,178,.5+.33*ease(t*.68),t,ice);
    for(let i=0;i<7;i++){
      const p=clamp((t-.35-i*.24)/1.39)**1.7;
      if(p>0)jet(707-1003*p,180+(121+i*72)*p,2.81-i*.042,.055+1.24*p)
    }
    group(1037-t*56,327);
    path("M-139 429L-112 29L-37 -49L-19 -281L-5 -60L17 -111L22 -36L106 -4L135 487Z",black);
    for(let j=0;j<10;j++)fill(-91,63+j*31,137,4,"#ff8e5c6b");end();
    particles(t,gold,61);
  }
  function lineup(t,count=6,col=gold){
    back("#241530","#b33726","#ffb739");glow(637,387,388,col+'bd');
    city(t,false,876,.3);fill(-40,528,1400,300,black);
    for(let i=0;i<count;i++){
      const f=i-(count-1)/2,walk=1-ease((t-i*.095)/1.64);
      const s=[1.17,1.24,1.59,1.38,1.18,1.26][i%6];
      figure(640+f*140+f*98*walk,540,s,t+i,walk,-f*.039,col,i%6)
    }
    particles(t,col,97);glow(531,448,172,col+'7e',.22)
  }
  function first(i,t,u){
    if(i===0){
      back("#0a1420","#91442d","#f2994c");
      for(let n=0;n<2;n++){
        group(-t*18*n,0);path("M-95 520L94 248L234 318L465 136L623 237L924 168L1277 325L1665 237V850H-95Z",n?"#312030":"#8a4641");end()
      }
      group(779-161*u,352,-.23,1+u*.28);
      path("M-410 -99L447 -99L613 0L447 99H-410L-492 56L-492 -56Z",grad(0,-98,0,92,"#fff2bd","#999997","#616773","#252735","#121420"),9);
      path("M-380 -86L-453 -169H-562L-500 -42L-504 60L-602 154L-480 153L-360 77Z","#262330",7);
      fill(-290,-97,19,191,black);fill(-255,-97,6,191,black);
      fill(282,-96,41,193,"#9b2419");text("STARK",0,-6,132,black);
      line("M-286 -87H415",7,paper);end();
      particles(t,gold,73);spark(343,356,(t-.57)/1.02)
    }
    if(i===1){
      back("#1b0c22","#e84621","#f6b64c");path("M-50 500L157 244L282 310L561 205L913 445L1225 211L1478 425V776H-40Z","#472031");
      blast(673,405,t*.23+.05);rays(652,368,t,gold);
      for(let j=0;j<22;j++){
        const a=j*3.37,d=(t*.5+.12)*(205+355*rnd(j));
        group(642+d*cos(a),357+d*sin(a)+100*u*u,a+t*3.9,1+u);
        path("M-23 -5L-8 -18L22 7L-12 17Z",black,2,fire);end()
      }
    }
    if(i===2){
      back("#05060c","#11263e","#1a1321");glow(650,325,494,"#fb48297d");
      armor(t,635,356,1.03+.16*u);spark(881,382,t-.61,ice);particles(t,fire,107)
    }
    if(i===3)newYork(t);
    if(i===4)lineup(t);
  }
  function scope(x,y,t,col){
    group(x,y,t*.31);for(let i=0;i<72;i++){
      group(0,0,tau*i/72);fill(-2,220,3,i%6?8:22,col);end()
    }
    for(const r of [207,252])oval(0,0,r,r,null,2,col);
    line('M-276 0H-115M276 0H115M0 -276V-115M0 276V115',5,col);
    end()
  }
  function tear(t,col=gold){
    const u=ease(t*1.54);
    group(640,360,-.08,u,1);
    const d="M12 -444L-76 -156L30 -139L-53 -77L-24 -24L-96 130L-37 105L-70 213L-23 185L-56 421L72 171L35 179L86 74L45 24L85 -31L38 -47L111 -209L42 -202Z";
    path(d,black,6,col);glow(0,0,115,col+'67',5);end();
    spark(598,319,t-.35,col,87)
  }
  function dossier(t,title,subtitle){
    back('#090e1a','#402938');
    group(625,320,-.15+.04*t,.85+.11*ease(t));
    for(let k=0;k<4;k++){
      group(0,0,-.18+k*.08);
      fill(-310,-255,620,545,'#160f17');
      fill(-305,-253,611,539,grad(-163,-164,175,285,'#fff3d5','#b68d70'));end()
    }
    text(title,0,-153,71,black);text(subtitle,0,-79,32,'#623a34','DM');
    for(let j=0;j<8;j++)fill(-224,j*20-31,377+70*rnd(j),5,'#614837');
    group(33,125,-.22,1+1.4*(1-ease((t-.45)*3)));
    if(t>.45){
      path("M-229 -58H229V61H-229Z","#f3cfa6",9,"#9f1019");text("UNSIGNED",0,1,87,"#9f1019")
    }
    end();end();particles(t,gold,30)
  }
  function chapter2(i,t,u){
    if(i<2){
      const col=i?red:ice;
      space(t,col);
      planet(642,313,184+42*u,t,col);
      scope(642,313,t,col);
      if(!i){
        for(let j=0;j<6;j++){const x=151+960*(j%2),y=161+160*Math.floor(j/2);
          line("M"+x+" "+y+"h"+(j%2?-148:148),2,col);
          fill(x,y-19,5,38,col);
        }
        flare(640,311,101*ease(t),col)
      }else{
        group(640,302,-.1,ease(t*1.7));
        fill(-382,-59,764,121,black);text("THREAT   /   HUMANITY",0,0,76,"#ff563f");end();
        particles(t,red,101)
      }
    }
    if(i===2){
      back("#181934","#933432","#ff8733");
      group(0,-t*67,.05);city(t,false,862);
      path("M-175 643L1378 608L1210 774L1030 755L924 845L870 816L649 984L372 789L227 847Z",black);end();
      for(let j=0;j<47;j++){
        group(rnd(j)*1350,((t*254+rnd(j+96)*718)%850)-43,t+j,.27+rnd(j+2));
        path("M-14 -22L32 6L6 31L-8 8Z",black);end()
      }
      particles(t,fire);
    }
    if(i===3)dossier(t,"SOKOVIA","ACCORDS");
    if(i===4){
      back("#140f1e","#9e3424");fill(636,0,700,834,grad(640,0,1270,640,"#317e9a","#183054"));
      figure(404-94*u,622,2.42,t,0,.08,gold,0);figure(886+96*u,622,2.42,t,0,-.09,ice,2);
      tear(t,paper);particles(t,gold)
    }
  }

  function stonesRise(t,count,col=ice){
    space(t,col);rays(640,321,t,col,28);
    for(let i=0;i<count;i++){
      const a=i*tau/count+t*.42;
      const r=1-ease((t-.28*i)*1.8),s=1+.24*sin(a);
      crystal(640+cos(a)*(349+513*r),289+sin(a)*(172+458*r),stones[i],t+i,s)
    }
    glow(640,274,175,col+'43');
  }
  function dissolve(t){
    back("#071f24","#3e5e46",black);glow(620,249,397,gold+"88");
    for(let i=0;i<26;i++){
      group(1372*rnd(i),0,.18*sin(i*33));alpha(.45);
      fill(0,-200,15+49*rnd(i+39),1190,black);line('M0 300L-111 -4M17 174L150 -55',13);end()
    }
    fill(-50,546,1534,441,black);
    figure(453,550,1.83,t,0,.06,gold);
    const gone=ease((t-.19)/2.75);
    c.save();c.beginPath();c.rect(482,105+gone*465,637,526);c.clip();
    figure(754,550,1.71,t,0,-.07,gold,1);c.restore();
    for(let i=0;i<930;i++){
      const phase=rnd(i+310),u=clamp((gone-phase*.82)*2);
      if(!u||u>=1)continue;
      const radius=(1-u)*(5+11*rnd(i+32));
      group(758+94*(rnd(i)-.5)+u*(95+523*rnd(i+98)),156+phase*390-u*(96+227*rnd(i+450)),i+u*6);
      fill(0,0,radius,radius*.64,i%9?black:paper);end()
    }
  }
  function chapter3(i,t,u){
    if(i===0)stonesRise(t,6);
    if(i===1){
      space(t,fire);planet(955,182,235,t,fire);stars(t,56);
      path("M-40 305L215 422L513 319L785 448L1000 357L1365 425V780H-50Z","#542333");
      path("M-51 533L195 464L432 526L585 459L875 437L1176 505L1364 381V782H-83Z",black);
      text("ONE CHANCE",473,258,135,paper);figure(886,450,1.16,t,0,0,gold);particles(t,fire)
    }
    if(i===2){
      space(t,mint);const x=942-621*ease((t-.66)/2.45);
      glow(x,293,300,mint+"6a");crystal(x,280+33*cos(t*2),mint,t,2.21);
      particles(t,mint)
    }
    if(i===3){
      space(t,gold);const snap=ease((t-2.8)/.42);
      for(let j=0;j<6;j++){
        const a=t*.7+j*PI/3;
        crystal(640+(1-snap)*338*cos(a),314+(1-snap)*186*sin(a),stones[j],j+t,1-snap*.91)
      }
      glow(640,319,39+942*snap,"#ffbe3a");spark(640,319,t-3.12);
      group();alpha(wave((t-3.14)/.74));fill(-40,-40,1450,850,paper);end()
    }
    if(i===4)dissolve(t)
  }

  function chair(t){
    back("#170f1c","#a84124");glow(556,200,541,"#ffae5faa");
    for(let i=0;i<5;i++)fill(i*311,-30,22,773,black);
    fill(-50,223,1560,17,black);
    fill(-50,460,1560,460,"#170f1c");
    for(let j of [-1,0,1]){
      group(640+j*349,418,0,1+.09*cos(j*4));line("M-93 165V-163Q-93 -198 -65 -198H65Q93 -198 93 -163V165M-94 0H94",24);
      for(let a=-2;a<=2;a++)fill(a*29-6,-195,12,195,black);end()
    }
    particles(t,gold,34,.38);
  }
  function chapter4(i,t,u){
    if(i===0){chair(t);text("5 YEARS",639,148,124,paper)}
    if(i===1){
      space(t,ice);rays(640,310,t,ice,101);
      rift(640,300,1.33+.22*sin(t),t*3,ice);
      figure(642,426+92*u,.24+1.13*ease(u),t,.74,0,ice);
    }
    if(i===2){
      space(t);for(let j=0;j<4;j++){
        const z=t-j; if(z<0||z>1)continue;
        group(639,302,.1,.36+z*.62);alpha(wave(z));text(["2012","2013","2014","1970"][j],0,0,253,paper);end()
      }
      rays(640,331,t,ice);particles(t,ice)
    }
    if(i===3){
      back("#111e2d","#f05635");city(t,false,827);
      for(let j=0;j<3;j++){
        const x=640+(j-1)*404,s=ease((t-j*.4)*1.54);
        rift(x,341,s,t,gold);
        group();alpha(s);figure(x,500,1.1*s,t+j,1-u,.04,ice,j);end()
      }
    }
    if(i===4){
      space(t,fire);armor(t+2,644,334,1.18);particles(t,fire,125);
      group();alpha(ease((t-1.2)/2.1));fill(-55,-55,1480,950,black);end()
    }
  }

  function cube(x,y,t,s){
    group(x,y,.11*sin(t),s);
    const a=.78+t*.68;
    glow(0,0,369,ice+'72');
    let points=[];
    for(let j=0;j<4;j++)points.push([175*cos(a+j*PI/2),85*sin(a+j*PI/2)]);
    const p=(j,y)=>points[j][0]+','+(points[j][1]+y);
    for(let j=0;j<4;j++){
      const n=(j+1)%4;
      if(points[n][0]>points[j][0])continue;
      path("M"+p(j,-110)+"L"+p(n,-110)+"L"+p(n,110)+"L"+p(j,110)+"Z",grad(-170,-100,130,100,"#1490ed","#102482","#0cacfa"),6,ice);
    }
    path("M"+points.map((_,j)=>p(j,-110)).join('L')+"Z","#80eeff",6,paper);
    for(let j=0;j<18;j++){
      const a=j*2.07+t,b=(j*29+45*t)%117;
      oval(b*cos(a),b*sin(a)*.7,2,2,paper)
    }
    flare(0,0,117,ice);end()
  }
  function tree(t){
    space(t,mint);
    glow(633,347,348,"#22d9926b");
    // Batch the 315 live branches by depth. Reuse the same curves for the
    // outer glow, ink and highlight instead of parsing each SVG path thrice.
    const layers=Array.from({length:6},()=>new Path2D()),tips=new Path2D();
    function fork(x,y,a,r,level,j){
      const dx=r*sin(a),dy=-r*cos(a),stem=layers[level];
      stem.moveTo(x,y);
      stem.quadraticCurveTo(x+dx*.32+10*sin(t+2*j),y+dy*.61,x+dx,y+dy);
      if(level===0){
        tips.moveTo(x+dx+3,y+dy);
        tips.arc(x+dx,y+dy,3,0,tau);
        return;
      }
      const swing=.043*sin(1.18*t+j*2.45);
      for(const k of [-1,1])fork(x+dx,y+dy,a+k*(.32+.36*rnd(j+level*20))+swing,r*.745,level-1,j*2+k)
    }
    group(639,577,0,1,.42+.57*ease(t*.43));
    for(let j=-2;j<=2;j++)fork(0,0,.54*j,154,5,j);
    for(let level=5;level>=0;level--){
      const w=1.18+level*2.11,stems=layers[level];
      kit.paint(stems,null,w+7,"#31ff9b42");
      kit.paint(stems,null,w,"#35ce77");
      kit.paint(stems,null,w*.23,paper);
    }
    kit.paint(tips,paper);
    end();particles(t,mint,117);
  }
  function chapter5(i,t,u){
    if(i===0){
      back("#0d1225","#315059");city(t,true,882);
      group(610,315,.34);
      for(let j=-6;j<=6;j++){
        group(j*105,7*sin(t*2+j),.17*sin(t*2+j),1,j%2?.37:1);
        oval(0,0,91,55,null,29,black);oval(0,0,93,56,null,11,"#7e889a");
        line('M-81 -25Q-58 -69 30 -53',5,paper);end()
      }
      end();spark(615,311,t-.6,ice)
    }
    if(i===1){
      back("#050912","#0a4d77");city(t,true,967);rays(640,326,t,ice);
      cube(640,310+29*sin(t*2),t,1.11+u*.23);
    }
    if(i===2){
      back("#202436","#a54031");fill(654,0,760,890,"#196058");city(t,false,956);
      for(let k of [-1,1]){
        figure(639+k*267,571,1.89,1+k*t,0,k*.12,paper);
        if(k>0)cube(1036,356,t,.34)
      }
      tear(t,mint)
    }
    if(i===3){
      back("#231222","#e28028");particles(t,gold,42);glow(635,310,237,"#ff8d276b");
      for(let j=0;j<4;j++){
        group(677,309,-.04+j*.051,1-.08*j);fill(-465,219+57*j,927,57,'#29151c');end()
      }
      text("TVA",644,319,335,black);rays(640,315,t,black);spark(718,473,t-1.17,red)
    }
    if(i===4)tree(t)
  }

  function three(t,move){
    space(t);const d=move*95;
    for(let j=0;j<3;j++){
      const x=640+(j-1)*(419-d);
      planet(x,320+33*sin(t+j*2),j===1?185:146,t+j,[ice,purple,gold][j],j)
    }
    particles(t,ice,29,.3)
  }
  function chapter6(i,t,u){
    if(i===0){
      back("#0a111f","#fe6d34");city(t,false,783);
      for(let j=0;j<3;j++){
        const x=342+j*297,y=548;
        rift(x,339,.73,t+j,[red,ice,gold][j]);
        figure(x,y,1.26,t+j,0,(j-1)*.15,paper,j+1)
      }
      fill(-50,539,1400,278,black)
    }
    if(i===1){space(t);planet(661,342,321,t,ice);tear(t,purple);particles(t,purple,116)}
    if(i===2||i===3){
      space(t,red);
      const approach=i===2?ease(u):1+ease(t*.54)*.36;
      for(let k of [-1,1])planet(640+k*(527-260*approach),324+22*k,257+45*u,t,k===1?red:ice,k);
      if(i===3){glow(640,316,294,"#ff76339c",2.1);spark(646,327,t%1,fire);blast(646,315,ease((t-.94)/3.62))}
    }
    if(i===4){
      space(t,purple);planet(754,183,304,t,purple);city(t,true,906);
      fill(-50,521,1400,295,black);
      figure(459,522,1.63,t,0,.07,purple,1);
      particles(t,purple,77);flare(266+t*128,107,34,ice)
    }
  }

  function disc(t,x,y,s){
    group(x,y,-.33+.32*sin(t),s*(.69+.24*sin(t)),s);
    oval(-19,9,231,231,black,8,"#e25936");
    for(let j=0;j<4;j++){
      const metal=j===3?["#102038","#25699c","#112c4d"]:j%2?["#44485e",paper,"#5b6871"]:["#500a22",red,"#740921"];
      oval(0,0,226-41*j,226-41*j,grad(-171,109,135,-74,...metal),4)
    }
    group(0,0,t*.64);
    c.beginPath();for(let j=0;j<10;j++){
      const r=j%2?41:93;c.lineTo(r*sin(j*PI/5),-r*cos(j*PI/5))
    }c.closePath();c.fillStyle=paper;c.fill();end()
    flare(137,-170,72,paper);end()
  }
  function chapter7(i,t,u){
    if(i===0){space(t);disc(t,645,316,1.12);particles(t,fire)}
    if(i===1){
      back("#142b48","#e4844a");city(t,false,806);fill(-45,517,1400,330,black);
      disc(t*.41,726,417,.45);figure(431+109*u,523,1.62,t,.67,.09,paper);
      particles(t,gold)
    }
    if(i===2){
      space(t,fire);for(let j=9;j>=0;j--){
        const a=j*.61+t*1.54;
        group(635+313*cos(a),304+168*sin(a),a,1+.2*sin(t+j),.54);
        oval(0,0,81,81,null,23,"#ff682f");oval(0,0,78,78,null,11,paper);
        glow(0,-57,116,"#ffc02d84");end()
      }
      particles(t,fire)
    }
    if(i===3){
      space(t,purple);planet(791,437,397,t,purple);city(t,true,806);
      for(let j=0;j<9;j++){
        const h=130+270*rnd(j);
        group(135+j*132,599);path("M-46 22V-"+h+"l46 -84l46 84V22Z",black,3,purple);
        fill(-17,-h+18,5,h-100,purple);end()
      }
      particles(t,purple,68);
    }
    if(i===4){
      back("#67315c","#ffb851");glow(639,365,258,"#ff9d19");
      for(let j=0;j<8;j++){
        group(656,451+25*j);const y=26*sin(t*1.23+j);
        path("M-830 65Q-650 -77 -451 "+y+"T7 27T467 -22T828 35V339H-830Z",j%2?"#0b273e":"#174a5a",3,ice);end()
      }
      for(let k of [-1,1]){
        const x=644+k*(357-136*ease(u));
        oval(x,506,149,22,black);figure(x,499,1.24,t,.12,k*-.12,gold,k===1?1:2)
      }
    }
  }

  function vault(t,open){
    back("#090914","#39334c");
    for(let j=0;j<6;j++){
      group(640,324,0,1-j*.111);path("M-549 -366H549L661 -261V228L553 301H-554L-661 220V-264Z",j%2?black:"#232739",5,"#33394c");end()
    }
    glow(637,346,348,ice+'56');fill(515,93,254,462,paper);
    for(let k of [-1,1]){
      group(640+open*228*k,0,0,k,1);
      fill(0,79,281,494,grad(0,0,268,0,"#45586d","#1a1826",black));
      for(let j=0;j<10;j++)fill(23,106+43*j,195,8,"#060716");
      fill(6,105,6,441,red);
      end()
    }
    fill(-30,532,1400,326,black);
    glow(648,533,246,ice+"4e",.22);
    particles(t,paper,38,.21)
  }
  function chapter8(i,t,u){
    if(i===0){
      vault(t,1-ease((t-.51)/1.02));
      for(let j=0;j<4;j++)figure(352+j*188,574,1.37,t+j,.11,0,gold,j);
      glow(644,123,177,red+'bb',.26)
    }
    if(i===1){vault(t,ease(t*1.48));figure(640,541,1.59,t,.13,.08,ice)}
    if(i===2){
      back("#0e1224","#724773");city(t,true,698);
      for(let j=0;j<42;j++){
        const size=9+382*ease((t-.029*j)/4.5);
        oval(640+456*sin(7*j),648-164*rnd(j),size*1.4,size*(1+rnd(j+54)),black)
      }
      particles(t,purple,116)
    }
    if(i===3){
      space(t);glow(641,246,245,purple+"bd");
      fill(-50,532,1503,300,black);
      figure(649,529,1.49,t,0,.11,purple);
      for(let j of [-2,-1,1,2]){
        const v=ease((t-.42*abs(j))/(1.29+.31*abs(j)));
        figure(642+j*(626-v*487),539,1.29,t+j,1-v,-.1*j,paper,abs(j))
      }
      particles(t,purple,62);
    }
    if(i===4)lineup(t,5,ice);
  }

  function cradle(t,x,y){
    group(x,y,.065*sin(t*2.4));
    for(let k of [-1,1]) {
      group(0,0,0,k,1);line("M13 22L158 123",19,paper);
      oval(139,132,45,45,black,10,ice);oval(139,132,13,13,paper);end()
    }
    path("M-222 -60H221L184 18Q170 56 85 56H-140Q-205 52 -222 -60Z",grad(0,-23,0,63,ice,"#374977"),8);
    path("M-222 -61Q-199 -261 -7 -248L22 -61Z","#2278a7",8);
    path("M-222 -61Q-158 -214 -63 -217Q-168 -157 -172 -61Z",ice);
    line("M189 -71L241 -131H287",12,black);line("M-219 -55H224",12,paper);
    oval(115,-75,33,30,"#fff6c5",5);line("M101 -70q12 15 26 0",3);
    end()
  }
  function chapter9(i,t,u){
    if(i===0){
      space(t,ice);planet(636,802,556,t,ice);
      for(let j=0;j<4;j++){
        const v=(t+.28*j)*.25;
        jet(1622-1284*v,65+j*93+51*v,PI-.22,.34+v*.44)
      }
    }
    if(i===1){
      back("#0c3051","#f78951");city(t,false,813);
      fill(-100,479,1550,358,black);
      for(let j=0;j<4;j++)fill(110+334*j,0,16,484,black);
      cradle(t,628,333);
      particles(t,gold,37)
    }
    if(i===2){
      space(t,red);planet(639,413,250,t,ice);
      group(638,-640+385*ease(u),.003,1.24,.67);
      for(let j=0;j<5;j++)oval(0,0,1200-j*75,897-j*42,j%2?black:"#342239",5,red);
      for(let j=-14;j<=14;j++) {
        const a=j*.067;
        group(sin(a)*1089,838*cos(a),-a);fill(-16,-47,35,64,black);fill(-9,-13,22,14,gold);end()
      }
      end();glow(629,92,500,red+'aa',.34)
    }
    if(i===3){
      back("#030916","#a32c20");glow(637,321,352,fire+"a6");
      fill(-50,512,1510,312,black);
      for(let j of [-2,-1,1,2])figure(646+j*(174+118*(1-ease(t*.86))),518,1.92-.31*abs(j),t,1-ease(t*.86),-.07*j,ice,abs(j));
      group(648,449,0,.52);cradle(t,0,0);end()
    }
    if(i===4){
      vault(t,ease(t/2));glow(630,281,413,mint+"b9",1.76);
      group(642,535,0,.58);cradle(t,0,-101);end();
      const step=ease(t*.44);
      group(202-178*(1-step),379,.09,1.25);
      path("M-392 -414L-23 -412Q29 -203 131 -127L282 -58L258 12L122 -24L146 326H-428Z","#051912",6);
      path("M59 -175L130 -129L287 -70L277 -33L114 -93Z","#0d4e3a");
      path("M273 -68L325 -76L370 -49L406 -13L391 -6L358 -24L366 9L346 19L324 -8L311 10L251 5Z","#465953",6);
      line("M282 -60L318 -65L371 -40L405 -14",6,mint);
      line("M86 193L59 -93L-72 82L-12 205M-13 -342L17 -201L-56 -62",10,"#0b3a2a");end();
    }
  }

  function chapter10(i,t,u){
    if(i===0){
      back("#381520","#161933");armor(t+1,630,273,1.46-.42*ease(u));particles(t,fire,128)
    }
    if(i===1){
      back("#06131a","#057148","#02090e");glow(585,301,397,"#33ff8a8e");
      path("M-20 601L258 297L281 438L632 109L795 290L908 232L1428 624V777H-28Z","#032022");
      group(984,481);
      for(let j=0;j<10;j++){
        const h=78+rnd(j*22)*160;
        fill(j*31-154,-h,35,290,black);path("M"+(j*31-163)+" -"+h+"l26 -108l27 108Z",black);
        fill(j*31-143,20-h,6,19,gold)
      }
      end();
      group(542,293,0,.71+.29*ease(t));
      text("VICTOR VON",0,-94,53,paper);text("DOOM",0,53,229,paper);end();
      particles(t,mint,85)
    }
    if(i===2){
      space(t,mint);
      armor(t+2,336,338,.99);
      group(957,321,0,.85+.14*u);text("?",0,0,450,"#92ffd0");end();
      tear(t,mint);
    }
    if(i===3)three(t,u*.69);
    if(i===4){
      space(t,mint);
      for(let j=0;j<3;j++){
        const x=626+(j-1)*(385-229*ease(u));
        planet(x,320+85*sin(j*3+t),162,t+j,[mint,purple,gold][j],j)
      }
      group();alpha(ease((t-.97)*.84));fill(-42,-50,1460,910,"#000b");
      text("WHICH WORLD?",640,309,147,paper);end();particles(t,mint);
    }
  }

  return [null,first,chapter2,chapter3,chapter4,chapter5,chapter6,chapter7,chapter8,chapter9,chapter10];
}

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

window.makeChapter=makeChapter;
})();
