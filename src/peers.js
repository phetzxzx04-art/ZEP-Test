import {record,play} from './death.js';
// แสดงนกของผู้เล่นคนอื่นในแมพ (ใช้ตัวแปรของเกมใน index.html: model, sc, me, on, THREE)
const peers=new Map();window.zepPeers=peers;
const names=new Map();
export function setNames(list,killed=[]){names.clear();list.forEach(p=>names.set(p.id,p.name));
  for(const[id,p]of peers)if(!names.has(id)){if(killed.includes(id)){p.die??=0}else drop(id)}else p.die=undefined}
function drop(id){const p=peers.get(id);if(!p)return;sc.remove(p.o);p.tag.material.map.dispose();p.tag.material.dispose();p.blade.geometry.dispose();p.blade.material.dispose();p.o.userData.red.geometry.dispose();p.o.userData.gold.geometry.dispose();p.o.userData.mixer.stopAllAction();peers.delete(id)}
function label(text){const c=Object.assign(document.createElement('canvas'),{width:256,height:64}),g=c.getContext('2d');
  g.fillStyle='#360000dd';g.fillRect(0,8,256,48);g.strokeStyle='#d4a24c';g.lineWidth=4;g.strokeRect(2,10,252,44);
  g.fillStyle='#f2e8d5';g.font='600 28px Mitr,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,33,240);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(44,11,1);return s}
export function move(m){
  if(m.off)return drop(m.id);
  let p=peers.get(m.id);
  if(!p){if(!(on||window.zepWatching)||!names.has(m.id))return;const o=model(),tag=label(names.get(m.id));tag.position.y=40;o.add(tag);
    const u=o.userData;u.glint.visible=u.red.visible=u.gold.visible=false;
    o.position.set(m.x,m.h,m.y);tag.visible=false;const blade=new THREE.Mesh(new THREE.BoxGeometry(16,2,2),new THREE.MeshBasicMaterial({color:'#e8edf2'}));blade.position.set(17,17,0);o.add(blade);p={o,tag,blade,name:names.get(m.id),pos:new THREE.Vector3(m.x,m.h,m.y),bones:['Body','Neck','Head','LegL','LegR','Tail'].map(k=>{const q=o.getObjectByName(k);return{q,save:q.quaternion.clone()}}),lk:0,roll:0};peers.set(m.id,p)}
  if(p.die!==undefined)return;p.t=m;p.roll=m.r;p.seen=performance.now();
}
let last=performance.now();
const V=new THREE.Vector3();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const[id,p]of peers){const{o,t}=p,u=o.userData;
    if(p.die!==undefined){p.die+=dt;const f=Math.min(1,p.die*3);o.rotation.x=f*1.5;o.rotation.z=0;o.position.y=Math.sin(f*3.14)*18+f*5+p.pos.y*(1-f);p.blade.visible=u.gun.visible=u.shades.visible=false;if(p.die>2.5)drop(id);continue}
    if(now-p.seen>3000){drop(id);continue}
    p.pos.lerp(V.set(t.x,t.h,t.y),Math.min(1,dt*14));o.position.copy(p.pos);o.rotation.set(0,-t.a,0);
    // ม้วนตัว: สูตรเดียวกับจอเจ้าของ เดินเวลาเองให้ลื่น
    const rolling=p.roll>0;if(rolling){const q=Math.min(1,1-p.roll/.55),f=q*q*(3-2*q)*6.283;o.rotation.z=-f;o.position.x-=Math.cos(t.a)*12*Math.sin(f);o.position.z-=Math.sin(t.a)*12*Math.sin(f);o.position.y+=12*(1-Math.cos(f))+6*Math.sin(Math.PI*q)}
    const n=rolling?'Idle':t.n;
    if(u.cur!==n){u.act[n].reset().fadeIn(.12).play();if(u.cur)u.act[u.cur].fadeOut(.12);u.cur=n}
    if(n==='Walk'||n==='Peck')u.act[n].timeScale=t.ts;
    p.bones.forEach(x=>x.q.quaternion.copy(x.save));u.mixer.update(dt);p.bones.forEach(x=>x.save.copy(x.q.quaternion));
    const[body,neck,head,legL,legR,tail]=p.bones.map(x=>x.q);
    p.lk+=(t.lk-p.lk)*Math.min(1,dt*10);const k=p.lk;
    if(k>.01){body.rotateX(-.95*k);neck.rotateX(.6*k);head.rotateX(.3*k);head.rotateY(t.d*.7*k);if(n!=='Walk'){legR.rotateZ(-.5*k);legR.rotateX(-.55*k)}}
    if(rolling){const c=Math.min(1,1.7*Math.sin(Math.PI*Math.max(0,1-p.roll/.55)));neck.rotateX(c);head.rotateX(.8*c);legL.rotateX(-1.3*c);legR.rotateX(-1.3*c);tail.rotateX(-.7*c);p.roll-=dt}
    u.shades.visible=u.gun.visible=!!t.g;p.blade.visible=!!t.k}
  follow();record(peers);play(dt,peers);
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.zepTargets=()=>window.zepPvp?[...peers].filter(([,p])=>p.die===undefined).map(([id,{pos}])=>({peer:id,x:pos.x,y:pos.z,h:pos.y})):[];
// ฝูงนกพลเรือน: คนคุมส่งตำแหน่ง คนอื่นทำตาม
// เก็บภาพฝูงนกไว้หลายช่วง แล้วเล่นช้ากว่าจริง DELAY มิลลิวินาที เน็ตแกว่งก็ยังลื่น
const DELAY=200;let snaps=[],offset=Infinity;
export function setFlock(d,t){if(!d){snaps=[];offset=Infinity;return}
  const last=snaps.at(-1),gap=performance.now()-t;
  if(last&&(t<=last.t||Math.abs(gap-offset)>1500)){snaps=[];offset=Infinity} // เปลี่ยนคนคุมฝูง
  offset=Math.min(offset+1,gap);snaps.push({t,d});if(snaps.length>20)snaps.shift()}
