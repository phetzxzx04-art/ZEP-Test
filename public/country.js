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
const d0=draw;draw=()=>{const c=$('c'),w=MAP[0].length*96;if(c.width!==w){c.width=w;c.style.setProperty('aspect-ratio',MAP[0].length+'/9','important')}
 d0()};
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
