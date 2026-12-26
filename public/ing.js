// วัตถุดิบประจำประเทศ: [0]=ต้องหั่น [1]=ต้องต้ม/ทอดบนเตา
const EX=[
[['กะเพรา','🌿'],['เส้นจันท์','🍜'],['พริก','chili|#ff7a5c|#b3160c'],['กุ้ง','shrimp|#ffc2a1|#e8622c']],
[['สาหร่าย','🍙'],['ราเมง','🍥'],['เห็ดหอม','mush|#c99a6b|#5d3a1c'],['เต้าหู้','cube|#fffdf0|#d9cfa3']],
[['มะเขือเทศ','🍅'],['พาสต้า','🍝'],['โหระพา','leaf|#9be15d|#1f7a2a'],['แป้งพิซซ่า','disc|#fff0c2|#d9a85a']],
[['อะโวคาโด','🥑'],['ตอร์ติญา','🌮'],['ข้าวโพด','long|#fff176|#e0a100'],['ถั่วแดง','jar|#d9705a|#6e1f14']],
[['ชีส','🧀'],['มันฝรั่ง','🥔'],['หอมใหญ่','ball|#f3d9ff|#9b59b6'],['ขนมปัง','disc|#ffd58a|#a8621c']],
[['กิมจิ','leaf|#ff9a76|#c0280f'],['ต๊อก','long|#ffffff|#d8cfc0'],['ต้นหอม','long|#b9f27c|#2e7d32'],['โคชูจัง','jar|#ff6b52|#8e0f0f']],
[['ผักกวางตุ้ง','leaf|#d4ffb0|#4a9a3a'],['เกี๊ยว','bun|#fff6dc|#d8ac6a'],['ขิง','ball|#ffe2a8|#b98232'],['บะหมี่','bowl|#ffe98a|#d99a12']],
[['หอมแดง','ball|#ff9ecb|#8e2460'],['แกงกะหรี่','bowl|#ffc44d|#b85c00'],['ผักชี','leaf|#c5f58a|#33691e'],['แป้งนาน','disc|#fff5d6|#c28a45']],
[['แครอท','long|#ffb74d|#d35400'],['บาแกตต์','long|#f7cf82|#9c5f1d'],['เห็ดแชมปิญอง','mush|#fff4e0|#bfa580'],['ครีม','jar|#ffffff|#cfc6b0']],
[['มะนาว','ball|#e4ff7a|#5a9e12'],['เฝอ','bowl|#fffbe8|#cbb98a'],['สะระแหน่','leaf|#8ff0b0|#0f7a4a'],['แผ่นแป้ง','disc|#ffffff|#cfd8dc']]];
const CHOP=['meat','veg','fish'],FX={},ID=['th','jp','it','mx','us','sk','zh','in','fr','vn'];
const ready0=[];
const reg=(id,name,e,ok)=>{FX[id]=[e,ok];N[id]=name;C[id]='#f3d9ad'};
EX.forEach((list,n)=>list.forEach(([name,e],k)=>{const x=ID[n]+'abcd'[k];
 if(k%2){COOK[x]='k'+x;reg(x,name+'ดิบ',e,0);reg('k'+x,name+'สุก',e,1);FPIC['k'+x]=e+'🔥'}
 else{CHOP.push(x);ready0.push('c'+x);reg(x,name,e,0);reg('c'+x,name+'หั่น',e,1);FPIC['c'+x]=e+'🔪'}}));
const ready1=ready;ready=i=>ready0.includes(i)||ready1(i);
const ing=k=>ID[country]+'abcd'[k];
function emo(e,x,y,s){g.font=s+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(e,x,y);g.textBaseline='alphabetic'}
const food1=food;food=(a,x,y)=>{const f=FX[a];if(!f)return food1(a,x,y);if(f[1])o(x,y,11,11,'#fff');emo(f[0],x,y+1,17)};
const labels1=labels;labels=()=>{MAP.forEach((row,j)=>[...row].forEach((t,i)=>{const k='AZGH'.indexOf(t);if(k<0)return;const x=i*32+16,y=j*32;emo(EX[country][k][1],x,y+13,18);
 g.font='700 9px Mali,sans-serif';g.lineWidth=3;g.strokeStyle='#20130c';g.fillStyle='#fff';g.strokeText(EX[country][k][0],x,y+30);g.fillText(EX[country][k][0],x,y+30)}));labels1()};
