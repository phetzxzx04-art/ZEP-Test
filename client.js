import {DiscordSDK} from '@discord/embedded-app-sdk';
import {ROLES,PLACES,ACTS,JOBS,QUESTS,EVENTS,hours,cost,can} from './data.js';
import {startMap,setPlayers,portrait} from './art.js';
let sel='';
startMap(document.getElementById('map'),k=>{sel=k;last='';if(S)draw()});
const $=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inDiscord=new URLSearchParams(location.search).has('frame_id');
let room,token='',S,last='';
const btn=(d,a,t,off)=>`<button data-do="${d}" data-a="${a}" ${off?'disabled':''}>${t}</button>`;
function hud(p){const el=document.getElementById('hud');if(!p||S.phase==='lobby'){el.innerHTML='';return}
 const q=QUESTS[p.quest],bar=(i,v,c)=>`<div class="bar">${i}<s><i style="width:${v}%;background:${c}"></i></s></div>`,used=360-p.time*36;
 el.innerHTML=`<div class="face"><img src="${portrait(p.role)}" width="96" height="96" alt=""></div><div class="card"><b>${esc(p.name)}</b> 💵${p.cash}${bar('😊',p.joy,'#e8b400')}${bar('❤️',p.health,'#d63b3b')}${bar('🍚',p.food,'#8b5bd1')}${bar('🧼',p.clean,'#2a9fd6')}${bar('😵',p.stress,'#666')}</div>
 <div class="watch"><div style="background:conic-gradient(#d9523f ${used}deg,#fff 0)"></div>วัน ${S.day}/${S.days}<br>เหลือ ${p.time} ชม.</div>
 <div class="card">🎒 🎓${p.degree} 🪑${p.furn}<br>${JOBS[p.job][0]}<br>📈${p.stock} 🐶${p.pet} 👔${p.suit}${bar('EXP',(p.xp%3)*33,'#19c3c9')}</div><div class="card note">📜 ${q[2]} (${p.qn}/${q[1]})${p.contract?`<br>📋 ${ACTS[p.contract.a][1]} ${p.contract.done}/${p.contract.n}`:''}</div>`}
async function send(body){try{const j=await(await fetch('/api',{method:'POST',body:JSON.stringify({room,token,...body})})).json();
 if(j.error)return;token=j.token||'';if(token)try{sessionStorage.setItem('t'+room,token)}catch{}S=j.state;setPlayers(S);draw()}catch{}}
function draw(){const me=S.players.find(p=>p.me),cur=S.players[S.turn],mine=S.phase==='play'&&cur&&cur.me,skip=S.phase==='play'&&!mine&&me&&S.idle>60000;
 const key=JSON.stringify({...S,idle:skip});if(key===last)return;last=key;hud(me||cur);
 let h=`<header><h1>ชีวิตวุ่นเมืองป่วน</h1><p>${inDiscord?'ห้องใน Discord':'รหัสห้อง <b>'+esc(room)+'</b> ส่งลิงก์หน้านี้ให้เพื่อนได้'}</p></header>`;
 if(S.phase==='lobby'&&!me)h+=`<section><input id="name" maxlength="20" placeholder="ชื่อของคุณ"><p>เลือกตัวละครเพื่อเข้าร่วม</p><div class="roles">${Object.entries(ROLES).map(([k,r])=>btn('join',k,`<img src="${portrait(k)}" width="64" height="64" alt=""><b>${r.n}</b><small>${r.d}</small>`)).join('')}</div></section>`;
 if(S.phase!=='lobby')h+=`<h2>${S.phase==='over'?'จบเกม ผู้ชนะคือ '+esc([...S.players].sort((a,b)=>b.score-a.score)[0].name):'วันที่ '+S.day+'/'+S.days+' ตาของ '+esc(cur.name)}</h2>`;
 h+=`<div class="players">${S.players.map((p,i)=>`<article class="${S.phase==='play'&&i===S.turn?'on':''}"><img src="${portrait(p.role)}" width="64" height="64" alt="" align="right"><b>${esc(p.name)}${p.me?' (คุณ)':''}</b><small>${ROLES[p.role].n} อยู่ที่${PLACES[p.at]}</small>
 <div>💵${p.cash} ⭐${p.score} 💼${JOBS[p.job][0]} 📈${p.stock} 🎓${p.degree} 🪑${p.furn}</div><div>🍚${p.food} ❤️${p.health} 🧼${p.clean} 😊${p.joy} 😵${p.stress}</div></article>`).join('')}</div>`;
 if(S.phase==='lobby'&&me)h+=btn('bot','','เพิ่มบอท',S.players.length>5)+[10,30,50].map(n=>btn('start',n,'เริ่ม '+n+' รอบ')).join('');
 if(mine){const q=QUESTS[me.quest];h+=`<section><p>เวลาเหลือ <b>${me.time} ชม.</b> เควสต์: ${q[2]} (${me.qn}/${q[1]})</p>`;
  if(me.event!==null){const e=EVENTS[me.event];h+=`<h3>${e[0]}</h3>`+btn('act','e1',e[1][0])+btn('act','e2',e[2][0])}
  else{h+=Object.entries(PLACES).filter(([id])=>!sel||id===sel).map(([id,name])=>`<div class="place"><b>${name}</b>${id==='bank'?` หุ้นละ ${S.price}฿`:''} `+Object.entries(ACTS).filter(([a,x])=>x[0]===id&&(!x[5]||x[5]===me.role)).map(([a,x])=>{
    const m=cost(me,a,S.price);return btn('act',a,`${x[1]} ${hours(me,a)}ชม.${m?' '+m+'฿':''}`,!can(me,a,S.price))}).join('')+'</div>').join('')+btn('act','end','จบรอบ')}
  h+='</section>'}
 if(skip)h+=btn('skip','','ข้ามตาคนที่หายไป');
 if(S.phase==='over'&&me)h+=btn('again','','เล่นอีกรอบ');
 const typed=document.getElementById('name')?.value;
 $.innerHTML=h+`<ul>${S.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`;if(typed&&document.getElementById('name'))document.getElementById('name').value=typed}
$.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{do:d,a}=b.dataset;
 send({do:d,a,role:a,name:document.getElementById('name')?.value})});
(async()=>{
 if(inDiscord){const{clientId}=await(await fetch('/config')).json();const sdk=new DiscordSDK(clientId);await sdk.ready();room=sdk.instanceId}
 else{const u=new URL(location);room=u.searchParams.get('room');if(!room){room=Math.random().toString(36).slice(2,8);u.searchParams.set('room',room);history.replaceState(null,'',u)}}
 try{token=sessionStorage.getItem('t'+room)||''}catch{}
 const loop=async()=>{await send({});setTimeout(loop,1200)};loop();
})().catch(e=>{$.textContent='เปิดเกมไม่สำเร็จ: '+e.message});
