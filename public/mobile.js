// หน้าจอมือถือ: จัดใหม่ทั้งแนวตั้ง/แนวนอน + จอยลาก
(()=>{
if(!document.body.classList.contains('touch'))return;
const pad=document.querySelector('.pad .d'),stick=document.createElement('div');stick.id='stick';stick.innerHTML='<i></i>';pad.append(stick);
const knob=stick.firstChild;let dir=null,timer,id=null;
const press=()=>dir&&pad.querySelector(`[data-d="${dir}"]`).onclick?.();
const set=d=>{if(d===dir)return;dir=d;clearInterval(timer);stick.dataset.d=d||'';if(d){press();timer=setInterval(press,125)}};
const drag=e=>{if(e.pointerId!==id)return;const r=stick.getBoundingClientRect(),m=r.width*.32;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const len=Math.hypot(x,y)||1,k=Math.min(1,m/len);knob.style.transform=`translate(${x*k}px,${y*k}px)`;
 set(len<r.width*.14?null:Math.abs(x)>Math.abs(y)?(x>0?'1,0':'-1,0'):(y>0?'0,1':'0,-1'))};
const end=()=>{id=null;set(null);knob.style.transform=''};
stick.onpointerdown=e=>{e.preventDefault();id=e.pointerId;stick.setPointerCapture(id);drag(e)};stick.onpointermove=drag;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=end;stick.oncontextmenu=e=>e.preventDefault();addEventListener('blur',end);
const T='html body.touch:not(#_)',M=T+' main';
document.head.insertAdjacentHTML('beforeend',`<style>
${T} :is(#ds,#mu,.vol,#sw){display:none!important}
${T} #menu{overflow:auto;align-items:safe center}
${M}{display:grid;gap:5px;overflow:hidden;width:100%;height:100dvh;-webkit-touch-callout:none}
${M}>*{min-width:0;min-height:0}
${M} [hidden]{display:none!important}
${M} .pad{display:contents}
${M} #c{position:static!important;grid-area:cv;width:100%!important;height:100%!important;min-height:0;object-fit:contain}
${M} #top{grid-area:top;height:32px;min-height:32px;padding:4px 44px 4px 8px;font-size:13px;display:flex;justify-content:space-between;align-items:center}
${M} #orders{grid-area:ord;height:auto;min-height:0;flex-wrap:nowrap!important;gap:5px;justify-content:center}
${M} #orders>div.cust{flex:1 1 0;min-width:0;max-width:200px;padding:3px;gap:2px;border-width:3px}
${M} .cust header{flex-direction:row;text-align:left;gap:3px}${M} .cust header .who{width:26px;height:30px}
${M} .cust header small,${M} .cust p{display:none}${M} .cust header b{font-size:10px}${M} .cust em{font-size:12px;line-height:1.15}
${M} .cust ul{flex-wrap:nowrap;gap:2px}${M} #orders .cust li{flex:1 1 0;min-width:0;padding:1px;box-shadow:none;border-width:1px}
${M} #orders .cust li i{width:24px;height:24px;border-width:1px}${M} #orders .cust li img{width:20px;height:20px}
${M} .cust li b{font-size:9px;white-space:nowrap;overflow:hidden;max-width:100%}${M} #orders .cust li small{font-size:8px;padding:0 2px}${M} .cust li small svg{display:none}
${M} #lobby{grid-area:ord;gap:4px;padding:4px;margin:0!important;align-self:start;z-index:2}
${M} #levels button{padding:5px;font-size:12px}${M} #levels small{display:none}
${M} #msg{grid-area:msg;height:26px;min-height:26px;padding:3px 8px;font-size:11px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
${M} #tip{display:none}
${M} .pad .d{grid-area:joy;display:flex;align-items:center;justify-content:center;width:auto;align-self:end;justify-self:start}
${M} .pad .d>button{display:none}
${M} .pad .a{grid-area:act;display:flex;flex-direction:row;flex-wrap:wrap-reverse;justify-content:flex-end;align-content:flex-start;align-self:end;width:auto;gap:8px}
${M} .a button{flex:none;width:64px;height:64px!important;min-height:0;border-radius:50%!important;padding:2px;font-size:10px!important;line-height:1.1;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center}
${M} .a #use{width:88px;height:88px!important;font-size:11px!important;background:radial-gradient(circle at 40% 30%,#c8321e,#5a0505)!important}
${M} #tolobby{grid-area:back;align-self:start;margin:0!important;padding:5px!important;font-size:11px!important;min-height:30px}
#stick{width:136px;height:136px;border-radius:50%;touch-action:none;position:relative;display:grid;place-items:center;border:3px solid #ffc857;background:radial-gradient(circle,#1a0303 38%,#5a0a0a 72%,#360000);box-shadow:0 6px 0 #000,inset 0 4px 14px #000}
#stick::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23ffc857'%3E%3Cpath d='M50 7l8 11H42zM50 93l-8-11h16zM7 50l11-8v16zM93 50l-11 8V42z'/%3E%3C/svg%3E")}
#stick i{width:62px;height:62px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 38% 30%,#fff3c4,#ffb52e 45%,#a84a0a);box-shadow:0 7px 10px #000a,inset 0 -4px 6px #0006;z-index:1}
@media (orientation:portrait){
 ${M}{grid-template-columns:136px minmax(0,1fr);grid-template-rows:auto auto auto auto auto minmax(150px,1fr);grid-template-areas:"top top" "plc plc" "ord ord" "cv cv" "msg msg" "joy act";align-content:start}
 ${M} #place{grid-area:plc;display:block!important;height:56px!important;min-height:56px}
 ${M} #c{height:auto!important;aspect-ratio:13/9}
 ${M} #tolobby{grid-area:joy;justify-self:start;z-index:2}
 ${M} .pad .d{margin-bottom:12px!important;margin-left:6px!important}${M} .pad .a{margin:0 6px 12px 0!important}
}
@media (orientation:portrait) and (max-height:700px){${M} #place{display:none!important}${M}{grid-template-areas:"top top" "top top" "ord ord" "cv cv" "msg msg" "joy act"}}
@media (orientation:landscape){
 ${M}{padding-left:max(8px,env(safe-area-inset-left));grid-template-columns:144px minmax(0,1fr) 184px;grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"joy top ord" "joy cv ord" "joy msg ord"}
 ${M} #place{display:none!important}
 ${M} #orders{flex-direction:column;justify-content:flex-start;overflow:hidden;padding:34px 0 136px}
 ${M} #orders>div.cust{flex:0 1 auto;max-width:none;flex-direction:row;flex-wrap:wrap;align-items:center}
 ${M} .cust header{flex:1 1 0;min-width:0}${M} .cust header .who{display:none}
 ${M} #orders .cust li{flex:0 0 26px;background:none;border:0}${M} .cust li b,${M} .cust li span{display:none!important}
 ${M} .cust .wait{flex:1 0 100%;height:5px}
 ${M} .pad .d{margin-bottom:10px!important}${M} .pad .a{position:fixed;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));width:184px;margin:0!important;gap:5px}
 ${M} .a button{width:56px;height:56px!important}${M} .a #use{width:72px;height:72px!important}
 ${M} #tolobby{grid-area:joy;justify-self:start;z-index:2}
 ${M} #lobby{grid-area:ord;margin-top:34px!important;max-height:calc(100% - 170px);overflow:auto;align-content:flex-start}
 ${M} #levels{grid-template-columns:repeat(2,1fr);max-height:140px}
}
</style>`);
})();
