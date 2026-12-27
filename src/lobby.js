import {DiscordSDK} from '@discord/embedded-app-sdk';
import {createVoice} from './voice.js';
import {die,reset,roundOver} from './death.js';
import {setNames,move,watch,setFlock,shot} from './peers.js';
const q=new URLSearchParams(location.search),inDiscord=q.has('frame_id'),base=inDiscord?'/.proxy':'';
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
document.head.append(el('style',{textContent:`#lobby{position:fixed;inset:0;z-index:8;overflow:auto;display:flex;padding:12px;background:radial-gradient(circle,#360000,#000 75%)}
#lobby .box{margin:auto;width:min(720px,100%);display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
#lobby section{border:2px solid var(--brass);border-radius:6px 20px;padding:14px;background:#120000;box-shadow:8px 10px 0 #000}
#lobby button{margin:0 4px 10px 0}@media(max-width:800px){body #mic{bottom:auto;top:96px;font-size:12px;padding:6px 12px}}
#lobby h2{margin:0 0 8px;font-size:18px}#lobby li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #d4a24c44;animation:rise .4s backwards}
#lobby ul{list-style:none;padding:0;margin:0 0 10px}#lobby p{font-size:13px;line-height:1.6;margin:0 0 10px}#lobby input{font:inherit;width:100%;box-sizing:border-box;margin-bottom:8px;padding:6px;background:#000;color:#fff;border:1px solid var(--brass)}`}));
const ROLES=[['นกสายลับ (คุณ)','เดิน WASD, วิ่ง Shift, บิน Space 3 ครั้ง, ม้วนหลบ C, พิงสิ่งของ Q หรือจิกอาหาร E เพื่อลดความน่าสงสัย ใช้ปืนพก ลูกซอง หรือมีดแทงระยะใกล้ (กด 1 2 3 หรือเลื่อนลูกกลิ้งเมาส์) คลิกขวาเล็งด้วยปืนพก การวิ่งทำให้น่าสงสัยขึ้น'],
['นกพลเรือน','เดิน จิก และบินตามปกติ เป็นฝูงให้คุณแฝงตัว'],
['สายลับศัตรู 3 ตัว','ปลอมเป็นนกธรรมดา จับพิรุธได้จากการพุ่งเร็วผิดปกติและแว่นสะท้อนแสง ถ้าคุณน่าสงสัยถึง 60% และมันมองเห็น มันจะเล็งยิงคุณ']];
const list=el('ul'),note=el('p'),name=el('input',{maxLength:24,placeholder:'ชื่อสายลับของคุณ'});
const join=el('button',{textContent:'เข้าเกม'}),start=el('button',{textContent:'เริ่มภารกิจพร้อมกัน',hidden:true}),copy=el('button',{textContent:'คัดลอกลิงก์เกม',hidden:true}),back=el('button',{textContent:'กลับเข้าเกม',hidden:true});
const team=el('button',{textContent:'ดูรายชื่อทีม',hidden:true});team.style.cssText='position:fixed;right:10px;top:52px;z-index:7;padding:4px 12px;font-size:13px';
const lobby=el('div',{id:'lobby'},el('div',{className:'box'},el('section',{},el('h2',{textContent:'ห้องรอสายลับ'}),note,name,list,join,' ',start,' ',copy,' ',back),
  el('section',{},el('h2',{textContent:'ตัวละคร'}),...ROLES.flatMap(([h,t])=>[el('b',{textContent:h}),el('p',{textContent:t})]))));
