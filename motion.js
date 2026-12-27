/* UI Atlas — independently drawn generic study scenes. No game assets. */
(function(global){
'use strict';
const W=640,H=360, TAU=2*Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), E=x=>1-(1-clamp(x))**3, sin=Math.sin, cos=Math.cos, rnd=i=>((Math.sin(i*941.17+19.9)*43758.5453)%1+1)%1, G='#eab969', C='#9be5d6', B='#93aaff', P='#bb92fa', WHITE='#f9eed6';
function box(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function label(c,s,x,y,size=20,color=WHITE,align='center',serif=false){c.font=(size>27?'700 ':'600 ')+size+'px '+(serif?'serif':'sans-serif');c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)}
function circ(c,x,y,r,col,stroke){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function line(c,x,y,X,Y,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function glow(c,x,y,r,col,a=.55){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.save();c.globalAlpha*=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function diamond(c,x,y,r,col=G,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.75,0);c.lineTo(0,r);c.lineTo(-r*.75,0);c.closePath();c.fill();c.restore()}
function ring(c,x,y,r,a=1,col=G){c.save();c.globalAlpha=clamp(a);circ(c,x,y,r,null,col);c.restore()}
function spark(c,x,y,t,n=24,col=G,dist=130){if(t<0||t>1.1)return;const p=E(t/1.1);c.save();c.globalAlpha=1-p;for(let i=0;i<n;i++){let a=i*TAU/n+rnd(i)*.4,r=p*dist*(.38+rnd(i+11)*.75);diamond(c,x+cos(a)*r,y+sin(a)*r,2+rnd(i+9)*3,col,a+t*4)}ring(c,x,y,12+dist*p,1-p,col);c.restore()}
function card(c,x,y,w,h,title,sub,col=G,angle=0,s=1){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);box(c,-w/2,-h/2,w,h,10,'#192d46',col);box(c,-w/2+6,-h/2+6,w-12,h*.52,7,'#314365');glow(c,0,-h*.17,50,col,.24);diamond(c,0,-h*.19,20,col,angle);label(c,title,0,h*.15,15,WHITE);label(c,sub,0,h*.32,12,col);c.restore()}
function bar(c,x,y,w,h,f,col=C,trail=0){box(c,x,y,w,h,h/2,'#263852','#727f9d');if(trail>f)box(c,x,y,w*clamp(trail),h,h/2,'#e9e6de');if(f>0)box(c,x,y,w*clamp(f),h,h/2,col)}
function button(c,x,y,w,h,s,col=G,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);box(c,-w/2,-h/2,w,h,h/2,col,'#f9ead0');label(c,s,0,0,18,'#263142');c.restore()}
function base(c,t,tag){c.clearRect(0,0,W,H);let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#132942');g.addColorStop(1,'#07141f');c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<24;i++){let x=rnd(i)*W,y=rnd(i+40)*H;circ(c,x,y,0.7+(i%3)*.3,'rgba(195,225,241,.17)')}label(c,'MOTION LAB  /  '+tag,20,20,12,'#b7c5d9','left');line(c,20,34,620,34,'#354961',1);}
function landscape(c,t,px=0,py=0,gust=0){const sky=c.createLinearGradient(0,35,0,360);sky.addColorStop(0,'#244a68');sky.addColorStop(.65,'#518987');sky.addColorStop(1,'#142d3f');c.fillStyle=sky;c.fillRect(0,35,640,325);glow(c,492-px*18,86-py*12,145,G,.3+gust*.3);circ(c,492-px*18,86-py*12,24,'#e7d6aa');for(let layer=0;layer<3;layer++){let dx=px*(6+layer*15),dy=py*(4+layer*7),offset=140+layer*55;c.fillStyle=['#365a72','#2a5261','#122e42'][layer];c.beginPath();c.moveTo(-40,360);for(let x=-40;x<690;x+=20){let y=offset+sin((x+dx)*.012+layer*1.4)*26+cos((x+dx)*.026)*10;c.lineTo(x,y+dy)}c.lineTo(680,360);c.closePath();c.fill()}}
function wind(c,t,g=0){for(let i=0;i<8;i++){let x=((t*(120+i*12)*(1+g)+(i*153))%900)-140,y=70+rnd(i+55)*240;c.save();c.strokeStyle='#e0fff7';for(let j=0;j<14;j++){c.globalAlpha=.36*(1-j/14);const x1=x-j*9;let y1=y+sin(x1*.013+i)*13;c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-9,y+sin((x1-9)*.013+i)*13);c.lineWidth=1.5;c.stroke()}c.restore()}
for(let i=0;i<30;i++){let z=.5+rnd(i+23)*1.5,x=((t*38*z*(1+g)+rnd(i)*800)%800)-80,y=45+rnd(i+8)*290+sin(t*1.7+i)*8; c.save();c.globalAlpha=.35+z*.25; c.translate(x,y);c.rotate(t*(i%3+1)+i);c.fillStyle=i%3?'#dceac9':'#c0e8ed';c.beginPath();c.ellipse(0,0,4*z,1.6*z,0,0,TAU);c.fill();c.restore()}}
function cardRow(c,t,mode='cards'){for(let i=0;i<3;i++){let p=clamp((t-.28-i*.15)/.42),e=E(p),x=176+i*144,y=177-75*(1-e)+sin(p*Math.PI)*14,s=.8+.2*e;c.save();c.globalAlpha=clamp(p*2);card(c,x,y,119,156,['FORGE','GUARD','DASH'][i],['+ 12','+ 8','+ 1'][i],[C,B,G][i],(1-e)*-.18,s);c.restore();spark(c,x,155,t-(.52+i*.15),i===2?26:9,[C,B,G][i],75)}}
function cursor(c,x,y){c.save();c.translate(x,y);c.beginPath();c.moveTo(0,0);c.lineTo(0,21);c.lineTo(6,15);c.lineTo(13,22);c.lineTo(17,18);c.lineTo(10,11);c.lineTo(21,10);c.closePath();c.fillStyle=WHITE;c.fill();c.restore()}
const renderers={
logo(c,t){landscape(c,t);const word='AETHER';const word2='GARDEN';for(let lineN=0;lineN<2;lineN++){let str=lineN?word2:word;for(let i=0;i<str.length;i++){let k=lineN*str.length+i,p=clamp((t-.4-k*.07)/1.05),e=E(p),overs=sin(p*Math.PI)*.08;let x=110+i*58+lineN*34,y=140+lineN*58;c.save();c.globalAlpha=clamp(p*2);c.translate(x-(190+i*15)*(1-e),y+(rnd(i)*2-1)*65*(1-e));c.rotate((rnd(i+50)-.5)*1.3*(1-e));c.scale(.55+.45*e+overs,.55+.45*e+overs);label(c,str[i],0,0,52,WHITE,'center',true);c.restore()}}spark(c,320,166,t-1.6,16,G,200);if(t>2){let x=80+(t-2)*180;glow(c,x,166,58,WHITE,.24*sin(clamp((t-2)/2)*Math.PI))}label(c,'A new journey begins',320,268,15,WHITE)},
wind(c,t){let a=Math.max(0,1-Math.abs(t-5.2)*.8)*.75;landscape(c,t,0,0,a);wind(c,t,a*2);label(c,'DEPTH  /  DRIFT  /  GUST',320,312,16,WHITE)},
parallax(c,t,input){let px=input?.x ?? sin(t*1.5)*.8,py=input?.y ?? cos(t*1.4)*.5;landscape(c,t,px*2.4,py*1.6);for(let i=0;i<3;i++){let x=120+i*180-px*(12+i*15),y=235-py*(8+i*8);circ(c,x,y,24-i*4,['#1c3f52','#36686a','#8cc0ae'][i]);}label(c,'AETHER',320-px*22,142-py*14,54,WHITE,'center',true);button(c,320-px*6,285,155,42,'PLAY');cursor(c,320+px*190,173+py*115)},
pulse(c,t){let k=.16+.12*sin(t*1.1),g=Math.exp(-Math.abs(t-4.8)*2.3)*.55+Math.exp(-Math.abs(t-5.6)*3)*.24;landscape(c,t,0,0,g);glow(c,490,86,190,G,k+g);for(let i=0;i<7;i++){let a=i*TAU/7+t*.025;c.save();c.globalAlpha=.07+g*.18;c.translate(490,86);c.rotate(a);c.fillStyle=WHITE;c.beginPath();c.moveTo(0,-4);c.lineTo(270,-32);c.lineTo(270,32);c.closePath();c.fill();c.restore()}wind(c,t,g);label(c,'AMBIENT BREATH',320,312,16,WHITE)},
boot(c,t){let p=clamp((t-.3)/2.8);c.save();c.globalAlpha=.83+.17*cos(t*TAU/1.6);label(c,'AETHER GARDEN',320,141,35,G,'center',true);label(c,'LOADING',320,178,14,'#b1c6d1');c.restore();bar(c,180,222,280,6,p,C);glow(c,180+280*p,225,22,C,.45);label(c,Math.round(p*100)+'%',320,249,14);if(p===1)label(c,'READY',320,290,15,C)},
play(c,t){let phase=t%1.45;for(let i=0;i<2;i++){let p=(phase/1.45+i*.5)%1;c.save();c.globalAlpha=(1-p)*.6;box(c,215-p*25,145-p*18,210+p*50,62+p*36,40,null,G);c.restore()}let e=t-2.15,sc=e>0&&e<.45?1-.13*Math.exp(-e*6)*cos(e*19):1;glow(c,320,176,130,G,.30+.14*sin(t*TAU/2.6));button(c,320,176,210,62,'✦   PLAY',G,sc);let s=(t%3.2)/1.5;if(s<1){c.save();c.globalAlpha=.24*sin(s*Math.PI);c.fillStyle=WHITE;c.fillRect(225+s*180,151,8,50);c.restore()}spark(c,320,176,e,14,G,160);if(t>1.6)cursor(c,360,198);label(c,'IDLE PULSE   →   PRESS RESPONSE',320,282,15)},
wipe(c,t){landscape(c,t);let p=clamp((t-.8)/1.1),target=p>.4;c.save();if(target){box(c,68,80,504,226,13,'#152b41',G);label(c,'NEXT SCENE',320,140,34,G,'center',true);for(let i=0;i<3;i++)card(c,196+i*124,224,102,106,['I','II','III'][i],'SELECT',C)}else label(c,'TITLE SCENE',320,168,44,WHITE,'center',true);c.restore();if(p>0&&p<1){let x=-620+p*1350; c.save();c.translate(x,0);c.transform(1,0,-.20,1,0,0);let g=c.createLinearGradient(0,0,600,0);g.addColorStop(0,'transparent');g.addColorStop(.35,'#b3ead5');g.addColorStop(.75,'#e0f5e7');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,35,620,325);c.restore();wind(c,t,2)}},
mascot(c,t){landscape(c,t);let d=t-1.25,j=d<0||d>.85?0:sin(d/.85*Math.PI)*65, idle=sin(t*3)*4,y=207-j+idle; c.save();c.globalAlpha=.4;c.fillStyle='#071323';c.beginPath();c.ellipse(330,264,40-j*.3,9-j*.03,0,0,TAU);c.fill();c.restore();circ(c,330,y,39,'#dfcba3',G);circ(c,316,y-3,4,'#243346');circ(c,344,y-3,4,'#243346');label(c,'✦',330,y-25,19,'#294557');if(d>.15){box(c,373,y-60,143,37,14,'#f5ead2');label(c,'Let’s go!',444,y-42,15,'#243346');spark(c,330,y,d,10,G,70)}button(c,320,314,154,36,'TAP MASCOT',C);if(t>.95)cursor(c,350,220)},
panels(c,t){landscape(c,t);if(t<.6){button(c,320,178,180,45,'OPEN MENU');return}let p=E((t-.6)/.34);c.save();c.globalAlpha=p;c.fillStyle='#09121fb8';c.fillRect(0,35,640,325);c.translate(320,180+14*(1-p));c.scale(.94+.06*p,.94+.06*p);box(c,-214,-116,428,232,14,'#182d46',G);for(let sx of [-1,1])for(let sy of [-1,1]){line(c,sx*202,sy*102,sx*175,sy*102,G,2);line(c,sx*202,sy*102,sx*202,sy*81,G,2);diamond(c,sx*190,sy*91,5,G)}label(c,'◆   SETTINGS   ◆',0,-78,24,G,'center',true);label(c,'Motion       Normal  /  Reduced',0,-30,17);button(c,0,66,158,42,'CONFIRM');c.restore()},
cards(c,t){label(c,'CHOOSE AN UPGRADE',320,62,25,G,'center',true);cardRow(c,t);label(c,t>1?'SELECT ONE':'ARRIVING…',320,303,16,C)},
suck(c,t){label(c,'SELECT  →  STORE',320,61,23,G);box(c,65,284,510,44,8,'#22394e','#8e9cae');for(let i=0;i<4;i++)box(c,90+i*61,290,48,32,5,'#132541',C);let d=t-1.2;for(let i=0;i<3;i++){let x=176+i*144;if(i!==1){c.save();c.globalAlpha=1-clamp(d/.3);card(c,x,170+clamp(d/.3)*45,119,150,['FORGE','GUARD','DASH'][i],'+1',[C,B,G][i],0,1-clamp(d/.3)*.15);c.restore()}else if(d<.46){let q=clamp(d/.46),move=clamp((q-.22)/.78)**1.55;card(c,x+(175-x)*move,170+(306-170)*move-18*sin(q*Math.PI),119,150,'GUARD','+8',B,-move*.25,1+.14*sin(q*Math.PI)-.85*move)}else{diamond(c,175,306,13,B);if(d<1.2)ring(c,175,306,18+(d-.46)*45,1-(d-.46)/.74,B)}}spark(c,320,170,d,22,B,115)},
chest(c,t){label(c,'REWARD SEQUENCE',320,60,22,G);if(t<.85){let p=E(t/.25),d=t>.25?sin((t-.25)*35)*7:0;c.save();c.translate(320,185-85*(1-p));c.rotate(d*.014);box(c,-61,-43,122,86,8,'#754e32',G);box(c,-61,-43,122,30,7,'#9e7948',G);box(c,-7,-14,14,24,3,G);c.restore()}else if(t<1.60){let p=(t-.85)/.75,col=t<1.08?B:t<1.30?P:G,x=150+340*p,y=85+115*p;line(c,x-90,y-48,x,y,col,8);glow(c,x,y,75,col,.8);diamond(c,x,y,20,col);spark(c,320,185,t-.85,22,G,150)}else{let p=clamp((t-1.6)/.45);c.save();c.globalAlpha=p;card(c,320,177,150,190,'STARDUST','REWARD × 1',G,0,.7+.3*E(p));c.restore();spark(c,320,177,t-1.65,25,G,185);label(c,'CONFIRMED',320,304,17,C)}},
reveal(c,t){label(c,'RESULTS  /  3 ITEMS',320,65,24,G);for(let i=0;i<3;i++){let dt=t-.7-i*.65,col=[C,B,G][i],x=176+i*144;if(dt<0){box(c,x-57,102,114,160,10,'#203951','#627e98');label(c,'?',x,181,44,'#a1b3ca')}else{let e=E(dt/.45);c.save();c.globalAlpha=clamp(dt*4);card(c,x,179+40*(1-e),114,160,['IRON','MIST','STAR'][i],['COMMON','RARE','SPECIAL'][i],col,0,.7+.3*e);c.restore();spark(c,x,173,dt,i===2?35:12,col,110)}}},
fusion(c,t){let p=clamp((t-.3)/.75);label(c,'COMBINE',320,64,26,G);if(t<1.05){diamond(c,320-200*(1-p),169,38*(1-.6*p),C,p*TAU*1.5);diamond(c,320+200*(1-p),169,38*(1-.6*p),B,-p*TAU*1.5);line(c,120+p*180,169,320,169,C,1);line(c,520-p*180,169,320,169,B,1)}else{let q=E((t-1.05)/.6);glow(c,320,177,110,G,.5*(1-q)+.18);diamond(c,320,177,60*(1-.35*q),G,(1-q)*.8);spark(c,320,177,t-1.05,40,G,200);label(c,'NEW CORE',320,271,22,G,'center',true)}},
starpath(c,t){let pts=[[105,180],[239,107],[239,250],[390,107],[390,250],[530,180]],links=[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]];label(c,'UNLOCK A PATH',320,61,22,G);for(let [a,b] of links){let [x,y]=pts[a],[X,Y]=pts[b],lit=(a===0&&b===1&&t>.7)||(a===1&&b===3&&t>1.8);c.setLineDash(lit?[]:[5,8]);line(c,x,y,X,Y,lit?G:'#607c92',lit?4:2);c.setLineDash([]);if(lit){let d=clamp((t-(b===1?.7:1.8))/.55);glow(c,x+(X-x)*d,y+(Y-y)*d,22,WHITE,1-d)}}pts.forEach(([x,y],i)=>{let on=i===0||i===1&&t>.95||i===3&&t>2.05;circ(c,x,y,22,'#19384b',on?G:'#69869f');diamond(c,x,y,11,on?G:'#7796ac');if(i===1)spark(c,x,y,t-.95,18,G,65);if(i===3)spark(c,x,y,t-2.05,24,G,65);label(c,on?'OPEN':i===2?'NEXT':'LOCK',x,y+37,10,on?G:WHITE)})},
hp(c,t){label(c,'HEALTH  /  DAMAGE TRAIL',320,70,22,G);let d=t-1;let f=d<0?1:.37,trail=d<0?1:Math.max(.37,1-d*.45);label(c,Math.round(f*100)+' / 100',320,133,24,WHITE);bar(c,95,158,450,24,f,f<.3?'#df6c68':C,trail);bar(c,95,192,210,7,.5,B);if(d>0&&d<1.2){label(c,'−63',390,222-d*28,28,'#f4a48f');spark(c,380,170,d,12,'#ed9c90',45)}label(c,'CURRENT VALUE  +  DELAYED LOSS',320,286,14)},
xp(c,t){let raw=clamp((t-.4)/2.5),f=t>3?.22:raw;label(c,t>3?'LEVEL  08':'LEVEL  07',320,95,29,G);bar(c,75,165,490,15,f,C);glow(c,75+490*f,173,32+(f>.86?14:0),C,.45+(f>.86?.24*sin(t*10):0));if(t>3)spark(c,320,173,t-3,20,G,125);label(c,Math.round(f*100)+'%  XP',320,217,20,WHITE)},
cooldown(c,t){label(c,'ABILITY COOLDOWN',320,61,24,G);let left=Math.max(0,2.7-t),r=63;circ(c,320,175,r,'#294563',G);diamond(c,320,175,30,left>0?'#8da9cb':G);if(left>0){c.beginPath();c.moveTo(320,175);c.arc(320,175,r,-Math.PI/2,-Math.PI/2+TAU*left/2.7);c.closePath();c.fillStyle='#0b1825c7';c.fill();label(c,left.toFixed(1),320,175,31)}else{glow(c,320,175,106,G,.3);label(c,'READY',320,270,22,G);spark(c,320,175,t-2.7,24,G,100)}},
notice(c,t){label(c,'NOTIFICATION LANES',320,65,22,G);let x=E((t-.2)/.3);c.save();c.globalAlpha=x;box(c,187,95,266,40,7,'#283f55',B);label(c,'ITEM ACQUIRED',320,115,15);c.restore();let y=E((t-.95)/.25);if(y>0){c.save();c.globalAlpha=y;box(c,127,155,386,53,8,'#79552c',G);label(c,'◆  MILESTONE  ◆',320,182,20,WHITE);c.restore();spark(c,320,182,t-.95,16,G,150)}let z=E((t-2.2)/.25);if(z>0){c.save();c.globalAlpha=z;box(c,80,229,480,46,6,'#682e3a','#ff9d91');label(c,'!   WARNING  /  NEW PHASE',320,252,17,WHITE);c.restore()}},
results(c,t){label(c,'STAGE CLEAR',320,67,34,G,'center',true);box(c,44,104,260,194,11,'#172c45',G);box(c,318,104,278,194,11,'#172c45',G);['TIME','SCORE','COMBO','REWARD'].forEach((a,i)=>{label(c,a,61,137+i*44,14,'#adbbd4','left');label(c,String(Math.floor([180,2480,45,320][i]*E((t-.5-i*.19)/.65))),288,137+i*44,20,WHITE,'right')});['A','B','C'].forEach((a,i)=>{label(c,a,336,141+i*48,15);bar(c,358,132+i*48,216,17,[.92,.61,.37][i]*E((t-.7)/.6),[G,C,B][i])});if(t>2.2){let q=E((t-2.2)/.3);c.save();c.translate(495,84);c.rotate(.12);c.scale(2.5-1.5*q,2.5-1.5*q);c.globalAlpha=q;box(c,-72,-16,144,32,6,'#a46d35',G);label(c,'NEW RECORD',0,0,13);c.restore();spark(c,495,84,t-2.2,20,G,115)}},
magnet(c,t){label(c,'MAGNET PICKUP',320,65,23,G);circ(c,498,210,32,'#2d5962',C);label(c,'YOU',498,210,16);for(let i=0;i<6;i++){let q=t-.38-i*.10;let p=clamp(q/1.4)**2;let x=90+i*31+(498-90-i*31)*p-18*Math.max(0,sin(clamp(q/.25)*Math.PI))*(1-p),y=130+(i%3)*48+(210-(130+(i%3)*48))*p-40*sin(clamp(t/.6)*Math.PI);if(p<1)diamond(c,x,y,12,[G,C,B][i%3],t*2+i);else spark(c,498,210,q-1.4,9,G,45)}label(c,'COLLECT  '+Math.min(6,Math.max(0,Math.floor((t-1.7)/.1)))+' / 6',320,312,18)},
hit(c,t){label(c,'CONTACT  /  RECOIL',320,60,24,G);let d=t-1,amp=d>0?Math.exp(-d*4)*15*sin(d*32):0;c.save();c.translate(amp,-amp*.6);let x=155+E(t)*118;diamond(c,x,180,35,C);box(c,370+(d>0?E(d/.5)*22:0),132,94,94,15,'#704a57','#f0ac97');if(d>=0){spark(c,370,178,d,28,G,120);label(c,'−42',410,112-clamp(d)*35,30,'#ffce96')}line(c,x+30,180,370,180,d>0?G:'#91b1c5',d>0?4:1);c.restore();label(c,'EVENT → HITSTOP → DECAY',320,298,15)},
quality(c,t){let tier=t<1.7?3:t<3.25?1:3, fps=t<1.7?60:t<3.25?40:60;label(c,'QUALITY LEVEL  '+tier,320,75,25,G);for(let i=0;i<(tier>1?64:16);i++){let x=(rnd(i)*640+t*(12+rnd(i+31)*25))%640,y=100+rnd(i+17)*150;diamond(c,x,y,1+rnd(i+3)*3,i%2?C:B,t+i)}box(c,100,270,440,48,9,'#182d45','#839cb1');label(c,fps+' FPS  /  '+(tier>1?'FULL FX':'LIGHT FX'),320,294,18,WHITE)},
hold(c,t){label(c,'HOLD TO CONFIRM',320,64,24,G);let p=t<.8?0:t<1.4?(t-.8):t<1.7?0:clamp((t-1.7)/1);box(c,175,145,290,65,32,'#593649','#ef9994');c.save();c.beginPath();c.roundRect(175,145,290,65,32);c.clip();c.fillStyle='#a76466';c.fillRect(175,145,290*p,65);c.restore();label(c,p===1?'CONFIRMED':'PRESS & HOLD',320,178,20,WHITE);label(c,t<1.7?'Release cancels':p===1?'Only one commit':'Continue holding',320,245,17,C);if(t>.8&&p<1)cursor(c,374,184)},
landscape(c,t){label(c,'SAFE LANDSCAPE',320,64,25,G);let e=E((t-.6)/.85),a=(1-e)*Math.PI/2;c.save();c.translate(320,192);c.rotate(a);box(c,-149,-78,298,156,18,'#07121e','#96afc4');box(c,-137,-65,274,130,9,'#1b394d');box(c,-124,-53,42,10,3,C);label(c,'HUD',0,-43,13);circ(c,-95,40,19,'#304f65',B);circ(c,95,40,19,'#304f65',G);c.strokeStyle=G;c.setLineDash([5,5]);c.strokeRect(-124,-53,248,106);c.setLineDash([]);label(c,'SAFE AREA',0,0,18,C);c.restore()}
};
// Reward studies: original abstract UI, no external media. All timing is a design example.
function dpHeader(c,title,subtitle){label(c,title,320,63,24,WHITE);label(c,subtitle,320,87,13,C)}
function dpFoot(c,txt){label(c,txt,320,333,13,'#b9c9dd')}
function dpPanel(c,x,y,w,h,title){box(c,x,y,w,h,12,'#122138','#365470');label(c,title,x+w/2,y+22,15,WHITE)}
function dpBeat(c,x,y,ct,i,strength=1,col=C){
 const a=Math.max(0,ct),pulse=ct>=0&&ct<.40?Math.exp(-a*11)*Math.cos(a*18):0;
 const rr=22*(1-.13*pulse)+strength*3; 
 circ(c,x,y,rr,'#1c3b50',col);diamond(c,x,y,9+strength*2,col);if(ct>=0){ring(c,x,y,rr+Math.min(a,.8)*70,(1-clamp(a/.65))*.9,col);spark(c,x,y,ct,Math.round(4+strength*7),col,25+strength*22)}
}
function dpTimeline(c,x,y,w,t,beats,hit=3.05){
 line(c,x,y,x+w,y,'#426279',2);
 for(let i=0;i<beats.length;i++){let q=beats[i],X=x+(i/(beats.length-1))*w,active=t>=q;
 circ(c,X,y,active?6:4,active?C:'#324c63',active?C:'#6d869b');label(c,String(i+1),X,y+17,11,active?C:'#8da4b7'); if(!active&&t>=q-.26)ring(c,X,y,7+5*sin((q-t)/.26*Math.PI),.8,G)
 }
}
renderers.dppattern=function(c,t){
 dpHeader(c,'PREDICTABLE PULSE','A familiar rule creates expectation');
 dpPanel(c,60,107,520,198,'REPEAT THE SAME RESPONSE');
 const beats=[.65,1.45,2.25,3.05];
 for(let i=0;i<beats.length;i++){const x=130+i*126,dt=t-beats[i];dpBeat(c,x,204,dt,i,1,dt>=0?C:'#607c94');if(dt<0&&dt>-.35){let p=1-(beats[i]-t)/.35;ring(c,x,204,40-12*p,.5+p*.4,G)}}
 dpTimeline(c,130,271,378,t,beats);dpFoot(c,t<.65?'NOTICE THE RULE':t<3.05?'SAME INPUT  /  SAME RESPONSE':'PATTERN LEARNED  •  4 / 4')
}
renderers.dpdeviation=function(c,t){
 dpHeader(c,'SMART VARIATION','Same result  •  one changed accent');
 const beat=[.55,1.35,2.15,2.95];
 [0,1].forEach(k=>{let x=32+k*296;dpPanel(c,x,107,280,199,k?'LOCAL VARIATION':'UNCHANGED');for(let i=0;i<4;i++){const px=x+42+i*65,dt=t-beat[i];let col=k&&i===3?G:C;let early=k&&i===3&&dt>=-.13&&dt<0;if(early){glow(c,px,204,37,G,.75);ring(c,px,204,32,.7,G)}
 let strength=k&&i===3?2.8:.45;dpBeat(c,px,204,dt,i,strength,dt>=0?col:'#61788d');}
 dpTimeline(c,x+42,272,195,t,beat);if(t>=2.95){label(c,'4 / 4',x+140,152,18,C);if(k)spark(c,x+237,204,t-2.95,17,G,55)}});
 dpFoot(c,'KEEP THE BEAT  /  CHANGE ONE DETAIL')
}
renderers.dpanticip=function(c,t){
 dpHeader(c,'ANTICIPATION ARC','Progress tells us what is coming');
 dpPanel(c,53,101,534,205,'');
 let f=clamp((t-.25)/2.10),p=E(f),end=t>=2.35;
 const X=320,Y=192;
 for(let i=0;i<7;i++){let a=i*TAU/7-.9,r=85-53*p;let x=X+cos(a)*r,y=Y+sin(a)*r;line(c,X,Y,x,y,end?'#705e42':'#4a647e',1.3);glow(c,x,y,14,C,.4+p*.25);diamond(c,x,y,6+p*2,end?G:C,a)}
 glow(c,X,Y,80,G,.20+.5*p);ring(c,X,Y,31+5*sin(t*6)*(end?0:f),.4+p*.5,G);diamond(c,X,Y,15+p*13,end?G:C,t*.4*(1-f));if(end)spark(c,X,Y,t-2.35,27,G,95);
 bar(c,150,274,340,9,f,end?G:C);label(c,end?'READY  •  COMPLETE':Math.round(f*100)+'% CHARGED',320,257,13,end?G:C);dpFoot(c,end?'OUTCOME CONFIRMED':'REAL PROGRESS  →  PREDICTABLE ARRIVAL')
}
renderers.dprelease=function(c,t){
 dpHeader(c,'SYNCED DROP','Build  →  quiet  →  release');
 let f=clamp((t-.25)/1.45),wait=t>=1.70&&t<1.92,r=clamp((t-1.92)/.23),d=t-2.15,amp=d>=0?Math.exp(-d*5)*sin(d*29)*16:0;
 let offset=170*(1-E(f))+(wait?25*E((t-1.70)/.22):0)-7*E(r);
 if(t>=1.92)offset=(1-E(r))*25;
 const quiet=wait?.18:1;
 dpPanel(c,78,103,484,207,'');
 c.save();c.translate(amp,-amp*.42);let sc=d>=0?1+.21*Math.exp(-d*5)*Math.sin(d*25):.84+.13*E(f)+.03*E(r);
 let ang=d>=0?Math.sin(d*24)*Math.exp(-d*5)*.07:-(1-E(f))*.18;
 c.save();c.globalAlpha=quiet;let drift=d>=0?Math.exp(-d*4)*Math.sin(d*22)*14:0;for(let k of [-1,1]){c.save();c.translate(320+k*(9+offset*.65+drift),193+k*offset*.15);c.rotate(k*(offset*.0014+(d>=0?Math.exp(-d*4)*Math.sin(d*23)*.12:0)));box(c,-82,-63,164,126,16,'#253b58','#5c7795');c.restore()}c.restore();
 c.save();c.translate(320+offset,193-offset*.24);c.rotate(ang);c.scale(sc,sc);glow(c,0,0,87,G,wait?.08:d>=0?.70*Math.exp(-d*1.7)+.18:.12+.2*f);box(c,-65,-55,130,116,14,'#20354d',d>=0?G:C);diamond(c,0,-6,25,d>=0?G:C,ang);label(c,d>=0?'FORGED':'CORE',0,39,15,d>=0?G:WHITE);c.restore();
 if(d>=0){for(let i=0;i<9;i++){let a=i*TAU/9,q=E(d/.55);c.save();c.globalAlpha=(1-q)*.7;line(c,320+cos(a)*55,193+sin(a)*55,320+cos(a)*(75+q*100),193+sin(a)*(75+q*80),G,3);c.restore()}spark(c,320,193,d,32,G,149)}
 c.restore();
 label(c,d>=0?'REWARD  +1':wait?'HOLD':t>=1.92?'RELEASE':'APPROACH',320,284,16,d>=0?G:C);dpFoot(c,d>=0?'ONE PEAK  •  SHARED EVENT  •  DECAY':'APPROACH  /  PAUSE  /  RETURN')
}
renderers.dpdecay=function(c,t){
 dpHeader(c,'CONTRAST & DECAY','Constant intensity versus meaningful contrast');
 const beats=[.65,1.45,2.25,3.05];
 for(let i=0;i<2;i++){let x=32+296*i;dpPanel(c,x,107,280,198,i?'TIERED INTENSITY':'ALWAYS MAXIMUM');
 let n=beats.filter(v=>v<=t).length,latest=n?beats[n-1]:-99,dt=t-latest,str=i?(n===4?3.2:.42):3.2,col=i&&n<4?C:G;let amp=dt>=0&&dt<1?str*4*Math.exp(-dt*5)*sin(dt*31):0;
 c.save();c.translate(amp,0);glow(c,x+140,202,82,col,dt>=0&&dt<1?.25*str*Math.exp(-dt*4):.12);dpBeat(c,x+140,204,dt,n,str,col);if(n&&dt>=0&&dt<.9)spark(c,x+140,204,dt,Math.round(str*7),col,25+str*21);c.restore();
 label(c,n===4?'MILESTONE':n+' / 4',x+140,151,16,n===4?G:C);dpTimeline(c,x+42,270,196,t,beats);
 }
 dpFoot(c,t>=3.75?'SETTLE  /  PRESERVE LEGIBILITY':'SAME ACHIEVEMENTS  •  DIFFERENT EMPHASIS')
}
renderers.dpmotif=function(c,t){
 const stage=t<1.75?0:t<3.45?1:2,ct=t-[0,1.75,3.45][stage],p=E(ct/.40),complete=t>4.8;dpHeader(c,'RETURNING MOTIF','One visual identity across three states');
 dpPanel(c,74,107,492,205,['START','ACTION','CLEAR'][stage]);let X=320,Y=195;glow(c,X,Y,92,stage===2?G:C,.20+.20*Math.exp(-ct*3));
 for(let i=0;i<3;i++){let a=i*TAU/3-Math.PI/2,x=X+cos(a)*(45+45*(1-p)),y=Y+sin(a)*(45+45*(1-p));let X2=X+cos(a+TAU/3)*(45+45*(1-p)),Y2=Y+sin(a+TAU/3)*(45+45*(1-p));line(c,x,y,X2,Y2,stage===2?G:'#608092',2);diamond(c,x,y,9+3*p,stage===2?G:C,a)}
 diamond(c,X,Y,18,stage===2?G:C);if(stage===2&&!complete)spark(c,X,Y,ct,24,G,110);if(stage===1)ring(c,X,Y,50+14*Math.sin(ct*5),.4,C);
 label(c,complete?'CHECKPOINT COMPLETE':['READY','MATCHED RESPONSE','REWARD CONFIRMED'][stage],320,281,16,stage===2?G:C);dpFoot(c,complete?'END  •  NO FORCED LOOP':'FAMILIAR SHAPE  /  NEW MEANING')
}

