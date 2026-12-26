// ครัวประจำประเทศ: ผังครัว การตกแต่ง และความกว้างตามจำนวนคน
(()=>{
const F='...........';
// แถวกลาง 5 แถวของแต่ละประเทศ (ลำดับเดียวกับ LAND)
const PLAN=[
[F,'..===.===..',F,'..===.===..',F], // ไทย: ตลาดน้ำ
[F,'..=======..','..=.....=..','..===.===..',F], // ญี่ปุ่น: เคาน์เตอร์ซูชิ
[F,'...=====...','...=###=...','...=====...',F], // อิตาลี: เตาอบกลางร้าน
[F,'..==...==..','.....=.....','..==...==..',F], // เม็กซิโก: ลานตลาด
[F,F,'.====.====.',F,F], // อเมริกา: บาร์ยาว
[F,'.=...=...=.',F,'.=...=...=.',F], // เกาหลี: โต๊ะปิ้งย่าง
[F,'....===....','...==#==...','....===....',F], // จีน: โต๊ะจีน
[F,'.=====.....',F,'.....=====.',F], // อินเดีย: ซอกเครื่องเทศ
[F,'..#.....#..','....===....','..#.....#..',F], // ฝรั่งเศส: บิสโทร
[F,'.=.=...=.=.','.=.......=.','.=.=...=.=.',F]]; // เวียดนาม: ถนนโคมไฟ
// พื้น1,พื้น2 (สีใกล้กัน),ผนัง,ลายผนัง,ขอบผนัง,เคาน์เตอร์บน,ล่าง,ชนิดผนัง
const S=[
['#d8b48a','#d3ae83','#6e3f24','#5e341d','#c9a24b','#dcae78','#96602f','wood'], // ไทย: เรือนไม้สัก ขอบทอง
['#cdcfa6','#c8caa0','#e9e2cf','#6b5846','#4a3a2c','#e3c79a','#a87c4c','shoji'], // ญี่ปุ่น: ฉากกระดาษ เสื่อ
['#e6d5bd','#dfccb1','#a9573c','#c4785a','#5d7a4a','#e7e0d2','#a99c86','brick'], // อิตาลี: อิฐ หินอ่อน
['#d9a574','#d39d6b','#1f7480','#2b8791','#e0a23a','#d9a06a','#96603a','tile'], // เม็กซิโก: กระเบื้อง
['#cfd0d3','#c5c6ca','#7a3b33','#8e4a40','#2c3e63','#d3d9df','#858f9a','brick'], // อเมริกา: ไดเนอร์อิฐ
['#c6a982','#c0a27b','#46484d','#54575d','#b9bec4','#b9bdc1','#6a7078','panel'], // เกาหลี: โลหะ ปิ้งย่าง
['#a8776a','#a27064','#7d1f1f','#94302a','#c9a24b','#c99a5b','#7f5226','panel'], // จีน: แดง ทอง
['#d9b08c','#d3a883','#a44a2a','#bd6440','#e0a23a','#deb47e','#9b6a37','arch'], // อินเดีย: ซุ้มโค้ง
['#ded3c0','#d7cbb6','#34455f','#43566f','#d8c9a3','#eeeae2','#a6a49f','panel'], // ฝรั่งเศส: บิสโทร
['#b9c9b4','#b2c3ad','#c9953f','#b98431','#3f6b4f','#c9a870','#85653a','wood']]; // เวียดนาม: บ้านเหลืองเมืองเก่า
window.floorDeco=(x,y,i,j)=>r(x,y,32,32,S[country][(i+j)%2]);
window.wallDeco=(x,y)=>{const[,,base,line,trim,,,kind]=S[country];r(x,y,32,32,base);
 if(kind==='wood')[10,21].forEach(d=>r(x+d,y,2,32,line));
 else if(kind==='shoji'){r(x+15,y,2,32,line);[11,21].forEach(d=>r(x,y+d,32,1,line))}
 else if(kind==='brick')[0,1,2].forEach(n=>{r(x,y+n*11+10,32,1,line);r(x+(n%2?8:24),y+n*11,1,11,line)})
 else if(kind==='tile'){r(x+15,y,2,32,line);r(x,y+15,32,2,line)}
 else if(kind==='panel')r(x+5,y+7,22,20,line,2);
 else{r(x+7,y+8,18,24,line,[9,9,0,0])}
 r(x,y,32,3,trim)};
window.counterCol=()=>S[country].slice(5,7);
const d0=draw;draw=()=>{const c=$('c'),w=MAP[0].length*96,h=MAP.length*96;if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.setProperty('aspect-ratio',MAP[0].length+'/'+MAP.length,'important')}
 d0()};
// ความกว้าง: 1 คน 13 ช่อง, 2 คน 15, 3 คน 17, 4 คน 19 (แทรกกลางครัว ทางเดินจึงยังต่อกัน)
const width=()=>13+2*(Math.max(1,players)-1);
const height=()=>[9,11,11,13][Math.max(1,players)-1];
// ขยายทั้งกว้างและสูง (ซ้ำแถว/คอลัมน์เดิม ทางเดินจึงยังต่อกัน) pts = ตำแหน่งที่ต้องเลื่อนตาม
const widen=(map,pts=[])=>{let m=map;
 while(m.length<height()){const k=m.length-9,at=k%2?m.length-3:3,row=m[k%2?at:at-1];m=[...m.slice(0,at),'BS##'[k]+row.slice(1,-1)+'S#B#'[k],...m.slice(at)];pts.forEach(p=>{if(p.y>=at)p.y++})}
 while(m[0].length<width()){const k=m[0].length-13;m=m.map((row,j)=>row.slice(0,6)+(j===0?'B#BKBP'[k]:j===m.length-1?'S#S#S#'[k]:row[6])+row.slice(6));pts.forEach(p=>{if(p.x>=6)p.x++})}
 return m};
// เสากีดขวางแบบสุ่ม จำนวนตามคนเล่น โดยไม่ปิดทางเดิน
const connected=g2=>{const all=[],gate=[];g2.forEach((r,y)=>r.forEach((t,x)=>{if('.<>IOD'.includes(t))all.push([x,y]);if(t==='O')gate.push([x,y])}));const seen=new Set([all[0]+'']),q=[all[0]];
 while(q.length){const[x,y]=q.pop();const next=[[x+1,y],[x-1,y],[x,y+1],[x,y-1],...(g2[y][x]==='O'?gate:[])];for(const[X,Y]of next){const k=[X,Y]+'',t=g2[Y]?.[X];if(t&&'.<>IOD'.includes(t)&&!seen.has(k))seen.add(k),q.push([X,Y])}}return seen.size===all.length};
const pillars=map=>{const g2=map.map(r=>[...r]),W=g2[0].length,H=g2.length;let n=1+2*Math.max(1,players);
 for(let t=0;t<300&&n;t++){const x=2+(Math.random()*(W-4)|0),y=2+(Math.random()*(H-4)|0);
  if(g2[y][x]!=='.'||CHEFS.some(c=>c[0]===x&&c[1]===y))continue;g2[y][x]='#';if(connected(g2))n--;else g2[y][x]='.'}
 return g2.map(r=>r.join(''))};
// รถเข็นวิ่งขวางทาง (เป็นช่อง 'C' ในแมพ เพื่อนจึงเห็นตรงกันผ่านการซิงก์)
let carts=[];
const free=(x,y)=>MAP[y]?.[x]==='.'&&!chefs.some(c=>c.x===x&&c.y===y);
const put=(x,y,t)=>MAP[y]=MAP[y].slice(0,x)+t+MAP[y].slice(x+1);
window.hazards=()=>{carts=[];const n=Math.max(1,players);for(let t=0;t<300&&carts.length<n;t++){const x=2+(Math.random()*(MAP[0].length-4)|0),y=1+(Math.random()*(MAP.length-2)|0);if(free(x,y)){put(x,y,'C');carts.push({d:Math.random()<.5?1:-1,v:0})}}};
setInterval(()=>{if(over||lobby||tut)return;const at=[];MAP.forEach((r,y)=>[...r].forEach((t,x)=>t==='C'&&at.push([x,y])));
 at.forEach(([x,y],i)=>{const c=carts[i]??={d:1,v:0};for(const[d,v]of[[c.d,c.v],[-c.d,c.v],[c.d,1-c.v],[-c.d,1-c.v]]){const X=x+(v?0:d),Y=y+(v?d:0);if(free(X,Y)){put(x,y,'.');put(X,Y,'C');c.d=d;c.v=v;break}}});
 carts=at.map((p,i)=>({p,c:carts[i]})).map(o=>o.c);draw()},900);
// ด่านลูกเล่น: > < สายพาน, I พื้นน้ำแข็ง, O ประตูวาร์ป, D ประตูกล
const GIM=[
['ครัวน้ำแข็ง',[F,'..IIIIIII..','..II=.=II..','..IIIIIII..','..II=.=II..','..IIIIIII..',F]],
['สายพานนรก',[F,'.>>>>>>>>>.',F,'..===.===..',F,'.<<<<<<<<<.',F]],
['ครัวแยกฝั่ง (วาร์ป)',['....=......','....=......','....=......','.O..=....O.','....=......','....=......','....=......']],
['ครัวประตูกล',['....#......','....D......','....#......','....#......','....#......','....D......','....#......']],
['โรงครัวอลเวง',['.O.........','..>>>>>>>..',F,'..=IIIII=..',F,'..<<<<<<<..','.........O.']]];
const build=rows=>['##F#E##A#Z###',...rows.map((s,j)=>'MVR#SSP'[j]+s+'B###WKT'[j]),'#X#GS#HS###K#'];
window.walk=t=>t==='D'?open:!!t&&'.<>IO'.includes(t);
const clear=(c,x,y)=>walk(MAP[y]?.[x])&&!chefs.some(o=>o!==c&&o.x===x&&o.y===y);
window.effects=c=>{if(MAP[c.y][c.x]==='O'){MAP.some((r,y)=>[...r].some((t,x)=>t==='O'&&(x!==c.x||y!==c.y)&&clear(c,x,y)&&(c.x=c.px=x,c.y=c.py=y,true)))}
 else while(MAP[c.y][c.x]==='I'&&clear(c,c.x+c.dx,c.y+c.dy)){c.x+=c.dx;c.y+=c.dy}};
const m0=move;move=(dx,dy)=>{const c=chefs[who],x=c.x,y=c.y;m0(dx,dy);if(x!==c.x||y!==c.y){effects(c);draw()}};
setInterval(()=>{if(over||lobby||tut)return;let moved=false;chefs.forEach(c=>{const t=MAP[c.y][c.x],d=t==='>'?1:t==='<'?-1:0;if(d&&clear(c,c.x+d,c.y)){c.px=c.x;c.py=c.y;c.x+=d;c.t=Date.now();moved=true}});if(moved){anim();draw()}},700);
window.gfx=(t,x,y)=>{if(t==='I'){r(x+1,y+1,30,30,'#bfe6f5cc',4);r(x+6,y+7,12,2,'#fff');r(x+16,y+22,9,2,'#fff')}
 else if(t==='O'){o(x+16,y+16,14,14,'#4a1d8a');o(x+16,y+16,10,10,'#8e5cf0');o(x+16,y+16,5,5,'#e4d4ff')}
 else{const d=t==='>'?1:-1;r(x,y+3,32,26,'#3d434c');r(x,y+3,32,3,'#8a939e');r(x,y+26,32,3,'#8a939e');g.strokeStyle='#ffd35c';g.lineWidth=3;g.beginPath();g.moveTo(x+16-5*d,y+10);g.lineTo(x+16+5*d,y+16);g.lineTo(x+16-5*d,y+22);g.stroke()}};
let pick=-1,mode='g';
window.pickCountry=()=>pick<0?(country+1+(Math.random()*(LAND.length-1)|0))%LAND.length:pick;
window.kitchen=()=>pillars(widen(mode==='r'?LEVELS[level][2]:build(mode==='c'?[F,...PLAN[country],F]:GIM[mode==='g'?Math.random()*GIM.length|0:+mode][1])));
window.settle=()=>{const used=new Set();chefs.forEach(c=>{const ok=(x,y)=>MAP[y][x]==='.'&&!used.has(x+','+y);
 if(!ok(c.x,c.y))MAP.some((row,y)=>[...row].some((t,x)=>ok(x,y)&&(c.x=x,c.y=y,true)));used.add(c.x+','+c.y);c.px=c.x;c.py=c.y})};
// คนเข้าเพิ่ม: ในห้องรอปรับขนาดทันที ระหว่างเล่นขยายอย่างเดียว ของบนเคาน์เตอร์ไม่หาย
const grow0=grow;grow=()=>{if(lobby){MAP=kitchen();settle()}else if(width()>MAP[0].length||height()>MAP.length){
 const cs=Object.entries(cells).map(([k,v])=>{const[x,y]=k.split(',').map(Number);return{x,y,v,rat:rat&&rat.k===k}});
 MAP=widen(MAP,[...cs,...chefs]);cells=Object.fromEntries(cs.map(p=>[p.x+','+p.y,p.v]));chefs.forEach(c=>{c.px=c.x;c.py=c.y});
 const rc=cs.find(p=>p.rat);if(rc)rat.k=rc.x+','+rc.y;fly=null}grow0()};
window.mapUI=()=>{const c=$('selc'),l=$('sell');c.add(new Option('สุ่มประเทศ',-1));LAND.forEach((x,i)=>c.add(new Option(x.n,i)));
 [['g','ด่านลูกเล่น (สุ่ม)'],...GIM.map((m,i)=>[i,m[0]]),['c','ผังประจำประเทศ'],['r','ผังสุ่มแบบเดิม']].forEach(([v,n])=>l.add(new Option(n,v)));
 c.onchange=l.onchange=()=>{pick=+c.value;mode=l.value;if(pick>=0)country=pick;if(lobby){MAP=kitchen();cells={};settle();draw()}}};
MAP=kitchen();draw();
})();
