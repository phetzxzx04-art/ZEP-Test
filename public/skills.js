(()=>{
let aiming=null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// จุดเป้าหมาย จำกัดระยะจากตัวผู้ใช้
function point(s,max){const[tx,ty]=s===me?[scr[0]+cam[0],scr[1]+cam[1]]:[me.x,me.y],a=Math.atan2(ty-s.y,tx-s.x),d=Math.min(max,Math.hypot(tx-s.x,ty-s.y));return{x:s.x+Math.cos(a)*d,y:s.y+Math.sin(a)*d,a}}
function jump(s,p){move(s,p.x-s.x,p.y-s.y);s.px=s.x;s.py=s.y}
function cast(s,m,k,big){
 const z=big?1.35:1,at=(w,f)=>later.push([w,()=>{if(cur(s)===m)f()}]);
 if(m.i==0){
  if(k==0){const p=point(s,400);for(let i=-1;i<=1;i++){bolt(s,p.a+i*.22,1.4*z,'',16*z)}}
  if(k==1){const p=point(s,200*z);jump(s,p);m.inv=.35;zone(s,p.x,p.y,80*z,2,.1)}
  if(k==2){const p=point(s,350);jump(s,p);m.inv=1;
   for(let n=0;n<7;n++)at(n*.1,()=>{const x=p.x+rand(-90,90),y=p.y+rand(-90,90);art.push({x,y,life:.3,a:rand(0,3.14),slash:1,col:'#7ff5e6'});zone(s,x,y,70*z,.5,.05)});
   at(.8,()=>zone(s,p.x,p.y,170*z,2.5,.1))}
 }else{
  if(k==0){art.push({x:s.x,y:s.y,r:170,life:.4,a:0,col:'#8dff5a'});shake=.3;strike(s,170*z,2.8,90,'drain')}
  if(k==1){const p=point(s,260),x=s.x,y=s.y;zone(s,x,y,80,1.5,.4);jump(s,p);m.inv=.5;strike(s,130*z,2,40,'drain')}
  if(k==2){const p=point(s,380);for(let n=0;n<5;n++)at(n*.35,()=>zone(s,p.x,p.y,(100+n*20)*z,n==4?2.5:.8,.3))}
 }
}
ultimate=(s,m)=>cast(s,m,2,false);
const use0=use;
use=(s,k)=>{const m=cur(s);
 if(!run||m.stun>0||m.c[k]>0||(window.duel&&s===me&&me.dead))return;
 if(m.awake>0&&k==0)return use0(s,k);
 m.c[k]=M[m.i][5+k][1]*(m.awake>0?.4:1)*(m.haste2||1);s.cast=k==2?.9:.4;s.castK=k;s.reveal=performance.now()+1500;
 bits.push({x:s.x,y:s.y-55,vx:0,vy:-30,life:.8,c:'#fff',txt:skillName(m,k)});
 cast(s,m,k,m.awake>0)};
// กดค้างเพื่อเล็ง ปล่อยเพื่อใช้
const KEY={KeyQ:0,KeyE:1,KeyR:2},release=k=>{if(aiming===k){aiming=null;if(run&&!$('#game').hidden)use(me,k)}};
addEventListener('keydown',e=>{if(e.code in KEY&&!$('#game').hidden){e.preventDefault();e.stopImmediatePropagation();aiming=KEY[e.code]}},true);
addEventListener('keyup',e=>{if(e.code in KEY){e.stopImmediatePropagation();release(KEY[e.code])}},true);
addEventListener('blur',()=>aiming=null);
let start0=null;
const pad=$('#pad'),idx=e=>['q','e','r'].indexOf(e.target.dataset?.a);
pad.addEventListener('pointerdown',e=>{const k=idx(e);if(k<0)return;e.preventDefault();e.stopPropagation();e.target.setPointerCapture(e.pointerId);aiming=k;start0=[e.clientX,e.clientY];
 const q=foe;scr=[q.x-cam[0],q.y-cam[1]]},true);
pad.addEventListener('pointermove',e=>{if(idx(e)<0||aiming===null||!start0)return;const dx=e.clientX-start0[0],dy=e.clientY-start0[1];if(Math.hypot(dx,dy)>10)scr=[me.x-cam[0]+dx*4,me.y-cam[1]+dy*4]},true);
pad.addEventListener('pointerup',e=>{const k=idx(e);if(k>=0){e.stopPropagation();release(k)}},true);
pad.addEventListener('pointercancel',()=>aiming=null,true);
function ring(x,y,r){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
const bushes0=drawBushes;
drawBushes=()=>{bushes0();if(aiming===null||!run)return;const m=cur(me),k=aiming;
 g.save();g.lineWidth=3;g.strokeStyle=m.c[k]>0?'#888':'#fff';g.fillStyle=m.c[k]>0?'#8883':'#ff3b3b44';g.setLineDash([10,6]);
 if(M[m.i].aim){const[d,r]=M[m.i].aim[k],p=point(me,d);if(d){g.beginPath();g.moveTo(me.x,me.y);g.lineTo(p.x,p.y);g.stroke()}ring(p.x,p.y,r)}
 else if(m.i==0&&k==0){const p=point(me,400);for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(me.x,me.y);g.lineTo(me.x+Math.cos(p.a+i*.22)*420,me.y+Math.sin(p.a+i*.22)*420);g.stroke()}}
 else if(m.i==1&&k==0)ring(me.x,me.y,170);
 else{const p=point(me,m.i?(k==1?260:380):(k==1?200:350));g.beginPath();g.moveTo(me.x,me.y);g.lineTo(p.x,p.y);g.stroke();ring(p.x,p.y,m.i?(k==1?130:180):(k==1?80:170))}
 g.restore()};
// แมพเล็ก: แสดงเพื่อนทุกคน
const mini0=minimap;
minimap=()=>{mini0();const D=window.duel;if(!D)return;g.save();g.textAlign='center';g.font='600 11px Mitr,sans-serif';
 Object.values(D.p).forEach((q,i)=>{if(q.dead)return;const x=639+q.x/W*150,y=77+q.y/H*104;dot(x,y,5,['#ff3b3b','#ffd93d','#4ab8ff'][i%3]);g.fillStyle='#fff';g.fillText('เพื่อน'+(i+1),x,y-7)});g.restore()};
})();
