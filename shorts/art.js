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
