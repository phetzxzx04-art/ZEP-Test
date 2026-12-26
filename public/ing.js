// วัตถุดิบประจำประเทศ: [0]=ต้องหั่น [1]=ต้องต้ม/ทอดบนเตา
const EX=[[['กะเพรา','🌿'],['เส้นจันท์','🍜']],[['สาหร่าย','🍙'],['ราเมง','🍥']],[['มะเขือเทศ','🍅'],['พาสต้า','🍝']],[['อะโวคาโด','🥑'],['ตอร์ติญา','🌮']],[['ชีส','🧀'],['มันฝรั่ง','🥔']]];
const CHOP=['meat','veg','fish'],FX={},ID=['th','jp','it','mx','us'];
const ready0=[];
EX.forEach(([a,b],n)=>{const x=ID[n]+'a',y=ID[n]+'b';CHOP.push(x);COOK[y]='k'+y;ready0.push('c'+x);
 [[x,a[0],a[1],0],['c'+x,a[0]+'หั่น',a[1],1],[y,b[0]+'ดิบ',b[1],0],['k'+y,b[0]+'สุก',b[1],1]].forEach(([id,name,e,ok])=>{FX[id]=[e,ok];N[id]=name;C[id]='#f3d9ad'});
 FPIC['c'+x]=a[1]+'🔪';FPIC['k'+y]=b[1]+'🔥'});
const ready1=ready;ready=i=>ready0.includes(i)||ready1(i);
const ing=k=>ID[country]+'ab'[k];
function emo(e,x,y,s){g.font=s+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(e,x,y);g.textBaseline='alphabetic'}
const food1=food;food=(a,x,y)=>{const f=FX[a];if(!f)return food1(a,x,y);if(f[1])o(x,y,11,11,'#fff');emo(f[0],x,y+1,17)};
const labels1=labels;labels=()=>{MAP.forEach((row,j)=>[...row].forEach((t,i)=>{const k='AZ'.indexOf(t);if(k<0)return;const x=i*32+16,y=j*32;emo(EX[country][k][1],x,y+13,18);
 g.font='700 9px Mali,sans-serif';g.lineWidth=3;g.strokeStyle='#20130c';g.fillStyle='#fff';g.strokeText(EX[country][k][0],x,y+30);g.fillText(EX[country][k][0],x,y+30)}));labels1()};
// เพิ่มช่องวัตถุดิบ 2 ช่องแทนเขียงแถวบน
LEVELS.forEach(l=>{l[2]=[l[2][0].replace('B','A').replace('B','Z'),...l[2].slice(1)]});MAP=LEVELS[level][2];
// เมนูใหม่: A=หั่น B=ต้ม/ทอด
[[['ผัดกะเพรา',['cA',M,R]],['กะเพราปลา',['cA',F,R]],['ผัดไทย',['kB',E,V]],['ก๋วยเตี๋ยวเนื้อ',['kB',M,V]],['ผัดซีอิ๊ว',['kB',M,E]],['ข้าวไข่เจียว',[E,R]]],
[['ซูชิโรล',['cA',F,R]],['โอนิกิริ',['cA',R]],['ราเมง',['kB',M,E]],['ราเมงสาหร่าย',['kB','cA',E]],['ปลาย่างเกลือ',[F,V]],['กิวด้ง',[M,R]]],
[['คาเปรเซ่',['cA',V]],['พาสต้ามะเขือเทศ',['kB','cA']],['โบโลเนส',['kB','cA',M]],['พาสต้าปลา',['kB',F]],['คาโบนาร่า',['kB',E,M]],['บิสเตกกา',[M]]],
[['กัวคาโมเล่',['cA',V]],['ทาโก้เนื้อ',['kB',M]],['ทาโก้ปลา',['kB',F,'cA']],['เบอร์ริโต้',['kB',M,R]],['ฮูเอโวส',['kB',E]],['คาร์เน่อาซาดา',[M,'cA']]],
[['ชีสสเต็ก',['cA',M]],['ฟิชแอนด์ชิปส์',[F,'kB']],['สเต็กกับมันฝรั่ง',[M,'kB']],['ชีสออมเล็ต',['cA',E]],['ชีสฟรายส์',['kB','cA']],['ซีซาร์สลัด',[V,E,'cA']]]]
.forEach((list,n)=>LAND[n].food=list.map(([name,need])=>[name,need.map(i=>i==='cA'?'c'+ID[n]+'a':i==='kB'?'k'+ID[n]+'b':i)]));
document.head.insertAdjacentHTML('beforeend',`<style>
#top{height:46px;white-space:nowrap;overflow:hidden}
#orders{height:104px;min-height:104px;flex-wrap:nowrap!important;overflow:hidden}#orders>div{min-width:0}
#orders>div *{white-space:nowrap}#orders>div{overflow:hidden;text-overflow:ellipsis}#orders .say{overflow:hidden;text-overflow:ellipsis}
#msg{height:70px;overflow-y:auto}
.pad .a button{height:56px;min-height:56px;overflow:hidden}#use{font-size:13px!important}
</style>`);
orders=[];add();draw();
