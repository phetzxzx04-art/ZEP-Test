// ประเทศ อาหาร ลูกค้า และจุดวางของแบบสุ่ม
const [V,M,F,E,R]=['cveg','kmeat','kfish','kegg','krice'];
const sky=(a,b,d)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 120' preserveAspectRatio='xMidYMax slice'><rect width='400' height='120' fill='${a}'/><circle cx='330' cy='30' r='18' fill='#fff6'/><path fill='${b}' d='M0 120V100${d}V100H400V120z'/></svg>`)}")`;
const LAND=[
{n:'ไทย · กรุงเทพฯ',c:['#b4532a','#3b1408'],d:'H60L75 80H85L95 30L105 80H115L130 100H180L200 55L220 100H260L275 75L285 45L295 75L310 100',
 who:['ป้าแจ๋ว','ลุงพร','น้องมะลิ','พี่ต้น'],food:[['ผัดกะเพราไข่ดาว',[M,E,R]],['ข้าวไข่เจียว',[E,R]],['ปลาทอดน้ำปลา',[F]],['ยำผักไข่ดาว',[V,E]],['ข้าวผัดปลา',[F,V,R]],['หมูย่างข้าวสวย',[M,R]]]},
{n:'ญี่ปุ่น · เกียวโต',c:['#d98ca6','#2b2440'],d:'L80 100L150 35L170 48L190 35L260 100H290V60H280V52H360V60H350V100H336V72H304V100',
 who:['ฮารุ','เคนจิ','ยูกิ','ซากุระ'],food:[['ซูชิ',[F,R]],['ทามาโกะยากิ',[E]],['กิวด้ง',[M,R]],['โอยาโกะด้ง',[M,E,R]],['ปลาย่างเกลือ',[F,V]],['เบนโตะ',[M,F,V,R]]]},
{n:'อิตาลี · ปิซา',c:['#5b8fbf','#23402c'],d:'Q60 60 120 100H180L170 25L200 20L212 100H250V70Q290 30 330 70V100',
 who:['มาริโอ้','โซเฟีย','ลูก้า','จูเลีย'],food:[['อินซาลาตา',[V]],['ริซอตโต้ปลา',[F,R]],['ฟริตตาตา',[E,V]],['บิสเตกกา',[M]],['ริซอตโต้เนื้อ',[M,V,R]],['อัควาปาซซา',[F,V]]]},
{n:'เม็กซิโก · ยูกาตัง',c:['#e0902f','#4a2a10'],d:'H40V60Q48 50 56 60V75H66V62H74V85H56V100H140L160 80H175L185 60H195V45H235V60H245L255 80H270L290 100',
 who:['คาร์ลอส','มาเรีย','ดิเอโก้','ลูเป้'],food:[['ทาโก้เนื้อ',[M,V]],['เบอร์ริโต้',[M,R,V]],['ฮูเอโวส',[E,R]],['ทาโก้ปลา',[F,V]],['คาร์เน่อาซาดา',[M]],['ชามข้าวรวม',[M,E,V,R]]]},
{n:'อเมริกา · นิวยอร์ก',c:['#35507f','#111422'],d:'H30V50H60V100H80V30H95V15H102V30H118V100H150V60H185V100H220V40H232L238 10L244 40H256V100H290V55H330V100',
 who:['จอห์น','เอ็มม่า','ไมค์','ลิลลี่'],food:[['สเต็ก',[M]],['ซีซาร์สลัด',[V,E]],['ฟิชแอนด์สลัด',[F,V]],['สเต็กแอนด์เอ้ก',[M,E]],['ไรซ์โบวล์',[M,V,R]],['บรันช์ชุดใหญ่',[M,E,V]]]}];
