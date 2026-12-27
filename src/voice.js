// ระบบเสียงคุยกันผ่าน WebSocket (mu-law 8kHz)
// ใช้งาน:  import {createVoice} from './voice.js';
//          const voice=createVoice(()=>ws);            // คืนค่า WebSocket ปัจจุบัน
//          ws.binaryType='arraybuffer';
//          ws.onmessage=e=>{if(typeof e.data!=='string')return voice.hear(e.data); ...}
// บีบเสียงแบบ mu-law 8kHz เล็กลง 4 เท่า
const L=Math.log(256),mu=x=>Math.round((Math.sign(x)*Math.log(1+255*Math.min(1,Math.abs(x)))/L+1)*127.5),unmu=v=>{const y=v/127.5-1;return Math.sign(y)*(Math.exp(Math.abs(y)*L)-1)/255};
export function createVoice(getWs){
let ac;
document.head.insertAdjacentHTML('beforeend',`<style>#mic{position:fixed;right:10px;bottom:10px;z-index:20;background-image:linear-gradient(90deg,#7dff9b,#7dff9b);background-repeat:no-repeat;background-position:bottom left;background-size:var(--lv,0%) 4px}
#mic.on{background-color:#1d7a46}#mic.rx::after{content:' 🔊'}</style>`);
let mic=null,muted=false;const nextAt=new Map(),mb=document.createElement('button');
mb.id='mic';mb.textContent='เปิดไมค์ (Alt)';document.body.append(mb);
let heardT;
function hear(buf){if(!ac)return;if(ac.state!=='running')ac.resume();mb.classList.add('rx');clearTimeout(heardT);heardT=setTimeout(()=>mb.classList.remove('rx'),400);const id=new Uint16Array(buf,0,1)[0],pcm=new Uint8Array(buf,2);if(!pcm.length)return;
 const b=ac.createBuffer(1,pcm.length,8000),d=b.getChannelData(0);pcm.forEach((v,i)=>d[i]=unmu(v));
 let at=nextAt.get(id)||0;if(at<ac.currentTime||at>ac.currentTime+1)at=ac.currentTime+.12;
 const src=ac.createBufferSource();src.buffer=b;src.connect(out());src.start(at);nextAt.set(id,at+b.duration)}
// เล่นผ่าน <audio> เพื่อให้มือถือ (โดยเฉพาะ iPhone ที่ปิดเสียงเรียกเข้า) ได้ยิน
let sink,player;function out(){if(!sink){if(!/iPhone|iPad|Android/i.test(navigator.userAgent))return sink=ac.destination;
  sink=ac.createMediaStreamDestination();player=new Audio();player.srcObject=sink.stream;player.play().catch(()=>{sink=ac.destination})}return sink}
function unlock(){if(!ac)ac=new AudioContext();if(navigator.audioSession)navigator.audioSession.type=mic?'play-and-record':'playback';if(ac.state!=='running')ac.resume();out();player?.play().catch(()=>{})}
for(const ev of['click','touchend','keydown'])addEventListener(ev,unlock,true);
function capture(){const src=ac.createMediaStreamSource(mic),node=ac.createScriptProcessor(2048,1,1);let hang=0;
 node.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);if(muted||getWs()?.readyState!==1||getWs().bufferedAmount>65536)return;
  const peak=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);mb.style.setProperty('--lv',Math.min(100,peak*400)+'%');
  if(peak>.015)hang=6;else if(!hang)return;else hang--;
  const step=ac.sampleRate/8000,out=new Uint8Array(Math.floor(x.length/step));
  for(let i=0;i<out.length;i++){const a=Math.floor(i*step),z=Math.floor((i+1)*step);let t=0;for(let j=a;j<z;j++)t+=x[j];out[i]=mu(t/(z-a))}
  getWs().send(out)};
 src.connect(node);node.connect(ac.destination);mb._n=[src,node]}
let busy=false;
mb.onclick=async()=>{mb.blur();if(busy)return;busy=true;unlock();await ac.resume();
 if(mic){muted=!muted;mic.getTracks().forEach(t=>t.enabled=!muted)}
 else{try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch{mb.textContent='เปิดไมค์ไม่ได้ (ตรวจสิทธิ์)';busy=false;return}if(navigator.audioSession)navigator.audioSession.type='play-and-record';capture()}
 mb.textContent=(muted?'ปิดไมค์อยู่':'ไมค์เปิดอยู่')+' (Alt)';mb.classList.toggle('on',!muted);busy=false};
// กด Alt เดี่ยว ๆ แล้วปล่อย = เปิด/ปิดไมค์ (Alt+Tab หรือ Alt+ปุ่มอื่น ไม่นับ)
let alt=false;
addEventListener('keydown',e=>{if(e.key==='Alt'){e.preventDefault();if(!e.repeat)alt=true}else alt=false},true);
addEventListener('keyup',e=>{if(e.key!=='Alt')return;e.preventDefault();if(alt&&e.target.tagName!=='INPUT')mb.onclick();alt=false},true);
addEventListener('blur',()=>alt=false);
return{hear};
}
