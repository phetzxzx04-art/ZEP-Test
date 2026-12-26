// วัตถุดิบ: ดิบ = รูปเต็มชิ้น · หั่น/สุก = เปลี่ยนรูปทรงไปเลย ไม่มีวงหรือป้าย
(()=>{
const raw=food;
// รูปทรง:สี ของวัตถุดิบประจำประเทศ (หั่น)
const CUT={tha:'leaf:#4caf50',thc:'coin:#e53935',jpa:'leaf:#1f5e3a',jpc:'slice:#b98a5c',ita:'ring:#ef4b3a',itc:'leaf:#6abf3f',mxa:'wedge:#b9d34a',mxc:'cube:#ffd42a',usa:'cube:#ffc21a',usc:'ring:#b06ac9',
ska:'leaf:#f0562e',skc:'coin:#7ccf4a',zha:'leaf:#8fd46a',zhc:'slice:#e8c27a',ina:'ring:#d94f92',inc:'leaf:#8bc34a',fra:'coin:#ff8c1a',frc:'slice:#eadcc0',vna:'wedge:#a8e03a',vnc:'leaf:#3fc98a',
// (สุก)
thb:'noodle:#f0a43c',thd:'shrimp:#ff6f2c',jpb:'noodle:#f6d26b',jpd:'fried:#e9a93c',itb:'noodle:#ffcc3d',itd:'flat:#e8b45a',mxb:'flat:#e3a84e',mxd:'beans:#8e3222',usb:'fries:#ffbe2e',usd:'toast:#c9822e',
skb:'sticks:#e8452a',skd:'sauce:#b3170f',zhb:'dumpling:#e8a84a',zhd:'noodle:#e59a22',inb:'sauce:#d98a00',ind:'flat:#d99b48',frb:'toast:#d99234',frd:'sauce:#f1dfae',vnb:'noodle:#f3e6bd',vnd:'flat:#efdcae'};
const INK='#3a1c0a';
const shape=(w,h,x,y,col,q,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);r(-w/2-1,-h/2-1,w+2,h+2,INK,q+1);r(-w/2,-h/2,w,h,col,q);r(-w/2+1,-h/2+1,w-2,1.3,'#fff7',1);g.restore()};
const dot=(x,y,a,b,col)=>{o(x,y,a+1,b+1,INK);o(x,y,a,b,col)};
const line=(col,w,d)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d))};
const DRAW={
leaf:(c)=>[[-6,-3,.6],[2,-5,-.5],[7,0,.9],[-3,3,-.8],[4,5,.3],[-7,5,.2]].forEach(([a,b,t])=>shape(8,3,a,b,c,1.5,t)),
coin:(c)=>[[-6,-3],[2,-5],[6,2],[-3,4]].forEach(([a,b])=>{dot(a,b,4.5,3.5,c);o(a,b,2,1.5,'#ffffffaa')}),
ring:(c)=>[[-4,-3],[4,0],[-2,5]].forEach(([a,b])=>{line(INK,4.6,`M${a-5} ${b}a5 3.5 0 1 0 10 0a5 3.5 0 1 0-10 0`);line(c,2.6,`M${a-5} ${b}a5 3.5 0 1 0 10 0a5 3.5 0 1 0-10 0`)}),
wedge:(c)=>[-7,0,7].forEach((a,i)=>{const p=new Path2D(`M${a-4} ${5-i%2*3}Q${a} ${-11-i%2*3} ${a+4} ${5-i%2*3}Z`);g.fillStyle=c;g.fill(p);g.strokeStyle=INK;g.lineWidth=1;g.stroke(p)}),
slice:(c)=>[-6,0,6].forEach((a,i)=>{const y=i%2*4-1;shape(3,7,a,y+3,c,1);dot(a,y-1,4,3,c)}),
cube:(c)=>[[-5,-3,.3],[4,-4,-.2],[0,3,.5],[-7,4,-.4],[7,3,.1]].forEach(([a,b,t])=>shape(5.5,5.5,a,b,c,1,t)),
noodle:(c)=>[-6,-2,2,6].forEach(b=>{const d=`M-11 ${b}q3-5 6 0t6 0t6 0t4-1`;line(INK,4,d);line(c,2.4,d)}),
shrimp:(c)=>[[-5,-3],[4,4]].forEach(([a,b])=>{const d=`M${a+5} ${b+2}C${a+5} ${b-7} ${a-7} ${b-6} ${a-5} ${b+3}`;line(INK,6.5,d);line(c,4.5,d);line('#ffd9b0',1,`M${a} ${b-4}l0 3M${a+4} ${b-2}l-3 2`);dot(a-5,b+5,1.5,2,'#c93b12')}),
fried:(c)=>[[-5,-3],[5,-1],[-1,5]].forEach(([a,b])=>{shape(9,8,a,b,c,2);line('#8a4a12',1.3,`M${a-3} ${b+2}l5-5`)}),
flat:(c)=>{[4,0,-4].forEach(b=>dot(0,b,11,4.5,c));[[-5,-5],[3,-3],[5,-6],[-1,-2]].forEach(([a,b])=>o(a,b,1.8,1,'#7a3a10'))},
beans:(c)=>[[-6,-1],[0,-4],[6,-1],[-4,4],[3,4],[0,0]].forEach(([a,b])=>{dot(a,b,3.5,2.6,c);o(a-1,b-1,1,.7,'#fff8')}),
fries:(c)=>[-.5,-.25,0,.28,.55].forEach((t,i)=>shape(3.5,15,(i-2)*3.6,i%2*2-1,c,1,t)),
toast:(c)=>[-6,1,7].forEach((a,i)=>{shape(7,13,a,i%2*2-1,c,3,.2);shape(4,9,a,i%2*2-1,'#ffe3a3',2,.2)}),
sticks:(c)=>[[-2,-4,.2],[1,1,-.15],[-1,6,.1]].forEach(([a,b,t])=>shape(18,4.5,a,b,c,2.2,t)),
sauce:(c)=>{const p=new Path2D('M-11 2C-13-7-3-5 0-9C5-6 13-6 10 1C14 8 3 10-2 8C-7 11-12 7-11 2Z');g.fillStyle=c;g.fill(p);g.strokeStyle=INK;g.lineWidth=1.2;g.stroke(p);[[-4,0,2.5],[3,-3,1.8],[4,3,2]].forEach(([a,b,s])=>o(a,b,s,s*.8,'#fff6'))},
dumpling:(c)=>[[-4,-2],[5,5]].forEach(([a,b])=>{const p=new Path2D(`M${a-8} ${b+3}Q${a} ${b-12} ${a+8} ${b+3}Q${a} ${b+7} ${a-8} ${b+3}Z`);g.fillStyle=c;g.fill(p);g.strokeStyle=INK;g.lineWidth=1.2;g.stroke(p);line('#8a4a12',1,`M${a-4} ${b-2}l1 2M${a} ${b-4}v2.5M${a+4} ${b-2}l-1 2`)}),
// วัตถุดิบพื้นฐาน
cfish:()=>[-6,1,8].forEach((a,i)=>{shape(5.5,12,a-1,i%2*2-1,'#ff9a76',2.5,.35);line('#fff',1,`M${a-3} ${i%2*2-3}l4 2M${a-3} ${i%2*2+2}l3 1.5`)}),
kfish:()=>{shape(20,11,0,0,'#e0a050',4,-.15);shape(20,3,.6,4,'#8a4a1c',1.5,-.15);[-5,0,5].forEach(a=>line('#4a2208',1.6,`M${a-1} -5l3 7`));dot(8,-6,3.5,3,'#ffe259')},
kmeat:()=>[-7,0,7].forEach((a,i)=>{shape(6,13,a,i-1,'#6b3014',2.5,.25);shape(3,8,a,i-1,'#e8707a',1.5,.25)})};
food=(a,x,y)=>{
 const cut=a[0]==='c'&&CHOP.includes(a.slice(1)),done=Object.values(COOK).includes(a);
 let[kind,col]=DRAW[a]?[a]:(cut||done)&&CUT[a.slice(1)]?CUT[a.slice(1)].split(':'):[];
 if(!kind)return raw(a,x,y);
 g.save();g.translate(x,y);g.scale(1.15,1.15);DRAW[kind](col);g.restore()};
draw();
})();
