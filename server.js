const express=require('express'),http=require('http'),{WebSocketServer}=require('ws');
const app=express();app.use(express.static('public'));
app.get('/config',(q,r)=>r.json({clientId:process.env.DISCORD_CLIENT_ID||''}));
const server=http.createServer(app),rooms=new Map();
const send=(w,m)=>w&&w.readyState===1&&w.send(JSON.stringify(m));
new WebSocketServer({server,path:'/ws',maxPayload:65536}).on('connection',(ws,req)=>{
 const id=new URL(req.url,'http://x').searchParams.get('room')||'';
 const p=rooms.get(id)||[null,null,null,null];const seat=p.indexOf(null);
 if(!id||seat<0){send(ws,{t:'full'});return ws.close()}
 p[seat]=ws;rooms.set(id,p);
 const count=()=>p.forEach(w=>send(w,{t:'count',n:p.reduce((a,w,i)=>w?i+1:a,0)}));
 send(ws,{t:'seat',seat});count();
 ws.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}
  if(seat===0)p.slice(1).forEach(w=>{if(w&&w.bufferedAmount<32768)send(w,m)});else if(m&&m.t==='a')send(p[0],{...m,seat})});
 ws.on('close',()=>{p[seat]=null;
  if(seat===0){p.forEach(w=>{send(w,{t:'hostleft'});w&&w.close()});rooms.delete(id)}else count()});
});
server.listen(process.env.PORT||3000,()=>console.log('ZEP ready'));
