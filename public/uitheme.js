// ธีมครัว: ครีม แดงมะเขือเทศ เหลืองมัสตาร์ด เขียวโหระพา ไม้ + รายการเลือกแบบใหม่ + ไอคอนไมค์
(()=>{
const X=':not(#_):not(#__)',B=`html body button${X}`,ink='#4a2814',cream='#fff4dc',red='#d9482b',gold='#ffc23c',green='#3f9b4f',wood='#a8642f';
const ico=d=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='${d}'/></svg>`)}")`;
const MIC=ico('M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zM5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.9V20h3v2H8v-2h3v-2.1A7 7 0 0 1 5 11z');
const btn=(bg,fg,edge)=>`background:${bg}!important;color:${fg}!important;border:2px solid ${edge}!important;box-shadow:0 4px 0 ${edge}!important`;
document.head.insertAdjacentHTML('beforeend',`<style>
html body${X}{background:repeating-linear-gradient(0deg,#ffffff0d 0 2px,#0000 2px 48px),repeating-linear-gradient(90deg,#ffffff0d 0 2px,#0000 2px 48px),#1f5c57!important;color:${ink}}
html body main${X},html body #menu .box${X},html body #sh .box${X}{background:${cream}!important;color:${ink}!important;border:5px solid ${wood}!important;box-shadow:0 10px 30px #0006,inset 0 0 0 2px #7a431c!important}
html body main .box${X},html body #orders>div:not(.cust)${X}{background:#fffdf6!important;color:${ink}!important;border:2px solid #e3b877!important;box-shadow:0 3px 0 #e3b877!important}
html body main #top${X}{background:repeating-linear-gradient(135deg,${red} 0 14px,#cc3f24 14px 28px)!important;color:#fff!important;border:2px solid #8f2a16!important;text-shadow:0 2px 0 #7a200f;box-shadow:0 3px 0 #8f2a16!important}
html body canvas#c${X}{box-shadow:0 0 0 5px ${wood},0 0 0 8px #7a431c!important}
html body main #place${X}{border:3px solid ${wood}!important}
${B}{${btn(gold,ink,'#b9781a')};text-shadow:none}
${B}:active{box-shadow:none!important}
${B}#openshop,${B}#enter,${B}#go,${B}#l0,${B}#back{${btn(green,'#fff','#23662f')}}
${B}#tolobby,${B}#use{${btn(red,'#fff','#8f2a16')}}
${B}#mic,${B}#mu,${B}#todress,${B}#fs{${btn('#fffdf6',ink,'#b9781a')}}
${B}#mic.on{${btn(green,'#fff','#23662f')}}
${B}#mic::before{content:''!important;display:inline-block!important;width:20px;height:20px;margin-right:4px;vertical-align:-5px;background:currentColor;-webkit-mask:${MIC} center/contain no-repeat!important;mask:${MIC} center/contain no-repeat!important}
html body input[type=range]${X}{accent-color:${red}}
html body main #orders .cust${X}{background:#fffdf6!important;color:${ink}!important}
html body main #orders .cust li${X}{background:#ffe9bd!important;border:2px solid #d99a3c!important;color:${ink}!important;box-shadow:0 3px 0 #d99a3c!important}
html body #menu #dress>b,html body #menu h2,html body #sh h3{color:${red}!important;text-shadow:0 2px 0 ${gold}!important}
html body #menu #dress #opts button.chip${X}{background:#fffdf6!important;color:${ink}!important}
html body #menu #dress #opts button.on${X}{background:${gold}!important;border-color:${red}!important}
html body #menu${X}{background:#173f3ccc!important}
html body div#load${X}{background:radial-gradient(circle,#fff4dc,#f2b552)!important}
html body #load h1${X}{color:${red}!important;text-shadow:0 3px 0 ${gold},0 6px 0 #7a431c!important}
html body #alarm${X}{background:${red}!important;border-color:${gold}!important}
html body #stick${X}{border-color:${wood}!important;background:radial-gradient(circle,#ffe9bd 38%,#d99a3c 72%,#a8642f)!important}
html body canvas#c${X}{background:#1f5c57!important}
html body #fs svg{stroke:${ink}}
.pick{font:700 13px Mali,sans-serif;max-width:100%}
.pick::after{content:'';display:inline-block;margin-left:8px;border:5px solid #0000;border-top-color:currentColor;vertical-align:-3px}
${B}.pick{padding:5px 10px;margin:2px}
#picker{position:fixed;inset:0;z-index:30;background:#173f3ccc;display:grid;place-items:center;padding:12px}
#picker>div{background:${cream};border:5px solid ${wood};border-radius:22px;padding:14px;width:min(440px,100%);max-height:90dvh;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:10px}
#picker h3{grid-column:1/-1;margin:0;text-align:center;color:${red}}
${B}.opt{padding:12px 8px;font-size:15px;${btn('#fffdf6',ink,'#d99a3c')}}
${B}.opt.on{${btn(gold,ink,red)}}
.opt i{display:block;height:7px;border-radius:4px;margin-bottom:6px}
</style>`);
// แทนรายการเลือกของเบราว์เซอร์ด้วยการ์ดเลือก (ค่ายังเก็บใน select เดิม)
const FLAG={'ไทย':['#a51931','#fff','#2d2a4a'],'ญี่ปุ่น':['#fff','#bc002d','#fff'],'อิตาลี':['#009246','#fff','#ce2b37'],'เม็กซิโก':['#006847','#fff','#ce1126'],'อเมริกา':['#b22234','#fff','#3c3b6e'],'เกาหลี':['#fff','#cd2e3a','#0047a0'],'จีน':['#de2910','#ffde00','#de2910'],'อินเดีย':['#ff9933','#fff','#138808'],'ฝรั่งเศส':['#0055a4','#fff','#ef4135'],'เวียดนาม':['#da251d','#ffde00','#da251d']};
const enhance=(id,title)=>{const s=$(id);if(!s||s.dataset.ui)return;s.dataset.ui=1;s.style.display='none';
 const b=document.createElement('button');b.className='pick';s.after(b);
 const label=()=>{const t=s.options[s.selectedIndex]?.text||title;if(b.textContent!==t)b.textContent=t};label();setInterval(label,300);
 b.onclick=()=>{const back=document.createElement('div'),box=document.createElement('div'),h=document.createElement('h3');back.id='picker';h.textContent=title;box.append(h);back.append(box);
  [...s.options].forEach(op=>{const c=document.createElement('button');c.className='opt'+(op.selected?' on':'');const f=FLAG[op.text.split(' ')[0]];
   if(f){const i=document.createElement('i');i.style.background=`linear-gradient(90deg,${f[0]} 33%,${f[1]} 33% 66%,${f[2]} 66%)`;c.append(i)}
   c.append(op.text);c.onclick=()=>{s.value=op.value;s.dispatchEvent(new Event('change'));label();back.remove()};box.append(c)});
  back.onclick=e=>{if(e.target===back)back.remove()};document.body.append(back)}};
const go=()=>{enhance('selc','เลือกประเทศ');enhance('sell','เลือกผังครัว')};go();setInterval(go,500);
})();
