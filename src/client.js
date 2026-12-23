import {DiscordSDK} from '@discord/embedded-app-sdk';
const ROLES={thief:['หนูตัวจี้ด','ขโมยชีสตอนตื่น ถ้าเล่น 5 คนขึ้นไปเลือกเพื่อนเป็นพวกได้ 1 คน (เล่น 4 คนไม่มีพวก)'],knight:['หนูอัศวิน','ไม่ถูกทำให้เป็นพวกของหัวขโมย'],
king:['หนูราชา','ตอนโหวตมี 2 เสียง'],sheriff:['หนูนายอำเภอ','ตื่นได้อีกครั้งหลังจากเวลาเดิม 3 ชั่วโมง'],
mad:['หนูบ้า','ทำยังไงก็ได้ให้โดนโหวตออก แล้วจะชนะ'],seer:['หนูพยากรณ์','ดูเวลาตื่นของคนอื่นได้ 2 คน'],villager:['หนูชาวบ้าน','ไม่มีความสามารถ']};
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const rand=()=>Math.random().toString(36).slice(2);
let ws,S,sel=[],phase,me={},guide=false;
const send=o=>ws.readyState===1&&ws.send(JSON.stringify(o));

function connect(){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
  ws.onopen=()=>send({t:'join',...me});
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.error){app.textContent=m.error+' กำลังรอรอบถัดไป…';setTimeout(()=>ws.close(),3000);return}S=m;if(S.phase!==phase){phase=S.phase;sel=[]}render()};
  ws.onclose=e=>{if(e.code===4000)app.textContent='เปิดเกมนี้ในหน้าต่างอื่นแล้ว';else setTimeout(connect,1500)};
}

const btn=(act,label,off,cls='')=>`<button data-a="${act}" class="${cls}" ${off?'disabled':''}>${label}</button>`;
const picks=()=>S.players.filter(p=>p.id!==S.you.id).map(p=>btn('p:'+p.id,esc(p.name),false,'pick'+(sel.includes(p.id)?' sel':''))).join('');

function render(){
  const y=S.you,ph=S.phase;let h='';
  if(ph==='lobby'){
    h=`<div class="card">ห้องรวม<br><small>ต้องมี 4–8 คน${me.discord?'':' · ส่งลิงก์หน้านี้ให้เพื่อน'}</small></div>`;
    h+=y.host?btn('start','เริ่มเกม',S.players.length<4):'<p>รอหัวห้องเริ่มเกม</p>';
  }else if(ph!=='result'){
    const [name,desc]=ROLES[y.role]||['ผู้ชม',''];
    h=`<div class="card role"><b>${name}</b>${desc}<br>ตื่นตี ${(y.hours||[]).join(' และ ตี ')}</div>
      <div class="card">${(y.log||[]).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`;
    if(ph==='night'){
      const need=y.role==='thief'&&S.players.length>4?1:y.role==='seer'?2:0;
      if(y.done)h+='<p>รอเพื่อนคนอื่น…</p>';
      else h+=(need?`<p>เลือก ${need} คน</p>`+picks():'<p>อ่านข้อมูลของคุณแล้วกดหลับต่อ</p>')+btn('night',need?'ยืนยัน':'หลับต่อ',sel.length!==need);
    }
    if(ph==='day')h+='<p>เช้าแล้ว! คุยกันว่าใครขโมยชีส จะพูดจริงหรือโกหกก็ได้</p>'+(y.host?btn('voteStart','เริ่มโหวต'):'');
    if(ph==='vote')h+=y.vote?'<p>โหวตแล้ว รอเพื่อน…</p>':'<p>ใครคือหัวขโมย?</p>'+picks()+btn('vote','โหวต',!sel.length);
  }else{
    const r=S.result,title={good:'จับหัวขโมยได้! ฝ่ายดีชนะ',thief:'หัวขโมยรอดไปได้!',mad:'หนูบ้าชนะ!'}[r.win];
    h=`<div class="card role"><b>${title}</b>${r.out?'โดนโหวตออก: '+esc(r.out):'คะแนนเสมอ ไม่มีใครออก'}</div><div class="card">`+
      r.list.map(p=>`<div>${esc(p.name)}: ${ROLES[p.role][0]}${p.acc?' (พวกหัวขโมย)':''} <small>ตี ${p.time}, ${p.votes} เสียง</small></div>`).join('')+'</div>'+
      (y.host?btn('again','เล่นอีกรอบ'):'');
  }
  h+='<div class="card">'+S.players.map(p=>`<div>${p.on?'🐭':'💤'} ${esc(p.name)}${p.id===y.id?' (คุณ)':''}${ph==='vote'&&p.done?' ✓':''} <small>${p.score} คะแนน</small></div>`).join('')+'</div>';
  h+=`<details class="card" ${guide?'open':''}><summary>ตัวละครทำอะไรได้บ้าง</summary>`+Object.values(ROLES).map(([n,d])=>`<p><b>${n}</b><br>${d}</p>`).join('')+'</details>';
  app.innerHTML=h;
  const g=app.querySelector('details');g.ontoggle=()=>guide=g.open;
}

app.onclick=e=>{
  const a=e.target.dataset.a;if(!a)return;
  if(a.startsWith('p:')){
    const id=a.slice(2),max=S.phase==='night'&&S.you.role==='seer'?2:1;
    sel=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id].slice(-max);render();
  }else if(a==='night')send({t:'night',pick:sel});
  else if(a==='vote')send({t:'vote',id:sel[0]});
  else send({t:a});
};

async function init(){
  const q=new URLSearchParams(location.search);
  if(q.has('frame_id')){
    const {clientId}=await (await fetch('/config')).json();
    const sdk=new DiscordSDK(clientId);await sdk.ready();
    const {code}=await sdk.commands.authorize({client_id:clientId,response_type:'code',state:'',prompt:'none',scope:['identify']});
    const {access_token}=await (await fetch('/api/token',{method:'POST',body:JSON.stringify({code})})).json();
    const {user}=await sdk.commands.authenticate({access_token});
   
    let key=store.get('key')||rand()+rand();store.set('key',key);
    me={discord:true,room:'main',key:user.id+':'+key,name:user.global_name||user.username};
    return connect();
  }
  history.replaceState(null,'',location.pathname);
  let key=sessionStorage.getItem('key')||rand()+rand();sessionStorage.setItem('key',key);
  app.innerHTML='<input id="n" maxlength="20" placeholder="ชื่อของคุณ"><button id="j">เข้าห้อง</button>';
  document.getElementById('n').value=store.get('name')||'';
  document.getElementById('j').onclick=ev=>{ev.stopPropagation();const name=document.getElementById('n').value.trim();if(!name)return;store.set('name',name);me={room:'main',key,name};app.textContent='กำลังเข้าห้อง…';connect()};
}
init().catch(e=>app.textContent='เปิดเกมไม่สำเร็จ: '+(e.message||'ลองใหม่อีกครั้ง'));
