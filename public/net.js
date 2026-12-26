(async()=>{
const box=document.querySelector('#menu .box'),dr=$('dr');
dr.id='dress';box.append(dr);dr.querySelector('b').textContent='👕 ห้องแต่งตัว';
dr.insertAdjacentHTML('beforeend','<p id="roominfo">กำลังเข้าห้องเพื่อน...</p><button id="enter">✅ เข้าครัว</button><button id="invite">🔗 คัดลอกลิงก์ชวนเพื่อน</button>');
$('enter').onclick=()=>{$('menu').hidden=true};
$('invite').onclick=async()=>{const u=location.origin+location.pathname;let t='คัดลอกแล้ว ส่งให้เพื่อนได้เลย';try{await navigator.clipboard.writeText(u)}catch(e){t=u}$('invite').textContent=t};
const q=new URLSearchParams(location.search),inDiscord=q.has('frame_id'),info=t=>$('roominfo').textContent=t;
// เปิดลิงก์ = เข้าห้องรวม "main" ทันที
let room='main';
if(inDiscord){$('invite').hidden=true;
 // ใช้ instance_id จาก URL: คนที่เปิด Activity เดียวกันได้ห้องเดียวกันเสมอ
 room=q.get('instance_id');const ready=window.discordRoom?.();
 if(room)ready?.catch(()=>{});else try{room=await ready}catch(e){}
 if(!room){info('เชื่อม Discord ไม่สำเร็จ');return}}
// โถงรอ: เข้ามาแล้วเห็นตัวกันและเดินได้เลย ก่อนเปิดร้าน
document.querySelector('.pad').insertAdjacentHTML('beforebegin','<div id="lobby" class="box" hidden style="grid-column:2;display:flex;gap:10px;align-items:center;justify-content:space-between"><span id="lobbyinfo"></span><span id="mapsel"><select id="selc" aria-label="ประเทศ"></select> <select id="sell" aria-label="ผังครัว"></select></span><span><button id="todress" style="font-size:14px;padding:4px 10px">👕 แต่งตัว</button> <button id="openshop" style="font-size:14px;padding:4px 10px">🍳 เปิดร้าน</button></span></div>');
mapUI();
$('todress').onclick=()=>{$('menu').hidden=false;preview()};
const bar=()=>{document.querySelectorAll('#levels button').forEach(b=>b.classList.toggle('on',+b.dataset.l===level));$('lobby').hidden=!lobby;$('lobby').style.display=lobby?'flex':'none';$('tolobby').hidden=lobby};
function enterLobby(){MAP=kitchen();reset();chefs.length=players;settle();orders=[];fly=null;lobby=true;tut=false;say('เดินเล่นรอเพื่อนได้เลย');bar();draw()}
$('openshop').onclick=()=>start();
$('lobby').insertAdjacentHTML('afterbegin','<div id="levels">'+NEWL.map(([n,d],i)=>`<button data-l="${i}">${i+1}. ${n}<small>${d}</small></button>`).join('')+'</div>');
document.querySelectorAll('#levels button').forEach(b=>b.onclick=()=>{if(seat)return;level=+b.dataset.l;MAP=LEVELS[level][2];enterLobby();snap()});
$('orders').insertAdjacentHTML('beforebegin','<button id="tolobby" class="backlobby" hidden style="grid-column:2;margin:6px;padding:8px;font-size:14px">🏠 กลับห้องรอเพื่อน</button>');
function goLobby(){if(!$('sh').hidden)$('back').click();enterLobby()}
let sure=0;
document.querySelectorAll('.backlobby').forEach(b=>b.onclick=()=>{
 // กดสองครั้ง กันพลาดจบร้านโดยไม่ตั้งใจ
 if(Date.now()>sure){sure=Date.now()+3000;const t=b.textContent;b.textContent='กดอีกครั้งเพื่อยืนยัน';setTimeout(()=>b.textContent=t,3000);return}
 sure=0;seat?tx({t:'a',a:'lobby'}):goLobby()});
const open0=start;start=(...a)=>{lobby=false;bar();open0(...a)};
let my=null;try{my=JSON.parse(localStorage.getItem('mylook'))}catch(e){}
const clean_=l=>Object.fromEntries(OPT.map(([k,,items])=>[k,items[l?.[k]]!==undefined?+l[k]:0]));
const sendLook=()=>seat&&my&&tx({t:'a',a:'look',look:my});
function wear(){my=clean_(my||LOOKS[seat]);ed=seat;LOOKS[seat]=my;opts();preview();sendLook()}
$('opts').addEventListener('change',()=>{my={...LOOKS[ed]};try{localStorage.setItem('mylook',JSON.stringify(my))}catch(e){}sendLook()});
setInterval(()=>seat||tx({t:'k'}),2000);
const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?room='+encodeURIComponent(room));
const tx=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
let seat=0,nid=0,known={},rejoin=false;
ws.onclose=()=>{online=false;if(!rejoin)return info('หลุดจากห้อง รีโหลดหน้าเพื่อเข้าใหม่');
 info('หัวห้องออกแล้ว กำลังพาเข้าห้องใหม่...');setTimeout(()=>location.reload(),500+seat*700)};
ws.binaryType='arraybuffer';
const voice=createVoice(()=>ws);
// คอม: ปุ่มไมค์อยู่ข้างปุ่มเพลง · มือถือ: มุมขวาบน ไม่บังปุ่มควบคุม
if(!touch)$('mu').after($('mic'));
document.head.insertAdjacentHTML('beforeend','<style>html body main #mic{position:static}html body.touch #mic{right:46px;top:max(6px,env(safe-area-inset-top));bottom:auto;height:30px;padding:0 8px;font-size:12px}html body.touch main #top{padding-right:150px!important}html body button#mic.on:not(#_){background-color:#1d7a46!important;background-image:linear-gradient(90deg,#7dff9b,#7dff9b)!important;background-repeat:no-repeat!important;background-position:bottom left!important;background-size:var(--lv,0%) 4px!important}</style>');
ws.onmessage=e=>{if(typeof e.data!=='string')return voice.hear(e.data);const m=JSON.parse(e.data);
 if(m.t==='seat'){seat=m.seat;$('n').parentElement.hidden=true;if(seat)guest();else{menu=t=>{enterLobby();if(t)say(t)};enterLobby()}wear()}
 else if(m.t==='hostleft')rejoin=true;
 else if(m.t==='full')setTimeout(()=>info('ห้องเต็มแล้ว (4 คน) เล่นเดี่ยวได้ หรือรีโหลดเมื่อมีคนออก'),100);
 else if(m.t==='count'){sent='';sendLook();$('lobbyinfo').textContent=`👨‍🍳 ${m.n} คน`;info(`ในห้อง ${m.n} คน · คุณคือคนที่ ${seat+1}`+(inDiscord?'':' · เพื่อนเปิดลิงก์เดียวกันก็เล่นด้วยกันได้'));
  if(!seat){players=m.n;$('n').value=m.n;online=m.n>1;$('sw').hidden=online;if(online){who=0;aim.clear()}if(lobby)chefs.length=Math.min(chefs.length,players);grow();draw()}}
 else if(m.t==='a'&&!seat)act(m);
 else if(m.t==='s'&&seat)apply(m);};
const acks=[0,0,0,0];let sent='';
function snap(){if(seat||ws.readyState!==1||!chefs)return;orders.forEach(o=>o.id??=++nid);
 const s=JSON.stringify({t:'s',level,country,map:MAP,lobby,over,res:$('res').textContent,msg:$('msg').textContent,chefs,cells,orders,score,left,fly,rat,open,clean,dirty,wash,money:SV.money,looks:LOOKS,aim:[...aim],acks});
 if(s!==sent){sent=s;ws.send('{"now":'+Date.now()+','+s.slice(1))}}
function act(m){if(m.a==='look'){LOOKS[m.seat]=clean_(m.look);draw();return snap()}if(m.n)acks[m.seat]=m.n;if(m.a==='lobby'){if(chefs[m.seat]&&!lobby)goLobby();return snap()}
 if(over||!chefs[m.seat])return snap();const w=who;who=m.seat;
 if(m.a==='move'&&DIR[m.d])move(...DIR[m.d]);else if(m.a==='use')use();else if(m.a==='dash')dash();
 else if(m.a==='aim'){aim.add(m.seat);anim()}else if(m.a==='toss'&&aim.delete(m.seat))toss();
 who=w;draw();snap()}
setInterval(snap,50);
let seq=Date.now(),pend=[];
function predict(c,d){const[dx,dy]=DIR[d],x=c.x+dx,y=c.y+dy;c.dx=dx;c.dy=dy;
 if(walk(MAP[y][x])&&!chefs.some(o=>o!==c&&o.x===x&&o.y===y))c.x=x,c.y=y,effects(c)}
// ทำล่วงหน้าบนจอเพื่อน (เฉพาะภาพ ไม่แตะคะแนน/เงิน) ผลจริงมาจากหัวห้อง
function guess(c,a,d){
 if(a==='move')return predict(c,d);
 if(a==='dash'){const f=DIR.findIndex(v=>v[0]===c.dx&&v[1]===c.dy);if(f>=0)for(let i=0;i<3;i++)predict(c,f);return}
 const x=c.x+c.dx,y=c.y+c.dy,t=MAP[y][x],k=x+','+y,s=cells[k],h=c.h;
 if(a==='toss'){if(!h||h.p||h==='ext')return;let{m,land,end}=path(c);if(m)m.h=h;if(!end){end=land||[c.x+c.dx*2,c.y+c.dy*2];if(land)cells[land.join()]={i:h,n:0}}
  c.h=null;return{i:h,a:[c.x,c.y],b:end,t:Date.now()}}
 const src={M:'meat',V:'veg',R:'rice',F:'fish',E:'egg',P:'plate',A:t==='A'&&ing(0),Z:t==='Z'&&ing(1),G:t==='G'&&ing(2),H:t==='H'&&ing(3)}[t];
 if(t==='X'){if(!h)c.h='ext';else if(h==='ext')c.h=null}
 else if(s&&s.fire)return;
 else if(src){if(!h&&(src!=='plate'||clean)){c.h=src==='plate'?{p:[]}:src;if(src==='plate')clean--}}
 else if(t==='T'){if(h&&h.p)h.p=[];else if(h!=='ext')c.h=null}
 else if(t==='W'){if(h&&h.p&&orders.some(o=>[...o.need].sort().join()===[...h.p].sort().join()))c.h=null}
 else if(t==='='||t==='B'||t==='S'){
  if(!s){if(h&&(t!=='S'||COOK[h])){cells[k]={i:h,n:0};c.h=null}}
  else if(h&&h.p&&ready(s.i)&&!h.p.includes(s.i)){h.p.push(s.i);delete cells[k]}
  else if(s.i.p&&ready(h)&&!s.i.p.includes(h)){s.i.p.push(h);c.h=null}
  else if(!h){if(t==='B'&&CHOP.includes(s.i)){if(++s.n>=3)s.i='c'+s.i}else{c.h=s.i;delete cells[k]}}}}
function apply(s){const off=Date.now()-s.now,old=chefs||[];
if(s.fly)s.fly.t+=off;if(s.rat)s.rat.s+=off;
 ({lobby,chefs,cells,score,left,fly,rat,open,clean,dirty,wash}=s);
 const k={};orders=s.orders.map(o=>k[o.id]=Object.assign(known[o.id]||{},o));known=k;
 SV.money=s.money;LOOKS=s.looks;if(my)LOOKS[seat]=my;level=s.level;country=s.country;MAP=s.map;aim.clear();s.aim.forEach(a=>aim.add(a));
 who=chefs[seat]?seat:0;
 live=!s.over;pend=pend.filter(p=>p.n>s.acks[seat]);if(live&&chefs[seat])pend.forEach(p=>guess(chefs[seat],p.a,p.d));
 chefs.forEach((c,i)=>{const o=old[i];if(!o){c.t=0;return}
  if(o.x!==c.x||o.y!==c.y)c.px=o.x,c.py=o.y,c.t=Date.now();else c.px=o.px,c.py=o.py,c.t=o.t});players=chefs.length;$('msg').textContent=s.msg;
 bar();anim();draw()}
function guest(){over=true;tut=false;$('openshop').hidden=true;$('mapsel').hidden=true;
 ['l0','shop','wallet','up','sw'].forEach(i=>$(i)&&($(i).hidden=true));$('n').parentElement.hidden=true;$('diff').parentElement.hidden=true;
 let moved=0;
 const a=(a,d)=>{const n=++seq;tx({t:'a',a,d,n});const c=chefs&&chefs[seat];
  if(a==='aim'||!live||!c)return;pend.push({n,a,d});const x=c.x,y=c.y,f=guess(c,a,d);if(f)fly=f;
  if(x!==c.x||y!==c.y)c.px=x,c.py=y,c.t=Date.now();beep(a==='move'?150:440,.06,'sine',a==='move'?.025:.07);anim();draw()};
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>a('move',DIR.findIndex(d=>d.join()===b.dataset.d)));
 $('use').onclick=()=>a('use');$('ds').onclick=()=>a('dash');
 $('th').onpointerdown=()=>a('aim');$('th').onpointerup=()=>a('toss');$('th').onpointerleave=$('th').onpointercancel=null;
 onkeydown=e=>{const i=['KeyW','KeyA','KeyS','KeyD'].indexOf(e.code);
  if(i>=0){if(!e.repeat||Date.now()-moved>=280){moved=Date.now();a('move',i)}}else if(e.code==='KeyE'&&!e.repeat)a('use');else if(e.code==='KeyR'&&!e.repeat)a('aim');else if(e.code.startsWith('Shift'))a('dash');else return;e.preventDefault()};
 onkeyup=e=>{if(e.code==='KeyR')a('toss')};}
})();
