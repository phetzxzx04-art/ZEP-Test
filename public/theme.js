// ธีม ZEP ครัวระเบิด: ไอคอน เสียง ลูกค้าเดิน เดินลื่น หน้าโหลด
(()=>{
document.title='ZEP ครัวระเบิด';
const OL='#3a1608';
const sv=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" stroke="${OL}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="24" cy="43" rx="17" ry="3.5" fill="#0004" stroke="none"/>${b}</svg>`;
let gid=0;const G=(d,a,b)=>{const i='g'+gid++;return `<radialGradient id="${i}" cx=".35" cy=".3" r=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><path d="${d}" fill="url(#${i})"/>`};
const O=(x,y,rx,ry=rx)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0z`;
const L=(d,c='#fff9',w=2.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const bowl=(a,b,top)=>top+G('M5 24h38q-2 18-19 18T5 24z',a,b)+L('M10 29q3 8 10 10')+L('M8 28h32','#ffd35c',2);
const ART={
'🥗':G(O(15,24,11,13),'#c5f07a','#3f8f2a')+G(O(32,23,12,13),'#a8e063','#2e7d32')+G(O(24,31,13,11),'#e2ff9e','#5aa832')+L('M24 40q-1-10 0-17M24 32l-7-5M24 30l7-6','#f4ffd0',1.5),
'🥩':G('M6 22Q9 6 26 9t17 14Q42 40 24 40T6 22z','#ff8a80','#a51d2d')+L('M11 22q3-10 15-9t13 10','#fff0e6',4)+G(O(19,27,5,4),'#fff','#e8cfc0')+L('M27 33l8-5M26 22l6 2','#ffd5cc',1.8),
'🍚':bowl('#e8584a','#7d0f0f',G('M7 25Q8 14 15 15Q18 6 27 10Q37 9 38 18Q43 19 41 25z','#fff','#ddd3c0')+L('M15 20l2-1M23 15l3 1M31 19l2 2M24 22h2','#b9ad95',1.8)),
'🐟':G('M31 24L45 13q-3 11 0 22z','#8fd3ff','#1e6fa8')+G('M3 25Q12 9 27 13Q35 16 37 24Q30 37 17 36Q8 34 3 25z','#bfe9ff','#2b7fb8')+L('M16 17q5 8 0 15M23 20q3 4 0 8M28 21q2 3 0 6','#1e6fa8',1.5)+G(O(11,22,3),'#fff','#ddd')+G(O(11,22,1.2),'#000','#000'),
'🍳':G('M7 20Q9 7 23 10Q40 5 42 21Q47 36 29 39Q14 44 9 33Q2 27 7 20z','#fff','#d9d4c8')+G(O(24,24,9),'#ffe259','#f08c00')+L('M19 22q1-4 5-4'),
'🌿':L('M24 42Q23 30 24 12','#2e7d32',3)+G('M23 33Q5 35 6 19Q22 18 23 33z','#8ee06a','#1f6b2a')+G('M25 29Q42 31 43 15Q27 13 25 29z','#8ee06a','#1f6b2a')+G('M24 18Q12 12 24 3Q36 12 24 18z','#b4f08a','#2e7d32')+L('M20 30l-9-7M28 26l10-7','#d6ffc2',1.2),
'🍜':bowl('#4a6fd4','#182a66',G(O(24,24,17,7),'#ffe9a8','#e0a93a')+L('M10 24q4-6 8 0t8 0t8 0M13 28q4-5 8 0t8 0t8-1','#fff3c4',2))+L('M29 20L42 4M34 21L45 9','#8a4b1f',3),
'🍙':G('M24 5Q29 5 41 29Q46 41 33 41H15Q2 41 7 29Q19 5 24 5z','#fff','#d8d2c4')+G('M15 27h18v14H15z','#3f7a4c','#0f2a19')+L('M15 20l3-5M20 11l2-2'),
'🍥':G(O(24,24,18),'#fff','#e6d8d0')+L('M24 24q5-2 3-7q-6-5-11 1q-5 9 4 14q11 4 15-7','#ff5c93',4),
'🍅':G(O(24,27,18,15),'#ff8a65','#b71c1c')+G('M24 15L13 9l10 2 1-8 3 8 10-2-9 7-1 5z','#9be15d','#2e7d32')+L('M11 25q2-8 9-9'),
'🍝':G(O(24,33,21,9),'#fff','#c9cdd6')+G('M9 33Q9 13 24 13T39 33Q24 40 9 33z','#ffe27a','#e39b17')+L('M13 30q8-14 22-3M15 34q9-10 20-2M18 22q8-5 14 3','#fff0ad',2)+G(O(24,19,8,5),'#ff7043','#a61b0b')+G(O(28,14,3,2),'#8ee06a','#2e7d32'),
'🥑':G('M24 3Q34 4 34 18Q44 30 37 39Q30 45 20 43Q6 39 12 25Q16 19 15 13Q16 3 24 3z','#6d9b2f','#24420f')+G('M24 8Q30 9 30 20Q38 30 33 36Q27 41 20 39Q11 35 16 27Q20 21 19 14Q20 8 24 8z','#f4f7a0','#a6c63b')+G(O(24,31,7),'#c68a55','#5d3315')+L('M21 29q1-3 4-3'),
'🌮':G('M7 31Q10 13 18 19Q22 9 29 17Q37 11 41 30z','#a8e063','#2e7d32')+G(O(19,22,4),'#ff7a6b','#b71c1c')+G(O(31,21,4),'#ff7a6b','#b71c1c')+G('M3 36Q6 17 24 18T45 36Q24 44 3 36z','#ffe08a','#d98a1f')+L('M14 29h1M24 25h1M33 30h1M22 34h1','#a35f10',2.5),
'🧀':G('M4 20L31 8l13 12z','#fff3a0','#ffc21a')+G('M4 20h40v19H4z','#ffd54a','#e59400')+G(O(14,31,4),'#c77d00','#f2b01e')+G(O(31,27,3),'#c77d00','#f2b01e')+G(O(36,35,2),'#c77d00','#f2b01e')+L('M9 18l19-8'),
'🥔':G('M6 28Q5 10 25 11T42 24Q44 40 25 40T6 28z','#f0c989','#98632c')+L('M15 21h1M31 19h1M23 31h1M34 31h1','#6b3f16',2.8)+L('M11 24q3-8 11-8')};
const T={leaf:(a,b)=>G('M22 38Q3 33 6 15Q23 15 22 38z',a,b)+G('M26 38Q45 33 42 13Q25 15 26 38z',a,b)+G('M24 30Q12 14 24 3Q36 14 24 30z',a,b)+L('M24 43V16',b,3),
long:(a,b)=>G('M7 34L32 8q6-4 10 1t0 10L17 41q-6 4-10 0t0-7z',a,b)+L('M16 28l6 6M24 20l6 6M32 12l5 5',b,2),
ball:(a,b)=>G(O(24,27,17,15),a,b)+L('M24 12q-1-6 5-8','#2e7d32',3)+L('M13 24q2-7 9-8'),
cube:(a,b)=>G('M8 16l16-9 16 9v18l-16 9-16-9z',a,b)+L('M8 16l16 9 16-9M24 25v18',b,2),
disc:(a,b)=>G(O(24,28,20,13),a,b)+L('M13 24h2M23 32h2M31 23h2M20 22h1M34 31h1',b,3),
jar:(a,b)=>G('M12 16h24v22q0 5-12 5t-12-5z',a,b)+G('M10 7h28v9H10z','#ffd35c','#b8860b')+L('M17 24v12'),
mush:(a,b)=>G('M18 24h12l3 17H15z','#fff8e7','#d9c9a3')+G('M4 25Q6 5 24 5t20 20q-20 6-40 0z',a,b)+L('M12 18q4-7 12-8'),
bun:(a,b)=>G('M4 34Q5 14 24 9t20 25q-20 12-40 0z',a,b)+L('M24 10v10M17 12l3 9M31 12l-3 9',b,2),
bowl:(a,b)=>bowl('#e8584a','#7d0f0f',G(O(24,23,17,8),a,b)+L('M10 23q4-6 8 0t8 0t8 0',b,2)),
shrimp:(a,b)=>G('M10 12Q34 2 41 22T24 42l-3-7q13-2 11-12T12 21z',a,b)+L('M24 9l-2 9M34 14l-7 7M37 26l-9 1',b,2)+G(O(12,15,2),'#000','#000'),
chili:(a,b)=>G('M34 10Q42 18 32 30T6 42Q20 30 24 18T34 10z',a,b)+L('M34 10q0-6 8-7','#2e7d32',4)};
EX.flat().forEach(([,k])=>{const[t,a,b]=k.split('|');if(T[t])ART[k]=T[t](a,b)});
const url=e=>'data:image/svg+xml,'+encodeURIComponent(sv(ART[e]));
const IMG={};for(const e in ART){IMG[e]=new Image();IMG[e].onload=()=>draw();IMG[e].src=url(e)}
window.IC=e=>ART[e]?`<img src='${url(e)}' alt="">`:'';
const emo0=emo;emo=(e,x,y,s)=>{const i=IMG[e];if(!i)return emo0(e,x,y,s);s*=1.35;g.drawImage(i,x-s/2,y-s/2,s,s)};
// ตัดอีโมจิออกจากข้อความบนจอ
const clean=n=>{if(n.nodeType===3){const t=n.nodeValue.replace(/⭐/g,'★').replace(/⏱/g,'เวลา').replace(/✋/g,'หยิบ').replace(/(?![★▲▶▼◀])[\p{Extended_Pictographic}\uFE0F]/gu,'');if(t!==n.nodeValue)n.nodeValue=t}else if(!/SCRIPT|STYLE/.test(n.nodeName))n.childNodes.forEach(clean)};
new MutationObserver(m=>m.forEach(r=>r.type==='characterData'?clean(r.target):r.addedNodes.forEach(clean))).observe(document.body,{subtree:true,childList:true,characterData:true});
clean(document.body);
// เสียงครัว
let ac;const vol=()=>muted?0:Math.max(.2,mvol);
function noise(d,f,v){ac??=new AudioContext();ac.resume();const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)*(Math.random()<.15?1:.35);
 const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g2=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g2.gain.value=v*vol();s.connect(q).connect(g2).connect(ac.destination);s.start()}
const chop=()=>{noise(.07,1400,.5);beep(110,.08,'triangle',.08*vol())},clink=()=>{beep(1900,.18,'sine',.04*vol());beep(2750,.12,'sine',.025*vol())};
addEventListener('pointerdown',e=>{const b=e.target.closest?.('button,select');if(!b)return;if(b.id==='go'){noise(2.2,3800,.35);[0,250,500].forEach(t=>setTimeout(chop,t));for(let i=0;i<10;i++)setTimeout(()=>beep(220+Math.random()*300,.07,'sine',.05),700+i*140);setTimeout(clink,2300)}else{chop();clink()}},true);
// กดค้างแล้วเดินต่อเนื่อง
const KEYS=/^(Key[WASDIJKL]|Arrow)/,held={};
const fire=code=>onkeydown?.({code,repeat:false,preventDefault(){}});
const stop=k=>{clearInterval(held[k]);delete held[k]};
addEventListener('keydown',e=>{if(!KEYS.test(e.code)||/INPUT|SELECT/.test(e.target.nodeName))return;e.preventDefault();e.stopImmediatePropagation();if(held[e.code])return;fire(e.code);held[e.code]=setInterval(()=>fire(e.code),115)},true);
addEventListener('keyup',e=>stop(e.code),true);addEventListener('blur',()=>Object.keys(held).forEach(stop));
document.querySelectorAll('[data-d]').forEach(b=>{let t;const up=()=>clearInterval(t);b.style.touchAction='none';b.oncontextmenu=e=>e.preventDefault();
 b.addEventListener('pointerdown',()=>{up();t=setInterval(()=>b.onclick(),125)});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,up))});
