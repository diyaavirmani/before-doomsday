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
