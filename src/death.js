// ตายแล้ว: ย้อนดูช็อตที่โดน 3 วินาที แล้วดูผู้เล่นที่ยังรอด
document.head.insertAdjacentHTML('beforeend','<style>body.dead #bar,body.dead #cross,body.dead #sus{display:none!important}</style>');
const WEAPON=['ปืนพก','ลูกซอง','มีด'];
let hist=[],dead=null,over=false,ui,ghost,line;
const say=t=>{if(!ui){ui=document.createElement('div');ui.style.cssText='position:fixed;left:50%;top:60px;translate:-50% 0;z-index:5;padding:8px 18px;background:#360000ee;border:2px solid #d4a24c;border-radius:6px;text-align:center;pointer-events:none;width:max-content;max-width:90vw';document.body.append(ui)}ui.textContent=t;ui.hidden=!t};
export function reset(){if(ghost)sc.remove(ghost,line);ghost=line=null;dead=null;over=false;window.zepWatching=false;document.body.classList.remove('dead');say('')}
export function roundOver(){over=true}
export function die(from,w,name){
  const past=hist.filter(f=>f.p[from]);if(!past.length)return false;
  on=false;aiming=false;window.zepWatching=true;document.body.classList.add('dead');document.body.classList.remove('scoped');document.exitPointerLock?.();
  ghost=model();const u=ghost.userData;u.shades.visible=u.gun.visible=w<2;u.glint.visible=u.red.visible=u.gold.visible=false;
  const blade=new THREE.Mesh(new THREE.BoxGeometry(2,2,16),new THREE.MeshBasicMaterial({color:'#e8edf2'}));blade.position.set(0,17,0);blade.rotation.y=Math.PI/2;blade.position.x=17;blade.visible=w===2;ghost.add(blade);
  u.act.Walk.play();
  line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#ff3b3b'}));sc.add(line);
  dead={from,past,t:0,name,who:0};say(`คุณโดน ${name} ${w===2?'แทง':'ยิง'}ด้วย${WEAPON[w]}`);return true}
export function record(peers){if(!on||!me)return;const now=performance.now(),p={};
  for(const[id,{o}]of peers)p[id]={x:o.position.x,y:o.position.y,z:o.position.z,r:o.rotation.y};
  hist.push({now,me:{x:me.x,y:me.y,h:me.h,a:me.a},p});while(now-hist[0].now>1200)hist.shift()}
export function play(dt,peers){if(!dead)return;const d=dead;d.t+=dt;
  if(d.t<3){ // เล่นช้าครึ่งความเร็ว แล้วค้างช็อตสุดท้าย
    const first=d.past[0].now,f=d.past.find(f=>f.now>=first+d.t*500)||d.past.at(-1),a=f.p[d.from],hit=f===d.past.at(-1);
    Object.assign(me,f.me);me.dead=hit;ghost.position.set(a.x,a.y,a.z);ghost.rotation.y=a.r;ghost.userData.mixer.update(dt*.5);
    const live=peers.get(d.from);if(live)live.o.visible=false;
    const A=new THREE.Vector3(a.x,a.y+18,a.z),V=new THREE.Vector3(me.x,me.h+16,me.y),n=V.clone().sub(A).setY(0).normalize();
    line.geometry.setFromPoints([A,V]);line.visible=hit;
    cam.position.set(a.x-n.x*55-n.z*30,a.y+55,a.z-n.z*55+n.x*30);cam.lookAt(A.lerp(V,.5));cam.fov=65;cam.updateProjectionMatrix();return show(dt)}
  if(ghost){sc.remove(ghost,line);ghost=line=null;const live=peers.get(d.from);if(live)live.o.visible=true}
  me.dead=true;
  if(over){reset();window.end(false);return}
  const list=[...peers.values()];if(!list.length){show(dt);return say('รอผู้เล่นคนอื่น')}
  const p=list[d.who%list.length],o=p.o.position,a=p.t.a;
  cam.position.set(o.x-Math.cos(a)*80,o.y+48,o.z-Math.sin(a)*80);cam.lookAt(o.x,o.y+18,o.z);
  say(`กำลังดู ${p.name} (คลิกเพื่อเปลี่ยนคน)`);cam.fov=65;cam.updateProjectionMatrix();show(dt)}
// เกมวาดภาพเฉพาะตอนยังรอด ตอนตายจึงต้องวาดเอง
function show(dt){weatherStep(dt);R.render(sc,cam)}
addEventListener('pointerdown',()=>{if(dead&&dead.t>=3)dead.who++},true);
