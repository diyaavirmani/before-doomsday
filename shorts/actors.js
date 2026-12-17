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
