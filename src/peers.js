// แสดงนกของผู้เล่นคนอื่นในแมพ (ใช้ตัวแปรของเกมใน index.html: model, sc, me, on, THREE)
const peers=new Map();window.zepPeers=peers;
const names=new Map();
export function setNames(list){names.clear();list.forEach(p=>names.set(p.id,p.name));for(const id of peers.keys())if(!names.has(id))drop(id)}
function drop(id){const p=peers.get(id);if(!p)return;sc.remove(p.o);p.tag.material.map.dispose();p.tag.material.dispose();peers.delete(id)}
function label(text){const c=Object.assign(document.createElement('canvas'),{width:256,height:64}),g=c.getContext('2d');
  g.fillStyle='#360000dd';g.fillRect(0,8,256,48);g.strokeStyle='#d4a24c';g.lineWidth=4;g.strokeRect(2,10,252,44);
  g.fillStyle='#f2e8d5';g.font='600 28px Mitr,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,33,240);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(44,11,1);return s}
export function move(m){
  if(m.off)return drop(m.id);
  let p=peers.get(m.id);
  if(!p){if(!on||!names.has(m.id))return;const o=model(),tag=label(names.get(m.id));tag.position.y=40;o.add(tag);
    const u=o.userData;u.shades.visible=u.gun.visible=u.glint.visible=u.red.visible=false;u.gold.visible=true;
    o.position.set(m.x,m.h,m.y);p={o,tag};peers.set(m.id,p)}
  p.t=m;p.seen=performance.now();
}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const[id,p]of peers){const{o,t}=p,u=o.userData;if(now-p.seen>3000){drop(id);continue}
    const k=Math.min(1,dt*14),dx=(t.x-o.position.x)*k,dz=(t.y-o.position.z)*k;
    o.position.x+=dx;o.position.z+=dz;o.position.y+=(t.h-o.position.y)*k;o.rotation.y=-t.a;
    const n=t.h>2?'Fly':t.p?'Peck':Math.hypot(dx,dz)>.05?'Walk':'Idle';
    if(u.cur!==n){u.act[n].reset().fadeIn(.12).play();if(u.cur)u.act[u.cur].fadeOut(.12);u.cur=n}
    u.mixer.update(dt)}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
export function watch(send){setInterval(()=>{const playing=typeof me==='object'&&me&&on;
  send(playing?{type:'pos',x:me.x,y:me.y,a:me.a,h:me.h,p:me.peck>0}:{type:'pos',off:true})},80)}
