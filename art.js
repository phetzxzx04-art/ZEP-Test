import {PLACES} from './data.js';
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
const SPOT={home:[125,275],work:[590,180],school:[262,162],market:[640,348],park:[462,285],bank:[718,195],gym:[132,352],arcade:[287,383],tech:[440,420],mall:[660,445],hospital:[855,240],burger:[828,362]};
let players=[],turn=-1,hover='',sel='';const pos={},pops=[],prev={};
const bg=new Image();bg.src='city.jpg';
function poly(g,c,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#232038';g.lineWidth=1.5;g.stroke()}
const ball=(g,c,x,y,rx,ry=rx)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill();g.strokeStyle='#232038';g.lineWidth=2;g.stroke()};
const STAT={cash:'💵',joy:'😊',health:'❤️',food:'🍚',clean:'🧼',stress:'😵'};
const glow=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
function scenery(g,t){const s=t/1000;const dot=(c,x,y,w,h=w)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 // น้ำพุ น้ำตก แม่น้ำ
 for(let i=0;i<30;i++){const a=(s*.9+i/30)%1,d=(i%2?1:-1)*(3+i%7*2);dot('#e8fbff',462+d*a,240-Math.sin(a*3.14)*20+a*12,2)}
 for(let i=0;i<20;i++)dot('#ffffffb0',55+i%9*4,40+(s*60+i*17)%60,2,7);
 for(let i=0;i<26;i++){const x=(i*37)%300,y=425+x*.38+i%3*9;g.globalAlpha=.4+.4*Math.sin(s*3+i);dot('#fff',x+(s*12)%14,y,9,1.5)}g.globalAlpha=1;
 // ประภาคาร
 glow(g,913,28,22,`rgba(255,240,150,${.45+.45*Math.sin(s*3)})`);
 // เมฆและนก
 for(let i=0;i<3;i++){const x=(s*(7+i*3)+i*340)%1100-70,y=12+i*17;g.fillStyle='#ffffffb8';for(const[a,b,r]of[[0,0,11],[14,-5,14],[29,0,10]]){g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill()}}
 g.strokeStyle='#232038';g.lineWidth=1.5;for(let i=0;i<4;i++){const x=(s*40+i*28)%1100-60,y=70+Math.sin(s+i)*8+i*5,f=Math.sin(s*9+i)*4;g.beginPath();g.moveTo(x-6,y-f);g.lineTo(x,y);g.lineTo(x+6,y-f);g.stroke()}
 // กลีบซากุระ
 g.fillStyle='#ffb3dc';for(let i=0;i<30;i++){const x=(i*137+s*(16+i%5*5)+Math.sin(s+i)*20)%990-15,y=(i*83+s*(18+i%7*4))%560-10;g.beginPath();g.ellipse(x,y,3,1.8,s*2+i,0,7);g.fill()}}
function popups(g){for(let i=pops.length;i--;){const p=pops[i],q=pos[p.id];if(++p.a>90||!q){pops.splice(i,1);continue}
 g.globalAlpha=1-p.a/90;g.font='bold 15px sans-serif';g.lineWidth=3;g.strokeStyle='#232038';g.fillStyle=p.c;const y=q.y-60-p.a*.6-p.n*17;g.strokeText(p.t,q.x,y);g.fillText(p.t,q.x,y);g.globalAlpha=1}}
export function setPlayers(S){for(const p of S.players){const o=prev[p.id];let n=0;if(o&&S.phase==='play')for(const k in STAT){const d=p[k]-o[k];if(d)pops.push({id:p.id,a:0,n:n++,t:STAT[k]+(d>0?'+':'')+d,c:(k==='stress'?-d:d)>0?'#7dff8a':'#ff8a80'})}prev[p.id]=p}players=S.players;turn=S.phase==='play'?S.turn:-1}
export function startMap(cv,pick){const g=cv.getContext('2d');
 const near=e=>{const b=cv.getBoundingClientRect(),k=Math.min(b.width/960,b.height/540),x=(e.clientX-b.left-(b.width-960*k)/2)/k,y=(e.clientY-b.top-(b.height-540*k)/2)/k;
  const d=k=>Math.hypot(x-SPOT[k][0],y-SPOT[k][1]+35),near1=Object.keys(SPOT).sort((a,b)=>d(a)-d(b))[0];return d(near1)<75?near1:''};
 cv.onpointermove=e=>{hover=near(e);cv.style.cursor=hover?'pointer':''};cv.onclick=e=>{sel=near(e);pick(sel)};
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tick=t=>{g.clearRect(0,0,960,540);if(bg.complete)g.drawImage(bg,0,0,960,540);scenery(g,still?0:t);
  for(const k of new Set([hover,sel]))if(k){const[x,y]=SPOT[k];g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.ellipse(x,y-25,85,44,0,0,7);g.stroke();
   g.fillStyle='#fff';g.beginPath();g.roundRect(x-75,y+22,150,30,10);g.fill();g.fillStyle='#232038';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText(PLACES[k],x,y+43)}
  players.map((p,i)=>{const[sx,sy]=SPOT[p.at],tx=sx+(i%3-1)*36,ty=sy+12+(i>2?18:0),q=pos[p.id]??={x:tx,y:ty},dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy),s=Math.min(d,4);
   if(d){q.x+=dx/d*s;q.y+=dy/d*s}return{p,i,q,f:d>1?Math.floor(t/150)%2:0}}).sort((a,b)=>a.q.y-b.q.y).forEach(({p,i,q,f})=>{
    const hop=f?-5:Math.sin(t/300+i)*1.5;ball(g,'#0004',q.x,q.y+9,20,6);g.imageSmoothingEnabled=false;g.drawImage(sprite(p.role,f),q.x-32,q.y-52+hop);
    if(i===turn){const y=q.y-78+Math.sin(t/200)*4;poly(g,p.me?'#ffc531':'#3aa5ff',[[q.x-12,y],[q.x+12,y],[q.x,y+18]])}
    g.font='bold 12px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#232038';g.fillStyle=p.me?'#ffc531':'#fff';g.strokeText(p.name,q.x,q.y+18);g.fillText(p.name,q.x,q.y+18)});
  popups(g);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
