(()=>{
const box=document.createElement('div');
box.innerHTML='<div class="row"><button id="mk">สร้างห้อง</button><input id="code" maxlength="6" placeholder="รหัสห้อง" style="width:110px;font:inherit;text-align:center"><button id="jn">เข้าห้อง</button><button id="st" hidden>เริ่มเกม</button></div><p id="info">เล่นกับเพื่อน 2–4 คน</p>';
$('#go').before(box);
let ws,id,ids=[],D=null,sent=0;
const info=t=>$('#info').textContent=t;
const send=o=>ws&&ws.readyState==1&&ws.send(JSON.stringify(o));
function join(room,create){
 ws?.close();const w=ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws');
 w.onopen=()=>send({t:'join',room,create});
 w.onclose=()=>{if(ws===w){info('หลุดจากห้องแล้ว');$('#st').hidden=true}};
 w.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.t=='err')return info(m.text);
  if(m.t=='you')id=m.id;
  if(m.t=='room'){ids=m.ids;info(`${window.discordRoom?'ห้องของ Discord':'รหัสห้อง '+m.room} · ${ids.length}/4 คน`+(ids[0]==id?'':' · รอเจ้าของห้องกดเริ่ม'));$('#st').hidden=!(ids[0]==id&&ids.length>1);
   if(D)for(const k in D.p)if(!ids.includes(+k)){D.p[k].dead=true}}
  if(m.t=='start')begin(m.ids);
  if(!D)return;
  const p=D.p[m.from];
  if(m.t=='s'&&p){Object.assign(p,m.s);m.hp.forEach(([h,x,a],i)=>Object.assign(p.team[i],{hp:h,max:x,awake:a}))}
  if(m.t=='hit'&&p&&!me.dead&&cur(me).inv<=0){hurt(me,m.d,m.e,m.fx,p);hud()}
 };
}
function begin(list){
 $('#game').hidden=true;D=null;
 setTimeout(()=>{window.duel=D={p:{},draw};start();
  const pos=i=>[[1450,1000],[2150,1600],[2150,1000],[1450,1600]][i];
  list.forEach((k,i)=>{if(k==id){[me.x,me.y]=pos(i)}else{const q=side(pick,0);[q.x,q.y]=pos(i);D.p[k]=q;q.id=k}});
  creeps=Array.from({length:55},spawn);dropMoons();bushes.length=0;target()},100);
}
const alive=()=>Object.values(D.p).filter(q=>!q.dead);
function target(){const l=alive().sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y));foe=l[0]||Object.values(D.p)[0]}
function draw(){
 for(const q of alive()){creature(q);g.fillStyle='#fff';g.font='600 14px Mitr,sans-serif';g.textAlign='center';g.fillText(`P${ids.indexOf(q.id)+1} · ${Math.max(0,Math.ceil(cur(q).hp))}`,q.x,q.y-62);
  g.strokeStyle='#ff5a3b';g.lineWidth=3;for(const z of q.z||[]){g.beginPath();g.arc(z[0],z[1],z[2],0,7);g.stroke()}
  for(const b of q.sh||[])dot(b[0],b[1],b[2],'#ff5a3b')}
}
window.duelTick=()=>{if(!D)return;target();
 const now=performance.now();if(now-sent<50)return;sent=now;
 const{x,y,fx,fy,a,atk,cast,castK,swing,combo}=me;
 send({t:'s',s:{pet:me.pet,x,y,fx,fy,a,atk,cast,castK,swing,combo,dead:!!me.dead,z:zones.filter(z=>z.s===me).map(z=>[z.x|0,z.y|0,z.r|0]),sh:shots.filter(b=>b.s===me).slice(0,30).map(b=>[b.x|0,b.y|0,b.r])},hp:me.team.map(m=>[m.hp,m.max,m.awake||0])})};
window.duelHud=()=>{if(!D)return;const n=alive().length,msg=me.dead?(n>1?'คุณแพ้แล้ว รอดูผล':'จบเกม'):n?'':'คุณชนะ!';
 g.textAlign='center';g.font='600 30px Mitr,sans-serif';g.fillStyle='#fff';if(msg)g.fillText(msg+(ids[0]==id&&(!n||me.dead&&n<2)?' (กลับเมนูแล้วกดเริ่มเกม)':''),400,240)};
const hurt0=hurt;
hurt=(s,d,t,fx,from)=>{if(!D)return hurt0(s,d,t,fx,from);
 if(s===me){if(me.dead)return;hurt0(s,d,t,fx,from);if(!run){run=true;me.dead=true}return}
 send({t:'hit',to:s.id,d,e:t,fx});sparks(s.x,s.y,8);if(fx=='drain'){const q=cur(me);q.hp=Math.min(q.max,q.hp+d*.3)}};
for(const n of['shoot','use','dodge','swap']){const f=window[n];window[n]=(s,...a)=>{if(!(D&&s===me&&me.dead))f(s,...a)}}
const shop0=showShop;showShop=on=>{shop0(on);if(!D||!on)return;shop=false;const el=$('#shop');el.querySelector('p').textContent=`คริสตัล ${gem} เม็ด (เกมไม่หยุด ระวังตัว)`;const b=document.createElement('button');b.textContent='ปิดร้าน (B)';b.onclick=()=>showShop(false);el.append(b)};
addEventListener('keydown',e=>{if(D&&e.code=='KeyB'&&!$('#shop').hidden){e.stopImmediatePropagation();if(!e.repeat)showShop(false)}},true);
const farm0=farm;farm=dt=>{if(!(D&&me.dead))farm0(dt)};
$('#back').addEventListener('click',()=>{D=window.duel=null});
$('#go').addEventListener('click',()=>{D=window.duel=null;ws?.close();ws=null;$('#st').hidden=true},true);
$('#mk').onclick=()=>join(window.discordRoom||Math.random().toString(36).slice(2,6).toUpperCase(),true);
$('#jn').onclick=()=>join(window.discordRoom||$('#code').value.trim().toUpperCase(),false);
$('#st').onclick=()=>{send({t:'start',ids});begin(ids)};
window.duelAuto=()=>{$('#mk').hidden=$('#code').hidden=true;$('#jn').textContent='เข้าห้องกับเพื่อนในช่องนี้'};
})();