export function follow(){if(!window.zepGuest){setFlock(null);return}if(!snaps.length||!(on||window.zepWatching))return;
  const now=performance.now()-offset-DELAY;
  while(snaps.length>2&&snaps[1].t<=now)snaps.shift();
  const A=snaps[0],B=snaps[1]||A,k=B===A?1:Math.max(0,Math.min(1,(now-A.t)/(B.t-A.t)));
  B.d.forEach((q,i)=>{const b=birds[i],o=A.d[i]||q;if(!b||b.dead)return;
    const[x,y,a,h,peck]=o,turn=Math.atan2(Math.sin(q[2]-a),Math.cos(q[2]-a));
    b.x=x+(q[0]-x)*k;b.y=y+(q[1]-y)*k;b.a=a+turn*k;b.h=h+(q[3]-h)*k;b.peck=peck?.3:0})}
let wasOff=false;
export function watch(send){const fire=window.muzzle;
  window.muzzle=sg=>{fire(sg);const v=ray.ray.direction,q=at(me);if(window.zepPvp)send({type:'shot',x:q.x,y:q.y,h:me.h,v:[v.x,v.y,v.z],sg})};
  setInterval(()=>{const playing=typeof me==='object'&&me&&on;
  if(playing&&window.zepPvp&&!window.zepGuest)send({type:'birds',t:Math.round(performance.now()),d:birds.map(b=>[+b.x.toFixed(1),+b.y.toFixed(1),+b.a.toFixed(2),Math.round(b.h),b.peck>0?1:0])});
  if(!playing&&wasOff)return;wasOff=!playing;
  const u=playing&&pool[birds.length]?.userData;
  send(u?{type:'pos',x:me.x+(me.peek?off().x:0),y:me.y+(me.peek?off().y:0),a:me.peek?yaw:me.a,h:me.h,n:u.cur||'Idle',ts:u.cur?u.act[u.cur].timeScale:1,lk:u.k||0,d:me.dir||1,r:Math.max(0,me.roll),g:me.show>0&&weapon<2,k:me.show>0&&weapon===2}:{type:'pos',off:true})},80)}

export function shot(m){if(!(on||window.zepWatching)||!peers.has(m.id))return;const[dx,dy,dz]=m.v,y=18+m.h,x=m.x+dx*16,z=m.y+dz*16;
  const near=!me||Math.hypot(m.x-me.x,m.y-me.y)<450;if(near)sound(m.sg?90:240,m.sg?.4:.16,m.sg?.25:.14,'sawtooth');
  for(let i=0;i<6;i++)bit(x,y+dy*16,z,i%2?'#fff3c4':'#ff8a1f',2.5,2.5,2.5,35,.1);
  for(let n=0;n<(m.sg?5:1);n++){const s=m.sg?.13:0,a=dx+rnd(-s,s),b=dy+rnd(-s,s),c=dz+rnd(-s,s);
    for(let k=12;k<(m.sg?145:220);k+=16)bit(x+a*k,y+b*k,z+c*k,'#ffc94a',.8,.8,.8,6,.09+k*.0004)}}
