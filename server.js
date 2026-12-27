import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {WebSocketServer} from 'ws';
import {relayVoice} from './voice-server.js';
const {PORT=3000,DISCORD_CLIENT_ID='',DISCORD_CLIENT_SECRET=''}=process.env;
const FILES={'/':['index.html','text/html'],'/lobby.js':['lobby.js','text/javascript']};
const send=(res,code,type,body)=>{res.writeHead(code,{'content-type':type+'; charset=utf-8'});res.end(body)};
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
    send(res,200,f[1],await readFile(new URL('public/'+f[0],import.meta.url)));
  }catch{send(res,500,'text/plain','error')}
});
const rooms=new Map(),MAX=20;let lastId=0;
const cast=(room,msg)=>room.forEach((_,ws)=>ws.send(JSON.stringify(msg)));
const update=room=>{const list=[...room].map(([w,p])=>({...p,id:w.vid}));[...room.keys()].forEach((ws,i)=>ws.send(JSON.stringify({type:'players',list,you:i})))};
new WebSocketServer({server,maxPayload:16384}).on('connection',ws=>{
  let room,key;
  ws.vid=++lastId;
  ws.on('message',(raw,isBinary)=>{
    if(isBinary){if(room)relayVoice(ws,raw,room.keys());return}
    if(raw.length>1024)return;
    let m;try{m=JSON.parse(raw)}catch{return}
    if(m?.type==='join'&&!room){
      key='main';const r=rooms.get(key)||new Map();
      if(r.size>=MAX)return ws.send('{"type":"full"}');
      rooms.set(key,room=r);room.set(ws,{name:String(m.name).slice(0,24),status:'รออยู่'});update(room);
    }else if(room&&m?.type==='start'&&ws===room.keys().next().value){
      room.forEach(p=>p.status='กำลังเล่น');cast(room,{type:'start'});update(room);
    }else if(room&&m?.type==='pos'){
      const d=JSON.stringify({type:'pos',id:ws.vid,off:!!m.off,p:!!m.p,x:+m.x||0,y:+m.y||0,a:+m.a||0,h:+m.h||0});
      for(const w of room.keys())if(w!==ws&&w.bufferedAmount<65536)w.send(d);
    }else if(room&&m?.type==='result'){
      room.get(ws).status=m.win?'ภารกิจสำเร็จ':'ภารกิจล้มเหลว';update(room);
    }
  });
  ws.on('close',()=>{if(!room)return;room.delete(ws);room.size?update(room):rooms.delete(key)});
});
server.listen(PORT,()=>console.log('ZEP on '+PORT));
