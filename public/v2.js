// ด่าน เมนู สมดุล และหน้าตาใหม่
const NEWL=[
['ครัวกว้าง','เดินสะดวก 5 เมนู',['##F#E##B#B###','M...........B','V...........#','R...........B','###..===..###','S...........W','S...........K','P...........T','#X##S##S###K#']],
['ครัวสองฝั่ง','ส่งของข้ามเคาน์เตอร์ 9 เมนู',['##F#E##B#B###','M...........B','V...........#','R...........B','======.======','S...........W','S...........K','P...........T','#X##S##S###K#']],
['ครัวประตูกล','ประตูเปิดปิดเอง 12 เมนู',['##F#E##B#B###','M...........B','V...........#','R...........B','##D##===##D##','S...........W','S...........K','P...........T','#X##S##S###K#']]];
LEVELS.splice(0,3,...NEWL.map(([n,,m])=>[n,0,m]));
MENU.splice(0,MENU.length,...[['สลัด',['cveg']],['สเต็ก',['kmeat']],['ไข่ดาว',['kegg']],['ข้าวหน้าเนื้อ',['kmeat','krice']],['ข้าวไข่ดาว',['kegg','krice']],
['ปลาย่างสลัด',['cveg','kfish']],['ข้าวหน้าปลา',['kfish','krice']],['สเต็กไข่',['kegg','kmeat']],['สลัดไข่',['cveg','kegg']],
['ชุดใหญ่',['cveg','kegg','kmeat']],['ข้าวทะเล',['kegg','kfish','krice']],['มหาเฮง',['cveg','kfish','kmeat','krice']]]);
UP.splice(0,1);
const MAXO=()=>players>2?4:3;
add=()=>{const pool=[5,9,12][level],m=MENU[Math.random()*pool|0],t=45+m[1].length*30+(players<2?20:0)+SV.calm*12;orders.push({n:m[0],need:m[1],t,max:t})};
const start1=start;start=()=>{start1();MAP=LEVELS[level][2];GAP=players>2?14:players>1?20:28;reset();left=210;clean=3+players;tut=false;say(NEWL[level][0]+' · เสิร์ฟให้ได้เงินมากที่สุด');draw()};
$('c').width=1248;MAP=LEVELS[0][2];
const LB={M:'เนื้อ',V:'ผัก',R:'ข้าว',F:'ปลา',E:'ไข่',B:'เขียง',S:'เตา',P:'จาน',W:'เสิร์ฟ',K:'ล้าง',T:'ขยะ',X:'ดับไฟ'};
labels=()=>{g.font='700 9px Mali,sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#20130c';g.fillStyle='#fff';
MAP.forEach((row,j)=>[...row].forEach((t,i)=>{if(!LB[t])return;const s=t==='P'?'จาน×'+clean:LB[t],x=i*32+16,y=j*32+30;g.strokeText(s,x,y);g.fillText(s,x,y)}))}
document.head.insertAdjacentHTML('beforeend',`<style>
html body{background:radial-gradient(ellipse at top,#4a0a0a,#120303 55%,#050505)!important}
#cu{display:none}main{align-items:stretch!important}#top{order:-2}
html body main,html body.pc main{display:flex;flex-direction:column;gap:10px;width:min(96vw,980px);max-width:none;background:#ffffff08;border:1px solid #ffffff1a;border-radius:24px;padding:14px;box-shadow:0 20px 60px #000a}
html body.touch main{width:100%;padding:8px}
main .box,#orders>div{margin:0;background:#1d0b0b;border:1px solid #ffffff1f;border-radius:14px;box-shadow:none;color:#fbeaea}
#top{padding:10px 18px;font-size:17px;background:linear-gradient(90deg,#360000,#1d0b0b)!important}
#c{border:0;border-radius:16px;box-shadow:0 0 0 3px #7a1515}
#orders{min-height:68px;order:-1}#orders>div{font-size:15px;border-top:4px solid #ff4d4d;max-width:240px}
#msg{text-align:center;font-size:14px}
#lobby{flex-wrap:wrap}#levels{display:flex;gap:8px;width:100%}#levels button{flex:1;padding:10px;font-size:15px}#levels small{display:block;font-size:11px;opacity:.75}
#levels button.on{background:#d62828!important;border-color:#fff}
.pc .pad,.pad{padding:0;gap:10px}.pc .a{display:flex;flex-wrap:wrap;width:100%;gap:10px;align-items:center}.pc .a button{flex:1}
button,.d button,.a button{border-radius:12px!important;background:#8f1616!important;border:1px solid #ffffff2b!important;box-shadow:0 3px 0 #2a0000!important}
#up::before{display:none}
#menu{backdrop-filter:blur(6px)}#menu .box{border-radius:24px;background:#1a0808;border:1px solid #ffffff26}
</style>`);
