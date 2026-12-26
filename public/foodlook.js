// หน้าตาวัตถุดิบ: ดิบ = ไอคอนเต็มชิ้น · หั่นแล้ว = แยกเป็นชิ้น วงฟ้า · สุกแล้ว = อยู่ในกระทะ สีเกรียม มีควัน วงส้ม
(()=>{
const raw=food;
const line=(col,w,...p)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()};
const badge=(x,y,col,knife)=>{o(x,y,5.5,5.5,'#fff');o(x,y,4.5,4.5,col);if(knife)line('#fff',1.6,[x-2.2,y+2.2],[x+2.4,y-2.4]);else line('#fff',1.6,[x-2.5,y],[x-.7,y+2],[x+2.6,y-2])};
food=(a,x,y)=>{
 const cut=a[0]==='c'&&CHOP.includes(a.slice(1)),done=Object.values(COOK).includes(a);
 if(!cut&&!done)return raw(a,x,y);
 const f=FX[a];
 if(cut){o(x,y,13,13,'#2496b8');o(x,y,11,11,'#e8fbff');
  if(f)[-1,0,1].forEach(i=>{g.save();g.beginPath();g.rect(x-9+(i+1)*6+i*2.2,y-11,5.4,22);g.clip();emo(f[0],x+i*2.2,y+1+Math.abs(i)*1.5,15);g.restore()});
  else raw(a,x,y)}
 else{r(x+9,y-2,8,4,'#2b2b30',2);o(x,y,13,13,'#e8661b');o(x,y,11,11,'#33343a');
  g.save();g.filter='sepia(.8) saturate(2.2) brightness(.82)';if(f)emo(f[0],x,y+1,15);else raw(a,x,y);g.restore();
  if(f){line('#4a2208cc',1.5,[x-6,y],[x,y-5]);line('#4a2208cc',1.5,[x-1,y+5],[x+6,y-1])}
  [-4,3].forEach(d=>line('#fffc',1.4,[x+d,y-10],[x+d-2,y-13],[x+d,y-16]))}
 badge(x+9,y+8,cut?'#1f7a8c':'#e8661b',cut)};
draw();
})();
