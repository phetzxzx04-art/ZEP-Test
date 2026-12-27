import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {WebSocketServer} from 'ws';
import {gzipSync} from 'node:zlib';
import {relayVoice} from './voice-server.js';
const {PORT=3000,DISCORD_CLIENT_ID='',DISCORD_CLIENT_SECRET=''}=process.env;
const FILES={'/':['index.html','text/html'],'/lobby.js':['lobby.js','text/javascript']};
const send=(res,code,type,body)=>{res.writeHead(code,{'content-type':type+'; charset=utf-8'});res.end(body)};
const cache=new Map();
const server=http.createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://x').pathname.replace(/^\/\.proxy/,'')||'/';
    if(path==='/config')return send(res,200,'application/json',JSON.stringify({clientId:DISCORD_CLIENT_ID}));
    if(path==='/api/token'&&req.method==='POST'){
      let body='';for await(const c of req){body+=c;if(body.length>2000)return send(res,413,'text/plain','')}
      const r=await fetch('https://discord.com/api/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:DISCORD_CLIENT_ID,client_secret:DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code:JSON.parse(body).code})});
      const {access_token}=await r.json();
      return send(res,r.status,'application/json',JSON.stringify({access_token}));
    }
    const f=FILES[path];if(!f)return send(res,404,'text/plain','not found');
    let body=cache.get(f[0]);
    if(!body){const raw=await readFile(new URL('public/'+f[0],import.meta.url));cache.set(f[0],body={raw,gz:gzipSync(raw)})}
    const gz=/\bgzip\b/.test(req.headers['accept-encoding']||'');
    res.writeHead(200,{'content-type':f[1]+'; charset=utf-8',...(gz&&{'content-encoding':'gzip'})});res.end(gz?body.gz:body.raw);
  }catch{send(res,500,'text/plain','error')}
});
const rooms=new Map(),MAX=20;let lastId=0;
const cast=(room,msg)=>room.forEach((_,ws)=>ws.send(JSON.stringify(msg)));
// โหมดเพื่อน: เหลือรอดคนเดียว = ชนะ
const judge=room=>{if(!room.pvp)return;const alive=[...room].filter(([,p])=>p.status==='กำลังเล่น');
  if(alive.length!==1)return;const[ws,p]=alive[0];room.pvp=false;p.status='ภารกิจสำเร็จ';ws.send('{"type":"won"}')};
const update=room=>{const list=[...room].map(([w,p])=>({...p,id:w.vid}));[...room.keys()].forEach((ws,i)=>ws.send(JSON.stringify({type:'players',list,you:i})))};
new WebSocketServer({server,maxPayload:16384}).on('connection',(ws,req)=>{
  req.socket.setNoDelay(true);
  let room,key;
  ws.vid=++lastId;
  ws.on('message',(raw,isBinary)=>{
    if(isBinary){if(room)relayVoice(ws,raw,room.keys());return}
    if(raw.length>6000)return;
    let m;try{m=JSON.parse(raw)}catch{return}
    if(m?.type==='join'&&!room){
      key='main';const r=rooms.get(key)||new Map();
      if(r.size>=MAX)return ws.send('{"type":"full"}');
      rooms.set(key,room=r);room.set(ws,{name:String(m.name).slice(0,24),status:'รออยู่'});update(room);
    }else if(room&&m?.type==='start'&&ws===room.keys().next().value){
      room.forEach(p=>p.status='กำลังเล่น');room.pvp=room.size>1;room.round=(room.round||0)+1;cast(room,{type:'start',pvp:room.pvp,wx:room.round%3});update(room);
    }else if(room?.pvp&&m?.type==='birds'&&Array.isArray(m.d)){
      // คนแรกที่ยังรอดเป็นคนคุมฝูงนกพลเรือน
      if(ws!==[...room].find(([,p])=>p.status==='กำลังเล่น')?.[0])return;
      const d=JSON.stringify({type:'birds',t:+m.t||0,d:m.d.slice(0,45).map(b=>[0,1,2,3,4].map(i=>+b?.[i]||0))});
      for(const w of room.keys())if(w!==ws&&w.bufferedAmount<65536)w.send(d);
    }else if(room?.pvp&&m?.type==='civ'&&Number.isInteger(m.i)){
      cast(room,{type:'civ',i:m.i});
    }else if(room?.pvp&&m?.type==='hit'){
      for(const[w,p]of room)if(w.vid===m.id&&p.status==='กำลังเล่น'&&room.get(ws).status==='กำลังเล่น')w.send(JSON.stringify({type:'hit',from:ws.vid,w:[1,2].includes(m.w)?m.w:0}));
    }else if(room&&m?.type==='pos'){
      const d=JSON.stringify({type:'pos',id:ws.vid,off:!!m.off,g:!!m.g,k:!!m.k,x:+m.x||0,y:+m.y||0,a:+m.a||0,h:+m.h||0,n:['Idle','Walk','Peck','Fly'].includes(m.n)?m.n:'Idle',ts:+m.ts||1,lk:+m.lk||0,d:m.d<0?-1:1,r:Math.min(.55,+m.r||0)});
      for(const w of room.keys())if(w!==ws&&w.bufferedAmount<65536)w.send(d);
    }else if(room?.pvp&&m?.type==='shot'&&Array.isArray(m.v)){
      const d=JSON.stringify({type:'shot',id:ws.vid,x:+m.x||0,y:+m.y||0,h:+m.h||0,v:[0,1,2].map(i=>+m.v[i]||0),sg:!!m.sg});
      for(const w of room.keys())if(w!==ws&&w.bufferedAmount<65536)w.send(d);
    }else if(room&&m?.type==='result'){
      room.get(ws).status=m.win?'ภารกิจสำเร็จ':'ภารกิจล้มเหลว';judge(room);update(room);
    }
  });
  ws.on('close',()=>{if(!room)return;room.delete(ws);room.size?(judge(room),update(room)):rooms.delete(key)});
});
server.listen(PORT,()=>console.log('ZEP on '+PORT));
