import {DiscordSDK} from '@discord/embedded-app-sdk';
const $=document.getElementById('app'), q=new URLSearchParams(location.search);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let key,S,ws;
try{key=localStorage.key_}catch{}
key||=Math.random().toString(36).slice(2)+Date.now();try{localStorage.key_=key}catch{}
async function main(){let room=q.get('room');const inDiscord=q.has('frame_id');
 if(inDiscord){const {id}=await (await fetch('config')).json();const sdk=new DiscordSDK(id);await sdk.ready();room=sdk.instanceId}
 if(!room){room=Math.random().toString(36).slice(2,7);history.replaceState(0,'','?room='+room)}
 $.innerHTML=`<form id="j"><h1>เกมเศรษฐีอาเซียน</h1><input id="n" placeholder="ชื่อของคุณ" required maxlength="20"><button>เข้าห้อง</button>${inDiscord?'':'<p>ส่งลิงก์หน้านี้ให้เพื่อนเพื่อเล่นห้องเดียวกัน</p>'}</form>`;
 document.getElementById('j').onsubmit=e=>{e.preventDefault();connect(room,document.getElementById('n').value)}}
function connect(room,name){ws=new WebSocket(location.origin.replace('http','ws')+location.pathname);
 ws.onopen=()=>ws.send(JSON.stringify({t:'join',room,name,key}));
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.error)return alert(d.error);S=d;draw()};
 ws.onclose=()=>setTimeout(()=>connect(room,name),2000)}
const btn=(t,l,x='',off)=>`<button data-t="${t}" data-v="${x}" ${off?'disabled':''}>${l}</button>`;
const xy=i=>i<8?[8,8-i]:i<15?[15-i,1]:i<22?[1,i-13]:[i-20,8];
function draw(){const {B,CH,players:P,you,phase,own,turn}=S,me=P[you],mine=turn===you;
 if(phase==='lobby'){$.innerHTML=`<h1>เลือกตัวละคร</h1><div class="chars">${CH.map((c,k)=>{const w=P.find(p=>p.ch===k);return `<button data-t="pick" data-v="${k}" class="${me.ch===k?'on':''}"><b>${c[1]} ${c[0]}</b><span>${c[2]}</span><i>${w?esc(w.name):''}</i></button>`}).join('')}</div><p>${P.map(p=>esc(p.name)).join(', ')} (${P.length}/7)</p>${you===0?btn('start','เริ่มเกม','',P.length<2||P.some(p=>p.ch==null)):'<p>รอหัวห้องเริ่มเกม</p>'}`;return}
 const cells=B.map((x,i)=>{const o=own[i],[r,c]=xy(i);return `<div class="c ${x.type}" style="grid-area:${r}/${c};${o?`--o:hsl(${o.p*51},65%,45%)`:''}"><small>${x.n}</small>${x.price?`<small>${o?.m?'จำนอง':x.price} 💎${x.gem}</small>`:''}<em>${P.filter(p=>!p.out&&p.pos===i).map(p=>CH[p.ch][1]).join('')}</em></div>`}).join('');
 let a='';const p=P[turn];
 if(phase==='over')a='จบเกม';
 else if(S.auc){const u=S.auc;a=`<b>ประมูล ${B[u.s].n}</b><p>ราคา ${u.bid} ${u.by!=null?esc(P[u.by].name):''}</p>`+(u.folded.includes(you)||u.by===you||me.out?'รอคนอื่น':btn('bid','เสนอ +500','',me.money<u.bid+500)+btn('fold','ถอนตัว'))}
 else if(!mine)a=`ตาของ ${esc(p.name)}`+(p.on?'':btn('skip','ข้ามตาคนที่หลุด'));
 else if(phase==='roll')a=btn('roll',me.jail===2?'จ่ายค่าปรับแล้วทอย':me.jail?'พัก 1 ตา':'ทอยลูกเต๋า');
 else if(phase==='quiz')a=`<b>${S.quiz.q}</b><br>`+S.quiz.o.map((o,i)=>btn('answer',o,i)).join('');
 else if(phase==='offer')a=btn('buy','ตอบคำถามเพื่อซื้อ')+btn('end','ไม่ซื้อ จบตา');
 else if(phase==='choose')a=btn('take','ซื้อที่ดินนี้','',me.money<(me.ch===0?.8:1)*B[me.pos].price)+btn('auction','เปิดประมูล')+btn('end','จบตา');
 else a=btn('end','จบตา');
 const deeds=Object.entries(own).filter(([,o])=>o.p===you).map(([s,o])=>`<li>${B[s].n} ${mine&&['roll','end'].includes(phase)?btn(o.m?'redeem':'mort',o.m?'ไถ่ถอน '+B[s].price*.6:'จำนอง +'+B[s].price/2,s):''}</li>`).join('');
 $.innerHTML=`<div class="board">${cells}<div class="mid"><div class="dice">${S.dice.join(' + ')}</div>${a}<p>${esc(S.log[0]||'')}</p></div></div>
 <ul>${P.map((p,i)=>`<li style="color:hsl(${i*51},65%,35%)">${i===turn?'▶ ':''}${CH[p.ch][1]} ${esc(p.name)} ${p.out?'แพ้':p.money.toLocaleString()+' บาท 💎'+p.gems}</li>`).join('')}</ul>
 <p>เหลือเวลา ${Math.max(0,Math.ceil((S.deadline-Date.now())/60000))} นาที</p><h2>โฉนดของฉัน</h2><ul>${deeds}</ul>
 <details><summary>ความสามารถตัวละคร</summary>${CH.map(c=>`<p>${c[1]} ${c[0]}: ${c[2]}</p>`).join('')}</details><h2>เหตุการณ์</h2>${S.log.map(l=>`<p>${esc(l)}</p>`).join('')}`}
$.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t,v=+b.dataset.v;ws.send(JSON.stringify({t,c:v,i:v,s:v}))};
main().catch(e=>$.textContent='เปิดไม่สำเร็จ: '+e.message);
