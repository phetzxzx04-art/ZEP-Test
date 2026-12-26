// สุ่มด่าน + เหตุการณ์ป่วนครัว (หัวห้องเป็นคนสั่ง เพื่อนเห็นผ่านการซิงก์)
(()=>{
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)];
let lastLv=-1,wait=14,prev=-1;
const s0=start;
start=(...a)=>{let i;do i=rnd(NEWL.length);while(i===lastLv);level=lastLv=i;wait=14;s0(...a)};
const freeKeys=types=>MAP.flatMap((r,y)=>[...r].map((t,x)=>types.includes(t)&&!cells[x+','+y]?[x,y]:0).filter(Boolean));
const EVENTS=[
 ['แผ่นดินไหว! สถานีย้ายที่',()=>{const at=freeKeys('MVRFEBSPWKTXAZGH'),g2=MAP.map(r=>[...r]),k=at.map(([x,y])=>g2[y][x]);for(let i=k.length-1;i>0;i--){const j=rnd(i+1);[k[i],k[j]]=[k[j],k[i]]}at.forEach(([x,y],i)=>g2[y][x]=k[i]);MAP=g2.map(r=>r.join(''));return true}],
 ['ไฟลุก! เตาระเบิด รีบคว้าถังดับเพลิง',()=>{const at=freeKeys('S');if(!at.length)return;cells[pick(at).join()]={i:'burnt',n:24,fire:true,f:0};return true}],
 ['ไฟดับ! มองไม่เห็นชั่วคราว',()=>true],
 ['ลูกค้าแห่เข้าร้าน!',()=>{if(orders.length>MAXO())return;add();add();while(orders.length>MAXO()+1)orders.pop();return true}],
 ['ผีครัวอาละวาด! ของบนเคาน์เตอร์สลับที่',()=>{const keys=Object.keys(cells).filter(k=>{const[x,y]=k.split(',');return MAP[y][x]==='='&&!(rat&&rat.k===k)});const spots=freeKeys('=').map(p=>p.join());if(!keys.length||!spots.length)return;keys.forEach(k=>{if(!spots.length)return;const to=spots.splice(rnd(spots.length),1)[0];cells[to]=cells[k];delete cells[k]});return true}],
 ['วาร์ปป่วน! เชฟสลับตำแหน่ง',()=>{if(chefs.length<2)return;const p=chefs.map(c=>[c.x,c.y]);p.push(p.shift());chefs.forEach((c,i)=>{[c.x,c.y]=p[i];c.px=c.x;c.py=c.y});return true}],
 ['จานหล่นแตกเลอะ! ต้องไปล้าง',()=>{if(clean<1)return;const n=Math.min(2,clean);clean-=n;dirty+=n;return true}]];
setInterval(()=>{if(over||lobby||tut||left<=8||--wait>0)return;
 for(let tries=0;tries<10;tries++){const i=rnd(EVENTS.length);if(i===prev||!EVENTS[i][1]())continue;prev=i;say(EVENTS[i][0]);beep(880,.15,'square',.06);setTimeout(()=>beep(660,.25,'square',.06),170);draw();break}
 wait=13+rnd(8)},1000);
// เอฟเฟกต์บนจอของทุกคน
document.body.insertAdjacentHTML('beforeend','<div id="alarm" hidden></div>');
const KEY=/^(แผ่นดินไหว|ไฟลุก|ไฟดับ|ลูกค้าแห่|ผีครัว|วาร์ป|จานหล่น)/;let seen='',hide,dark;
new MutationObserver(()=>{const t=$('msg').textContent;if(t===seen)return;seen=t;if(!KEY.test(t))return;
 const a=$('alarm'),c=$('c');a.textContent=t;a.hidden=false;clearTimeout(hide);hide=setTimeout(()=>a.hidden=true,2600);
 c.classList.remove('quake');void c.offsetWidth;if(/^(แผ่นดินไหว|ไฟลุก|จานหล่น)/.test(t))c.classList.add('quake');
 if(t.startsWith('ไฟดับ')){c.classList.add('dark');clearTimeout(dark);dark=setTimeout(()=>c.classList.remove('dark'),6000)}
}).observe($('msg'),{childList:true,characterData:true,subtree:true});
document.head.insertAdjacentHTML('beforeend',`<style>
html body #levels{display:none!important}
#alarm{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:5;pointer-events:none;width:max-content;max-width:90vw;text-align:center;padding:10px 22px;border-radius:16px;border:3px solid #ffc857;background:linear-gradient(#a01a0a,#360000);color:#fff3c4;font-weight:700;font-size:clamp(16px,3.5vw,28px);box-shadow:0 8px 0 #000,0 0 30px #ff5a1f;animation:alarm .4s ease-in-out 4 alternate}
#alarm[hidden]{display:none}
#c.quake{animation:quake .12s linear 12}
html body main #c.dark{filter:brightness(.07)!important;animation:flick 6s linear}
@keyframes alarm{to{transform:translateX(-50%) scale(1.08)}}@keyframes quake{25%{transform:translate(-9px,4px)}75%{transform:translate(9px,-4px)}}@keyframes flick{0%,6%,94%{filter:brightness(1)}3%,9%,90%{filter:brightness(.1)}}
</style>`);
})();
