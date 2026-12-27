// LL: นักดาบคาตานะ สไปรต์จากไฟล์ LL (LPC) เครดิตอยู่ใน ll/credits.txt
(()=>{
const L=M.length,col='#ffc061';
M.push(['LL','สายฟ้า',580,218,13,['คลื่นคาตานะ',4],['ก้าวฟันสายฟ้า',6],['พายุพันดาบ',16],col]);
M[L].aim=[[380,30],[230,90],[320,190]];
AWAKE.push(['จันทร์เสี้ยวผ่าฟ้า','เงาดาบคู่','หนึ่งดาบพิฆาต']);
// ทิศในเกม (0=ขวา วนตามเข็ม) -> แถวในชีต (ขึ้น ซ้าย ลง ขวา)
const ROW=[3,3,2,1,1,1,0,3];
let F=null;
const cv=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c};
// ภาพย่อ 48x48 สำหรับเงาตามตัวตอนพุ่ง
const small=Array.from({length:8},()=>cv(48));SPRITES[L]=small;
const load=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='ll/'+n+'.png'});
// ตัดชีตเป็นเฟรม 128x128 และยกขึ้น 8 พิกเซลให้เท้าตรงกับเงา
const slice=(im,size,count)=>[0,1,2,3].map(r=>Array.from({length:count},(_,i)=>{const c=cv(128),o=(128-size)/2;
 c.getContext('2d').drawImage(im,i*size,r*size,size,size,o,o-8,size,size);return c}));
Promise.all(['walk_128','slash_128','spellcast'].map(load)).then(([w,a,p])=>{
 F={walk:slice(w,128,9),slash:slice(a,128,6),spell:slice(p,64,7)};
 small.forEach((c,f)=>c.getContext('2d').drawImage(F.walk[ROW[f]][0],40,37,48,48,0,0,48,48));
 menu()});
const draw1=creature;
creature=s=>{const m=cur(s);if(m.i!=L||!F)return draw1(s);
 // ภาพในเมนูเลือกตัว ย่อให้พอดีกรอบ
 if(s.x==40&&s.y==48){g.drawImage(F.walk[2][0],32,24,64,64,4,4,72,72);return}
 const now=performance.now(),atk=s.atk||0,cast=s.cast||0;
 if(run&&(atk>(s.atk0||0)+.01||cast>(s.cast0||0)+.01)){s.llSet=cast>(s.cast0||0)+.01&&s.castK==2?'spell':'slash';s.llLen=s.llSet=='spell'?800:300;s.llEnd=now+s.llLen}
 s.atk0=atk;s.cast0=cast;
 s.anim=(face,walk)=>{const r=ROW[face];
  if(run&&now<s.llEnd){const a=F[s.llSet][r];return a[Math.max(0,Math.min(a.length-1,Math.floor((1-(s.llEnd-now)/s.llLen)*a.length)))]}
  return F.walk[r][walk?1+Math.floor(now/80)%8:0]};
 try{draw1(s)}finally{s.anim=null}};
const at=(s,m,w,f)=>later.push([w,()=>{if(cur(s)===m)f()}]);
const fx=(x,y,r)=>art.push({x,y,r,life:.35,a:rand(0,3.14),slash:1,col});
function cast(s,m,k){
 const big=m.awake>0,z=big?1.35:1,[tx,ty]=s==me?aim:[me.x,me.y];
 const a=Math.atan2(ty-s.y,tx-s.x),d=Math.min(M[L].aim[k][0],Math.hypot(tx-s.x,ty-s.y)),X=s.x+Math.cos(a)*d,Y=s.y+Math.sin(a)*d;
 const Z=(x,y,r,mul,w)=>zone(s,x,y,r*z,mul,w);
 // Q: คลื่นดาบ
 if(k==0)for(let w=0;w<(big?3:2);w++)at(s,m,w*.16,()=>{bolt(s,a-.08,1.4,'',14*z);bolt(s,a+.08,1.4,'',14*z)});
 // E: พุ่งไปฟัน ทิ้งรอยดาบตามทาง
 if(k==1){const x0=s.x,y0=s.y;m.inv=.5;move(s,X-s.x,Y-s.y);s.px=s.x;s.py=s.y;
  for(let i=1;i<=3;i++){const x=x0+(s.x-x0)*i/3,y=y0+(s.y-y0)*i/3;Z(x,y,70,.9,.1+i*.08);fx(x,y,60)}}
 // R: ฟันรัวที่จุดเล็ง ปิดด้วยระเบิดวงใหญ่
 if(k==2){m.inv=.9;for(let n=0;n<8;n++)at(s,m,n*.1,()=>{const x=X+rand(-100,100),y=Y+rand(-100,100);Z(x,y,70,.5,.05);fx(x,y,70)});
  at(s,m,.95,()=>{Z(X,Y,170,2.8,.1);fx(X,Y,190);shake=.8});
  cut=.7;shake=.5;banner={txt:skillName(m,2),who:'LL',c:col,life:1.1}}
}
const use1=use;
use=(s,k)=>{const m=cur(s);if(m.i!=L)return use1(s,k);
 if(!run||m.stun>0||m.c[k]>0||(window.duel&&s===me&&me.dead))return;
 m.c[k]=M[L][5+k][1]*(m.awake>0?.4:1)*(m.haste2||1);s.cast=k==2?.9:.4;s.castK=k;s.reveal=performance.now()+1500;
 bits.push({x:s.x,y:s.y-55,vx:0,vy:-30,life:.8,c:'#fff',txt:skillName(m,k)});cast(s,m,k)};
const ult1=ultimate;ultimate=(s,m)=>m.i==L?cast(s,m,2):ult1(s,m);
document.querySelector('details').insertAdjacentHTML('beforeend',`<h3>LL (ธาตุสายฟ้า)</h3><p>เลือด 580, ความเร็ว 218<br>Q คลื่นคาตานะ: ปล่อยคลื่นดาบเป็นชุด (4 วิ)<br>E ก้าวฟันสายฟ้า: พุ่งไปตามเป้า ทิ้งรอยดาบตามทาง (6 วิ)<br>R พายุพันดาบ: ฟันรัวที่จุดเล็ง ปิดด้วยระเบิดวงใหญ่ (16 วิ)</p><p><a href="ll/credits.txt" target="_blank">เครดิตภาพ LL (LPC)</a></p>`);
menu();
})();