// [หน้า, นิสัย, ตอนสั่ง, เริ่มหงุดหงิด, ด่า, ได้กิน, เดินหนี]
const TYPE=[
['😤','ใจร้อน','เร็วๆ นะ รีบ!','ช้ามาก!','จะรอถึงชาติหน้าเรอะ!','ก็ทำได้นี่','ไม่กินแล้ว! เสียเวลา!'],
['😊','ใจดี','ไม่ต้องรีบนะจ๊ะ','เริ่มหิวแล้วนะ','ไส้จะขาดแล้วลูก','อร่อยมาก ขอบใจจ้ะ','ไว้คราวหน้านะ'],
['🤬','ปากจัด','ทำดีๆ ล่ะ อย่าให้ต้องบ่น','มัวแต่เล่นกันอยู่เหรอ','เชฟหรือเต่าเนี่ย!','พอกินได้ ไม่ต้องดีใจ','ร้านห่วยแตก!'],
['🧐','นักชิม','ขอฝีมือดีที่สุด','เวลาก็เป็นรสชาตินะ','นี่มันน่าผิดหวัง','ยอดเยี่ยม! ห้าดาว','ผมจะเขียนรีวิว!'],
['🤑','ขี้งก','มีส่วนลดไหม','ช้าแบบนี้ต้องลดราคา','ไม่ฟรีก็ไม่จ่ายแล้ว','คุ้มอยู่','ดีนะยังไม่จ่าย'],
['🧒','เด็กน้อย','หนูหิวแล้วค่ะ','ยังไม่เสร็จอีกเหรอ','แง! จะฟ้องแม่!','เย้! อร่อยที่สุด','แม่คะ กลับบ้าน!']];
let country=0;
const FPIC={cveg:'🥗',kmeat:'🥩',krice:'🍚',kfish:'🐟',kegg:'🍳'};
add=()=>{const L=LAND[country],m=L.food[Math.random()*Math.min(L.food.length,level<4?5+level:99)|0],t=45+m[1].length*30+(players<2?20:0)+SV.calm*12;
 orders.push({n:m[0],need:m[1],t,max:t,p:Math.random()*TYPE.length|0,w:L.who[Math.random()*4|0]})};
const tag=o=>{const T=TYPE[o.p]||TYPE[1];return[T,T[0]+' '+o.w]};
happy=o=>{const[T,w]=tag(o);return w+': “'+T[5]+'”'};
angry=o=>{const[T,w]=tag(o);return w+': “'+T[6]+'” (-30)'};
cards=()=>{const h=orders.map(o=>{const[T,w]=tag(o),r=o.t/(o.max||75);return `<div><b>${w}</b> <small>${T[1]}</small><p class="say">“${T[r>.6?2:r>.3?3:4]}”</p>${o.need.map(x=>FPIC[x]).join('')} ${o.n}<div style="height:6px;background:#0006"><div style="height:6px;width:${r*100}%;background:${r>.6?'#43a047':r>.3?'#fb8c00':'#e53935'}"></div></div></div>`}).join('');
 if($('orders').innerHTML!==h)$('orders').innerHTML=h;scene()};
$('orders').insertAdjacentHTML('beforebegin','<div id="place"><span id="pname"></span><canvas id="walk"></canvas></div>');
let shown=-1;
function scene(){if(shown===country)return;shown=country;const L=LAND[country],bg=sky(L.c[0],L.c[1],L.d);
 $('pname').textContent='📍 '+L.n;$('place').style.backgroundImage=bg;
 document.body.style.setProperty('background',`${bg} center/cover fixed`,'important')}
// สลับตำแหน่งสถานีรอบครัว (ตำแหน่งเดิมทุกช่อง จึงเดินถึงได้ทั้งหมด)
function shuffle(map){const g=map.map(r=>[...r]),at=[];g.forEach((r,y)=>r.forEach((t,x)=>{if('MVRFEBSPWKTXAZGH'.includes(t))at.push([y,x])}));
 const k=at.map(([y,x])=>g[y][x]);for(let i=k.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[k[i],k[j]]=[k[j],k[i]]}
 at.forEach(([y,x],i)=>g[y][x]=k[i]);return g.map(r=>r.join(''))}
const start2=start;start=()=>{country=(country+1+(Math.random()*(LAND.length-1)|0))%LAND.length;start2();MAP=shuffle(MAP);orders=[];add();say('เปิดสาขา '+LAND[country].n+' · ของย้ายที่แล้ว มองหาก่อนนะ');draw()};
document.head.insertAdjacentHTML('beforeend',`<style>#place{order:-3;height:80px;border-radius:14px;background-size:cover;background-position:bottom;padding:8px 14px;color:#fff;font-weight:700;font-size:18px;text-shadow:0 2px 6px #000}
#top{order:-2}#orders>div{text-align:left!important;padding:6px 10px}#orders small{opacity:.7;font-size:11px}#orders .say{margin:4px 0;background:#fff;color:#2a0a0a;border-radius:10px;padding:3px 8px;font-size:13px}
.pc #place{height:118px}#place{position:relative;height:118px!important;padding:0!important}#pname{position:absolute;left:14px;top:6px}#walk{position:absolute;inset:0;width:100%;height:100%}</style>`);
draw();
