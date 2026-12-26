// ธีม ZEP ครัวระเบิด: ไอคอน เสียง ลูกค้าเดิน เดินลื่น หน้าโหลด
(()=>{
document.title='ZEP ครัวระเบิด';
const sv=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" stroke="#2a1108" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
const P=(d,f='none')=>`<path d="${d}" fill="${f}"/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const bowl=(f,t)=>t+P('M3 16h26q-2 13-13 13T3 16z',f);
const ART={'🥗':bowl('#e9d8b4',C(10,14,5,'#4caf50')+C(19,12,6,'#8bc34a')+C(24,15,3,'#e53935')),
'🥩':P('M5 12Q14 2 25 8T25 23Q13 33 6 23T5 12z','#d9434e')+C(13,15,3,'#fff3e0'),
'🍚':bowl('#c62828',P('M5 16Q8 4 16 6T27 16z','#fff')),
'🐟':P('M3 16Q12 4 23 16Q12 28 3 16zM22 16l8-8v16z','#4fa8dc')+C(9,14,1.5,'#000'),
'🍳':P('M4 13Q8 2 18 6T28 18Q22 31 12 26T4 13z','#fff')+C(16,16,6,'#ffb300'),
'🌿':P('M16 30V14')+P('M16 16Q2 18 4 4Q18 4 16 16zM16 21Q29 23 28 10Q15 10 16 21z','#43a047'),
'🍜':bowl('#c62828',P('M8 15Q10 6 14 15Q17 6 20 15Q23 6 25 15','#ffe082')+P('M17 3l12 8M13 3l12 10')),
'🍙':P('M16 3Q21 3 29 22Q31 29 23 29H9Q1 29 3 22Q11 3 16 3z','#fff')+P('M10 19h12v10H10z','#1b3a24'),
'🍥':C(16,16,13,'#fff')+P('M16 16q4-1 3-5t-7-2t-2 10t12 3','none').replace('fill="none"','fill="none" style="stroke:#ec407a;stroke-width:3"'),
'🍅':C(16,18,12,'#e53935')+P('M16 10l-7-4 7 1 1-5 2 5 6 0-6 3z','#43a047'),
'🍝':bowl('#fff',P('M6 16Q8 5 16 8T26 16z','#ffcc4d')+C(16,10,4,'#d84315')),
'🥑':P('M16 2Q23 3 23 12Q30 30 16 30T9 12Q9 3 16 2z','#7cb342')+C(16,21,5,'#795548'),
'🌮':P('M2 25Q4 7 16 7T30 25z','#f4b942')+P('M6 17q4-9 8-3q4-8 8 0q3-3 5 4','#66bb6a'),
'🧀':P('M3 14L22 5l7 9v13H3z','#ffca28')+C(11,21,3,'#c98a00')+C(22,19,2,'#c98a00'),
'🥔':P('M4 19Q4 6 18 6T28 17Q26 28 14 27T4 19z','#c9995b')+C(12,15,1,'#000')+C(20,20,1,'#000')};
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
