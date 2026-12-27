import http from 'node:http';import {readFile} from 'node:fs/promises';import crypto from 'node:crypto';
import {ROLES,PLACES,ACTS,QUESTS,EVENTS} from './data.js';
const DAYS=10,rooms=new Map(),rnd=n=>Math.floor(Math.random()*n),cl=v=>Math.max(0,Math.min(100,v));
function player(name,role,bot){return{id:crypto.randomUUID(),token:crypto.randomUUID(),name,role,bot,cash:600,food:70,health:80,clean:70,joy:60,stress:20,xp:0,degree:0,furn:0,heat:0,paid:0,bonus:0,quest:rnd(QUESTS.length),qn:0,at:'home',time:0,event:null}}
const level=p=>1+Math.floor(p.xp/3);
const score=p=>p.bonus+p.degree*30+Math.floor(p.degree/3)*20+p.paid*15+(level(p)-1)*25+p.furn*(p.role==='shopper'?25:20)+Math.round((p.food+p.health+p.clean+p.joy+100-p.stress)/5)+Math.floor(p.cash/200);
function apply(p,e){for(const[k,v]of Object.entries(e))p[k]=k==='cash'?Math.max(0,p.cash+v):cl(p[k]+v)}
const log=(r,t)=>{r.log.unshift(t);r.log.length=Math.min(r.log.length,12)};
function startTurn(r){const p=r.players[r.turn];r.since=Date.now();p.time=p.role==='elder'?8:10;
 if(p.role==='elder')p.cash+=150;if(p.role==='monk')apply(p,{stress:-10});if(p.role==='drifter')apply(p,{joy:5});
 p.event=Math.random()<.6?rnd(EVENTS.length):null}
function endTurn(r){const p=r.players[r.turn];p.event=null;apply(p,{food:-20,clean:-15,joy:-8});
 if(p.food<20)apply(p,{health:-15});if(p.clean<20)apply(p,{joy:-10});if(p.stress>80)apply(p,{health:-15});
 if(p.health===0){p.cash=Math.max(0,p.cash-300);p.health=40;log(r,p.name+' เข้าโรงพยาบาล')}
 if(r.day%3===0){const rent=p.role==='drifter'?150:300;if(p.cash>=rent){p.cash-=rent;p.paid++;log(r,p.name+' จ่ายค่าเช่าแล้ว')}else{apply(p,{stress:25,joy:-20});log(r,p.name+' ค้างค่าเช่า')}}
 if(++r.turn>=r.players.length){r.turn=0;if(++r.day>DAYS){r.phase='over';return}}
 startTurn(r)}
function act(r,p,a){
 if(a==='end')return endTurn(r);
 if(p.event!==null){if(a!=='e1'&&a!=='e2')return;const ev=EVENTS[p.event],[t,eff]=ev[a==='e1'?1:2];
  const safe=p.role==='monk'&&Math.random()<.5;
  apply(p,safe?Object.fromEntries(Object.entries(eff).filter(([k,v])=>k==='stress'?v<0:v>0)):eff);
  log(r,`${p.name}: ${ev[0]} → ${t}`);p.event=null;return}
 if(!Object.hasOwn(ACTS,a))return;let[at,label,h,cash,eff]=ACTS[a];
 if(a==='dig'&&p.role!=='digger'||a==='hack'&&p.role!=='hacker')return;
 if(a==='study'&&p.role==='nerd')h--;if(a==='chair'&&p.role==='shopper')cash=-280;
 const total=h+(p.at!==at&&p.role!=='explorer'?1:0);
 if(total>p.time||p.cash+cash<0)return;
 p.time-=total;p.at=at;p.cash+=cash;apply(p,eff);
 if(a==='work'){let pay=200+level(p)*80;if(p.role==='grind'){pay*=1.3;apply(p,{stress:5})}if(p.health<30||p.clean<20)pay/=2;p.cash+=Math.round(pay);p.xp++}
 if(a==='study'){p.degree++;if(p.role==='nerd'&&p.degree%3===0)p.bonus+=10}
 if(a==='chair')p.furn++;
 if(a==='dig')p.cash+=rnd(251);
 if(a==='hack'){p.cash+=300;p.heat+=25;if(Math.random()*100<p.heat){p.cash=Math.max(0,p.cash-500);p.heat=0;log(r,p.name+' โดนจับ!')}}
 const q=QUESTS[p.quest];if(q[0]===a&&++p.qn>=q[1]){p.bonus+=40;log(r,p.name+' ทำเควสต์สำเร็จ');p.quest=(p.quest+1)%QUESTS.length;p.qn=0}
 log(r,p.name+' '+label)}
function botStep(r){const p=r.players[r.turn];if(p.event!==null)return act(r,p,'e'+(1+rnd(2)));
 const want=[p.food<50&&'eat',p.clean<40&&'bath',(p.health<50||p.stress>60)&&'sleep',p.joy<40&&'play','work',p.cash>800&&'chair','study','play','bath'].filter(Boolean);
 for(const a of want){const t=p.time;act(r,p,a);if(p.time<t)return}
 endTurn(r)}
setInterval(()=>{for(const[k,r]of rooms){if(Date.now()-r.used>36e5){rooms.delete(k);continue}
 if(r.phase==='play'&&r.players[r.turn].bot)botStep(r)}},900);
const view=(r,token)=>({phase:r.phase,day:Math.min(r.day,DAYS),days:DAYS,turn:r.turn,log:r.log,idle:Date.now()-r.since,
 players:r.players.map(({token:t,...p})=>({...p,me:t===token,score:score(p),level:level(p)}))});
function handle(b){const key=String(b.room||'').slice(0,100);if(!key)return{error:'ไม่มีรหัสห้อง'};
 let r=rooms.get(key);if(!r){if(rooms.size>500)return{error:'ห้องเต็ม'};rooms.set(key,r={phase:'lobby',day:1,turn:0,players:[],log:[],since:Date.now()})}
 r.used=Date.now();let me=r.players.find(p=>p.token===b.token),token=b.token;
 const role=Object.hasOwn(ROLES,b.role)?b.role:'grind';
 if(b.do==='join'&&!me&&r.phase==='lobby'&&r.players.length<6){me=player(String(b.name||'ผู้เล่น').slice(0,20),role,false);r.players.push(me);token=me.token}
 if(me){
  if(b.do==='bot'&&r.phase==='lobby'&&r.players.length<6)r.players.push(player('บอท '+r.players.length,Object.keys(ROLES)[rnd(9)],true));
  if(b.do==='start'&&r.phase==='lobby'){r.phase='play';startTurn(r)}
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
