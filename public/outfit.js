// ห้องแต่งตัวใหม่ + ของแต่งเพิ่ม (ค่าลำดับ 0 = แบบเริ่มต้น ของเก่าที่บันทึกไว้จึงใช้ได้)
(()=>{
const HAIR=['#1d1410','#6b3f22','#e8b84a','#b8321f','#e86aa8','#3f8fe0','#8e5cd9','#e8e8ee','#3faf6a'],SKIN=['#ffdcbc','#f2c092','#c98f62','#8a5a3b'];
OPT[1][2].push('บ๊อบ','เปียคู่','มวยสูง','แสกข้าง','โมฮอว์ก','หัวฟู');
OPT[2][2].push('ฟ้า','ม่วง','ขาว','เขียว');
OPT[4][2].push('โบว์','มงกุฎ','หูแมว','ผ้าโพก','ไหมพรม','ดอกไม้','หมวกฟาง');
OPT.push(['u','ชุด',['ผ้ากันเปื้อน','เสื้อเชฟ','เดรส','เอี๊ยม','สูทผูกไท','กิโมโน','ลายทาง']],
 ['f','ใบหน้า',['ปกติ','แว่นกลม','แว่นดำ','หนวด','เครา','ลิปสติก','กระ']],
 ['a','เครื่องประดับ',['ไม่มี','ต่างหู','สร้อยคอ','ผ้าพันคอ','หูฟัง','ปีก']]);
const tri=(col,a,b,c,d,e,f)=>{g.fillStyle=col;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.fill()};
dress=(l,c,x,y,sw)=>{const sk=SKIN[l.s||0],hr=HAIR[l.hc||0],front=c.dy>=0,d=c.dx*3,h=l.h||0,u=l.u||0,f=l.f||0,a=l.a||0,t=l.t||0,cc=c.c;
 if(a===5){o(x-13,y+2,7,11,'#fff');o(x+13,y+2,7,11,'#fff')}
 // ผมด้านหลัง
 if(h===1)r(x-11,y-10,22,17,hr,8);if(h===5)r(x-12,y-11,24,13,hr,6);if(h===10)o(x,y-9,15,13,hr);
 o(x-11,y+5+sw*4,3,3,sk);o(x+11,y+5-sw*4,3,3,sk);r(x-10,y-1,20,13,cc,6);if(l.g||u===2)tri(cc,x-13,y+13,x,y-1,x+13,y+13);
 if(u===0)r(x-5,y+2,10,10,'#fff',3);
 else if(u===1){r(x-8,y,16,12,'#fff',4);[2,6,10].forEach(n=>{o(x-3,y+n,1,1,cc);o(x+3,y+n,1,1,cc)})}
 else if(u===2){r(x-9,y+5,18,2,'#fff');o(x,y+2,2,2,'#fff')}
 else if(u===3){r(x-7,y+4,14,9,'#3b6ea5',3);r(x-7,y,3,6,'#3b6ea5');r(x+4,y,3,6,'#3b6ea5');o(x-5,y+5,1,1,'#ffd35c');o(x+5,y+5,1,1,'#ffd35c')}
 else if(u===4){r(x-10,y-1,20,13,'#252a3a',6);tri('#fff',x-5,y,x+5,y,x,y+8);tri(cc,x-2,y+1,x+2,y+1,x,y+10)}
 else if(u===5){tri('#fff',x-7,y,x+7,y,x,y+7);r(x-10,y+6,20,4,'#2a1a10');o(x-6,y+11,1.5,1.5,'#fff');o(x+6,y+2,1.5,1.5,'#fff')}
 else [2,6,10].forEach(n=>r(x-9,y+n,18,2,'#fff'));
 if(a===2){[-5,-2.5,0,2.5,5].forEach(n=>o(x+n,y+3-Math.abs(n)*.3,1.3,1.3,'#ffd35c'))}
 if(a===3){r(x-9,y,18,4,'#e53935',2);r(x+2,y+2,4,9,'#e53935',2)}
 o(x,y-6,9,8,sk);
 if(front){if(h!==9)r(x-9,y-13,18,5,hr,3);if(h===8)tri(hr,x-9,y-12,x+9,y-12,x-9,y-5);
  o(x-3+d,y-5,1.5,2,'#2a1a10');o(x+3+d,y-5,1.5,2,'#2a1a10');if(l.g){r(x-6+d,y-8,3,1,'#2a1a10');r(x+3+d,y-8,3,1,'#2a1a10')}
  o(x-6+d,y-2,2,1.2,'#ff8a8a');o(x+6+d,y-2,2,1.2,'#ff8a8a');
  if(f===1){g.strokeStyle='#3a2a20';g.lineWidth=1;[-3.5,3.5].forEach(n=>{g.beginPath();g.arc(x+n+d,y-5,3,0,7);g.stroke()})}
  if(f===2){r(x-7+d,y-7,6,4,'#111',2);r(x+1+d,y-7,6,4,'#111',2);r(x-1+d,y-6,2,1,'#111')}
  if(f===3){o(x-2.5+d,y-1,3,1.5,hr);o(x+2.5+d,y-1,3,1.5,hr)}
  if(f===4){r(x-6+d,y-1,12,5,hr,4);r(x-2+d,y,4,1.2,sk)}
  if(f===5)o(x+d,y-1,2.2,1.4,'#e0245e');
  if(f===6)[-6,-4,4,6].forEach((n,i)=>o(x+n+d,y-3+(i%2),.7,.7,'#a0603a'));
 }else o(x,y-7,10,8,hr);
 if(h===2)o(x+(front?10:0),y-(front?7:1),4,7,hr);
 if(h===3){o(x-10,y-11,4,4,hr);o(x+10,y-11,4,4,hr)}
 if(h===4&&t!==0)[-6,0,6].forEach(n=>o(x+n,y-15,3,5,hr));
 if(h===6)[-10,10].forEach(n=>{[-4,1,6].forEach(m=>o(x+n,y+m,3,3.2,hr));o(x+n,y+10,2,2,cc)});
 if(h===7&&t!==0)o(x,y-16,6,5,hr);
 if(h===9)r(x-2.5,y-19,5,11,hr,3);
 if(h===10)o(x,y-13,11,5,hr);
 if(a===1){o(x-9,y-2,1.6,2.2,'#ffd35c');o(x+9,y-2,1.6,2.2,'#ffd35c')}
 if(a===4){r(x-11,y-10,4,8,'#333',2);r(x+7,y-10,4,8,'#333',2);r(x-9,y-16,18,2,'#333',1)}
 if(t===0){o(x,y-17,9,5,'#fff');r(x-7,y-17,14,6,'#fff',2)}
 else if(t===1){r(x-9,y-16,18,6,cc,5);if(front)r(x-8+c.dx*5,y-11,16,3,'#222',1)}
 else if(t===3){tri('#ff4f8b',x,y-14,x-9,y-19,x-9,y-10);tri('#ff4f8b',x,y-14,x+9,y-19,x+9,y-10);o(x,y-14,2.5,2.5,'#ffd1e0')}
 else if(t===4){r(x-7,y-16,14,4,'#ffc928');[-6,0,6].forEach(n=>tri('#ffc928',x+n-3,y-15,x+n,y-22,x+n+3,y-15));o(x,y-14,1.5,1.5,'#e53935')}
 else if(t===5){[-1,1].forEach(n=>{tri(hr,x+n*3,y-13,x+n*10,y-21,x+n*11,y-9);tri('#ff9ecb',x+n*5,y-13,x+n*9,y-18,x+n*9,y-11)})}
 else if(t===6){r(x-10,y-15,20,6,cc,5);o(x+10,y-11,3,3,cc);[-5,0,5].forEach(n=>o(x+n,y-12,1,1,'#fff'))}
 else if(t===7){r(x-10,y-17,20,9,cc,7);r(x-10,y-11,20,3,'#fff',1);o(x,y-19,3,3,'#fff')}
 else if(t===8){[0,1,2,3,4].forEach(i=>o(x+8+Math.cos(i*1.26)*3.5,y-12+Math.sin(i*1.26)*3.5,2.6,2.6,'#fff'));o(x+8,y-12,2,2,'#ffc928')}
 else if(t===9){o(x,y-12,15,4,'#e3b75f');r(x-8,y-19,16,8,'#e3b75f',6);r(x-8,y-14,16,2,cc)}
};
const COL=['#3f8fd6','#d65ab0','#4caf50','#f08c2e'],KEYS=['g','h','hc','s','u','t','f','a'];let tab='h';
// วาดตัวอย่างบนแคนวาสหลักชั่วคราว แล้วคัดลอกมา
const shot=(cv,look)=>{const S=cv.width/40;g.setTransform(S,0,0,S,0,0);g.clearRect(0,0,40,40);dress(look,{c:COL[ed],dx:0,dy:1},20,26,0);const k=cv.getContext('2d');k.clearRect(0,0,cv.width,cv.height);k.drawImage($('c'),0,0,cv.width,cv.height,0,0,cv.width,cv.height)};
preview=()=>{const pv=$('pv');shot(pv,LOOKS[ed]);$('opts').querySelectorAll('canvas').forEach(cv=>shot(cv,{...LOOKS[ed],[tab]:+cv.dataset.v}));draw()};
const commit=()=>{try{localStorage.setItem('looks',JSON.stringify(LOOKS))}catch(e){}$('opts').dispatchEvent(new Event('change'));opts()};
opts=()=>{const box=$('opts'),top=box.querySelector('.items')?.scrollTop||0;box.textContent='';
 const el=(tag,cls,parent,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;parent.append(e);return e};
 const tabs=el('div','tabs',box),items=el('div','items',box);
 KEYS.forEach(k=>{const b=el('button','tab'+(k===tab?' on':''),tabs,OPT.find(q=>q[0]===k)[1]);b.onclick=()=>{tab=k;opts()}});
 OPT.find(q=>q[0]===tab)[2].forEach((name,i)=>{const b=el('button','chip'+((LOOKS[ed][tab]||0)===i?' on':''),items);
  if(tab==='hc'||tab==='s')el('i','dot',b).style.background=(tab==='s'?SKIN:HAIR)[i];else{const cv=el('canvas','',b);cv.width=cv.height=120;cv.dataset.v=i}
  el('span','',b,name);b.onclick=()=>{LOOKS[ed][tab]=i;commit()}});
 items.scrollTop=top;preview()};
const pv=$('pv');pv.width=pv.height=320;pv.removeAttribute('style');
const rnd=document.createElement('button');rnd.id='rndlook';rnd.textContent='สุ่มชุด';rnd.onclick=()=>{OPT.forEach(([k,,v])=>{if(k!=='g'&&k!=='s')LOOKS[ed][k]=Math.random()*v.length|0});commit()};pv.after(rnd);
const D='html body #menu #dress',B=D+' button';
document.head.insertAdjacentHTML('beforeend',`<style>
html body #menu .box{max-width:720px!important;width:calc(100% - 20px);max-height:96dvh;overflow:auto}
${D}{display:grid;grid-template-columns:210px 1fr;gap:10px;align-items:start}
${D}>b{grid-column:1/-1;font-size:24px;color:#ffd35c}
${D}>#pv{grid-column:1;width:100%;border-radius:20px;border:2px solid #ffc857;background:radial-gradient(circle at 50% 35%,#fff6dc,#e9b96e 70%,#a8642f)}
${D}>#rndlook{grid-column:1;grid-row:3}
${D}>#opts{grid-column:2;grid-row:2/span 3;display:block;min-width:0}
${D}>:is(#roominfo,#enter,#invite){grid-column:1/-1;margin:0}
#opts .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px}
#opts .items{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:7px;height:300px;overflow-y:auto;align-content:start;padding:2px}
${B}:not(#_){margin:0;padding:8px;font-size:14px;border-radius:12px!important}
${B}.tab:not(#_){padding:6px 2px;font-size:12px}
${B}.chip:not(#_){padding:4px;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:2px;background:#2a0d0d!important}
${B}.on:not(#_){background:#b3261e!important;border:2px solid #ffd35c!important}
#opts .chip canvas{width:64px;height:64px;background:#f6dcae;border-radius:10px}
#opts .dot{width:44px;height:44px;border-radius:50%;border:3px solid #fff8;margin:8px}
${D} #enter:not(#_){background:linear-gradient(#2f9e44,#1b6b2c)!important;font-size:18px}
@media(max-width:560px){${D}{grid-template-columns:1fr}${D}>*{grid-column:1!important;grid-row:auto!important}${D}>#pv{width:150px;justify-self:center}#opts .items{height:230px}}
</style>`);
opts();
})();
