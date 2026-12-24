const $=id=>document.getElementById(id),g=$('c').getContext('2d'),q=new URLSearchParams(location.search);
let room=q.get('instance_id')||q.get('room');
if(!room){room=Math.random().toString(36).slice(2,7);history.replaceState(0,'','?room='+room)}
const ws=new WebSocket(location.origin.replace('http','ws')+'/?room='+encodeURIComponent(room)),send=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
const CHEFS=[['👩‍🍳','มะลิ','หั่นเร็ว 2 เท่า'],['👨‍🍳','พี่ต้ม','ยืนใกล้เตา ของสุกเร็วขึ้น 1.5 เท่า'],['🏃','น้องวิ่ง','เดินและพุ่งเร็วกว่าคนอื่น'],['👴','ลุงล้าง','ล้างจานและดับไฟเร็ว 2.5 เท่า']];
CHEFS.forEach((c,i)=>{const b=document.createElement('button');b.textContent=`${c[0]} ${c[1]}: ${c[2]}`;b.onclick=()=>send({t:'chef',i});$('chefs').append(b)});
$('go').onclick=()=>send({t:'start',level:+$('level').value,chill:$('chill').checked});
const held=new Set();
function input(){send({t:'in',x:held.has('KeyD')-held.has('KeyA'),y:held.has('KeyS')-held.has('KeyW'),work:held.has('KeyE')})}
function key(k,down){k={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'}[k]||k;
  if(down&&!held.has(k)){const a={Space:'grab',KeyQ:'throw',ShiftLeft:'dash'}[k];if(a)send({t:a})}
  down?held.add(k):held.delete(k);input()}
onkeydown=e=>{if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(!e.repeat)key(e.code,1)};
onkeyup=e=>key(e.code,0);onblur=()=>{held.clear();input()};
for(const b of document.querySelectorAll('#pad button')){b.onpointerdown=()=>key(b.dataset.k,1);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>key(b.dataset.k,0)}
const ICON={L:'🥬',T:'🍅',M:'🥩',R:'🌾',F:'🐟',B:'🔪',O:'🍲',N:'🍳',Z:'♨️',P:'🍽️',D:'↩️',W:'🚰',V:'🛎️',K:'🗑️'};
const FOOD={lettuce:'🥬',tomato:'🍅',meat:'🥩',rice:'🍚',fish:'🐟'},STATE={raw:'',chop:'หั่น',cook:'สุก',burnt:'ไหม้'};
const MENU=[['สลัด','🥬หั่น + 🍅หั่น'],['ข้าวหน้าเนื้อ','🍚ต้ม + 🥩หั่น ทอด'],['ปลานึ่ง','🐟หั่น นึ่ง + 🍅หั่น']];
function text(s,x,y,n=18,col='#fff8e7'){g.fillStyle=col;g.font=n+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function item(i,x,y){if(!i)return;
  if(i.ext)return text('🧯',x,y,32);
  if(i.plate){g.fillStyle=i.dirty?'#8a6d4b':'#fff';g.beginPath();g.arc(x,y,24,0,7);g.fill();i.plate.forEach((s,n)=>text(FOOD[s.split(':')[0]],x-10+n*20,y,22));return}
  text(i.s==='burnt'?'⬛':FOOD[i.k],x,y,32);text(STATE[i.s],x,y+25,13,'#000')}
ws.onclose=e=>$('info').textContent=e.code===4000?'ห้องเต็ม (สูงสุด 4 คน)':'หลุดการเชื่อมต่อ กรุณาโหลดหน้าใหม่';
ws.onmessage=e=>{const s=JSON.parse(e.data),me=s.players[s.me];
  $('lobby').hidden=s.on;[...$('chefs').children].forEach((b,i)=>b.className=me.chef===i?'on':'');
  $('info').textContent=`ผู้เล่น ${s.players.length}/4  ห้อง ${room.slice(0,12)}`+(s.score!==undefined&&!s.on?`  จบรอบ ${s.score} คะแนน ${'⭐'.repeat([60,150,280].filter(v=>s.score>=v).length)}`:'');
  g.clearRect(0,0,880,660);if(!s.grid)return;
  s.orders.forEach((o,i)=>{const x=i*176+88;g.fillStyle='#fff8e7';g.fillRect(x-84,4,168,62);text(MENU[o.r][0],x,18,16,'#173f3a');text(MENU[o.r][1],x,40,13,'#173f3a');
    g.fillStyle=o.t/o.max<.3?'#d7372f':'#2f9e58';g.fillRect(x-80,55,160*o.t/o.max,7)});
  text(`คะแนน ${s.score}   ทิป x${s.combo}   เวลา ${Math.ceil(s.time)}`,440,88,22);
  g.save();g.translate(0,100);
  s.grid.forEach((row,y)=>row.forEach((t,x)=>{const X=x*80,Y=y*80;
    g.fillStyle=t.c==='.'?((x+y)%2?'#e9d8b4':'#f3e6c8'):'ONZ'.includes(t.c)?'#59636b':'#b9783f';g.fillRect(X,Y,79,79);
    if(ICON[t.c])text(ICON[t.c],X+40,Y+40,36);if(t.c==='P')text('x'+t.plates,X+62,Y+66,16);
    item(t.item,X+40,Y+40);if(t.p>0){g.fillStyle=t.p>1?'#d7372f':'#2f9e58';g.fillRect(X+8,Y+70,63*Math.min(1,t.p),7)}
    if(t.fire)text('🔥',X+40,Y+40,56)}));
  s.players.forEach((p,i)=>{const X=p.x*80,Y=p.y*80;text(CHEFS[p.chef][0],X,Y,48);
    g.fillStyle=i===s.me?'#d7372f':'#173f3a';g.beginPath();g.arc(X+p.dx*30,Y+p.dy*30,6,0,7);g.fill();item(p.item,X,Y-38)});
  g.restore()};