document.body.append(lobby,team);
let ws,started=false,roster=[];
const voice=location.protocol==='file:'?null:createVoice(()=>ws);
const hide=()=>{lobby.style.display='none';team.hidden=false};
team.onclick=()=>{lobby.style.display='flex';back.hidden=false};back.onclick=hide;
function connect(){
  join.hidden=name.hidden=true;
  ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}${base}/ws`);
  ws.binaryType='arraybuffer';
  ws.onopen=()=>ws.send(JSON.stringify({type:'join',name:name.value.trim()||'นกนิรนาม'}));
  ws.onmessage=e=>{if(typeof e.data!=='string')return voice.hear(e.data);const m=JSON.parse(e.data);
    if(m.type==='pos')return move(m);
    if(m.type==='shot')return shot(m);
    if(m.type==='full')note.textContent='ห้องเต็มแล้ว (20 คน)';
    if(m.type==='start'){reset();started=true;window.zepPvp=m.pvp;hide();
      const go=document.getElementById('go');go.style.display=m.pvp?'none':'';
      if(m.pvp&&!go.disabled){window.start();birds.forEach(b=>b.spy=false);setWeather(m.wx);setFlock(null)}}
    if(m.type==='birds')return setFlock(m.d,m.t);
    if(m.type==='civ'&&on&&birds[m.i])birds[m.i].dead=true;
    if(m.type==='hit'&&on){const who=roster.find(p=>p.id===m.from)?.name||'ใครบางคน';
      if(die(m.from,m.w,who))ws.send('{"type":"result","win":false}');else window.end(false)}
    if(m.type==='won'&&on)window.end(true);
    if(m.type==='players'){
      roster=m.list;if(!m.list.some(p=>p.status==='กำลังเล่น'))roundOver();
      setNames(m.list.filter(p=>p.status==='กำลังเล่น'),m.list.filter(p=>p.status==='ภารกิจล้มเหลว').map(p=>p.id));
      const multi=m.list.length>1,playing=m.list[m.you].status==='กำลังเล่น';
      window.zepGuest=!!window.zepPvp&&m.you!==m.list.findIndex(p=>p.status==='กำลังเล่น');
      list.replaceChildren(...m.list.map((p,i)=>el('li',{},el('span',{textContent:p.name+(i===0?' (หัวหน้าห้อง)':'')+(i===m.you?' (คุณ)':'')}),el('span',{textContent:p.status}))));
      note.textContent=`ในห้อง ${m.list.length}/20 คน`+(m.you&&!started?' รอหัวหน้าห้องกดเริ่ม':'');
      // ผู้ที่เข้าห้องตอนคนอื่นเริ่มแล้ว เข้าเล่นได้เลย
      if(m.list.some(p=>p.status!=='รออยู่'))started=true;
      back.hidden=multi?!playing:!started;start.hidden=m.you!==0;copy.hidden=inDiscord;
      start.textContent=started?'เริ่มรอบใหม่':'เริ่มภารกิจพร้อมกัน';
    }};
  ws.onclose=()=>{note.textContent='การเชื่อมต่อหลุด กดเข้าเกมอีกครั้ง';list.replaceChildren();join.hidden=false;start.hidden=true};
}
watch(m=>{if(ws?.readyState===1&&ws.bufferedAmount<65536)ws.send(JSON.stringify(m))});
join.onclick=connect;start.onclick=()=>ws.send('{"type":"start"}');
copy.onclick=()=>navigator.clipboard.writeText(location.href).then(()=>copy.textContent='คัดลอกแล้ว',()=>note.textContent=location.href);
window.zepCiv=i=>{if(window.zepPvp)ws?.send(JSON.stringify({type:'civ',i}))};
window.zepHit=(id,w)=>ws?.send(JSON.stringify({type:'hit',id,w}));
const end=window.end;window.end=win=>{end(win);
  if(window.zepPvp){document.getElementById('txt').textContent=win?'คุณคือสายลับคนสุดท้าย!':'คุณแพ้แล้ว รอรอบใหม่';setTimeout(()=>{if(!on){lobby.style.display='flex';back.hidden=true}},3000)}if(ws?.readyState===1)ws.send(JSON.stringify({type:'result',win}))};
async function discord(){
  const {clientId}=await (await fetch(base+'/config')).json();
  const sdk=new DiscordSDK(clientId);await sdk.ready();
  const {code}=await sdk.commands.authorize({client_id:clientId,response_type:'code',state:'',prompt:'none',scope:['identify']});
  const {access_token}=await (await fetch(base+'/api/token',{method:'POST',body:JSON.stringify({code})})).json();
  const {user}=await sdk.commands.authenticate({access_token});
  name.value=user.global_name||user.username;connect();
}
note.textContent='พิมพ์ชื่อแล้วกดเข้าเกม';
if(inDiscord)discord().catch(()=>{note.textContent='ล็อกอิน Discord ไม่สำเร็จ พิมพ์ชื่อแล้วกดเข้าเกม'});
else if(location.protocol==='file:')lobby.style.display='none';
