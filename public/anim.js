// ทำให้ตัวใหม่ขยับนุ่มขึ้น: เฟรมเดิน 8 ภาพ เฟรมหายใจ 8 ภาพ เอนตัว และยุบยืด
(()=>{
const FIRST=2,cache=[];
function frame(im,face,p,walk){
 const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),t=p/8*6.283,sn=Math.sin(t),side=face==0||face==4;
 const part=(sx,sy,w,h,ox=0,oy=0)=>x.drawImage(im,sx,sy,w,h,sx+ox,sy+oy,w,h);
 if(walk){
  // ขาก้าวสลับ
  if(side){ // ด้านข้าง: ขาหลังกับขาหน้ากางจากสะโพก
   for(const d of[-1,1]){x.filter=d<0?'brightness(.65)':'none';
    for(let y=34;y<48;y++)part(0,y,48,1,Math.round(d*sn*4*Math.min(1,(y-34)/10)),d*sn*Math.cos(t)>0&&y>40?-1:0)}
   x.filter='none'}
  else{ // หน้า/หลัง: ยกเท้าสลับข้าง
   part(0,34,24,14,0,-Math.round(Math.max(0,sn)*2));part(24,34,24,14,0,-Math.round(Math.max(0,-sn)*2))}
  part(0,0,48,35);
  // แขนแกว่งสวนกับขา
  if(side){part(20,22,9,11,Math.round(-sn*3),Math.round(-Math.abs(sn)))}
  else{const a=Math.round(sn*2);x.clearRect(10,23,8,11);x.clearRect(31,23,8,11);part(17,23,1,11,-1);part(30,23,1,11,1);part(10,21,8,13,0,a);part(31,21,8,13,0,-a)}
  // หัวและผมเด้งตามหลังลำตัว
  const h=Math.round(Math.max(0,Math.sin(t*2-1.2)));x.clearRect(0,0,48,17);part(0,0,48,19,0,h);
 }else{
  part(0,0,48,48);
  const b=sn>.3?1:0;if(b){x.clearRect(0,0,48,30);part(0,0,48,30,0,1)}
  if(!side&&sn>.8){part(12,21,8,11,-1,1);part(29,21,8,11,1,1)}
 }
 return c}
function frames(i){
 if(cache[i])return cache[i];const src=SPRITES[i];if(src.some(im=>im.complete===false))return null;
 const make=w=>Array.from({length:8},(_,p)=>src.map((im,f)=>frame(im,f,p,w)));
 return cache[i]={walk:make(true),idle:make(false)}}
const draw1=creature;
creature=s=>{
 const m=cur(s),i=m.i,F=i>=FIRST&&M[i][0]!='Delta'&&M[i][0]!='LL'&&frames(i);if(!F)return draw1(s);
 const now=performance.now(),walk=now<s.walkUntil,src=SPRITES[i];
 s.lean=(s.lean||0)*.85+(walk?(s.vx||0)*.1:0)*.15;
 const q=walk?Math.sin(now/85*2)*.035:Math.sin(now/380)*.012;
 SPRITES[i]=walk?F.walk[Math.floor(now/(6.283*85/8))%8]:F.idle[Math.floor(now/300)%8];
 g.save();g.translate(s.x,s.y+28);g.transform(1-q,0,-s.lean,1+q,0,0);g.translate(-s.x,-s.y-28);
 try{draw1(s)}finally{g.restore();SPRITES[i]=src}};
})();
