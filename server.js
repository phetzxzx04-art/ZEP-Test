import http from 'http'; import fs from 'fs'; import {WebSocketServer} from 'ws';
const CH=[['พ่อค้า','bag','ซื้อที่ดินถูกลง 20%'],['เจ้าสัว','coin','เก็บค่าเช่าได้เพิ่ม 25%'],['นักเดินทาง','compass','ผ่านจุดเริ่มต้นรับ 3,000 (ปกติ 2,000)'],['ทนาย','scale','ออกจากคุกไม่ต้องจ่ายค่าปรับ'],['นักปราชญ์','book','คำถามถูกตัดตัวเลือกผิดออก 1 ข้อ'],['หมอดู','orb','ไม่โดนการ์ดเสียเงินและการ์ดล้มละลาย'],['นักต่อรอง','deal','จ่ายค่าเช่าถูกลง 25%']];
// ประเทศ, 2 เมือง, คำถาม, ตัวเลือก (ข้อแรกถูก)
const C=[['บรูไน','บันดาร์เสรีเบกาวัน','เซเรีย','สกุลเงินของบรูไนคือ','ดอลลาร์','ริงกิต','เปโซ'],
['กัมพูชา','พนมเปญ','เสียมราฐ','นครวัดอยู่ใกล้เมืองใด','เสียมราฐ','พระตะบอง','กำปอต'],
['ติมอร์-เลสเต','ดิลี','เบาเกา','เมืองหลวงของติมอร์-เลสเตคือ','ดิลี','เบาเกา','ซูไอ'],
['อินโดนีเซีย','จาการ์ตา','บาหลี','บุโรพุทโธอยู่บนเกาะใด','ชวา','บาหลี','สุมาตรา'],
['ลาว','เวียงจันทน์','หลวงพระบาง','สกุลเงินของลาวคือ','กีบ','เรียล','จ๊าด'],
['มาเลเซีย','กัวลาลัมเปอร์','ปีนัง','ตึกแฝดเปโตรนาสอยู่ที่','กัวลาลัมเปอร์','ปีนัง','มะละกา'],
['เมียนมา','เนปยีดอ','ย่างกุ้ง','สกุลเงินของเมียนมาคือ','จ๊าด','กีบ','ด่อง'],
['ฟิลิปปินส์','มะนิลา','เซบู','สกุลเงินของฟิลิปปินส์คือ','เปโซ','บาท','ริงกิต'],
['สิงคโปร์','เซ็นโตซา','มารีนาเบย์','สัญลักษณ์ของสิงคโปร์คือ','เมอร์ไลออน','มังกร','ช้าง'],
['เวียดนาม','ฮานอย','โฮจิมินห์','สกุลเงินของเวียดนามคือ','ด่อง','เรียล','กีบ'],
['ไทย','เชียงใหม่','กรุงเทพฯ','ดอกไม้ประจำชาติไทยคือ','ราชพฤกษ์','กล้วยไม้','บัว']];
const lands=C.flatMap((c,k)=>[0,1].map(j=>({n:c[j+1],c:k,price:1000+k*300+j*100,gem:1+Math.floor(k/3)})));
const B=[];let li=0;
for(let i=0;i<28;i++){const x={0:['go','จุดเริ่มต้น'],7:['jail','คุก'],14:['rest','จุดพัก'],21:['gojail','ไปเข้าคุก'],4:['card','ดวงนำโชค'],18:['card','เสี่ยงดวง']}[i];
 B.push(x?{type:x[0],n:x[1]}:{type:'land',...lands[li++]});}
const CARDS=[['ถูกรางวัล รับ 2,000',2000],['ขายของดี รับ 1,000',1000],['ได้โบนัส รับ 500',500],['ค่าซ่อมบ้าน จ่าย 1,000',-1000],['ค่ารักษาพยาบาล จ่าย 500',-500],['ภาษีที่ดิน จ่าย 1,500',-1500],['กลับจุดเริ่มต้น',0,'go'],['ไปเข้าคุก',0,'jail'],['เดินหน้า 3 ช่อง',0,'fwd'],['ทำบุญ จ่าย 300',-300],['เงินปันผล รับ 800',800],['ล้มละลาย',0,'bust']];
const rnd=n=>Math.random()*n|0, shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const newRoom=()=>({players:[],socks:new Map(),phase:'lobby',turn:0,own:{},log:[],dice:[]});
const R=newRoom();let emptyAt=0;
function reset(r,keep){Object.assign(r,{phase:'lobby',turn:0,own:{},log:[],dice:[],quiz:null,auc:null,players:keep.map(({key,name,look})=>({key,name,look,money:15000,pos:0,jail:0,ch:null}))})}
const look=a=>[5,6,4,4].map((n,i)=>{const v=a?.[i]|0;return v>=0&&v<n?v:0});
const say=(r,m)=>{r.log.unshift(m);r.log.length=Math.min(r.log.length,12)};
const cur=r=>r.players[r.turn];
const owned=(r,i)=>Object.keys(r.own).filter(s=>r.own[s].p===i).map(Number);
function finish(r,w,why){r.phase='over';r.quiz=r.auc=null;say(r,`${w.name} ชนะ (${why})`)}
function bust(r,i){const p=r.players[i];if(p.out)return;p.out=true;owned(r,i).forEach(s=>delete r.own[s]);say(r,`${p.name} แพ้แล้ว`);
 const a=r.players.filter(p=>!p.out);if(a.length===1)finish(r,a[0],'เหลือคนเดียว')}
