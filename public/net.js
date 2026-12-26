(async()=>{
const box=document.querySelector('#menu .box');
box.insertAdjacentHTML('beforeend',`<details style="text-align:left"><summary>ตัวละครทำอะไรได้บ้าง</summary><p>เชฟทุกคนทำได้เหมือนกัน: เดิน หยิบ/วาง หั่น ปรุง จัดจาน เสิร์ฟ ล้างจาน ดับไฟ ทิ้งของ โยน และพุ่ง</p><p>🔵 ฟ้า = คนที่ 1 (หัวห้อง)<br>🩷 ชมพู = คนที่ 2<br>🟢 เขียว = คนที่ 3<br>🟠 ส้ม = คนที่ 4</p></details><p id="roominfo"></p>`);
const q=new URLSearchParams(location.search),inDiscord=q.has('frame_id'),info=t=>$('roominfo').textContent=t;
// เปิดลิงก์ = เข้าห้องรวม "main" ทันที
let room='main';
if(inDiscord){
 // ใช้ instance_id จาก URL: คนที่เปิด Activity เดียวกันได้ห้องเดียวกันเสมอ
 room=q.get('instance_id');const ready=window.discordRoom?.();
 if(room)ready?.catch(()=>{});else try{room=await ready}catch(e){}
 if(!room){info('เชื่อม Discord ไม่สำเร็จ');return}}
// โถงรอ: เข้ามาแล้วเห็นตัวกันและเดินได้เลย ก่อนเปิดร้าน
document.querySelector('.pad').insertAdjacentHTML('beforebegin','<div id="lobby" class="box" hidden style="grid-column:2;display:flex;gap:10px;align-items:center;justify-content:space-between"><span id="lobbyinfo"></span><button id="openshop" style="font-size:14px;padding:4px 10px">🍳 เปิดร้าน</button></div>');
const bar=()=>{$('lobby').hidden=!lobby;$('lobby').style.display=lobby?'flex':'none'};
function enterLobby(){reset();chefs.length=1;orders=[];lobby=true;tut=false;$('menu').hidden=true;say('เดินเล่นรอเพื่อนได้เลย');bar();draw()}
$('openshop').onclick=()=>{$('menu').hidden=false};
const open0=start;start=(...a)=>{lobby=false;bar();open0(...a)};
const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?room='+encodeURIComponent(room));
const tx=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
let seat=0,nid=0,known={},rejoin=false;
ws.onclose=()=>{online=false;if(!rejoin)return info('หลุดจากห้อง รีโหลดหน้าเพื่อเข้าใหม่');
 info('หัวห้องออกแล้ว กำลังพาเข้าห้องใหม่...');setTimeout(()=>location.reload(),500+seat*700)};
ws.onmessage=e=>{const m=JSON.parse(e.data);
 if(m.t==='seat'){seat=m.seat;$('n').parentElement.hidden=true;if(seat)guest();else enterLobby()}
 else if(m.t==='hostleft')rejoin=true;
 else if(m.t==='full')setTimeout(()=>info('ห้องเต็มแล้ว (4 คน) เล่นเดี่ยวได้ หรือรีโหลดเมื่อมีคนออก'),100);
 else if(m.t==='count'){$('lobbyinfo').textContent=`👨‍🍳 ${m.n} คน`;info(`ในห้อง ${m.n} คน · คุณคือคนที่ ${seat+1}`+(inDiscord?'':' · เพื่อนเปิดลิงก์เดียวกันก็เล่นด้วยกันได้'));
  if(!seat){players=m.n;$('n').value=m.n;online=m.n>1;$('sw').hidden=online;if(online){who=0;aim.clear()}if(lobby)chefs.length=Math.min(chefs.length,players);grow();draw()}}
 else if(m.t==='a'&&!seat)act(m);
 else if(m.t==='s'&&seat)apply(m);};
function act(m){if(over||!chefs[m.seat])return;const w=who;who=m.seat;
 if(m.a==='move'&&DIR[m.d])move(...DIR[m.d]);else if(m.a==='use')use();else if(m.a==='dash')dash();
 else if(m.a==='aim'){aim.add(m.seat);anim()}else if(m.a==='toss'&&aim.delete(m.seat))toss();
 who=w;draw()}
setInterval(()=>{if(seat||ws.readyState!==1||!chefs)return;orders.forEach(o=>o.id??=++nid);
 tx({t:'s',now:Date.now(),lobby,over,res:$('res').textContent,msg:$('msg').textContent,chefs,cells,orders,score,left,fly,rat,open,clean,dirty,wash,money:SV.money,looks:LOOKS,aim:[...aim]})},100);
function apply(s){const off=Date.now()-s.now;
 s.chefs.forEach(c=>c.t&&(c.t+=off));if(s.fly)s.fly.t+=off;if(s.rat)s.rat.s+=off;
 ({lobby,chefs,cells,score,left,fly,rat,open,clean,dirty,wash}=s);
 const k={};orders=s.orders.map(o=>k[o.id]=Object.assign(known[o.id]||{},o));known=k;
 SV.money=s.money;LOOKS=s.looks;MAP=LEVELS[0][2];aim.clear();s.aim.forEach(a=>aim.add(a));
 who=chefs[seat]?seat:0;players=chefs.length;$('msg').textContent=s.msg;
 $('menu').hidden=!s.over&&!!chefs[seat];bar();$('res').textContent=chefs[seat]?(s.res||'รอหัวห้องเปิดร้าน'):'รอเข้าร่วมวันถัดไป';draw()}
function guest(){over=true;tut=false;$('openshop').hidden=true;
 ['l0','shop','wallet','up','sw'].forEach(i=>$(i)&&($(i).hidden=true));$('n').parentElement.hidden=true;$('diff').parentElement.hidden=true;
 const a=(a,d)=>tx({t:'a',a,d});
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>a('move',DIR.findIndex(d=>d.join()===b.dataset.d)));
 $('use').onclick=()=>a('use');$('ds').onclick=()=>a('dash');
 $('th').onpointerdown=()=>a('aim');$('th').onpointerup=()=>a('toss');$('th').onpointerleave=$('th').onpointercancel=null;
 onkeydown=e=>{const i=['KeyW','KeyA','KeyS','KeyD'].indexOf(e.code);
  if(i>=0)a('move',i);else if(e.code==='KeyE'&&!e.repeat)a('use');else if(e.code==='KeyR'&&!e.repeat)a('aim');else if(e.code.startsWith('Shift'))a('dash');else return;e.preventDefault()};
 onkeyup=e=>{if(e.code==='KeyR')a('toss')};}
})();
