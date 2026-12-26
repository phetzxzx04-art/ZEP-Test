// ลูกค้าในการ์ดออเดอร์: ตัวละคร 6 แบบ + ป้ายวัตถุดิบพร้อมวิธีทำ
(()=>{
const hash=s=>[...(s||'ก')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
const BASE={cveg:['ผัก','หั่น'],kmeat:['เนื้อ','หั่น+เตา'],kfish:['ปลา','หั่น+เตา'],krice:['ข้าว','เตา'],kegg:['ไข่','เตา']};
const info=k=>{const icon=(FPIC[k]||'🍽').replace(/🔪|🔥/g,'');if(BASE[k])return[icon,...BASE[k]];
 const e=EX[ID.indexOf(k.slice(1,3))]['abcd'.indexOf(k[3])];return[icon,e[0],k[0]==='c'?'หั่น':'เตา']};
function face(o,mood){const n=hash(o.w),p=o.p??1,
 skin=['#ffd9b8','#f0b98f','#d49a70','#a06a47'][n%4],hair=['#2b1b17','#6b3f22','#d9a441','#a8322a'][(n>>3)%4],
 shirt=['#e8604c','#43a047','#7e57c2','#37474f','#f0a52e','#ec6fa8'][p];
 const P=(d,f)=>`<path d="${d}" fill="${f}"/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
 S=(d,w=2.2,f='#2a1a12')=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`;
 let h=P('M8 76Q9 53 32 53T56 76z',shirt)+C(32,34,21,skin);
 h+=[P('M11 32L10 15L19 19L22 6L30 15L39 4L42 15L53 10L51 21L58 24L52 32Q32 12 11 32z',hair),
  C(32,9,9,'#cfcfd6')+P('M11 34Q10 11 32 11T53 34Q32 16 11 34z','#cfcfd6'),
  P('M11 30Q13 11 32 12T53 30Q32 19 11 30z',hair),
  P('M19 3h26v15H19z','#1c1c24')+P('M9 17h46v5H9z','#1c1c24')+P('M19 13h26v4H19z','#c62828'),
  P('M11 27Q13 9 32 9T53 27z','#2e7d32')+P('M40 24h22v5H40z','#1b5e20'),
  C(8,36,8,hair)+C(56,36,8,hair)+P('M11 32Q11 11 32 12T53 32Q32 18 11 32z',hair)+C(11,27,4,'#ff4d8d')+C(53,27,4,'#ff4d8d')][p];
 h+=C(24,35,2.8,'#1a100c')+C(40,35,2.8,'#1a100c');
 h+=mood===2?S('M18 26L29 31M46 26L35 31',3)+P('M24 50Q32 39 40 50z','#5a1010'):mood===1?S('M26 46h12'):S('M24 43Q32 52 40 43')+C(17,42,3.5,'#ff7a7a88')+C(47,42,3.5,'#ff7a7a88');
 if(p===1||p===3)h+=`<g fill="none" stroke="#5d4037" stroke-width="1.6"><circle cx="40" cy="35" r="7"/>${p===1?'<circle cx="24" cy="35" r="7"/><path d="M31 35h2"/>':'<path d="M47 37l5 18"/>'}</g>`;
 if(p===2&&mood<2)h+=S('M18 28l11 2M46 28l-11 2',3.5);
 if(p===4)h+=C(52,62,8,'#ffd54f')+`<text x="52" y="66" font-size="11" font-weight="700" text-anchor="middle" fill="#6d4c00">฿</text>`;
 return `<svg class="who" viewBox="0 0 64 76" aria-hidden="true">${h}</svg>`}
window.face=face;
const KNIFE='<svg viewBox="0 0 16 16"><path d="M1 11L11 1q4 3-1 8H6l-3 5z" fill="currentColor"/></svg>',FIRE='<svg viewBox="0 0 16 16"><path d="M8 1q1 4 4 6t0 6q-4 4-8 0T4 6q1 2 2 2Q5 4 8 1z" fill="currentColor"/></svg>';
const step=how=>how.split('+').map(s=>`<small class="${s==='หั่น'?'cut':'hot'}">${s==='หั่น'?KNIFE:FIRE}${s}</small>`).join('');
const seen=new Map();
// สร้างการ์ดครั้งเดียวต่อออเดอร์ แล้วแก้เฉพาะส่วนที่เปลี่ยน จึงไม่กระพริบ
cards=()=>{const box=$('orders');
 for(const[o,v]of seen)if(!orders.includes(o)){v.el.remove();seen.delete(o)}
 orders.forEach((o,n)=>{const T=TYPE[o.p]||TYPE[1];let v=seen.get(o);
  if(!v){const el=document.createElement('div');el.className='cust new';
   el.innerHTML=`<header><span class="pic"></span><span><b>${o.w}</b><small>${T[1]}</small><em>${o.n}</em></span></header><ul>${o.need.map(k=>{const[i,name,how]=info(k);return `<li><i>${window.IC?IC(i):''}</i><b>${name}</b><span>${step(how)}</span></li>`}).join('')}</ul><p></p><div class="wait"><div></div></div>`;
   seen.set(o,v={el,m:-1});setTimeout(()=>el.classList.remove('new'),500)}
  if(box.children[n]!==v.el)box.insertBefore(v.el,box.children[n]||null);
  const r=Math.max(0,o.t/(o.max||75)),m=r>.6?0:r>.3?1:2,col=['#2e9e44','#f57c00','#e53935'][m],bar=v.el.querySelector('.wait div');
  if(m!==v.m){v.m=m;v.el.style.borderColor=bar.style.background=col;v.el.querySelector('.pic').innerHTML=face(o,m);v.el.querySelector('p').textContent='“'+T[2+m]+'”'}
  bar.style.width=r*100+'%'});
 while(box.children.length>orders.length)box.lastChild.remove();
 scene()};
const Q='html body main #orders';
document.head.insertAdjacentHTML('beforeend',`<style>
#walk{display:none}#place,.pc #place{height:30px!important;padding:0!important}#pname{font-size:14px;top:4px}
${Q}{height:auto;min-height:190px;align-items:stretch;overflow:visible}
${Q}>div.cust{flex:1 1 0;min-width:0;max-width:320px;display:flex;flex-direction:column;gap:5px;padding:6px;white-space:normal;overflow:hidden;background:#fff8ec;color:#2a0a0a;border:4px solid;border-radius:14px;container-type:inline-size}
${Q} .cust *{white-space:normal;margin:0;padding:0}
${Q} header{display:flex;gap:6px;align-items:center}${Q} .who{width:56px;height:66px;flex:none}
${Q} header span{display:flex;flex-direction:column;min-width:0;line-height:1.25}${Q} header b{font-size:13px}${Q} header small{font-size:11px;opacity:.65}${Q} em{font-style:normal;font-weight:700;font-size:17px;color:#8f1616}
${Q} ul{display:flex;flex-wrap:wrap;gap:4px;list-style:none;justify-content:center}
${Q} li{flex:1 1 48px;display:flex;flex-direction:column;align-items:center;background:#fff;border:1.5px solid #d9b98c;border-radius:9px;padding:2px;line-height:1.2}
${Q} li i{font-style:normal;font-size:24px}${Q} li b{font-size:12px}${Q} li small{font-size:10px;color:#a0440e}
${Q} p{font-size:11px;text-align:center;opacity:.75}
${Q} .wait{height:7px;margin-top:auto;background:#0002;border-radius:4px}${Q} .wait div{height:100%;border-radius:4px}
@container (max-width:150px){${Q} header{flex-direction:column;text-align:center;gap:0}${Q} em{font-size:14px}${Q} p{display:none}}
html body main #orders .cust li{background:linear-gradient(#5a1a10,#2a0805);border:2px solid #c9872f;border-radius:12px;color:#fff3d6;box-shadow:inset 0 2px 0 #fff2,0 3px 0 #1a0400;padding:4px 2px}
html body main #orders .cust li i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#fffdf4,#e9cf9d);border:2px solid #c9872f}
html body main #orders .cust li img{width:36px;height:36px;filter:none}
html body main #orders .cust li span{display:flex;gap:2px;flex-wrap:wrap;justify-content:center}
html body main #orders .cust li small{display:flex;align-items:center;gap:2px;font-size:10px;font-weight:700;color:#fff;border-radius:6px;padding:0 4px}
.cust small.cut{background:#1f7a8c}.cust small.hot{background:#d4541a}.cust small svg{width:9px;height:9px}
@media (orientation:portrait),(max-height:520px){html body main #orders .cust li i{width:30px;height:30px}html body main #orders .cust li img{width:24px;height:24px}}
</style>`);
draw()})();