// เพิ่มช่องวัตถุดิบ 2 ช่องแทนเขียงแถวบน
LEVELS.forEach(l=>{l[2]=[l[2][0].replace('B','A').replace('B','Z'),...l[2].slice(1)]});MAP=LEVELS[level][2];
[['เกาหลี · โซล','#8e5ba6','#24123a',['มินจุน','จีอู','ฮานึล','โซยอน']],['จีน · ปักกิ่ง','#c0392b','#3a0a05',['เหว่ย','เหมย','จุน','หลิง']],
['อินเดีย · ชัยปุระ','#e67e22','#5a2300',['อาร์จุน','ปริยา','ราวี','อนิตา']],['ฝรั่งเศส · ปารีส','#6a89cc','#1e2b55',['ปิแอร์','มารี','หลุยส์','คลอเอ้']],['เวียดนาม · ฮอยอัน','#27ae60','#0b3d22',['มินห์','ลาน','ฮวา','ดุง']]]
.forEach(([n,a,b,who])=>LAND.push({n,c:[a,b],d:'H50L90 55L130 100H170V50Q200 20 230 50V100H280L320 60L360 100',who,food:[]}));
// เมนูใหม่: A=หั่น B=ต้ม/ทอด
const MENUS=[[['ผัดกะเพรา',['cA',M,R]],['กะเพราปลา',['cA',F,R]],['ผัดไทย',['kB',E,V]],['ก๋วยเตี๋ยวเนื้อ',['kB',M,V]],['ผัดซีอิ๊ว',['kB',M,E]],['ข้าวไข่เจียว',[E,R]]],
[['ซูชิโรล',['cA',F,R]],['โอนิกิริ',['cA',R]],['ราเมง',['kB',M,E]],['ราเมงสาหร่าย',['kB','cA',E]],['ปลาย่างเกลือ',[F,V]],['กิวด้ง',[M,R]]],
[['คาเปรเซ่',['cA',V]],['พาสต้ามะเขือเทศ',['kB','cA']],['โบโลเนส',['kB','cA',M]],['พาสต้าปลา',['kB',F]],['คาโบนาร่า',['kB',E,M]],['บิสเตกกา',[M]]],
[['กัวคาโมเล่',['cA',V]],['ทาโก้เนื้อ',['kB',M]],['ทาโก้ปลา',['kB',F,'cA']],['เบอร์ริโต้',['kB',M,R]],['ฮูเอโวส',['kB',E]],['คาร์เน่อาซาดา',[M,'cA']]],
[['ชีสสเต็ก',['cA',M]],['ฟิชแอนด์ชิปส์',[F,'kB']],['สเต็กกับมันฝรั่ง',[M,'kB']],['ชีสออมเล็ต',['cA',E]],['ชีสฟรายส์',['kB','cA']],['ซีซาร์สลัด',[V,E,'cA']]]];
// ตัวย่อ: A,C=หั่น B,D=ต้ม/ทอด m=เนื้อ v=ผัก r=ข้าว f=ปลา e=ไข่
const MORE=['ผัดพริกเนื้อ:Cm ต้มยำกุ้ง:CD ข้าวผัดกุ้ง:Dre กะเพรากุ้ง:ADr ผัดไทยกุ้ง:BDe','เต้าหู้ทอด:D ซุปเห็ด:CD ข้าวหน้าเห็ด:Cr ราเมงเต้าหู้:BD ข้าวปั้นปลา:Afr',
'พิซซ่ามาร์เกริต้า:DAC พิซซ่าเนื้อ:DAm พาสต้าโหระพา:BC บรุสเคตต้า:CA พิซซ่าปลา:DfC','ข้าวโพดย่าง:C ชิลลี่ถั่ว:Dm ทาโก้ข้าวโพด:BCm เบอร์ริโต้ถั่ว:BDr ซัลซ่า:ACv',
'เบอร์เกอร์:Dm ชีสเบอร์เกอร์:DmA ฮอตดอกหอม:DC แซนด์วิชไข่:DeA ซุปหอมชีส:CA',
'กิมจิ:A ข้าวผัดกิมจิ:Are ต๊อกบกกี:BD บิบิมบับ:mrev ต๊อกชีสเผ็ด:BDC ซุปกิมจิ:ACf ข้าวหมูกิมจิ:Amr ต๊อกไข่:Be ปลาซอสเผ็ด:fDC',
'ผัดกวางตุ้ง:A เกี๊ยวซ่า:B เกี๊ยวน้ำ:BA บะหมี่เนื้อ:Dm ปลานึ่งขิง:fC ข้าวผัดจีน:rev บะหมี่เกี๊ยว:BD เนื้อผัดขิง:mCr บะหมี่ผัก:DAv',
'แกงกะหรี่เนื้อ:Bmr แป้งนานเปล่า:D แกงปลา:BfC นานแกง:BD สลัดหอมแดง:AC บิรยานี:mrA แกงผัก:BvA แกงไข่:BeC ข้าวแกงกะหรี่:BrA',
'สลัดแครอท:Av ซุปเห็ดครีม:CD ขนมปังอบ:B สเต็กซอสครีม:mD แซลมอนครีม:fD ออมเล็ตเห็ด:Ce ราตาตูย:Av ครัวซองแฮม:Bm ซุปแครอท:AD',
'เฝอเนื้อ:BmC เฝอปลา:BfA ปอเปี๊ยะสด:DvC ปอเปี๊ยะเนื้อ:DmC ข้าวเนื้อตะไคร้:mrA ยำปลา:fAC ขนมเบื้องญวน:Dev เฝอไข่:Be ข้าวมะนาว:rA'];
const MAT={A:'cA',B:'kB',C:'cC',D:'kD',m:M,v:V,r:R,f:F,e:E};
MORE.forEach((s,n)=>{const base=(MENUS[n]||[]).concat(s.split(' ').map(t=>{const[name,k]=t.split(':');return[name,[...k].map(c=>MAT[c])]}));
 const mix=[];for(let i=0;i<base.length;i++){const j=i%2?base.length-1-(i>>1):i>>1;mix.push(base[j])}LAND[n].food=mix.map(([name,need])=>[name,need.map(i=>i==='cA'?'c'+ID[n]+'a':i==='kB'?'k'+ID[n]+'b':i==='cC'?'c'+ID[n]+'c':i==='kD'?'k'+ID[n]+'d':i)])});
document.head.insertAdjacentHTML('beforeend',`<style>
#top{height:46px;white-space:nowrap;overflow:hidden}
#orders{height:104px;min-height:104px;flex-wrap:nowrap!important;overflow:hidden}#orders>div{min-width:0}
#orders>div *{white-space:nowrap}#orders>div{overflow:hidden;text-overflow:ellipsis}#orders .say{overflow:hidden;text-overflow:ellipsis}
#msg{height:70px;overflow-y:auto}
.pad .a button{height:56px;min-height:56px;overflow:hidden}#use{font-size:13px!important}
</style>`);
orders=[];add();draw();
