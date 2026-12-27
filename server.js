import http from 'node:http';import {readFile} from 'node:fs/promises';import crypto from 'node:crypto';
import {ROLES,ACTS,JOBS,QUESTS,EVENTS,hours,cost,can} from './data.js';
const rooms=new Map(),rnd=n=>Math.floor(Math.random()*n),cl=v=>Math.max(0,Math.min(100,v));
function player(name,role,bot){return{id:crypto.randomUUID(),token:crypto.randomUUID(),name,role,bot,cash:600,food:70,health:80,clean:70,joy:60,stress:20,xp:0,degree:0,furn:0,heat:0,paid:0,bonus:0,job:0,suit:0,stock:0,pet:0,combo:0,contract:null,quest:rnd(QUESTS.length),qn:0,at:'home',time:0,event:null}}
const level=p=>1+Math.floor(p.xp/3);
const score=(p,price)=>p.bonus+p.degree*25+p.paid*15+p.xp*8+p.job*40+p.furn*30+p.pet*40+Math.round((p.health+p.joy+p.clean+100-p.stress)/4)+Math.floor((p.cash+p.stock*price)/100);
function apply(p,e){for(const[k,v]of Object.entries(e))p[k]=k==='cash'?Math.max(0,p.cash+v):cl(p[k]+v)}
const log=(r,t)=>{r.log.unshift(t);r.log.length=Math.min(r.log.length,12)};
function startTurn(r){const p=r.players[r.turn];r.since=Date.now();p.combo=0;p.time=p.role==='elder'?8:10;
 if(p.role==='elder')p.cash+=150;if(p.role==='monk')apply(p,{stress:-10});if(p.pet)apply(p,{joy:5,stress:-4});p.event=Math.random()<.4?rnd(EVENTS.length):null}
function endTurn(r){const p=r.players[r.turn];p.event=null;apply(p,{food:-20,clean:-12,joy:-8});
 if(p.food<20)apply(p,{health:-15});if(p.clean<20)apply(p,{joy:-10});if(p.stress>=80){apply(p,{health:-15,joy:-10});log(r,p.name+' เครียดจัด')}
 if(p.health===0){p.cash=Math.max(0,p.cash-300);p.health=40;log(r,p.name+' เข้าโรงพยาบาล')}
 if(r.day%4===0){if(p.cash>=300){p.cash-=300;p.paid++}else{apply(p,{stress:25,joy:-20});log(r,p.name+' ค้างค่าเช่า')}}
 if(++r.turn>=r.players.length){r.turn=0;r.price=Math.max(40,Math.min(400,r.price+rnd(81)-38));if(++r.day>r.days){r.phase='over';return}}
 startTurn(r)}
function act(r,p,a){
 if(a==='end')return endTurn(r);
 if(p.event!==null){if(a!=='e1'&&a!=='e2')return;const ev=EVENTS[p.event],[t,eff]=ev[a==='e1'?1:2];apply(p,eff);log(r,`${p.name}: ${ev[0]} → ${t}`);p.event=null;return}
 if(!Object.hasOwn(ACTS,a)||!can(p,a,r.price))return;const[at,label,,,eff]=ACTS[a];
 p.time-=hours(p,a);p.cash-=cost(p,a,r.price);p.at=at;apply(p,eff);
 if(a==='work'){const j=JOBS[p.job];let pay=j[1];if(p.role==='grind'&&p.combo)pay*=1.5;if(p.stress>=80||p.clean<20)pay/=2;p.cash+=Math.round(pay);p.xp++;p.combo++;apply(p,{stress:j[5]})}
 if(a==='study')p.degree++;if(a==='furn'||a==='tv')p.furn++;if(a==='suit')p.suit++;if(a==='pet')p.pet=1;if(a==='job')p.job++;
 if(a==='buy')p.stock++;if(a==='sell'){p.stock--;p.cash+=r.price}
 if(a==='paint')p.cash+=150+rnd(350);if(a==='dig')p.cash+=rnd(301);
 if(a==='hack'){p.cash+=320;p.heat+=25;if(rnd(100)<p.heat){p.cash=Math.max(0,p.cash-600);p.heat=0;log(r,p.name+' โดนจับ!')}}
 if(/^c\d/.test(a)){const d=+a[1],t=['gym','study','play','game','grocery'][rnd(5)];p.contract={a:t,n:d+1,done:0,pay:d*d*40}}
 const q=QUESTS[p.quest];if(q[0]===a&&++p.qn===q[1]){p.bonus+=150;log(r,p.name+' สำเร็จเควสต์ประจำตัว')}
 const c=p.contract;if(c&&c.a===a&&++c.done>=c.n){p.bonus+=c.pay;p.cash+=c.pay*2;p.contract=null;log(r,p.name+' จบสัญญา')}
 log(r,p.name+' '+label)}
