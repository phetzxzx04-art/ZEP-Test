// จัดหน้าจอให้เต็ม: จอแนวนอน = ครัวซ้าย แผงขวา / จอแนวตั้ง = เรียงบนลงล่าง
(()=>{
const M='html body.pc main,html body.touch main',O='html body main #orders';
document.head.insertAdjacentHTML('beforeend',`<style>
html,body{height:100%;overflow:hidden}
${M}{position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100dvh;zoom:1;display:flex;flex-direction:column;flex-wrap:nowrap;gap:6px;border:0;border-radius:0;box-shadow:none;overflow-x:hidden;overflow-y:auto;
 padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}
main>*{flex:none;margin:0!important}
html body main #c{width:100%!important;max-width:100%!important;object-fit:contain;border-radius:0;box-shadow:none}
@media (orientation:portrait){
 html body main #c{flex:1 1 0;min-height:200px;height:0!important}
 #place{display:none}
 html body main #msg{height:34px;font-size:12px}
 html body main #top{height:36px;min-height:36px;padding:6px 10px;font-size:14px}
 ${O}{min-height:0}
 ${O}>div.cust{gap:3px;padding:4px}
 ${O} .who{width:40px;height:46px}
 ${O} li i{font-size:18px}
 ${O} p{display:none}
 html body.touch .d{grid-template:repeat(3,48px)/repeat(3,48px)}
 html body.touch .a button{height:46px;min-height:46px}
}
@media (orientation:landscape){
 ${M}{--side:clamp(280px,32vw,500px);padding-left:calc(100% - var(--side))}
 html body main #c{position:absolute;left:6px;top:6px;width:calc(100% - var(--side) - 14px)!important;height:calc(100% - 12px)!important}
 ${O}{flex-wrap:wrap!important;min-height:0}
 ${O}>div.cust{flex:1 1 40%;max-width:none}
 html body main .pad{flex-wrap:wrap;justify-content:center}
}
@media (orientation:landscape) and (max-height:520px){
 #place,html body main #msg{display:none}
 ${O} .who{width:32px;height:38px}
 ${O} p{display:none}
 ${O} li i{font-size:16px}
 html body.touch .d{grid-template:repeat(3,40px)/repeat(3,40px)}
 html body.touch .a button{height:40px;min-height:40px}
}
#fs{position:fixed;right:6px;top:max(6px,env(safe-area-inset-top));z-index:5;width:34px;height:30px;padding:0;font-size:18px}
</style>`);
if(document.fullscreenEnabled){const b=document.createElement('button');b.id='fs';b.textContent='⛶';b.setAttribute('aria-label','เต็มจอ');
 b.onclick=()=>{b.blur();document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()};document.body.append(b)}
})();
