(async()=>{
const box=document.querySelector('#menu .box');
box.insertAdjacentHTML('beforeend',`<details style="text-align:left"><summary>ตัวละครทำอะไรได้บ้าง</summary><p>เชฟทุกคนทำได้เหมือนกัน: เดิน หยิบ/วาง หั่น ปรุง จัดจาน เสิร์ฟ ล้างจาน ดับไฟ ทิ้งของ โยน และพุ่ง</p><p>🔵 ฟ้า = คนที่ 1 (หัวห้อง)<br>🩷 ชมพู = คนที่ 2<br>🟢 เขียว = คนที่ 3<br>🟠 ส้ม = คนที่ 4</p></details><button id="mkroom">🌐 สร้างห้องออนไลน์</button><p id="roominfo"></p>`);
const q=new URLSearchParams(location.search),inDiscord=q.has('frame_id'),info=t=>$('roominfo').textContent=t;
let room=q.get('room');
if(inDiscord){$('mkroom').hidden=true;try{room=await window.discordRoom()}catch(e){info('เชื่อม Discord ไม่สำเร็จ');return}}
$('mkroom').onclick=()=>{location.search='?room='+Math.random().toString(36).slice(2,8)};
if(!room)return;$('mkroom').hidden=true;
const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?room='+encodeURIComponent(room));
const tx=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
let seat=0,nid=0,known={};
ws.onclose=()=>info('หลุดจากห้อง รีโหลดหน้าเพื่อเข้าใหม่');
ws.onmessage=e=>{const m=JSON.parse(e.data);
 if(m.t==='seat'){seat=m.seat;if(seat)guest()}
 else if(m.t==='full')setTimeout(()=>info('ห้องเต็มแล้ว'),100);
 else if(m.t==='count'){info(`ในห้อง ${m.n} คน · คุณคือคนที่ ${seat+1}`+(inDiscord?'':' · ส่งลิงก์หน้านี้ให้เพื่อน'));if(!seat){players=m.n;$('n').value=m.n}}
 else if(m.t==='a'&&!seat)act(m);
 else if(m.t==='s'&&seat)apply(m);};
function act(m){if(over||!chefs[m.seat])return;const w=who;who=m.seat;
 if(m.a==='move'&&DIR[m.d])move(...DIR[m.d]);else if(m.a==='use')use();else if(m.a==='dash')dash();
 else if(m.a==='aim'){aim.add(m.seat);anim()}else if(m.a==='toss'&&aim.delete(m.seat))toss();
 who=w;draw()}
setInterval(()=>{if(seat||ws.readyState!==1||!chefs)return;orders.forEach(o=>o.id??=++nid);
 tx({t:'s',now:Date.now(),over,res:$('res').textContent,msg:$('msg').textContent,chefs,cells,orders,score,left,fly,rat,open,clean,dirty,wash,money:SV.money,looks:LOOKS,aim:[...aim]})},100);
function apply(s){const off=Date.now()-s.now;
 s.chefs.forEach(c=>c.t&&(c.t+=off));if(s.fly)s.fly.t+=off;if(s.rat)s.rat.s+=off;
 ({chefs,cells,score,left,fly,rat,open,clean,dirty,wash}=s);
 const k={};orders=s.orders.map(o=>k[o.id]=Object.assign(known[o.id]||{},o));known=k;
 SV.money=s.money;LOOKS=s.looks;MAP=LEVELS[0][2];aim.clear();s.aim.forEach(a=>aim.add(a));
 who=chefs[seat]?seat:0;players=chefs.length;$('msg').textContent=s.msg;
 $('menu').hidden=!s.over&&!!chefs[seat];$('res').textContent=chefs[seat]?(s.res||'รอหัวห้องเปิดร้าน'):'รอเข้าร่วมวันถัดไป';draw()}
function guest(){over=true;tut=false;
 ['l0','shop','wallet','up','sw'].forEach(i=>$(i)&&($(i).hidden=true));$('n').parentElement.hidden=true;$('diff').parentElement.hidden=true;
 const a=(a,d)=>tx({t:'a',a,d});
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>a('move',DIR.findIndex(d=>d.join()===b.dataset.d)));
 $('use').onclick=()=>a('use');$('ds').onclick=()=>a('dash');
 $('th').onpointerdown=()=>a('aim');$('th').onpointerup=()=>a('toss');$('th').onpointerleave=$('th').onpointercancel=null;
 onkeydown=e=>{const i=['KeyW','KeyA','KeyS','KeyD'].indexOf(e.code);
  if(i>=0)a('move',i);else if(e.code==='KeyE'&&!e.repeat)a('use');else if(e.code==='KeyR'&&!e.repeat)a('aim');else if(e.code.startsWith('Shift'))a('dash');else return;e.preventDefault()};
 onkeyup=e=>{if(e.code==='KeyR')a('toss')};}
})();