function botStep(r){const p=r.players[r.turn];if(p.event!==null)return act(r,p,'e'+(1+rnd(2)));
 const want=[p.food<50&&'grocery',p.clean<40&&'bath',p.stress>55&&'sleep',p.health<40&&'heal',p.joy<40&&'play','job',p.role==='drifter'?'paint':'work',p.cash>900&&'furn','study','gym','play','bath'].filter(Boolean);
 for(const a of want)if(can(p,a,r.price))return act(r,p,a);
 endTurn(r)}
setInterval(()=>{for(const[k,r]of rooms){if(Date.now()-r.used>36e5){rooms.delete(k);continue}
 if(r.phase==='play'&&r.players[r.turn].bot)botStep(r)}},900);
const view=(r,token)=>({phase:r.phase,day:Math.min(r.day,r.days),days:r.days,price:r.price,turn:r.turn,log:r.log,idle:Date.now()-r.since,
 players:r.players.map(({token:t,...p})=>({...p,me:t===token,score:score(p,r.price),level:level(p)}))});
function handle(b){const key=String(b.room||'').slice(0,100);if(!key)return{error:'ไม่มีรหัสห้อง'};
 let r=rooms.get(key);if(!r){if(rooms.size>500)return{error:'ห้องเต็ม'};rooms.set(key,r={phase:'lobby',days:30,price:100,day:1,turn:0,players:[],log:[],since:Date.now()})}
 r.used=Date.now();let me=r.players.find(p=>p.token===b.token),token=b.token;
 const role=Object.hasOwn(ROLES,b.role)?b.role:'grind';
 if(b.do==='join'&&!me&&r.phase==='lobby'&&r.players.length<6){me=player(String(b.name||'ผู้เล่น').slice(0,20),role,false);r.players.push(me);token=me.token}
 if(me){
  if(b.do==='bot'&&r.phase==='lobby'&&r.players.length<6)r.players.push(player('บอท '+r.players.length,Object.keys(ROLES)[rnd(9)],true));
  if(b.do==='start'&&r.phase==='lobby'){r.phase='play';r.days=[10,30,50].includes(+b.a)?+b.a:30;startTurn(r)}
  if(b.do==='again'&&r.phase==='over'){Object.assign(r,{phase:'lobby',day:1,turn:0,log:[]});r.players=r.players.map(p=>({...player(p.name,p.role,p.bot),id:p.id,token:p.token}))}
  if(r.phase==='play'){const cur=r.players[r.turn];
   if(b.do==='act'&&cur===me)act(r,me,b.a);
   else if(b.do==='skip'&&cur!==me&&Date.now()-r.since>60000)endTurn(r)}}
 return{token,state:view(r,token)}}
const files={'/':['index.html','text/html'],'/city.jpg':['city.jpg','image/jpeg'],'/app.js':['app.js','text/javascript']};
http.createServer(async(req,res)=>{const path=req.url.split('?')[0].replace(/^\/\.proxy/,'')||'/';
 const send=(c,t,d)=>{res.writeHead(c,{'content-type':t+';charset=utf-8','cache-control':'no-store'});res.end(d)};
 try{
  if(path==='/config')return send(200,'application/json',JSON.stringify({clientId:process.env.DISCORD_CLIENT_ID||''}));
  if(path==='/api'&&req.method==='POST'){let s='';for await(const c of req){s+=c;if(s.length>2000)return send(413,'text/plain','')}
   return send(200,'application/json',JSON.stringify(handle(JSON.parse(s))))}
  const f=files[path];if(!f)return send(404,'text/plain','not found');
  send(200,f[1],await readFile(new URL('./public/'+f[0],import.meta.url)))
 }catch(e){console.error(e);send(400,'text/plain','error')}
}).listen(process.env.PORT||3000,()=>console.log('ready'));