function pay(r,i,amt,to){const p=r.players[i];p.money-=amt;
 for(const s of owned(r,i)){if(p.money>=0)break;if(!r.own[s].m){r.own[s].m=true;p.money+=B[s].price/2;say(r,`${p.name} จำนอง ${B[s].n} ใช้หนี้`)}}
 if(to!=null)r.players[to].money+=amt+Math.min(p.money,0);
 if(p.money<0)bust(r,i)}
function next(r){if(r.phase==='over')return;
 if(Date.now()>r.deadline){const a=r.players.map((p,i)=>[p,gems(r,i),p.money]).filter(x=>!x[0].out).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);return finish(r,a[0][0],'หมดเวลา เพชรมากสุด')}
 do r.turn=(r.turn+1)%r.players.length;while(cur(r).out);r.phase='roll';r.quiz=r.auc=null}
function land(r,depth=0){const i=r.turn,p=cur(r),s=p.pos,x=B[s];r.phase='end';
 if(x.type==='gojail'){p.pos=7;p.jail=1;say(r,`${p.name} เข้าคุก`)}
 else if(x.type==='land'){const o=r.own[s];
  if(!o)r.phase='offer';
  else if(o.p!==i&&!o.m){let rent=x.price*0.3;if(r.players[o.p].ch===1)rent*=1.25;if(p.ch===6)rent*=0.75;rent=Math.round(rent/10)*10;say(r,`${p.name} จ่ายค่าเช่า ${rent} ให้ ${r.players[o.p].name}`);pay(r,i,rent,o.p)}}
 else if(x.type==='card'){const [t,v,k]=CARDS[rnd(CARDS.length)];say(r,`${p.name} เปิดการ์ด: ${t}`);
  if(p.ch===5&&(v<0||k==='bust'))say(r,'หมอดูปัดเคราะห์ได้');
  else if(k==='bust')bust(r,i);
  else if(k==='jail'){p.pos=7;p.jail=1}
  else if(k==='go'){p.pos=0;salary(r,p)}
  else if(k==='fwd'&&!depth){move(r,p,3);land(r,1)}
  else if(v<0)pay(r,i,-v);else p.money+=v}
 if(p.out)next(r)}
function salary(r,p){const pick=a=>a[rnd(a.length)],cash=[500,1000,1500,2000,3000];let v=pick([...cash,'X2']),x=1;
 if(v==='X2'){x=2;v=pick(cash)}
 p.money+=(p.ch===2?3000:2000)+v*x;say(r,`${p.name} ผ่านจุดเริ่มต้น การ์ดสุ่มเงิน${x>1?' X2':''} +${v*x}`)}
const move=(r,p,n)=>{if(p.pos+n>=28)salary(r,p);p.pos=(p.pos+n)%28};
const gems=(r,i)=>owned(r,i).reduce((t,s)=>t+B[s].gem,0);
function ask(r,kind,s){const q=C[B[s].c];let o=q.slice(4).map((t,k)=>({t,ok:k===0}));if(cur(r).ch===4)o.splice(1+rnd(2),1);r.quiz={kind,s,q:q[3],o:shuffle(o),back:r.phase};r.phase='quiz'}
const price=(p,s)=>p.ch===0?B[s].price*0.8:B[s].price;
function closeAuction(r){const a=r.auc,left=r.players.map((p,i)=>i).filter(i=>!r.players[i].out&&!a.folded.includes(i));
 if(a.by!=null&&left.every(i=>i===a.by)){r.players[a.by].money-=a.bid;r.own[a.s]={p:a.by};say(r,`${r.players[a.by].name} ประมูล ${B[a.s].n} ได้ ${a.bid}`)}
 else if(left.length)return;
 r.auc=null;r.phase='end'}
