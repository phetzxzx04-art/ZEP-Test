// ลูกค้าเดินเข้าร้าน: อิงจากออเดอร์ที่ซิงก์อยู่แล้ว ทุกจอจึงเห็นตรงกัน
(()=>{const cv=$('walk'),c=cv.getContext('2d'),live_=new Map();let out=[],last=performance.now();
const hash=s=>[...(s||'ก')].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7);
const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const box=(x,y,w,h,f,r=4)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function person(u,h,now){const n=hash(u.o.w),walk=u.moving,s=walk?Math.sin(now/90)*5:0,x=u.x,y=h-8-(walk?Math.abs(s)*.4:0),kid=u.o.p===5?.8:1;
 c.save();c.translate(x,y);c.scale(kid,kid);
 dot(0,1,13,'#0004');box(-8+s,-12,6,13,'#2b2118');box(2-s,-12,6,13,'#2b2118');
 box(-12,-33,24,24,['#e8604c','#3f8fd6','#4caf50','#d65ab0','#f0a52e','#7e57c2'][n%6],8);
 dot(0,-44,13,['#ffd9b8','#eab08a','#c98d65','#8d5a3b'][(n>>3)%4]);
 c.fillStyle=['#231815','#6b3f22','#d9a441','#a8322a'][(n>>5)%4];c.beginPath();c.arc(0,-46,14,Math.PI,0);c.fill();if(n&1){box(-14,-47,5,16,c.fillStyle);box(9,-47,5,16,c.fillStyle)}
 dot(-5,-43,1.8,'#111');dot(5,-43,1.8,'#111');
 c.strokeStyle='#111';c.lineWidth=1.6;c.beginPath();if(u.mood>1)c.arc(0,-35,4,Math.PI*1.15,Math.PI*1.85);else if(u.mood===1){c.moveTo(-4,-37);c.lineTo(4,-37)}else c.arc(0,-39,4,.2*Math.PI,.8*Math.PI);c.stroke();
 c.restore()}
function bubble(x,y,text){c.font='15px Mali,sans-serif';const w=c.measureText(text).width+14;box(x,y,w,24,'#fff',10);c.fillStyle='#2a0a0a';c.textBaseline='middle';c.textAlign='left';c.fillText(text,x+7,y+13)}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(50,now-last);last=now;
 const W=cv.clientWidth,H=cv.clientHeight,d=devicePixelRatio||1;if(!W)return;
 if(cv.width!==Math.round(W*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);box(0,H-12,W,12,'#0006',0);
 const list=lobby?[]:orders;
 for(const[o,u]of live_)if(!list.includes(o)){live_.delete(o);if(!lobby&&!over){u.mood=o.t>0?0:2;u.say=o.t>0?'😋❤️':'💢';out.push(u)}}
 list.forEach((o,i)=>{let u=live_.get(o);if(!u)live_.set(o,u={o,x:W+30+i*40});const to=45+i*Math.min(150,(W-60)/4),gap=to-u.x;
  u.moving=Math.abs(gap)>1;u.x+=Math.sign(gap)*Math.min(Math.abs(gap),dt*.26);const r=o.t/(o.max||75);u.mood=r>.6?0:r>.3?1:2;
  u.say=u.moving?'':(u.mood>1?'💢 ':'')+o.need.map(k=>[...(FPIC[k]||'🍽')].filter(ch=>ch!=='🔪'&&ch!=='🔥').join('')).join('')});
 out=out.filter(u=>u.x>-40);out.forEach(u=>{u.moving=true;u.x-=dt*.16});
 [...live_.values(),...out].forEach(u=>{person(u,H,now);if(u.say)bubble(u.x+14,H-78,u.say)})}
requestAnimationFrame(frame)})();
