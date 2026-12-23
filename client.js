import {DiscordSDK} from '@discord/embedded-app-sdk';
const $=document.getElementById('app'),esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let key,S,ws,ac,look=[0,0,0,0],prev={pos:[]};
try{key=localStorage.key_;look=JSON.parse(localStorage.look)||look}catch{}
key||=Math.random().toString(36).slice(2)+Date.now();try{localStorage.key_=key}catch{}
// เสียงสังเคราะห์
function tone(f,d=.1,at=0,type='triangle',v=.12){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const sfx={tap:()=>{tone(420,.06);tone(190,.08,.01,'square',.05)},dice:()=>{for(let i=0;i<9;i++)tone(150+Math.random()*500,.04,i*.07,'square',.08)},coin:()=>{tone(988,.08);tone(1319,.25,.08)},intro:()=>[392,494,587,784,659,784,988].forEach((f,i)=>tone(f,.28,i*.2))};
const P2={bag:'M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9 9h5M9 15h5',compass:'M12 3a9 9 0 100 18 9 9 0 000-18zM16 8l-2 6-6 2 2-6z',scale:'M12 4v16M6 20h12M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z',book:'M4 5h7l1 2 1-2h7v14h-7l-1 1-1-1H4zM12 7v13',orb:'M12 3a7 7 0 100 14 7 7 0 000-14zM7 21h10l-2-4H9z',deal:'M3 8l5-2 4 3 4-3 5 2v7l-4 3-5-4-5 2-4-2z',gem:'M6 4h12l3 5-9 11L3 9zM3 9h18',dice:'M4 4h16v16H4zM8 8h.1M16 16h.1M12 12h.1',house:'M3 11l9-7 9 7M6 10v10h12V10'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24"><path d="${P2[k]}"/></svg>`;
// ตัวละคร: หมวก เสื้อ เครื่องประดับ ผิว
const SHIRT=['#a3161c','#1f5fa8','#1d7a46','#d9a832','#6b3fa0','#222'],SKIN=['#f6d2ad','#e0ac7e','#b9804f','#7a4e31'];
const HAT=['','<path d="M16 17h32v5H16zM22 3h20v15H22z" fill="#111" stroke="#d9a832"/>','<path d="M18 21q14-22 28 0h10v4H18z" fill="#a3161c"/>','<path d="M18 20V7l8 7 6-11 6 11 8-7v13z" fill="#d9a832"/>','<path d="M8 23L32 6l24 17z" fill="#c9a25d"/>'];
const ACC=['','<path d="M22 27h8v7h-8zM34 27h8v7h-8zM30 30h4" fill="none" stroke="#111" stroke-width="2"/>','<path d="M22 39q10-8 10 0 0-8 10 0-10 7-20 0z" fill="#3a2314"/>','<path d="M26 46l6 4 6-4v10l-6-4-6 4z" fill="#f3e6c4"/>'];
const av=([h,s,a,k]=[0,0,0,0])=>`<svg class="av" viewBox="0 0 64 74"><ellipse cx="32" cy="70" rx="22" ry="4" opacity=".35"/><path d="M12 68q2-26 20-26t20 26z" fill="${SHIRT[s]}" stroke="#f3e6c4" stroke-width="2"/><circle cx="32" cy="30" r="14" fill="${SKIN[k]}"/><circle cx="27" cy="30" r="2"/><circle cx="37" cy="30" r="2"/><path d="M27 36q5 4 10 0" fill="none" stroke="#000"/>${ACC[a]}${HAT[h]}</svg>`;
const die=(n,roll)=>`<i class="die ${roll?'roll':''}">${[...Array(9)].map((_,i)=>`<b class="${[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n-1].includes(i)?'on':''}"></b>`).join('')}</i>`;
const btn=(t,l,v='',off)=>`<button data-t="${t}" data-v="${v}" ${off?'disabled':''}>${l}</button>`;
const logo=`<div class="logo"><img src="logo.png" alt="ZEP"><h1>เศรษฐี</h1></div>`;
function splash(){return new Promise(done=>{$.innerHTML=`<div class="splash">${logo}<div id="ld">${btn('boot',ic('dice')+' แตะเพื่อเปิดกระดาน')}</div></div>`;
 $.querySelector('button').onclick=()=>{ac=new AudioContext();sfx.intro();ld.innerHTML=`<div class="pieces">${ic('house')+ic('dice')+ic('coin')+ic('gem')}</div><div class="bar"><s></s></div><p>กำลังจัดกระดาน แจกธนบัตร</p>`;setTimeout(done,2600)}})}
async function main(){const inD=new URLSearchParams(location.search).has('frame_id');
 const ready=inD?fetch('config').then(r=>r.json()).then(c=>new DiscordSDK(c.id).ready()):0;
 await splash();await ready;
 $.innerHTML=`<form class="splash">${logo}<input id="n" placeholder="ชื่อของคุณ" required maxlength="20"><button>นั่งลงที่โต๊ะ</button></form>`;
 $.querySelector('form').onsubmit=e=>{e.preventDefault();sfx.tap();connect(document.getElementById('n').value)}}
function connect(name){ws=new WebSocket(location.origin.replace('http','ws')+location.pathname);
 ws.onopen=()=>ws.send(JSON.stringify({t:'join',name,key,look}));
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.error)return $.innerHTML=`<div class="splash">${logo}<p>${d.error}</p></div>`;S=d;draw()};
 ws.onclose=()=>setTimeout(()=>connect(name),2000)}