function act(r,i,m){const p=r.players[i];if(!p)return;
 if(m.t==='look'&&r.phase==='lobby'){p.look=look(m.look);return}
 if(m.t==='again'&&r.phase==='over'){reset(r,r.players.filter(q=>r.socks.has(q.key)));return}
 if(m.t==='start'&&r.phase==='lobby'&&i===0&&r.players.length>1){
  const chars=shuffle(CH.map((c,k)=>k));r.players.forEach((q,k)=>{q.ch=chars[k];say(r,`${q.name} สุ่มได้ ${CH[q.ch][0]}`)});
  const deck=shuffle(B.map((x,s)=>s).filter(s=>B[s].type==='land'));
  r.players.forEach((q,k)=>{deck.splice(0,3).forEach(s=>r.own[s]={p:k})});r.phase='roll';r.deadline=Date.now()+90*60e3;say(r,'เริ่มเกม แจกโฉนดคนละ 3 ใบ');return}
 if(r.phase==='lobby'||r.phase==='over'||p.out)return;
 if(m.t==='skip'&&!r.socks.has(cur(r).key)){if(r.auc)r.phase='end';next(r);return}
 if(r.auc){const a=r.auc;if(a.folded.includes(i))return;
  if(m.t==='bid'&&a.by!==i&&p.money>=a.bid+500){a.bid+=500;a.by=i}
  else if(m.t==='fold'&&a.by!==i)a.folded.push(i);else return;
  return closeAuction(r)}
 if(i!==r.turn)return;
 if(m.t==='roll'&&r.phase==='roll'){
  if(p.jail===2){const fine=p.ch===3?0:500;p.jail=0;say(r,`${p.name} ออกจากคุก จ่าย ${fine}`);pay(r,i,fine);if(p.out)return next(r)}
  else if(p.jail===1){p.jail=2;say(r,`${p.name} หยุดพัก 1 ตา`);return next(r)}
  r.dice=[1+rnd(6),1+rnd(6)];r.seq=(r.seq||0)+1;move(r,p,r.dice[0]+r.dice[1]);land(r)}
 else if(m.t==='buy'&&r.phase==='offer')ask(r,'buy',p.pos);
 else if(m.t==='mort'&&['roll','end'].includes(r.phase)&&r.own[m.s]?.p===i&&!r.own[m.s].m)ask(r,'mort',m.s);
 else if(m.t==='redeem'&&['roll','end'].includes(r.phase)&&r.own[m.s]?.p===i&&r.own[m.s].m&&p.money>=B[m.s].price*0.6){p.money-=B[m.s].price*0.6;r.own[m.s].m=false}
 else if(m.t==='answer'&&r.phase==='quiz'){const z=r.quiz,ok=z.o[m.i]?.ok;r.quiz=null;r.phase=z.kind==='buy'?'end':z.back;say(r,`${p.name} ตอบ${ok?'ถูก':'ผิด'}`);
  if(!ok)return;
  if(z.kind==='mort'){r.own[z.s].m=true;p.money+=B[z.s].price/2}else r.phase='choose'}
 else if(m.t==='take'&&r.phase==='choose'&&p.money>=price(p,p.pos)){p.money-=price(p,p.pos);r.own[p.pos]={p:i};r.phase='end';say(r,`${p.name} ซื้อ ${B[p.pos].n}`)}
 else if(m.t==='auction'&&r.phase==='choose'){r.auc={s:p.pos,bid:0,by:null,folded:[]};r.phase='auction'}
 else if(m.t==='end'&&['end','offer','choose'].includes(r.phase))next(r)}
function send(r){for(const [key,ws] of r.socks){const you=r.players.findIndex(p=>p.key===key);
 ws.send(JSON.stringify({you,CH,B,phase:r.phase,turn:r.turn,own:r.own,log:r.log,dice:r.dice,seq:r.seq,auc:r.auc,deadline:r.deadline,
 quiz:r.quiz&&{q:r.quiz.q,o:r.quiz.o.map(o=>o.t)},players:r.players.map(({key,...p},i)=>({...p,gems:gems(r,i),on:r.socks.has(key)}))}))}}
const types={'/':['index.html','text/html'],'/bundle.js':['bundle.js','text/javascript'],'/logo.png':['logo.png','image/png'],'/bundle.css':['bundle.css','text/css']};
const server=http.createServer((q,s)=>{const u=q.url.split('?')[0].replace(/^\/\.proxy/,'');
 if(u==='/config'){s.setHeader('content-type','application/json');return s.end(JSON.stringify({id:process.env.DISCORD_CLIENT_ID||''}))}
 const f=types[u];if(!f){s.writeHead(404);return s.end()}s.setHeader('content-type',f[1]+';charset=utf-8');s.end(fs.readFileSync(new URL('./public/'+f[0],import.meta.url)))});
new WebSocketServer({server,maxPayload:2048}).on('connection',ws=>{let r,key;
 ws.on('message',raw=>{try{const m=JSON.parse(raw);
  if(m.t==='join'&&!r){key=String(m.key);r=R;
   if(!r.socks.size&&(r.phase==='over'||Date.now()-emptyAt>5*60e3))reset(r,[]);
   if(!r.players.some(p=>p.key===key)){if(r.phase!=='lobby'||r.players.length>=7){ws.send(JSON.stringify({error:'ห้องเต็มหรือเกมกำลังเล่นอยู่ รอเริ่มรอบใหม่แล้วรีเฟรช'}));r=null;return}
    r.players.push({key,name:String(m.name).slice(0,20)||'ผู้เล่น',money:15000,pos:0,jail:0,ch:null,look:look(m.look)})}
   r.socks.set(key,ws)}
  else if(r)act(r,r.players.findIndex(p=>p.key===key),m);
  if(r)send(r)}catch(e){console.error(e)}});
 ws.on('close',()=>{if(r&&r.socks.get(key)===ws){r.socks.delete(key);if(r.phase==='lobby')r.players=r.players.filter(p=>p.key!==key);if(!r.socks.size)emptyAt=Date.now();send(r)}})});
server.listen(process.env.PORT||3000);
