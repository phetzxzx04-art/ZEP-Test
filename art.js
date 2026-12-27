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
const SPOT={home:[120,160],work:[500,160],school:[120,390],market:[500,390],park:[320,270]};
let bg,players=[],turn=-1;const pos={};
function city(){bg=make(640,448);const g=bg.getContext('2d'),r=pen(g);
 r('#6fbf5a',0,0,640,448);for(let i=0;i<700;i++)r(i%2?'#62ad4f':'#80cc68',(i*97)%640,(i*53+i*i%31)%448,3,3);
 for(const y of[180,412]){r('#c9c3b5',0,y-22,640,44);r('#555a6b',0,y-15,640,30);for(let x=8;x<640;x+=32)r('#ffe066',x,y-1,16,3)}
 r('#c9c3b5',298,0,44,448);r('#555a6b',305,0,30,448);for(let y=8;y<448;y+=32)r('#ffe066',319,y,3,16);
 const house=(x,y,wall,roof,name)=>{box(r,wall,x,y+26,150,88);box(r,roof,x-6,y+8,162,24);box(r,roof,x+14,y-4,122,12);
  for(const dx of[14,42,92,120]){box(r,'#bfe8ff',x+dx,y+48,18,20);r('#fff',x+dx+8,y+48,2,20)}
  box(r,'#7a4a2b',x+63,y+78,24,36);r('#ffc531',x+80,y+96,3,3);
  g.font='bold 14px sans-serif';g.textAlign='center';r('#1f2a5a',x+40,y+12,70,18);g.fillStyle='#fff';g.fillText(name,x+75,y+26)};
 house(45,30,'#f4d8a8','#c8553d','บ้าน');house(425,30,'#a9b8d8','#47558c','ที่ทำงาน');
 house(45,262,'#e9a08a','#7d3c5d','โรงเรียน');house(425,262,'#bfe3c0','#d98e32','ตลาด');
 r('#4f9e45',355,205,60,170);r('#4aa3df',362,255,44,60);r('#9fd8f5',370,265,20,4);
 for(const[x,y]of[[262,30],[380,90],[262,120],[385,220],[385,340],[255,300],[255,360],[600,215],[20,215]]){
  r('#6b4226',x-4,y+10,8,18);box(r,'#2f8f4e',x-16,y-6,32,20);box(r,'#3aa75d',x-10,y-18,20,14)}
 g.fillStyle='#fff';g.fillText('สวน',270,240)}
export function setPlayers(S){players=S.players;turn=S.phase==='play'?S.turn:-1}
export function startMap(cv){city();const g=cv.getContext('2d');
 const tick=t=>{g.imageSmoothingEnabled=false;g.drawImage(bg,0,0);
  players.map((p,i)=>{const[sx,sy]=SPOT[p.at],tx=sx+(i%3-1)*38,ty=sy+(i>2?22:0),q=pos[p.id]??={x:tx,y:ty};
   const dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy),s=Math.min(d,3);if(d){q.x+=dx/d*s;q.y+=dy/d*s}
   return{p,i,q,f:d>1?Math.floor(t/150)%2:0}}).sort((a,b)=>a.q.y-b.q.y).forEach(({p,i,q,f})=>{
    g.drawImage(sprite(p.role,f),Math.round(q.x)-32,Math.round(q.y)-52);
    g.font='bold 12px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#1b1b2b';g.fillStyle=p.me?'#ffc531':'#fff';
    const label=(i===turn?'▼ ':'')+p.name;g.strokeText(label,q.x,q.y-54);g.fillText(label,q.x,q.y-54)});
  requestAnimationFrame(tick)};requestAnimationFrame(tick)}