// ลูกค้าเดินเข้าร้าน
const line=new Map(),place=$('place');
setInterval(()=>{const list=lobby?[]:orders,step=Math.min(110,(place.clientWidth-60)/4);
 for(const[o,el]of line)if(!list.includes(o)){line.delete(o);el.className='walker go '+(o.t>0?'happy':'mad');el.style.left='105%';setTimeout(()=>el.remove(),1300)}
 list.forEach((o,i)=>{let el=line.get(o);if(!el){el=document.createElement('div');el.className='walker';el.style.left='105%';el.innerHTML=face(o,0)+'<i></i><i></i>';place.append(el);line.set(o,el);el.offsetWidth;clink()}
  const to=10+i*step+'px';if(el.style.left!==to){el.style.left=to;el.classList.add('go');clearTimeout(el.tm);el.tm=setTimeout(()=>el.classList.remove('go'),1100)}})},200);
// ฉากโหลด
$('load').innerHTML=`<img class="logo" src="logo.png" alt="ZEP"><h1>ครัวระเบิด</h1><svg viewBox="0 0 240 130" aria-hidden="true"><defs><clipPath id="pot"><path d="M55 40h130v55q0 28-30 28H85q-30 0-30-28z"/></clipPath></defs><path d="M55 55H30v14h25M185 55h25v14h-25" fill="#777"/><g clip-path="url(#pot)"><rect width="240" height="130" fill="#360000"/><g id="liq" transform="translate(0,105)"><path id="wave" d="M0 0q20-12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V140H0z" fill="#e8591c"/></g></g><path d="M55 40h130v55q0 28-30 28H85q-30 0-30-28z" fill="none" stroke="#ffc857" stroke-width="4"/><g class="steam" fill="none" stroke="#fff8" stroke-width="5" stroke-linecap="round"><path d="M90 32q-12-12 0-24M120 32q12-12 0-24M150 32q-12-12 0-24"/></g></svg><button id="go">เข้าครัว</button>`;
$('go').onclick=()=>{const b=$('go');b.disabled=true;let p=0;const t=setInterval(()=>{p+=4;b.style.setProperty('--p',p+'%');b.textContent='กำลังอุ่นเตา '+p+'%';$('liq').setAttribute('transform',`translate(0,${120-p*.75})`);if(p>=100){clearInterval(t);$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,500)}},90)};
const fs=$('fs');if(fs)fs.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="#fff" stroke-width="2"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5"/></svg>';
const scene0=scene;scene=()=>{scene0();document.body.style.removeProperty('background')};document.body.style.removeProperty('background');
document.head.insertAdjacentHTML('beforeend',`<style>
html body{background:radial-gradient(circle at 50% 0,#360000,#000 75%)!important}
html body #load{background:radial-gradient(circle,#360000,#000 70%);gap:8px}
#load .logo{width:min(46vw,34vh,260px);animation:float 2.4s ease-in-out infinite;filter:drop-shadow(0 6px 0 #360000) drop-shadow(0 12px 18px #000)}
#load h1{margin:0;font-size:clamp(34px,8vw,60px);color:#ffc857;text-shadow:0 2px 0 #c43a12,0 4px 0 #8a1a08,0 6px 0 #360000,0 12px 20px #000;animation:boom 1.6s ease-in-out infinite}
#load svg{width:min(70vw,280px,40vh)}.steam{animation:steam 1.6s ease-in-out infinite}
html body main .box,html body main #orders>div.cust{box-shadow:0 5px 0 #000,0 10px 18px #0008,inset 0 1px 0 #fff3}
html body main #top{background:linear-gradient(#5c0a0a,#360000)!important;border:2px solid #ffc857;color:#ffe9b0;font-weight:700}
html body button:not(#_){background:linear-gradient(#7a1010,#360000)!important;border:2px solid #ffc857!important;color:#fff;box-shadow:0 5px 0 #000,inset 0 2px 0 #fff3!important;transition:transform .1s,filter .15s}
html body button:not(#_):hover{filter:brightness(1.25);transform:translateY(-2px)}html body button:not(#_):active{transform:translateY(4px);box-shadow:0 1px 0 #000!important}
html body #menu .box,html body #sh .box{background:linear-gradient(160deg,#360000,#000);border:2px solid #ffc857;animation:pop .35s}
html body main #c{filter:drop-shadow(0 8px 14px #000)}
.cust header .who{animation:float 2s ease-in-out infinite}.cust.new{animation:pop .45s}
.cust li img{width:30px;height:30px;filter:drop-shadow(0 2px 1px #0006)}
html body main #place{display:block!important;position:relative;overflow:hidden;height:92px!important;min-height:92px;border:2px solid #ffc857}
.walker{position:absolute;bottom:2px;width:46px;transition:left 1s ease-in-out}.walker svg{display:block;width:46px;height:56px;filter:drop-shadow(0 3px 2px #0008)}
.walker i{display:inline-block;width:8px;height:10px;margin:-2px 0 0 10px;background:#1a0c08;border-radius:3px;vertical-align:top}
.walker.go svg{animation:bob .25s infinite alternate}.walker.go i{animation:step .25s infinite alternate}.walker.go i+i{animation-delay:-.25s}.happy{filter:brightness(1.2)}.mad{filter:sepia(1) saturate(6) hue-rotate(-35deg)}
@media (orientation:portrait),(max-height:520px){html body main #place{height:66px!important;min-height:66px}.walker{width:32px}.walker svg{width:32px;height:39px}.walker i{width:6px;height:8px;margin-left:7px}#pname{display:none}.cust li img{width:22px;height:22px}}
@keyframes float{50%{transform:translateY(-6px)}}@keyframes boom{50%{transform:scale(1.06)}}@keyframes pop{from{transform:scale(.6);opacity:0}70%{transform:scale(1.05)}}@keyframes bob{to{transform:translateY(-4px) rotate(4deg)}}@keyframes step{to{transform:translateY(-6px)}}@keyframes steam{50%{transform:translateY(-6px);opacity:.3}}
#pname{z-index:2;background:#000a;padding:0 8px;border-radius:8px;left:6px!important}
html body main #use{height:auto!important;min-height:56px;font-size:12px!important;line-height:1.2}
</style>`);
orders.forEach(o=>o.seen=0);cards();
})();
