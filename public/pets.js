// กล่องสุ่มสัตว์เลี้ยง
(()=>{
const PETS=[['ยุง','🦟'],['หมา','🐶'],['แมว','🐱'],['กระต่าย','🐰'],['เป็ด','🦆'],['กบ','🐸'],['มังกร','🐲']];
let boxes=[],owner=null;const trail=new WeakMap();
$('#lv').style.display='none'; // ไม่มีบอทแล้ว ไม่ต้องเลือกความยาก
const clamp=(v,max)=>Math.max(60,Math.min(max-60,v));
const newBox=near=>near?{x:clamp(me.x+rand(-330,330),W),y:clamp(me.y+rand(-200,200),H)}:{x:rand(60,W-60),y:rand(60,H-60)};
// โอกาสออก (%) เรียงตาม PETS
const ODDS=[24,18,16,14,13,10,5];
// ระดับ, ชื่อสกิล, คูลดาวน์(วิ), ดาเมจ, ธาตุ
const SK=[['กาก','ดูดเลือด',3,12,'หิน'],['กลาง','งับ',3,45,'หิน'],['กลาง','ข่วนรัว',4,25,'สายฟ้า'],
 ['กาก','แครอทฟื้นเลือด',8,0,'ใบไม้'],['กาก','ก้าบสะเทือน ทำให้ช้า',5,15,'น้ำ'],['เก่ง','ลิ้นตวัดดึง',4,60,'น้ำ'],['เทพ','พ่นไฟวงกว้าง',5,130,'ไฟ']];
let cd=0;
function petSkill(dt){
 const n=me.pet;if(n==null||(cd-=dt)>0||!run)return;
 const[,name,wait,base,type]=SK[n],m=cur(me),dmg=base*(1+(lv-1)*.08),p=trail.get(me)||me;
 const say=()=>{cd=wait;bits.push({x:p.x,y:p.y-15,vx:0,vy:-25,life:.8,c:'#9ff0ff',txt:name})};
 if(n==3){if(m.hp<m.max){m.hp=Math.min(m.max,m.hp+40);sparks(me.x,me.y,14);say();hud()}return}
 const near=(o,r)=>Math.hypot(o.x-me.x,o.y-me.y)<r;
 const list=creeps.filter(c=>c.wait<=0&&near(c,320));
 if(window.duel)for(const q of Object.values(window.duel.p))if(!q.dead&&near(q,320)&&!hidden(q,me))list.push(q);
 const d=o=>Math.hypot(o.x-me.x,o.y-me.y),t=list.sort((a,b)=>d(a)-d(b))[0];if(!t)return;
 const tx=t.x,ty=t.y,area=n==6?130:n==4?110:0;
 for(const o of area?list.filter(o=>Math.hypot(o.x-tx,o.y-ty)<area):[t]){
  if(o.team)hurt(o,dmg,type,n==4?'slow':'',me); // เพื่อน
  else{if(n==4)o.bite=3;if(n==5){o.x=me.x+(o.x-me.x)*.25;o.y=me.y+(o.y-me.y)*.25}
   for(let i=0;i<(n==2?3:1);i++)if(o.hp>0&&o.wait<=0)hitCreep(o,dmg)}
 }
 if(n==0){m.hp=Math.min(m.max,m.hp+10);hud()}
 art.push({x:tx,y:ty,r:area||40,t:type,life:.3});sparks(tx,ty,n==6?30:8);say();
}
const farm0=farm;
farm=dt=>{
 if(owner!==me){owner=me;boxes=Array.from({length:12},(_,i)=>newBox(i<2))}
 farm0(dt);petSkill(dt);
 boxes.forEach((b,i)=>{if(Math.hypot(b.x-me.x,b.y-me.y)>45)return;
  let n;do{let r=Math.random()*100;n=ODDS.findIndex(o=>(r-=o)<0)}while(n===me.pet);
  me.pet=n;cd=1;gem+=3;gain(3);sparks(b.x,b.y,30);
  bits.push({x:b.x,y:b.y-50,vx:0,vy:-25,life:1.8,c:'#ffe14d',txt:`ได้ ${PETS[n][0]} (${SK[n][0]}) สกิล: ${SK[n][1]}`});
  boxes[i]=newBox();hud()});
};
const hurt0=hurt;
hurt=(s,...a)=>{if(!window.duel&&s===foe)return;hurt0(s,...a)};
function pet(s){
 if(s.pet==null||!PETS[s.pet])return;
 const t=performance.now(),p=trail.get(s)||{x:s.x-45,y:s.y};trail.set(s,p);
 const d=Math.hypot(s.x-p.x,s.y-p.y);
 if(d>500){p.x=s.x-45;p.y=s.y}else if(d>55){p.x+=(s.x-p.x)*.08;p.y+=(s.y-p.y)*.08}
 const fly=s.pet==0||s.pet==6,b=fly?Math.sin(t/90)*6-22:-Math.abs(Math.sin(t/140))*(d>60?9:2);
 g.textAlign='center';g.fillStyle='#0004';g.beginPath();g.ellipse(p.x,p.y+26,13,5,0,0,7);g.fill();
 g.fillStyle='#fff';g.font='30px sans-serif';g.fillText(PETS[s.pet][1],p.x,p.y+22+b);
}
const drawFarm0=drawFarm;
drawFarm=()=>{
 drawFarm0();
 for(const b of boxes){box(b.x-17,b.y-14,34,30,'#b8782f','#5a3512');box(b.x-20,b.y-20,40,10,'#d99a45','#5a3512');
  g.fillStyle='#ffe14d';g.font='600 18px Mitr,sans-serif';g.textAlign='center';g.fillText('?',b.x,b.y+10)}
 // ลูกศรชี้กล่องที่ใกล้ที่สุด
 const n=boxes.reduce((a,b)=>!a||Math.hypot(b.x-me.x,b.y-me.y)<Math.hypot(a.x-me.x,a.y-me.y)?b:a,null);
 if(n&&Math.hypot(n.x-me.x,n.y-me.y)>200){const a=Math.atan2(n.y-me.y,n.x-me.x);
  g.fillStyle='#ffe14d';g.font='600 22px sans-serif';g.textAlign='center';g.fillText('📦',me.x+Math.cos(a)*85,me.y+Math.sin(a)*85)}
 pet(me);
 if(window.duel)for(const q of Object.values(window.duel.p))if(!q.dead&&!hidden(q,me))pet(q);
};
})();
