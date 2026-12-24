const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const CHEFS=[{chop:2,cook:1,wash:1,speed:3.6},{chop:1,cook:1.5,wash:1,speed:3.6},{chop:1,cook:1,wash:1,speed:4.6},{chop:1,cook:1,wash:2.5,speed:3.6}];
// # โต๊ะ, L ผัก T มะเขือ M เนื้อ R ข้าว F ปลา, B เขียง, O หม้อ N กระทะ Z ซึ้ง, P จาน D จานสกปรก W อ่าง V เสิร์ฟ X ถังดับเพลิง K ถังขยะ
const MAPS=[
['##LTMRF####','#.........#','B.........O','B...###...N','#.........Z','X.........#','#PDWW#VV#K#'],
['##LTM##OO##','#....#....N','B....#....Z','B....#....#','R....#....V','F....#....V','#X#K##PDWW#'],
['##LTMRF####','#.........#','B.........O','B#########N','#.........Z','X.........#','#PDWW#VV#K#']];
const RECIPES=[['lettuce:chop','tomato:chop'],['rice:cook','meat:cook'],['fish:cook','tomato:chop']];
const ING={L:'lettuce',T:'tomato',M:'meat',R:'rice',F:'fish'};
const STOVE={O:['rice','raw'],N:['meat','chop'],Z:['fish','chop']};
const rooms=new Map();
function start(r,level,chill){
  Object.assign(r,{on:true,level,chill,time:210,score:0,combo:1,orders:[],next:0,dirty:[],gap:0,shift:0,id:0,
  grid:MAPS[level].map(s=>[...s].map(c=>({c,item:null,p:0,fire:0})))});
  let n=0;for(const row of r.grid)for(const t of row){if(t.c==='P')t.plates=4;if(t.c==='X')t.item={ext:1}}
  for(const p of r.players.values())Object.assign(p,{x:2.5+n++*2,y:(level===2&&n>2)?4.5:1.5,dx:0,dy:1,item:null,dash:0,cool:0});
  if(level===1)[...r.players.values()].forEach((p,i)=>Object.assign(p,{x:i%2?7.5:2.5,y:i>1?4.5:1.5}));
}
const isPlate=i=>i&&i.plate;
const addable=i=>i&&i.k&&(i.s==='cook'||(i.s==='chop'&&(i.k==='lettuce'||i.k==='tomato')));
function plateAdd(pl,i){if(pl.dirty||!addable(i)||pl.plate.length>=2)return false;pl.plate.push(i.k+':'+i.s);return true}
function front(r,p){return r.grid[Math.floor(p.y+p.dy*.75)]?.[Math.floor(p.x+p.dx*.75)]}
function serve(r,pl){
  const key=a=>[...a].sort().join();
  const i=r.orders.findIndex(o=>key(RECIPES[o.r])===key(pl.plate));
  if(i<0){r.score-=10;r.combo=1}else{const o=r.orders.splice(i,1)[0];
    r.combo=i===0?Math.min(4,r.combo+(o.first?0:1)):1;
    r.score+=20+Math.ceil(o.t/o.max*8)*r.combo}
  r.dirty.push(8);
}
function grab(r,p){
  const t=front(r,p);if(!t||t.c==='.')return;const h=p.item,c=t.c;
  if(t.fire)return;
  if(c==='K'){if(isPlate(h))h.plate=[];else if(!h?.ext)p.item=null;return}
  if(c==='V'){if(isPlate(h)&&!h.dirty&&h.plate.length){serve(r,h);p.item=null}return}
  if(ING[c]&&!t.item){if(!h)p.item={k:ING[c],s:'raw'};else if(!h.ext&&!isPlate(h)){t.item=h;p.item=null}return}
  if(c==='P'&&!h&&!t.item&&t.plates){t.plates--;p.item={plate:[]};return}
  if(STOVE[c]){
    if(isPlate(h)){if(t.item&&plateAdd(h,t.item)){t.item=null;t.p=0}}
    else if(h&&!t.item){if(h.k===STOVE[c][0]&&h.s===STOVE[c][1]){t.item=h;p.item=null;t.p=0}}
    else if(!h&&t.item){p.item=t.item;t.item=null;t.p=0}return}
  const a=t.item;
  if(h&&a){if(isPlate(a)){if(plateAdd(a,h))p.item=null}else if(isPlate(h)&&plateAdd(h,a))t.item=null}
  else if(h){t.item=h;p.item=null;t.p=0}else if(a){p.item=a;t.item=null;t.p=0}
}
function throwIt(r,p){
  const h=p.item;if(!h?.k||h.s!=='raw')return;
  let last=null;
  for(let d=1;d<=4;d+=.25){const t=r.grid[Math.floor(p.y+p.dy*d)]?.[Math.floor(p.x+p.dx*d)];
    if(!t)break;if(t.c==='.')continue;
    if(!t.item&&!t.fire&&(t.c==='#'||t.c==='B'||(STOVE[t.c]&&STOVE[t.c][0]===h.k&&STOVE[t.c][1]==='raw')))last=t;break}
  if(last){last.item=h;last.p=0;p.item=null}
}
function work(r,p,dt){
  const t=front(r,p),k=CHEFS[p.chef];if(!t)return;
  if(p.item?.ext){for(const row of r.grid)for(const f of row)if(f.fire&&Math.hypot(f.x-p.x,f.y-p.y)<2)f.fire=Math.max(0,f.fire-dt*40*k.wash);return}
  if(t.c==='B'&&t.item?.s==='raw'&&t.item.k!=='rice'){t.p+=dt*k.chop/3;if(t.p>=1){t.item.s='chop';t.p=0}}
  if(t.c==='W'&&t.item?.dirty){t.p+=dt*k.wash/3;if(t.p>=1){t.item={plate:[]};t.p=0}}
}
function solid(r,x,y){return [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].some(([a,b])=>r.grid[Math.floor(y+b)]?.[Math.floor(x+a)]?.c!=='.')}
function tick(r,dt){
  if(!r.on)return;
  r.time-=dt;if(r.time<=0){r.on=false;r.time=0;return}
  r.next-=dt;if(r.next<=0&&r.orders.length<5){const max=r.chill?120:80;r.orders.push({id:++r.id,r:Math.random()*3|0,t:max,max});r.next=18}
  for(const o of r.orders)o.t-=dt;
  const n=r.orders.length;r.orders=r.orders.filter(o=>o.t>0);
  if(r.orders.length<n){r.score-=10*(n-r.orders.length);r.combo=1}
  r.dirty=r.dirty.map(v=>v-dt);
  const d=r.grid.flat().find(t=>t.c==='D'&&!t.item);
  if(d&&r.dirty[0]<=0){r.dirty.shift();d.item={plate:[],dirty:1}}
  if(r.level===2&&(r.shift-=dt)<=0){
    const free=x=>![...r.players.values()].some(p=>Math.abs(p.x-x-.5)<.8&&Math.abs(p.y-3.5)<.8);
    const open=[2,8,5][r.gap%3],prev=[2,8,5][(r.gap+2)%3],row=r.grid[3];
    if(!row[prev].item&&free(prev)){if(r.gap)row[prev].c='#';if(!row[open].item){row[open].c='.';r.gap++;r.shift=12}}
  }
  r.grid.forEach((row,y)=>row.forEach((t,x)=>{t.x=x+.5;t.y=y+.5;
    if(t.fire){t.age=(t.age||0)+dt;if(t.age>8){t.age=0;r.score-=5;
      const near=[r.grid[y-1]?.[x],r.grid[y+1]?.[x],row[x-1],row[x+1]].find(q=>q&&q.c!=='.'&&!q.fire);if(near){near.fire=100;near.item=null}}return}
    t.age=0;
    if(STOVE[t.c]&&t.item){
      const cooks=[...r.players.values()].some(p=>p.chef===1&&Math.hypot(t.x-p.x,t.y-p.y)<2);
      t.p+=dt*(cooks?CHEFS[1].cook:1)/10;
      if(t.item.s!=='cook'&&t.item.s!=='burnt'&&t.p>=1){t.item.s='cook';t.p=1}
      if(!r.chill&&t.p>=1.6&&t.item.s==='cook'){t.item.s='burnt'}
      if(!r.chill&&t.p>=2){t.fire=100;t.item=null;t.p=0}
    }}));
  for(const p of r.players.values()){
    let {x:ix=0,y:iy=0}=p.in;const m=Math.hypot(ix,iy);p.cool-=dt;p.dash-=dt;
    if(m){p.dx=Math.abs(ix)>=Math.abs(iy)?Math.sign(ix):0;p.dy=p.dx?0:Math.sign(iy);
      const v=CHEFS[p.chef].speed*(p.dash>0?2.2:1)*dt/m;
      if(!solid(r,p.x+ix*v,p.y))p.x+=ix*v;if(!solid(r,p.x,p.y+iy*v))p.y+=iy*v}
    if(p.in.work)work(r,p,dt);
  }
}
const types={html:'text/html',js:'text/javascript'};
const server=http.createServer((q,s)=>{
  let f=q.url.split('?')[0].replace(/^\/\.proxy/,'').slice(1)||'index.html';
  if(!['index.html','game.js','sdk.js'].includes(f)){s.writeHead(404);return s.end()}
  fs.readFile(__dirname+'/public/'+f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':types[f.split('.')[1]]+';charset=utf-8'});s.end(d)});
});
new WebSocketServer({server,maxPayload:1024}).on('connection',(ws,q)=>{
  const code=(new URL(q.url,'http://x').searchParams.get('room')||'main').slice(0,80);
  let r=rooms.get(code);if(!r){r={players:new Map(),on:false};rooms.set(code,r)}
  if(r.players.size>=4)return ws.close(4000,'full');
  const p={chef:r.players.size,x:2.5,y:1.5,dx:0,dy:1,item:null,dash:0,cool:0,in:{}};r.players.set(ws,p);
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!m)return;
    if(m.t==='in')p.in={x:Math.sign(m.x)||0,y:Math.sign(m.y)||0,work:!!m.work};
    if(m.t==='chef'&&CHEFS[m.i]&&!r.on)p.chef=m.i;
    if(m.t==='start'&&!r.on&&MAPS[m.level])start(r,m.level,!!m.chill);
    if(!r.on)return;
    if(m.t==='grab')grab(r,p);
    if(m.t==='throw')throwIt(r,p);
    if(m.t==='dash'&&p.cool<=0){p.dash=.18;p.cool=.8}
  });
  ws.on('close',()=>{r.players.delete(ws);if(!r.players.size)rooms.delete(code)});
});
setInterval(()=>{for(const r of rooms.values()){tick(r,.05);
  const {players,dirty,...s}=r;const ps=[...players.values()];
  for(const [ws,p] of players)if(ws.readyState===1)ws.send(JSON.stringify({...s,players:ps,me:ps.indexOf(p)}))}},50);
server.listen(process.env.PORT||3000);