const xy=i=>i<8?[8,8-i]:i<15?[15-i,1]:i<22?[1,i-13]:[i-20,8];
const BAND=['#e8c547','#2f6fbf','#c2303a','#8e1f1f','#3b8f5a','#27408b','#d98b2b','#6b3fa0','#d5566b','#c4421a','#1f7f8c'];
function draw(){const {B,CH,players:P,you,phase,own,turn}=S,me=P[you],mine=turn===you;if(!me)return;
 if(S.seq&&S.seq!==prev.seq&&prev.seq!==undefined)sfx.dice();else if(prev.money!==undefined&&me.money!==prev.money)sfx.coin();
 if(phase==='lobby'){const names=[['ไม่สวม','หมวกสูง','หมวกแก๊ป','มงกุฎ','งอบ'],SHIRT,['ไม่ใส่','แว่น','หนวด','โบว์'],SKIN];
  $.innerHTML=`<div class="lobby">${logo}<section><h2>แต่งตัวละคร</h2><div class="big">${av(me.look)}</div>${['หมวก','เสื้อ','ของแต่ง','สีผิว'].map((t,k)=>`<p>${t} ${names[k].map((n,i)=>`<button class="sw ${me.look[k]===i?'on':''}" data-t="look" data-k="${k}" data-v="${i}" ${k%2?`style="background:${n}" aria-label="${t} ${i+1}"`:''}>${k%2?'':n}</button>`).join('')}</p>`).join('')}</section>
  <section><h2>ที่โต๊ะ ${P.length}/7</h2><div class="seats">${P.map(p=>`<figure>${av(p.look)}<figcaption>${esc(p.name)}</figcaption></figure>`).join('')}</div>${you===0?btn('start','สุ่มตัวละครและเริ่มเกม','',P.length<2):'<p>รอหัวโต๊ะเริ่มเกม</p>'}
  <details><summary>ความสามารถตัวละคร</summary>${CH.map(c=>`<p>${ic(c[1])} <b>${c[0]}</b> ${c[2]}</p>`).join('')}</details></section></div>`;prev={pos:[]};return}
 const cells=B.map((x,i)=>{const o=own[i],[r,c]=xy(i);return `<div class="c ${x.type}" style="grid-area:${r}/${c};--b:${BAND[x.c]||'#360000'};${o?`--o:hsl(${o.p*51},75%,45%)`:''}">${o?'<u></u>':''}<small>${x.n}</small>${x.price?`<small>${o?.m?'จำนอง':x.price} ${ic('gem')}${x.gem}</small>`:ic(x.type==='card'?'orb':x.type==='go'?'house':'dice')}<em>${P.map((p,k)=>!p.out&&p.pos===i?`<span class="${prev.pos[k]!==i?'hop':''}">${av(p.look)}</span>`:'').join('')}</em></div>`}).join('');
 let a;const p=P[turn];
 if(phase==='over')a=`<h2>จบเกม</h2>${btn('again','เล่นใหม่')}`;
 else if(S.auc){const u=S.auc;a=`<b>ประมูล ${B[u.s].n}</b><p>${u.bid} บาท ${u.by!=null?esc(P[u.by].name):''}</p>`+(u.folded.includes(you)||u.by===you||me.out?'รอคนอื่น':btn('bid','เสนอ +500','',me.money<u.bid+500)+btn('fold','ถอนตัว'))}
 else if(!mine)a=`<p>ตาของ ${esc(p.name)}</p>`+(p.on?'':btn('skip','ข้ามคนที่หลุด'));
 else if(phase==='roll')a=btn('roll',ic('dice')+(me.jail===2?' จ่ายค่าปรับแล้วทอย':me.jail?' พัก 1 ตา':' ทอยลูกเต๋า'));
 else if(phase==='quiz')a=`<b>${S.quiz.q}</b><div>${S.quiz.o.map((o,i)=>btn('answer',o,i)).join('')}</div>`;
 else if(phase==='offer')a=btn('buy','ตอบคำถามเพื่อซื้อ')+btn('end','ไม่ซื้อ จบตา');
 else if(phase==='choose')a=btn('take','ซื้อที่ดิน','',me.money<(me.ch===0?.8:1)*B[me.pos].price)+btn('auction','เปิดประมูล')+btn('end','จบตา');
 else a=btn('end','จบตา');
 const deeds=Object.entries(own).filter(([,o])=>o.p===you).map(([s,o])=>`<p>${B[s].n} ${mine&&['roll','end'].includes(phase)?btn(o.m?'redeem':'mort',o.m?'ไถ่ถอน '+B[s].price*.6:'จำนอง +'+B[s].price/2,s):''}</p>`).join('');
 const open=[...$.querySelectorAll('details')].map(d=>d.open);
 $.innerHTML=`<div class="game"><div class="stage"><div class="board">${cells}<div class="mid"><img src="logo.png" alt="ZEP"><div>${S.dice.map(n=>die(n,S.seq!==prev.seq)).join('')}</div><div class="${prev.phase!==phase+turn?'pop':''}">${a}</div><p>${esc(S.log[0]||'')}</p></div></div></div>
 <aside>${P.map((p,i)=>`<div class="pl ${i===turn?'now':''} ${p.out?'out':''}" style="border-color:hsl(${i*51},75%,45%)">${av(p.look)}<div><b>${esc(p.name)}</b> ${ic(CH[p.ch][1])} ${CH[p.ch][0]}<br>${p.out?'แพ้แล้ว':p.money.toLocaleString()+' บาท '+ic('gem')+p.gems}</div></div>`).join('')}
 <p>เหลือ ${Math.max(0,Math.ceil((S.deadline-Date.now())/60000))} นาที</p><details><summary>โฉนดของฉัน</summary>${deeds}</details><details><summary>ความสามารถ</summary>${CH.map(c=>`<p>${ic(c[1])} ${c[0]}: ${c[2]}</p>`).join('')}</details><details><summary>เหตุการณ์</summary>${S.log.map(l=>`<p>${esc(l)}</p>`).join('')}</details></aside></div>`;
 $.querySelectorAll('details').forEach((d,i)=>d.open=open[i]);
 prev={seq:S.seq||0,money:me.money,phase:phase+turn,pos:P.map(p=>p.pos)}}
$.onclick=e=>{const b=e.target.closest('[data-t]');if(!b||!ws||b.dataset.t==='boot')return;sfx.tap();const t=b.dataset.t,v=+b.dataset.v;
 if(t==='look'){look=[...S.players[S.you].look];look[+b.dataset.k]=v;try{localStorage.look=JSON.stringify(look)}catch{}}
 ws.send(JSON.stringify({t,c:v,i:v,s:v,look}))};
main().catch(e=>$.textContent='เปิดไม่สำเร็จ: '+e.message);
