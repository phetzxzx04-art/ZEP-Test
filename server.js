const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const PUB=path.join(__dirname,"public");
const FILES={"/":["index.html","text/html"],"/client.js":["client.js","text/javascript"],"/three.min.js":[require.resolve("three/build/three.min.js"),"text/javascript"]};
const server=http.createServer((q,res)=>{
  const p=q.url.split("?")[0];
  if(p==="/config.js"){res.writeHead(200,{"content-type":"text/javascript"});return res.end("window.ZEP_CLIENT_ID="+JSON.stringify(process.env.DISCORD_CLIENT_ID||""))}
  const f=FILES[p];if(!f){res.writeHead(404);return res.end()}
  res.writeHead(200,{"content-type":f[1]+"; charset=utf-8"});
  fs.createReadStream(path.resolve(PUB,f[0])).pipe(res);
});
// ข้อมูลห้องเก็บในหน่วยความจำ รีสตาร์ตแล้วหาย
const docs=new Map(),wss=new WebSocketServer({server,path:"/ws",maxPayload:65536});
const send=(ws,m)=>ws.readyState===1&&ws.send(JSON.stringify(m));
const snap=p=>({exists:docs.has(p),data:docs.get(p)||null});
const list=p=>[...docs].filter(([k])=>k.startsWith(p+"/")&&!k.slice(p.length+1).includes("/")).map(([k,d])=>({id:k.slice(p.length+1),data:d}));
const roomOf=p=>p.split("/")[1];
function notify(p){
  const col=p.slice(0,p.lastIndexOf("/"));
  for(const c of wss.clients){
    if(c.subs.has("d:"+p))send(c,{t:"snap",key:"d:"+p,v:snap(p)});
    if(c.subs.has("c:"+col))send(c,{t:"snap",key:"c:"+col,v:list(col)});
  }
}
wss.on("connection",ws=>{
  ws.subs=new Set();
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw)}catch{return}
    if(m.t==="presence"){ws.presence=m.d;for(const c of wss.clients)if(c!==ws&&c.room===ws.room)send(c,{t:"peer",id:m.d.id,d:m.d});return}
    const p=String(m.path||"");if(!p.startsWith("rooms/")||p.length>200)return;
    ws.room=roomOf(p);
    if(m.t==="sub"){const k=(m.col?"c:":"d:")+p;ws.subs.add(k);return send(ws,{t:"snap",key:k,v:m.col?list(p):snap(p)})}
    if(m.t==="set"||m.t==="update"){docs.set(p,m.t==="set"?m.data:{...docs.get(p),...m.data});notify(p)}
    send(ws,{t:"res",rid:m.rid,v:snap(p)});
  });
  ws.on("close",()=>{
    if(ws.presence)for(const c of wss.clients)if(c.room===ws.room)send(c,{t:"leave",id:ws.presence.id});
    const room=ws.room;
    setTimeout(()=>{if(room&&![...wss.clients].some(c=>c.room===room))for(const k of docs.keys())if(roomOf(k)===room)docs.delete(k)},600000);
  });
});
setInterval(()=>wss.clients.forEach(c=>c.ping()),30000);
server.listen(process.env.PORT||3000,()=>console.log("ZEP ready"));