function draw(c,key,t,input){base(c,t,key.toUpperCase());let fn=renderers[key];if(fn)fn(c,t,input);else if(key==='threshold'){let p=clamp((t-.3)/2.2);bar(c,90,150,460,28,p,C);label(c,Math.round(p*25)+' / 25',320,110,29);spark(c,320,166,t-2.5,30,G,180);if(t>=2.5)card(c,320,252,100,105,'REWARD','+1',G)}else if(key==='skill'){renderers.starpath(c,t)}else if(key==='impact'){card(c,320,173,150,190,'STARDUST','REWARD',G);spark(c,320,173,t-1,30,G,170)}}
function mount(host,d,interactive=true){const key=d.preview.split(':')[1],canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='motion-canvas';canvas.setAttribute('aria-label',d.name+'の動きのプレビュー');host.append(canvas);const c=canvas.getContext('2d'),dur=d.duration||4;let time=key==='logo'?2.2:key==='cards'?1.2:key==='parallax'?1:Math.min(dur*.62,2.4), raf=0;draw(c,key,time);if(!interactive)return;const controls=document.createElement('div');controls.className='motion-controls';const play=document.createElement('button');play.type='button';play.className='button outline';play.textContent='▶ 再生';const range=document.createElement('input');range.type='range';range.min='0';range.max=String(dur);range.step='.01';range.value=String(time);range.setAttribute('aria-label','演出の時間');const clock=document.createElement('span');clock.className='small';clock.textContent=time.toFixed(1)+'秒';controls.append(play,range,clock);host.append(controls);let start=0,running=false,px=0,py=0,tx=0,ty=0,pt=0;
function paint(v,inp){time=v;draw(c,key,v,inp);range.value=String(v);clock.textContent=v.toFixed(1)+'秒'}
function stop(){cancelAnimationFrame(raf);running=false;play.textContent='▶ 再生'}
function step(now){if(!host.isConnected){stop();return}if(!start)start=now;const v=Math.min(dur,(now-start)/1000);paint(v);if(v<dur)raf=requestAnimationFrame(step);else stop()}
play.addEventListener('click',()=>{if(running){stop();return}cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(dur);return}start=0;running=true;play.textContent='■ 停止';raf=requestAnimationFrame(step)});
range.addEventListener('input',()=>{stop();paint(Number(range.value))});
if(key==='parallax'){canvas.addEventListener('pointermove',e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let rect=canvas.getBoundingClientRect();tx=(e.clientX-rect.left)/rect.width*2-1;ty=(e.clientY-rect.top)/rect.height*2-1;if(!pt){stop();const track=()=>{if(!canvas.isConnected){pt=0;return}px+=(tx-px)*.075;py+=(ty-py)*.075;paint(time,{x:px,y:py});if(Math.abs(tx-px)+Math.abs(ty-py)>.006)pt=requestAnimationFrame(track);else pt=0};pt=requestAnimationFrame(track)}});canvas.title='マウスを動かすと追従します'}
}
const api={draw,mount,keys:Object.keys(renderers),W,H};if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.AtlasMotion=api;
})(typeof window!=='undefined'?window:globalThis);
