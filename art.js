// ภาพพิกเซลวาดด้วยโค้ดทั้งหมด: ตัวละคร 64x64, เมือง 640x448
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const pen=g=>(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const box=(r,c,x,y,w,h,s='#0004')=>{r('#1b1b2b',x-2,y,w+4,h);r('#1b1b2b',x,y-2,w,h+4);r(c,x,y,w,h);r(s,x+w-4,y,4,h);r('#fff3',x,y,w,2)};
// [เสื้อ, ผม, ผิว, ทรง, ของประจำตัว]
const LOOK={grind:['#4a78d0','#2b2230','#f2c29a','short','tie'],digger:['#7c9a3a','#8a5a3a','#d99a72','bun','bag'],
hacker:['#33364a','#2fd08a','#f2c29a','hood','glasses'],elder:['#a8765a','#e8e8ee','#eab896','bald','cane'],
shopper:['#e8508a','#c0392b','#f6cda8','long','shopbag'],explorer:['#d98e32','#5a3b28','#c98a62','cap','bag'],
monk:['#8b5bd1','#222233','#e6ae88','long','orb'],nerd:['#3aa6a0','#4b2e20','#f2c29a','bun','glasses'],drifter:['#66707f','#d9b04c','#c98a62','cap','cane']};
const cache={};
export function sprite(k,f=0){if(cache[k+f])return cache[k+f];
 const[shirt,hair,skin,style,item]=LOOK[k],c=make(64,64),r=pen(c.getContext('2d'));
 r('#0004',14,59,36,4);
 box(r,'#2d3561',22,48,8,f?8:11);box(r,'#2d3561',34,48,8,f?11:8);
 box(r,shirt,19,33,26,17);box(r,shirt,13,35,5,11);box(r,shirt,46,35,5,11);r(skin,13,45,5,4);r(skin,46,45,5,4);
 box(r,skin,18,9,28,22,'#a0503033');
 r('#1b1b2b',24,19,4,5);r('#1b1b2b',36,19,4,5);r('#fff',24,19,2,2);r('#fff',36,19,2,2);r('#e07a70',21,25,4,2);r('#e07a70',39,25,4,2);r('#8a3b3b',29,27,6,2);
 if(style!=='bald'){box(r,hair,17,6,30,9);r(hair,16,13,4,8);r(hair,44,13,4,8)}else{r(hair,17,17,4,8);r(hair,43,17,4,8);r('#fff8',26,10,8,2)}
 if(style==='long'){r(hair,14,14,6,26);r(hair,44,14,6,26)}
 if(style==='bun')box(r,hair,26,1,12,6);
 if(style==='cap'){box(r,shirt,17,4,30,9);r(shirt,42,11,12,4)}
 if(style==='hood'){r(shirt,14,8,4,26);r(shirt,46,8,4,26);box(r,shirt,17,3,30,6);r(hair,20,10,24,4)}
 if(item==='glasses'){for(const x of[21,33]){r('#111',x,17,10,2);r('#111',x,25,10,2);r('#111',x,17,2,10);r('#111',x+8,17,2,10)}r('#111',31,20,2,2)}
 if(item==='tie'){r('#fff',27,33,10,4);r('#d63b3b',30,35,4,13)}
 if(item==='bag')box(r,'#8b5a2b',40,40,12,13);
 if(item==='shopbag'){box(r,'#ffc531',46,48,12,11);r('#1b1b2b',49,43,6,2);r('#1b1b2b',49,43,2,5);r('#1b1b2b',53,43,2,5)}
 if(item==='cane'){r('#6b4226',53,36,3,26);r('#6b4226',48,36,8,3)}
 if(item==='orb'){box(r,'#9fe8ff',46,42,10,10);r('#fff',48,44,3,3)}
 return cache[k+f]=c}
const urls={};export const portrait=k=>urls[k]??=sprite(k).toDataURL();
const SPOT={home:[370,350],work:[810,250],school:[790,455],market:[165,330],park:[420,500]};
const NAME={home:'บ้าน',work:'ตึกออฟฟิศ',school:'โรงเรียน',market:'ตลาดชามยักษ์',park:'สวนสาธารณะ'};
let bg,players=[],turn=-1,hover='',sel='';const pos={};
const rv=y=>600+Math.sin(y/75)*65;
function poly(g,c,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#232038';g.lineWidth=1.5;g.stroke()}
// กล่องไอโซเมตริก: (x,y)=มุมล่างหน้า, w=ครึ่งความกว้าง, h=สูง
function iso(g,x,y,w,h,wall,roof){const d=w/2;
 poly(g,wall,[[x,y],[x-w,y-d],[x-w,y-d-h],[x,y-h]]);poly(g,wall,[[x,y],[x+w,y-d],[x+w,y-d-h],[x,y-h]]);
 poly(g,'#0003',[[x,y],[x+w,y-d],[x+w,y-d-h],[x,y-h]]);
 for(let f=8;f<h-8;f+=16)for(let k=8;k<w-6;k+=14)for(const s of[-1,1]){const a=x+s*k,b=y-k/2-f;poly(g,'#bfe8ff',[[a,b],[a+s*7,b-3.5],[a+s*7,b-11],[a,b-8]])}
 poly(g,roof,[[x,y-h],[x-w,y-d-h],[x,y-w-h],[x+w,y-d-h]])}
const ball=(g,c,x,y,rx,ry=rx)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill();g.strokeStyle='#232038';g.lineWidth=2;g.stroke()};
const tree=(g,x,y)=>{g.fillStyle='#6b4226';g.fillRect(x-2,y-8,4,9);ball(g,'#3f9e4f',x,y-14,9);ball(g,'#62bd5c',x-3,y-17,5)};
function city(){bg=make(960,600);const g=bg.getContext('2d');let n=7;const rnd=m=>(n=(n*16807)%2147483647)%m;
 g.fillStyle='#cdeee6';g.fillRect(0,0,960,130);g.fillStyle='#8fca6a';g.fillRect(0,100,960,500);
 for(let x=10;x<960;x+=38)iso(g,x,112+rnd(20),20,30+rnd(60),['#9fc3d8','#b9cfe0','#d9d3c4'][rnd(3)],'#e8eef5');
 const marks=Object.values(SPOT).concat([[480,230]]);
 for(let row=0;row<33;row++)for(let c=0;c<16;c++){const x=c*64+(row%2)*32,y=row*16+100,u=Math.round(x/64+y/32),v=Math.round(y/32-x/64);
  const dia=col=>poly(g,col,[[x,y-16],[x+32,y],[x,y+16],[x-32,y]]);
  if(Math.abs(x-rv(y))<38){dia('#58b7dc');continue}
  if(u%5==0||v%5==0){dia('#6a6f80');g.fillStyle='#ffe066';g.fillRect(x-3,y-1,6,3);continue}
  if(marks.some(([a,b])=>Math.abs(a-x)<85&&y>b-75&&y<b+45))continue;
  if(rnd(3))iso(g,x,y+10,17+rnd(6),14+rnd(22),['#f2d29b','#eaa98c','#c8d8b0','#d8d2e8','#f4efe2'][rnd(5)],['#c8553d','#56679c','#8a8f99','#d98e32'][rnd(4)]);
  else{tree(g,x-10,y+4);tree(g,x+9,y+9)}}
 // จุดสำคัญ
 let[x,y]=SPOT.home;iso(g,x,y-10,50,48,'#f4d8a8','#7d4a3a');iso(g,x,y-70,30,26,'#f4d8a8','#c8553d');
 [x,y]=SPOT.work;iso(g,x,y-10,48,130,'#a9c4e8','#47558c');
 [x,y]=SPOT.school;iso(g,x,y-8,66,52,'#e9a08a','#7d3c5d');iso(g,x,y-78,32,14,'#4a78d0','#fff8e8');iso(g,x,y-94,26,10,'#e8508a','#fff8e8');
 [x,y]=SPOT.market;iso(g,x,y-8,60,40,'#ffd36b','#d9523f');g.strokeStyle='#8a5a3a';g.lineWidth=6;g.beginPath();g.moveTo(x-5,y-95);g.lineTo(x+45,y-160);g.moveTo(x+12,y-90);g.lineTo(x+60,y-150);g.stroke();
 g.beginPath();g.ellipse(x,y-100,46,36,0,0,Math.PI);g.fillStyle='#e0453c';g.fill();ball(g,'#ffe9a8',x,y-100,46,13);ball(g,'#fff',x-14,y-103,10,7);ball(g,'#ffb000',x-14,y-103,4);
 [x,y]=SPOT.park;ball(g,'#d8cdb0',x,y-20,80,40);ball(g,'#58b7dc',x+32,y-12,28,13);for(const dx of[-42,-20,2])g.fillStyle='#b33',g.fillRect(x+dx,y-62,4,34);
 poly(g,'#d9523f',[[x-54,y-58],[x-18,y-94],[x+18,y-58]]);for(const[a,b]of[[-70,-25],[-55,0],[62,-35],[50,8],[20,-55]])tree(g,x+a,y+b);
 // หอนาฬิกาและป้าย
 iso(g,480,250,26,90,'#c9b7e8','#6b4ea8');ball(g,'#fff',480,128,24);g.beginPath();g.moveTo(480,112);g.lineTo(480,128);g.lineTo(492,134);g.stroke();
 g.fillStyle='#8d9ba8';g.fillRect(240,18,190,70);g.strokeRect(240,18,190,70);g.font='bold 24px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('ชีวิตดี๊ดี',335,62)}
const pops=[],prev={};
const STAT={cash:'💵',joy:'😊',health:'❤️',food:'🍚',clean:'🧼',stress:'😵'};
function scenery(g,t){const s=t/1000;
 for(let y=130;y<600;y+=22){const o=(s*24+y)%22;g.fillStyle='#fff9';g.fillRect(rv(y+o)-18+Math.sin(s*2+y)*9,y+o,16,2)}
 for(let i=0;i<7;i++){const k=i%2,u=[10,15,20][i%3],v=[0,5,-5][i%3],x=(s*(40+i*7)+i*170)%1040-40,X=k?x:960-x,y=k?32*v+X/2:32*u-X/2;
  if(y<115||y>600||Math.abs(X-rv(y))<45)continue;ball(g,'#0003',X,y+7,15,5);iso(g,X,y+4,11,9,['#e0453c','#3aa5ff','#ffc531'][i%3],'#fff')}
 for(let i=0;i<4;i++){const x=(s*(8+i*3)+i*270)%1100-70,y=22+i*19;g.fillStyle='#fffc';for(const[a,b,r]of[[0,0,16],[18,-7,19],[38,0,14]]){g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill()}}
 g.strokeStyle='#232038';g.lineWidth=2;for(let i=0;i<4;i++){const x=(s*50+i*35)%1100-60,y=95+Math.sin(s+i)*10+i*7,f=Math.sin(s*9+i)*5;g.beginPath();g.moveTo(x-7,y-f);g.lineTo(x,y);g.lineTo(x+7,y-f);g.stroke()}
 for(const[x,y]of[[165,215],[370,252]])for(let i=0;i<4;i++){const a=(s*.5+i/4)%1;g.globalAlpha=1-a;ball(g,'#fff',x+Math.sin(a*6)*8,y-a*55,5+a*9);g.globalAlpha=1}
 const[x,y]=SPOT.work,b=Math.sin(s*2)*7;ball(g,'#0002',x,y-160,24-b/2,7);g.fillStyle='#ffc531';g.lineWidth=2;g.fillRect(x-26,y-212+b,52,34);g.strokeRect(x-26,y-212+b,52,34);g.strokeRect(x-10,y-221+b,20,9);
 g.beginPath();g.moveTo(480,128);g.lineTo(480+Math.sin(s)*19,128-Math.cos(s)*19);g.stroke();
 for(let i=0;i<14;i++){g.fillStyle=`hsl(${(s*90+i*26)%360} 90% 60%)`;ball(g,g.fillStyle,248+i*13,92,3)}}
function popups(g){for(let i=pops.length;i--;){const p=pops[i],q=pos[p.id];if(++p.a>90||!q){pops.splice(i,1);continue}
 g.globalAlpha=1-p.a/90;g.font='bold 15px sans-serif';g.lineWidth=3;g.strokeStyle='#232038';g.fillStyle=p.c;const y=q.y-60-p.a*.6-p.n*17;g.strokeText(p.t,q.x,y);g.fillText(p.t,q.x,y);g.globalAlpha=1}}
export function setPlayers(S){for(const p of S.players){const o=prev[p.id];let n=0;if(o&&S.phase==='play')for(const k in STAT){const d=p[k]-o[k];if(d)pops.push({id:p.id,a:0,n:n++,t:STAT[k]+(d>0?'+':'')+d,c:(k==='stress'?-d:d)>0?'#7dff8a':'#ff8a80'})}prev[p.id]=p}players=S.players;turn=S.phase==='play'?S.turn:-1}
export function startMap(cv,pick){city();const g=cv.getContext('2d');
 const near=e=>{const b=cv.getBoundingClientRect(),k=Math.min(b.width/960,b.height/600),x=(e.clientX-b.left-(b.width-960*k)/2)/k,y=(e.clientY-b.top-(b.height-600*k)/2)/k;
  return Object.keys(SPOT).find(k=>Math.abs(x-SPOT[k][0])<75&&y<SPOT[k][1]+15&&y>SPOT[k][1]-150)||''};
 cv.onpointermove=e=>{hover=near(e);cv.style.cursor=hover?'pointer':''};cv.onclick=e=>{sel=near(e);pick(sel)};
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tick=t=>{g.drawImage(bg,0,0);scenery(g,still?0:t);
  for(const k of new Set([hover,sel]))if(k){const[x,y]=SPOT[k];g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.ellipse(x,y-25,85,44,0,0,7);g.stroke();
   g.fillStyle='#fff';g.beginPath();g.roundRect(x-75,y+22,150,30,10);g.fill();g.fillStyle='#232038';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText(NAME[k],x,y+43)}
  players.map((p,i)=>{const[sx,sy]=SPOT[p.at],tx=sx+(i%3-1)*36,ty=sy+12+(i>2?18:0),q=pos[p.id]??={x:tx,y:ty},dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy),s=Math.min(d,4);
   if(d){q.x+=dx/d*s;q.y+=dy/d*s}return{p,i,q,f:d>1?Math.floor(t/150)%2:0}}).sort((a,b)=>a.q.y-b.q.y).forEach(({p,i,q,f})=>{
    const hop=f?-5:Math.sin(t/300+i)*1.5;ball(g,'#0004',q.x,q.y+9,20,6);g.imageSmoothingEnabled=false;g.drawImage(sprite(p.role,f),q.x-32,q.y-52+hop);
    if(i===turn){const y=q.y-78+Math.sin(t/200)*4;poly(g,p.me?'#ffc531':'#3aa5ff',[[q.x-12,y],[q.x+12,y],[q.x,y+18]])}
    g.font='bold 12px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#232038';g.fillStyle=p.me?'#ffc531':'#fff';g.strokeText(p.name,q.x,q.y+18);g.fillText(p.name,q.x,q.y+18)});
  popups(g);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
