// แทนระบบออนไลน์เดิมด้วยเซิร์ฟเวอร์ของเราเอง และเชื่อมกับ Discord เมื่อเปิดเป็น Activity
import {DiscordSDK} from "@discord/embedded-app-sdk";
if(new URLSearchParams(location.search).has("frame_id")&&window.ZEP_CLIENT_ID){
  const sdk=new DiscordSDK(window.ZEP_CLIENT_ID);window.ZEP_ROOM=sdk.instanceId;sdk.ready();
}
let ws,rid=0;const wait=new Map(),subs=new Map(),peers=new Map();
const open=new Promise(ok=>{
  const connect=()=>{
    ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/ws");
    ws.onopen=()=>{ok();for(const k of subs.keys())raw({t:"sub",col:k[0]==="c",path:k.slice(2)})};
    ws.onclose=()=>setTimeout(connect,1500);
    ws.onmessage=e=>{const m=JSON.parse(e.data);
      if(m.t==="res"){wait.get(m.rid)?.(m.v);wait.delete(m.rid)}
      else if(m.t==="snap")subs.get(m.key)?.(m.v);
      else if(m.t==="peer")peers.set(m.id,{presence:m.d});
      else if(m.t==="leave")peers.delete(m.id)};
  };connect();
});
const raw=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
const call=async m=>{await open;return new Promise(ok=>{m.rid=++rid;wait.set(m.rid,ok);raw(m)})};
const wrap=v=>({exists:v.exists,data:()=>v.data});
const listen=async(col,path,fn)=>{await open;subs.set((col?"c:":"d:")+path,fn);raw({t:"sub",col,path})};
const db={
  doc:path=>({get:async()=>wrap(await call({t:"get",path})),set:data=>call({t:"set",path,data}),update:data=>call({t:"update",path,data}),
    onSnapshot:fn=>listen(false,path,v=>fn(wrap(v)))}),
  collection:path=>({onSnapshot:fn=>listen(true,path,v=>fn({docs:v.map(a=>({id:a.id,data:()=>a.data}))}))})
};
const room={presence:async d=>raw({t:"presence",d}),peers:()=>[...peers.values()]};
window.claude={use:async n=>n==="db"?db:n==="room"?room:null};
