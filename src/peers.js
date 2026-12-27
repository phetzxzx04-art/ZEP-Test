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
  follow(dt);record(peers);play(dt,peers);
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.zepTargets=()=>window.zepPvp?[...peers].filter(([,p])=>p.die===undefined).map(([id,{pos}])=>({peer:id,x:pos.x,y:pos.z,h:pos.y})):[];
// ฝูงนกพลเรือน: คนคุมส่งตำแหน่ง คนอื่นทำตาม
let flock=null;
export function setFlock(d){flock=d}
export function follow(dt){if(!window.zepGuest){flock=null;return}if(!flock||!(on||window.zepWatching))return;const k=Math.min(1,dt*12);
  flock.forEach(([x,y,a,h,p],i)=>{const b=birds[i];if(!b||b.dead)return;b.x+=(x-b.x)*k;b.y+=(y-b.y)*k;b.h+=(h-b.h)*k;b.a=a;b.peck=p?.3:0})}
let tick=0,wasOff=false;
export function watch(send){const fire=window.muzzle;
  window.muzzle=sg=>{fire(sg);const v=ray.ray.direction,q=at(me);if(window.zepPvp)send({type:'shot',x:q.x,y:q.y,h:me.h,v:[v.x,v.y,v.z],sg})};
  setInterval(()=>{const playing=typeof me==='object'&&me&&on;
  if(playing&&window.zepPvp&&!window.zepGuest&&(tick^=1))send({type:'birds',d:birds.map(b=>[Math.round(b.x),Math.round(b.y),+b.a.toFixed(2),Math.round(b.h),b.peck>0?1:0])});
  if(!playing&&wasOff)return;wasOff=!playing;
  const u=playing&&pool[birds.length]?.userData;
  send(u?{type:'pos',x:me.x+(me.peek?off().x:0),y:me.y+(me.peek?off().y:0),a:me.peek?yaw:me.a,h:me.h,n:u.cur||'Idle',ts:u.cur?u.act[u.cur].timeScale:1,lk:u.k||0,d:me.dir||1,r:Math.max(0,me.roll),g:me.show>0&&weapon<2,k:me.show>0&&weapon===2}:{type:'pos',off:true})},80)}

export function shot(m){if(!(on||window.zepWatching)||!peers.has(m.id))return;const[dx,dy,dz]=m.v,y=18+m.h,x=m.x+dx*16,z=m.y+dz*16;
  const near=!me||Math.hypot(m.x-me.x,m.y-me.y)<450;if(near)sound(m.sg?90:240,m.sg?.4:.16,m.sg?.25:.14,'sawtooth');
  for(let i=0;i<6;i++)bit(x,y+dy*16,z,i%2?'#fff3c4':'#ff8a1f',2.5,2.5,2.5,35,.1);
  for(let n=0;n<(m.sg?5:1);n++){const s=m.sg?.13:0,a=dx+rnd(-s,s),b=dy+rnd(-s,s),c=dz+rnd(-s,s);
    for(let k=12;k<(m.sg?145:220);k+=16)bit(x+a*k,y+b*k,z+c*k,'#ffc94a',.8,.8,.8,6,.09+k*.0004)}}
