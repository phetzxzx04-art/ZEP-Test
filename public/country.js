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
// floor1,floor2,ลายพื้น,ผนัง,ลายผนัง,เคาน์เตอร์บน,ล่าง,ธง,ของตกแต่ง
const S=[
['#d9a066','#c98d52','plank','#1f6f5c','#ffd35c','#e8b36b','#9a5b25',['#a51931','#fff','#2d2a4a','#fff'],'lotus'],
['#cfd8a0','#bfca8c','mat','#3a2a22','#f4ead5','#f2d7a6','#b5854a',['#fff','#bc002d'],'sakura'],
['#f7efe0','#c9483b','check','#8c3b22','#e8a37a','#e9e2d0','#a89a80',['#009246','#fff','#ce2b37'],'grape'],
['#e8a33d','#d9822b','diamond','#0f7c8a','#ffdd57','#f07a9b','#b03a63',['#006847','#fff','#ce1126'],'cactus'],
['#e8e8e8','#2b2b33','check','#1d3461','#ff4d6d','#d5dde5','#7d8a99',['#b22234','#fff','#3c3b6e','#fff'],'star'],
['#c9a27a','#b88f66','plank','#34495e','#e9eef2','#a7adb5','#565d68',['#fff','#cd2e3a','#0047a0'],'taegeuk'],
['#9e1b1b','#8a1515','diamond','#5a0c0c','#ffcc33','#d9a441','#8a5a12',['#de2910','#ffde00'],'lantern'],
['#e07a3f','#c2185b','dot','#5b2a86','#ffb300','#f4c067','#a86a1d',['#ff9933','#fff','#138808'],'mandala'],
['#efe3cc','#dcc9a4','plank','#2c3e66','#e8d9b0','#f4f1ea','#9aa0ac',['#0055a4','#fff','#ef4135'],'tower'],
['#7fc4b2','#6db3a1','diamond','#c98a12','#fff1b8','#9ccc65','#557a2a',['#da251d','#ffde00'],'lantern']];
const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.fill()};
const DECO={
lotus:(x,y)=>{[-7,0,7].forEach(d=>o(x+d,y+2-(d?0:4),4,8,'#ff8fb8'));o(x,y+9,11,3,'#5fae4a')},
sakura:(x,y)=>{for(let i=0;i<5;i++)o(x+Math.cos(i*1.26)*6,y+Math.sin(i*1.26)*6,4.5,4.5,'#ffb7c9');o(x,y,3,3,'#e0567a')},
grape:(x,y)=>{[[-5,-3],[0,-3],[5,-3],[-3,2],[3,2],[0,7]].forEach(([a,b])=>o(x+a,y+b,3.5,3.5,'#7b3fa0'));o(x+3,y-9,6,3,'#6fbf4a')},
cactus:(x,y)=>{r(x-3,y-10,6,21,'#3fae5a',3);r(x-10,y-4,5,9,'#3fae5a',2);r(x+5,y-8,5,10,'#3fae5a',2);r(x-8,y+2,7,4,'#3fae5a',2);r(x+1,y-1,7,4,'#3fae5a',2)},
star:(x,y)=>poly('#fff',...[...Array(10)].map((_,i)=>[x+Math.sin(i*.628)*(i%2?4:11),y-Math.cos(i*.628)*(i%2?4:11)])),
taegeuk:(x,y)=>{o(x,y,10,10,'#fff');g.fillStyle='#cd2e3a';g.beginPath();g.arc(x,y,8,3.14,6.29);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(x,y,8,0,3.15);g.fill()},
lantern:(x,y)=>{r(x-1,y-13,2,5,'#ffd35c');o(x,y,9,8,'#e53228');r(x-5,y-9,10,3,'#ffd35c');r(x-5,y+6,10,3,'#ffd35c');r(x-1,y+9,2,5,'#ffd35c')},
mandala:(x,y)=>{for(let i=0;i<8;i++)o(x+Math.cos(i*.785)*8,y+Math.sin(i*.785)*8,3,3,i%2?'#ffb300':'#ff5ca8');o(x,y,4,4,'#fff')},
tower:(x,y)=>{poly('#e8d9b0',[x,y-12],[x+9,y+11],[x+4,y+11],[x,y+3],[x-4,y+11],[x-9,y+11]);r(x-5,y,10,2,'#e8d9b0')}};
window.floorDeco=(x,y,i,j)=>{const[a,b,p]=S[country];r(x,y,32,32,p==='check'&&(i+j)%2?b:a);
 if(p==='plank'){r(x,y+15,32,1,b);r(x,y+31,32,1,b);r(x+(i%2?8:24),y,1,15,b)}
 else if(p==='mat'){r(x+1,y+1,30,30,b,2);for(let k=5;k<30;k+=6)(i+j)%2?r(x+k,y+3,1,26,a):r(x+3,y+k,26,1,a)}
 else if(p==='diamond')poly(b,[x+16,y+3],[x+29,y+16],[x+16,y+29],[x+3,y+16]);
 else if(p==='dot'){o(x+16,y+16,6,6,b);o(x+16,y+16,2,2,'#ffd35c')}};
