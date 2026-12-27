// ตัวละครใหม่ 3 ตัว: ข้อมูล สไปรต์ สกิล และท่าร่าย
(()=>{
const N=M.length;
// ชื่อ ธาตุ เลือด เร็ว ดาเมจ Q E R สี
M.push(['ซากุระเพลิง','ไฟ',560,220,12,['กลีบเพลิงพัดพา',4],['ระบำรอยไฟ',6],['ซากุระบานสะพรั่ง',16],'#ff8fb1'],
['ราชินีอัสนี','สายฟ้า',540,210,13,['อสนีบาตเรียงแถว',5],['วาบสายฟ้า',7],['มงกุฎพายุ',17],'#ffe45c'],
['ภูตพฤกษา','ใบไม้',660,190,11,['เมล็ดล่าเหยื่อ',5],['อ้อมกอดป่า',10],['วงเถาวัลย์รัดฟ้า',16],'#8ff0a4']);
// ระยะเส้นเล็ง, รัศมีวง
[[[380,40],[220,70],[0,230]],[[420,75],[280,100],[350,190]],[[380,40],[0,110],[350,200]]].forEach((a,i)=>M[N+i].aim=a);
AWAKE.push(['พายุกลีบโลกันตร์','ระบำหงส์เพลิง','ซากุระนรกอเวจี'],['อัสนีพิพากษา','ร่างแสงอัสนี','บัลลังก์ฟ้าถล่ม'],['ฝูงเมล็ดกินวิญญาณ','พรแห่งพงไพร','พฤกษาโลกตื่น']);
// สไปรต์พิกเซล 48x48 แปดทิศ
const LOOK=[['#ff8fb1','#c94f7c','#d8323c','#ffe3ec'],['#f7f0ff','#b9a5e8','#4a2d8f','#ffe45c'],['#7fe08a','#3f9e62','#2f6b4c','#fff3b0']];
LOOK.forEach(([hair,shade,dress,acc],n)=>SPRITES.push([0,1,2,3,4,5,6,7].map(f=>{
 const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),a=f*Math.PI/4,dx=Math.round(Math.cos(a)*3),back=Math.sin(a)<-.5;
 const R=(col,px,py,w,h)=>{x.fillStyle='#241428';x.fillRect(px-1,py-1,w+2,h+2);x.fillStyle=col;x.fillRect(px,py,w,h)};
 const F=(col,px,py,w,h)=>{x.fillStyle=col;x.fillRect(px,py,w,h)};
 if(n==0){R(shade,8-dx,14,6,22);R(shade,34-dx,14,6,22)}
 if(n==1)R(shade,13,16,22,22);
 if(n==2){R('#c8f7d0',5,24,9,7);R('#c8f7d0',34,24,9,7)}
 R('#3a2436',19,39,4,5);R('#3a2436',26,39,4,5);
 R(dress,17,29,14,9);R(dress,14,36,20,4);F(acc,17,33,14,2);F(acc,14,39,20,1);
 R('#ffd9c2',13,31,3,5);R('#ffd9c2',32,31,3,5);
 R('#ffd9c2',14,13,20,15);R(hair,13,9,22,8);F(shade,13,16,22,1);F('#fff8',17,11,8,2);
 if(back){R(hair,13,13,22,16);F(shade,23,14,2,15)}
 else{F(hair,14,16,4,9);F(hair,30,16,4,9);F(hair,20+dx,16,5,3);
  for(const e of[19,26]){F('#241428',e+dx,20,3,5);F(dress,e+dx,23,3,2);F('#fff',e+dx,20,1,2)}
  F('#ff9aa8',16+dx,25,3,1);F('#ff9aa8',29+dx,25,3,1)}
 if(n==0){F(acc,31,8,3,9);F(acc,28,11,9,3);F('#ffd23f',31,11,3,3)}
 if(n==1){R(acc,16,6,16,3);R(acc,16,2,3,4);R(acc,23,1,3,5);R(acc,29,2,3,4);F('#5ee6ff',23,6,3,2)}
 if(n==2){R('#2f8f52',22,4,3,6);R('#8ff0a4',15,3,7,4);R('#8ff0a4',25,2,8,4);F(acc,12,12,4,4)}
 return c})));
const at=(s,m,w,f)=>later.push([w,()=>{if(cur(s)===m)f()}]);
const fx=(x,y,r,col,life=.35)=>art.push({x,y,r,life,a:rand(0,3.14),slash:1,col});
function cast(s,m,k){
 const n=m.i-N,big=m.awake>0,z=big?1.35:1,col=M[m.i][8],o=s==me?foe:me,[tx,ty]=s==me?aim:[me.x,me.y];
 const ang=Math.atan2(ty-s.y,tx-s.x),d=Math.min(M[m.i].aim[k][0],Math.hypot(tx-s.x,ty-s.y)),X=s.x+Math.cos(ang)*d,Y=s.y+Math.sin(ang)*d;
 const shot=(a,mul,r,home)=>{bolt(s,a,mul,'',r);if(home){const q=shots[shots.length-1];q.home=home;q.vx*=.7;q.vy*=.7}};
 const Z=(x,y,r,mul,w=.3)=>zone(s,x,y,r*z,mul,w);
 const go=(x,y)=>{move(s,x-s.x,y-s.y);s.px=s.x;s.py=s.y};
 if(n==0){
  if(k==0)for(let w=0;w<(big?3:1);w++)at(s,m,w*.18,()=>{for(let i=-2;i<=2;i++)shot(ang+i*.17,.9,11)});
  if(k==1){const x0=s.x,y0=s.y;m.inv=.5;go(X,Y);for(let i=0;i<5;i++){const x=x0+(s.x-x0)*i/4,y=y0+(s.y-y0)*i/4;Z(x,y,65,.8,.25+i*.1);fx(x,y,60,col)}}
  if(k==2){m.inv=.8;for(let w=0;w<3;w++)at(s,m,w*.4,()=>{const c=6+w*3;for(let i=0;i<c;i++){const a=i*6.283/c+w*.3;Z(s.x+Math.cos(a)*(80+w*70),s.y+Math.sin(a)*(80+w*70),55,1.1,.2)}fx(s.x,s.y,110+w*70,col)})}
 }else if(n==1){
  if(k==0)for(let i=1;i<=5;i++)Z(s.x+Math.cos(ang)*i*84,s.y+Math.sin(ang)*i*84,big?75:55,1.2,.15+i*.1);
  if(k==1){const x0=s.x,y0=s.y;m.inv=.6;m.haste=2;go(X,Y);Z(x0,y0,90,1.3,.35);Z(s.x,s.y,100,1.6,.15);fx(s.x,s.y,100,col)}
  if(k==2){for(let i=0;i<14;i++)at(s,m,i*.12,()=>{const x=i%4?X+rand(-170,170):o.x,y=i%4?Y+rand(-170,170):o.y;Z(x,y,70,.9,.3);fx(x,y-50,80,col,.2)})}
 }else{
  if(k==0){const c=big?7:3;for(let i=0;i<c;i++)shot(ang+(i-(c-1)/2)*.7,1.1,11,2.5)}
  if(k==1){m.hp=Math.min(m.max,m.hp+m.max*(big?.3:.18));m.sh=big?5:3;Z(s.x,s.y,110,1,.4);fx(s.x,s.y,110,col,.6);hud()}
  if(k==2){for(let w=0;w<3;w++)at(s,m,w*.45,()=>{const r=190-w*70;for(let i=0;i<8;i++){const a=i*.785+w*.4;Z(X+Math.cos(a)*r,Y+Math.sin(a)*r,45,.8,.35)}});at(s,m,1.4,()=>{Z(X,Y,130,3,.3);fx(X,Y,160,col,.6)})}
 }
 if(k==2){cut=.7;shake=.5;banner={txt:skillName(m,k),who:M[m.i][0],c:col,life:1.1}}
}
const use1=use;
use=(s,k)=>{const m=cur(s);if(m.i<N)return use1(s,k);
 if(!run||m.stun>0||m.c[k]>0||(window.duel&&s===me&&me.dead))return;
 m.c[k]=M[m.i][5+k][1]*(m.awake>0?.4:1)*(m.haste2||1);s.cast=k==2?.9:.4;s.castK=k;s.reveal=performance.now()+1500;
 bits.push({x:s.x,y:s.y-55,vx:0,vy:-30,life:.8,c:'#fff',txt:skillName(m,k)});cast(s,m,k)};
const ult1=ultimate;
ultimate=(s,m)=>m.i<N?ult1(s,m):cast(s,m,2);
// ท่าร่ายสกิลเฉพาะตัว + วงเวทใต้เท้า
const draw1=creature;
creature=s=>{const m=cur(s),n=m.i-N,c=s.cast||0;
 if(n<0||n>2||c<=0||!run)return draw1(s);
 const t=1-Math.min(1,c/(s.castK==2?.9:.4)),up=Math.sin(t*Math.PI),col=M[m.i][8];
 g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;
 for(let i=0;i<8;i++){const a=i*.785+t*5,r=30+up*(s.castK==2?38:16),x=s.x+Math.cos(a)*r,y=s.y+18+Math.sin(a)*r*.4;
  g.beginPath();
  if(n==0)g.ellipse(x,y-up*20,7,3.5,a*2,0,7);
  else if(n==1){g.moveTo(x,y);g.lineTo(x+6,y-14*up);g.lineTo(x-2,y-18*up);g.lineTo(x+4,y-34*up);g.stroke();continue}
  else{g.moveTo(x,y);g.quadraticCurveTo(x+12,y-22*up,x,y-34*up);g.stroke();g.beginPath();g.ellipse(x,y-34*up,6,3,a,0,7)}
  g.fill()}
 g.translate(s.x,s.y);
 if(n==0)g.scale(Math.cos(t*12.566)||.1,1); // หมุนตัวระบำ
 if(n==1){g.translate(0,-22*up);g.scale(1-up*.12,1+up*.15)} // ลอยตัว
 if(n==2){g.rotate(Math.sin(t*9.42)*.22);g.scale(1+up*.12,1+up*.12)} // โยกตัวร่ายมนตร์
 g.translate(-s.x,-s.y);draw1(s);g.restore()};
document.querySelector('details').insertAdjacentHTML('beforeend',M.slice(N).map(c=>`<h3>${c[0]} (ธาตุ${c[1]})</h3><p>เลือด ${c[2]}, ความเร็ว ${c[3]}<br>${[5,6,7].map((j,i)=>'QER'[i]+' '+c[j][0]+' ('+c[j][1]+' วิ)').join('<br>')}</p>`).join(''));
pick=[0,1,2];menu();
})();