window.wallDeco=(x,y,i,j)=>{const s=S[country];r(x,y,32,32,s[3]);r(x,y,32,4,s[4]);r(x,y+28,32,4,'#0005');DECO[s[8]](x+16,y+16)};
window.counterCol=()=>S[country].slice(5,7);
const d0=draw;draw=()=>{const c=$('c'),w=MAP[0].length*96;if(c.width!==w){c.width=w;c.style.setProperty('aspect-ratio',MAP[0].length+'/9','important')}
 d0();const flag=S[country][7];g.setTransform(3,0,0,3,0,0);for(let i=0;i*14<MAP[0].length*32;i++)poly(flag[i%flag.length],[i*14+1,0],[i*14+13,0],[i*14+7,9])};
// ความกว้าง: 1 คน 13 ช่อง, 2 คน 15, 3 คน 17, 4 คน 19 (แทรกกลางครัว ทางเดินจึงยังต่อกัน)
const width=()=>13+2*(Math.max(1,players)-1);
const widen=map=>{let m=map;while(m[0].length<width()){const k=m[0].length-13;m=m.map((row,j)=>row.slice(0,6)+(j===0?'B#BKBP'[k]:j===8?'S#S#S#'[k]:row[6])+row.slice(6))}return m};
let pick=-1,random=false;
window.pickCountry=()=>pick<0?(country+1+(Math.random()*(LAND.length-1)|0))%LAND.length:pick;
window.kitchen=()=>widen(random?LEVELS[level][2]:['##F#E##A#Z###',...[F,...PLAN[country],F].map((s,j)=>'MVR#SSP'[j]+s+'B###WKT'[j]),'#X#GS#HS###K#']);
window.settle=()=>{const used=new Set();chefs.forEach(c=>{const ok=(x,y)=>MAP[y][x]==='.'&&!used.has(x+','+y);
 if(!ok(c.x,c.y))MAP.some((row,y)=>[...row].some((t,x)=>ok(x,y)&&(c.x=x,c.y=y,true)));used.add(c.x+','+c.y);c.px=c.x;c.py=c.y})};
// คนเข้าเพิ่ม: ในห้องรอปรับขนาดทันที ระหว่างเล่นขยายอย่างเดียว ของบนเคาน์เตอร์ไม่หาย
const grow0=grow;grow=()=>{if(lobby){MAP=kitchen();settle()}else{const n=width()-MAP[0].length;if(n>0){MAP=widen(MAP);
 const sx=x=>x>=6?x+n:x,key=k=>{const[x,y]=k.split(',').map(Number);return sx(x)+','+y};
 cells=Object.fromEntries(Object.entries(cells).map(([k,v])=>[key(k),v]));chefs.forEach(c=>{c.x=c.px=sx(c.x)});if(rat)rat.k=key(rat.k);fly=null}}grow0()};
window.mapUI=()=>{const c=$('selc'),l=$('sell');c.add(new Option('สุ่มประเทศ',-1));LAND.forEach((x,i)=>c.add(new Option(x.n,i)));
 l.add(new Option('ผังประจำประเทศ',0));l.add(new Option('ผังสุ่มแบบเดิม',1));
 c.onchange=l.onchange=()=>{pick=+c.value;random=l.value==='1';if(pick>=0)country=pick;if(lobby){MAP=kitchen();cells={};settle();draw()}}};
MAP=kitchen();draw();
})();
