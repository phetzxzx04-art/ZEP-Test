import { DiscordSDK } from '@discord/embedded-app-sdk';
import { sfx, unlock } from './sfx.js';
import { CHARS, W, FLOOR, newGame, step, cpu } from './sim.js';
const $ = id => document.getElementById(id);
const ctx = $('cv').getContext('2d');
const MAPS = [
  { KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'block', KeyF: 'punch', KeyG: 'kick', KeyH: 'special', KeyE: 'special', KeyT: 'super' },
  { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'block', KeyJ: 'punch', KeyK: 'kick', KeyL: 'special', KeyI: 'super' }
];
const keys = [{}, {}];
let mode = '', game = null, ws = null, slot = 0, remote = {}, rival = null, room = new URLSearchParams(location.search).get('room') || 'lobby';

const PAL = ['#e8e8e8', '#b3121b', '#151515', '#f2b705', '#1f5fd6', '#178a4c', '#7b2cbf', '#ff6fa8'];
const SKIN = ['#ffd9b8', '#e8ae7e', '#b9774b', '#7c4a2d'];
const OPT = [['hair', 'ทรงผม', ['ตั้งแหลม', 'หางม้า', 'โมฮอว์ก', 'โล้น', 'ยาว']], ['hc', 'สีผม', PAL], ['skin', 'สีผิว', SKIN],
  ['top', 'ชุด', ['กิมono', 'แจ็กเก็ต', 'เกราะ', 'กล้าม']], ['tc', 'สีชุด', PAL], ['pc', 'สีกางเกง', PAL], ['acc', 'เครื่องประดับ', ['ผ้าคาดหัว', 'แว่นดำ', 'มงกุฎ', 'หน้ากาก', 'ไม่ใส่']]];
OPT[3][2][0] = 'กิโมโน';
const look = (hair, hc, skin, top, tc, pc, acc) => ({ hair, hc, skin, top, tc, pc, acc });
const picks = [{ c: 'akki', look: look(0, 2, 1, 0, 1, 2, 0) }, { c: 'wayu', look: look(1, 6, 0, 1, 5, 2, 1) }];
try { const v = JSON.parse(localStorage.getItem('zf')); v.forEach((p, i) => { if (CHARS[p.c]) picks[i] = { c: p.c, look: { ...picks[i].look, ...p.look } }; }); } catch {}
let edit = 0;
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function menu() {
  const p = picks[edit], c = CHARS[p.c];
  $('roster').innerHTML = Object.entries(CHARS).map(([id, v]) => `<button data-c="${id}" aria-pressed="${id === p.c}" style="--c:${v.color}">${v.name}</button>`).join('');
  $('info').textContent = `${c.info} | เลือด ${c.hp} | พิเศษ: ${c.sp} | ไม้ตาย: ${c.su}`;
  $('opts').innerHTML = OPT.map(([k, label, list]) => `<div class="row"><span>${label}</span><button data-o="${k}" data-d="-1" aria-label="${label}ก่อนหน้า">${icon('M15 4 7 12l8 8')}</button>${list[p.look[k]]?.[0] === '#' ? `<i style="background:${list[p.look[k]]}"></i>` : `<b>${list[p.look[k]]}</b>`}<button data-o="${k}" data-d="1" aria-label="${label}ถัดไป">${icon('m9 4 8 8-8 8')}</button></div>`).join('');
  document.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.e === edit));
  try { localStorage.setItem('zf', JSON.stringify(picks)); } catch {}
}
addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.k) return;
  unlock(); sfx.move();
  const d = b.dataset;
  if (d.c) picks[edit].c = d.c;
  if (d.e) edit = +d.e;
  if (d.o) { const n = OPT.find(o => o[0] === d.o)[2].length, l = picks[edit].look; l[d.o] = (l[d.o] + +d.d + n) % n; }
  if (d.c || d.e || d.o) menu();
});
menu();
const screen = id => { document.body.classList.toggle('playing', id === 'fight'); document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id); };
const makeGame = (a, b) => ({ ...newGame(a.c, b.c), looks: [a.look, b.look] });
$('gate').onclick = () => {
  unlock(); screen('load');
  let n = 0;
  const t = setInterval(() => {
    n += 4; $('bar').style.width = n + '%'; $('pct').textContent = n + '%'; sfx.charge(n / 100);
    if (n >= 100) { clearInterval(t); sfx.boom(); setTimeout(() => screen('menu'), 600); }
  }, 100);
};
$('bback').onclick = () => { leave(); mode = ''; say(''); screen('menu'); };

const set = (e, v) => {
  MAPS.forEach((m, i) => { if (game && m[e.code]) { keys[i][m[e.code]] = v; e.preventDefault(); } });
};
addEventListener('keydown', e => set(e, true));
addEventListener('keyup', e => set(e, false));
addEventListener('blur', () => keys.forEach(k => Object.keys(k).forEach(n => k[n] = false)));
document.querySelectorAll('[data-k]').forEach(b => {
  const press = v => e => { e.preventDefault(); keys[0][b.dataset.k] = v; };
  b.onpointerdown = press(true);
  b.onpointerup = b.onpointercancel = b.onpointerleave = press(false);
});

const NAMES = { 0: 'punch', 2: 'kick' };
$('fight').addEventListener('contextmenu', e => e.preventDefault());
$('cv').addEventListener('mousedown', e => { if (game && NAMES[e.button]) { e.preventDefault(); unlock(); keys[0][NAMES[e.button]] = true; } });
addEventListener('mouseup', e => { const n = NAMES[e.button]; if (n) setTimeout(() => keys[0][n] = false, 60); });
const say = t => $('status').textContent = t;
function leave() { if (ws) { ws.onclose = null; ws.close(); ws = null; } game = null; }
function start(m) {
  leave(); mode = m; document.activeElement.blur(); screen('fight'); sfx.fight(); intro = 90;
  if (m !== 'online') { game = makeGame(picks[0], picks[1]); return say(m === 'cpu' ? 'สู้กับบอท' : 'สองคน คีย์บอร์ดเดียว'); }
  say('กำลังเชื่อมต่อ...');
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?room=${encodeURIComponent(room)}`);
  const hello = () => ws.send(JSON.stringify({ t: 'in', k: {}, c: picks[0].c, look: picks[0].look }));
  ws.onmessage = e => {
    const d = JSON.parse(e.data);
    if (d.t === 'slot') { slot = d.slot; say(`คุณคือ P${slot + 1} รอคู่ต่อสู้ (ห้อง ${room})`); }
    if (d.t === 'ready') { say(`เริ่ม! คุณคือ P${slot + 1}`); if (slot === 1) hello(); }
    if (d.t === 'in') { remote = d.k; rival = { c: CHARS[d.c] ? d.c : 'akki', look: { ...picks[1].look, ...d.look } }; if (slot === 0 && !game) { game = makeGame(picks[0], rival); sfx.fight(); intro = 90; } }
    if (d.t === 'state' && slot === 1) game = d.g;
  };
  ws.onclose = e => { ws = null; game = null; say(e.code === 4000 ? 'ห้องเต็ม (เล่นได้ 2 คน)' : 'การเชื่อมต่อจบแล้ว กด “ออนไลน์” อีกครั้ง'); };
}
$('bcpu').onclick = () => start('cpu');
$('blocal').onclick = () => start('local');
$('bonline').onclick = () => start('online');
$('bagain').onclick = () => {
  if (mode !== 'online') return mode && start(mode);
  if (slot === 0 && game) { game = makeGame(picks[0], rival); intro = 90; }
  else say('ให้ P1 เป็นคนกดเริ่มใหม่');
};

let fx = [], flash = 0, koT = 0, ghost = [1, 1], anim = [{}, {}], frame = 0, intro = 0, prev = null, shake = 0;
function sounds() {
  const now = game && { hp: game.p.map(f => f.hp), atk: game.p.map(f => f.atk), win: game.winner };
  if (now && prev) now.atk.forEach((a, i) => {
    if (a && a !== prev.atk[i]) (a === 'special' || a === 'super' ? sfx.special : sfx.swing)();
    if (now.hp[i] < prev.hp[i]) {
      sfx.hit(); shake = 10; const f = game.p[i];
      for (let n = 0; n < 18; n++) fx.push({ x: f.x, y: f.y - 90, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.7) * 12, life: 24, c: n % 2 ? '#ffd21f' : '#fff' });
      fx.push({ x: f.x, y: f.y - 90, vx: 0, vy: 0, life: 14, ring: true, c: '#fff' });
    }
    if (a === 'super' && prev.atk[i] !== 'super') flash = 1;
    if (i === 0 && now.win !== null && prev.win === null) sfx.ko();
  });
  prev = now;
}
function tick() {
  frame++; sounds();
  if (intro > 0 && game) return void intro--;
  if (mode === 'online') {
    if (ws?.readyState !== 1) return;
    if (slot === 1) return void (frame % 2 || ws.send(JSON.stringify({ t: 'in', k: keys[0], c: picks[0].c, look: picks[0].look })));
    if (game) { step(game, [keys[0], remote]); if (frame % 2 === 0) ws.send(JSON.stringify({ t: 'state', g: game })); }
  } else if (game) step(game, [keys[0], mode === 'cpu' ? cpu(game) : keys[1]]);
}

const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const text = (t, x, y, size, align = 'center') => { ctx.fillStyle = '#fff'; ctx.textAlign = align; ctx.font = `italic 900 ${size}px Kanit, sans-serif`; ctx.lineWidth = size / 7; ctx.strokeStyle = '#000'; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); };
const line = (g, color, w, ...p) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let n = 2; n < p.length; n += 2) g.lineTo(p[n], p[n + 1]); g.stroke(); };
const poly = (g, color, ...p) => { g.fillStyle = color; g.beginPath(); g.moveTo(p[0], p[1]); for (let n = 2; n < p.length; n += 2) g.lineTo(p[n], p[n + 1]); g.fill(); };
const dot = (g, color, x, y, r) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function limb(g, color, w, ...p) {
  line(g, '#08040f', w + 7, ...p); line(g, color, w, ...p);
  g.save(); g.translate(2.5, 3); line(g, '#0005', w * 0.4, ...p); g.translate(-5, -6); line(g, '#fff5', w * 0.25, ...p); g.restore();
}
function ball(g, color, x, y, r) {
  dot(g, '#08040f', x, y, r + 3); dot(g, color, x, y, r);
  const s = g.createRadialGradient(x - r / 2, y - r / 2, 1, x, y, r);
  s.addColorStop(0, '#fff8'); s.addColorStop(0.45, '#fff0'); s.addColorStop(1, '#0008'); dot(g, s, x, y, r);
}
function element(g, id, col, t, power) {
  for (let n = 0; n < 7 * power; n++) {
    const k = (t / 900 + n / (7 * power)) % 1, a = n * 2.4 + t / 300;
    if (id === 'akki') { const x = Math.sin(n * 5) * 34, y = -10 - k * 165, r = (1 - k) * 9; poly(g, k < 0.4 ? '#ffd21fcc' : '#ff3b1f99', x - r, y, x + Math.sin(a) * 3, y - r * 2.6, x + r, y); }
    else if (id === 'wayu') { g.strokeStyle = col + 'aa'; g.lineWidth = 3 * (1 - k) + 1; g.beginPath(); g.ellipse(0, -10 - k * 150, 28 + k * 28, 9, 0, a, a + 2.4); g.stroke(); }
    else if (id === 'kocha') { const x = Math.cos(a) * 55, y = -75 + Math.sin(a * 1.7) * 55; poly(g, '#d6a33c', x - 6, y, x, y - 7, x + 7, y - 2, x + 2, y + 6); }
    else { const x = Math.sin(a) * 46, y = -10 - k * 165; dot(g, col + '55', x, y, 7 * (1 - k) + 2); dot(g, '#fff', x - 2, y - 2, 2); }
  }
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const DUR = { punch: [6, 11, 18], kick: [11, 17, 31], special: [14, 26, 45], super: [20, 38, 65] };
function body(g, f, l, x, y, scale = 1, m = {}) {
  const t = performance.now(), big = f.c === 'kocha' ? 1.2 : 1, col = CHARS[f.c].color;
  let ext = 0;
  if (f.atk) { const [st, en, total] = DUR[f.atk]; ext = f.t < st ? (f.t / st) ** 3 : f.t <= en ? 1 : Math.max(0, 1 - (f.t - en) / (total - en)); }
  const air = y < FLOOR && scale === 1, walk = m.walk ? Math.sin(m.phase) : 0;
  const bob = f.atk ? 0 : Math.sin(t / 200 + x) * 3 - Math.abs(walk) * 4;
  const skin = f.stun % 6 > 3 ? '#fff' : SKIN[l.skin], tc = PAL[l.tc], pc = PAL[l.pc], hc = PAL[l.hc];
  g.save(); g.translate(x, y); g.scale(f.dir * scale * big, scale * big);
  if (m.ko) { g.translate(-m.ko * 50, -m.ko * 14 - Math.sin(m.ko * Math.PI) * 60); g.rotate(-m.ko * 1.5); }
  else if (f.stun) g.rotate(-f.stun / 70);
  else g.rotate(walk * 0.04 + ext * 0.08);
  const power = f.atk === 'super' || f.atk === 'special' ? 3 : 1;
  const halo = g.createRadialGradient(0, -80, 8, 0, -80, 80 + power * 12);
  halo.addColorStop(0, col + '66'); halo.addColorStop(1, col + '00'); dot(g, halo, 0, -80, 80 + power * 12);
  element(g, f.c, col, t, power);
  const kick = f.atk === 'kick' || f.c === 'wayu' && (f.atk === 'special' || f.atk === 'super');
  const leg = (...p) => { const x = p.at(-2), y = p.at(-1); limb(g, pc, 22, ...p); limb(g, col, 18, x, y - 2, x + 11, y + 1); ball(g, '#2a2438', x, y, 10); };
  const tuck = air ? 22 : 0;
  leg(-6, -62, -24 + walk * 14, -34 - tuck, -30 + walk * 26, -6 - tuck - Math.max(0, walk) * 14);
  const front = [6, -62, 24 - walk * 14, -34 - tuck, 26 - walk * 26, -6 - tuck - Math.max(0, -walk) * 14];
  leg(...(kick ? mix(front, [6, -62, 45, -66, 88, -78], ext) : front));
  g.translate(0, bob);
  const arm = (...p) => { const x = p.at(-2), y = p.at(-1); limb(g, l.top === 3 ? skin : tc, 15, ...p); ball(g, col, x, y, 13); line(g, '#fff', 3, x - 7, y + 6, x - 1, y + 10); };
  arm(-14, -106, -26, -80 + walk * 8, -4 - walk * 16, -90);
  poly(g, '#08040f', -33, -121, 33, -121, 19, -56, -19, -56);
  poly(g, l.top === 3 ? skin : tc, -29, -118, 29, -118, 16, -59, -16, -59);
  poly(g, '#0005', -29, -118, -9, -118, -4, -59, -16, -59); poly(g, '#fff4', 17, -118, 29, -118, 16, -59, 11, -59);
  if (l.top === 0) line(g, '#fff', 4, -12, -115, 6, -82, 14, -115);
  if (l.top === 1) line(g, '#fff', 3, 2, -114, 2, -62);
  if (l.top === 2) { poly(g, '#c9ced6', -19, -112, 19, -112, 0, -78); dot(g, '#c9ced6', -23, -112, 12); dot(g, '#c9ced6', 23, -112, 12); }
  if (l.top === 3) { line(g, '#00000055', 3, 0, -110, 0, -70); line(g, '#00000055', 3, -15, -98, 0, -93, 15, -98); }
  line(g, '#08040f', 11, -16, -62, 16, -62); ball(g, '#ffc933', 2, -62, 5);
  line(g, col, 5, -12, -60, -20 - walk * 8, -38 + bob * 2);
  let hand = [14, -106, 34 + walk * 6, -84, 40 + walk * 10, -108];
  if (m.win) hand = [14, -106, 34, -130, 30, -172 + Math.sin(t / 120) * 8];
  else if (f.block) hand = [14, -106, 34, -90, 26, -128];
  else if (f.atk && !kick) hand = mix(hand, f.atk === 'punch' ? [14, -106, 46, -102, 82, -102] : [14, -106, 48, -96, 74, -92], ext);
  arm(...hand);
  if (ext > 0.9 && f.atk === 'punch') for (let n = -1; n <= 1; n++) line(g, '#fff9', 3, 30, -102 + n * 14, 62, -102 + n * 14);
  if (ext > 0.9 && kick) line(g, '#fff9', 6, 50, -125, 95, -100, 100, -55);
  const sway = Math.sin(t / 110) * 5 - Math.abs(walk) * 8;
  if (l.hair === 4) poly(g, hc, -22, -148, 4, -150, -12, -98, -32 + sway, -104);
  if (l.hair === 1) line(g, hc, 11, -14, -150, -34, -142, -38 + sway, -112);
  ball(g, skin, 0, -138, 20);
  if (l.hair === 0) poly(g, hc, -22, -136, -30 + sway / 2, -164, -12, -154, -6, -176, 6, -157, 22, -170, 19, -146, 0, -150);
  if (l.hair === 2) poly(g, hc, -18, -154, -8, -180, 16, -172, 10, -156);
  if (l.hair === 1 || l.hair === 4) poly(g, hc, -21, -138, -16, -157, 2, -162, 19, -150, 2, -150);
  if (t % 3000 < 120 || m.ko) line(g, '#000', 2, 7, -137, 13, -137); else line(g, '#000', 4, 8, -139, 12, -139);
  if (l.acc === 0) { line(g, '#e11d2a', 7, -19, -148, 20, -148); line(g, '#e11d2a', 5, -18, -148, -30, -142 + sway, -44, -140 - sway); }
  if (l.acc === 1) line(g, '#000', 9, -2, -140, 19, -140);
  if (l.acc === 2) poly(g, '#ffc933', -16, -155, -18, -176, -7, -164, 0, -182, 8, -164, 19, -176, 16, -155);
  if (l.acc === 3) poly(g, '#222', -8, -134, 21, -134, 14, -120, -4, -121);
  if (f.block) { g.strokeStyle = '#7fe0ff'; g.fillStyle = '#44baff33'; g.lineWidth = 4 + Math.sin(t / 50) * 2; g.beginPath(); for (let n = 0; n <= 6; n++) g.lineTo(28 + Math.cos(n * 1.047) * 42, -92 + Math.sin(n * 1.047) * 70); g.fill(); g.stroke(); }
  g.restore();
}
function draw(t) {
  ctx.save();
  if (shake > 0) { shake -= 0.6; ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake); }
  ctx.clearRect(-40, -40, W + 80, 620);
  if (game?.p.some(f => f.atk === 'super')) {
    ctx.fillStyle = '#000a'; ctx.fillRect(-40, -40, W + 80, 620);
    for (let n = 0; n < 26; n++) { const y = (n * 97) % 540, x = (t * 2 + n * 211) % 1200 - 200; line(ctx, '#ffffff66', 2 + n % 3, x, y, x + 130, y); }
  }
  if (game) {
    const DY = 56;
    game.p.forEach((f, i) => {
      const c = CHARS[f.c], w = 390 * f.hp / c.hp, x = i ? 540 : 30, d = i ? 1 : -1;
      poly(ctx, '#ffc933', x - 4, 20, x + 394, 20, x + 394 - 8 * d, 54, x - 4 - 8 * d, 54);
      ctx.fillStyle = '#360000'; ctx.fillRect(x, 24, 390, 26); ctx.fillStyle = '#fff'; ctx.fillRect(i ? x : x + 390 - 390 * ghost[i], 24, 390 * ghost[i], 26); ctx.fillStyle = f.hp / c.hp > 0.3 ? '#ffd21f' : '#ff2a1a'; ctx.fillRect(i ? x : x + 390 - w, 24, w, 26);
      ctx.fillStyle = '#000'; ctx.fillRect(x, 58, 390, 10); ctx.fillStyle = f.en >= 100 ? (frame % 12 < 6 ? '#fff' : '#ff9a1f') : '#2fc8ff'; ctx.fillRect(x, 58, 3.9 * f.en, 10);
      text(`P${i + 1} ${c.name}`, i ? 930 : 30, 92, 24, i ? 'right' : 'left');
      ctx.save(); ctx.translate(0, DY);
      const m = anim[i], land = m.y < FLOOR && f.y >= FLOOR; m.y = f.y;
      for (let n = 0; n < (land ? 14 : m.walk && f.y >= FLOOR && frame % 7 === 0 ? 2 : 0); n++) fx.push({ x: f.x, y: FLOOR, vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 2, life: 18, c: '#aab4d455', g: 0 }); const dx = f.x - (m.x ?? f.x); m.x = f.x;
      if (dx) m.idle = 0; else m.idle = (m.idle || 0) + 1;
      m.walk = m.idle < 4 && !f.atk && !f.stun; m.phase = (m.phase || 0) + 0.17;
      m.ko = game.winner !== null && game.winner !== i && game.winner >= 0 ? koT : 0; m.win = game.winner === i;
      ghost[i] = Math.max(f.hp / c.hp, ghost[i] - 0.004);
      dot(ctx, '#0007', f.x, FLOOR + 4, 20 + (f.y - FLOOR) / 20);
      if (f.c === 'wayu' && f.atk && f.atk !== 'punch') { ctx.globalAlpha = 0.25; for (let n = 1; n < 4; n++) body(ctx, f, game.looks[i], f.x - f.dir * n * 28, f.y, 1, m); ctx.globalAlpha = 1; }
      body(ctx, f, game.looks[i], f.x, m.ko ? f.y + (FLOOR - f.y) * m.ko : f.y, 1, m);
      if (f.c === 'kocha' && (f.atk === 'special' && f.t >= 14 || f.atk === 'super' && f.t >= 20)) { const r = f.atk === 'super' ? W : 190; for (let q = -r; q < r; q += 40) poly(ctx, c.color, f.x + q, FLOOR, f.x + q + 20, FLOOR - 25 - Math.random() * 45, f.x + q + 40, FLOOR); }
      ctx.restore();
    });
    ctx.save(); ctx.translate(0, DY);
    game.shots.forEach(s => { fx.push({ x: s.x, y: s.y + (Math.random() - 0.5) * s.r * 1.6, vx: -s.v / 4, vy: (Math.random() - 0.5) * 2, life: 16, c: CHARS[game.p[s.o].c].color, g: 0 });
      ctx.shadowColor = CHARS[game.p[s.o].c].color; ctx.shadowBlur = 30; const col = CHARS[game.p[s.o].c].color; for (let n = 3; n >= 0; n--) dot(ctx, col + (n ? '55' : ''), s.x - s.v * n * 3, s.y, s.r - n * 3); dot(ctx, '#fff', s.x, s.y, s.r / 2); line(ctx, '#fff', 3, s.x - s.r, s.y, s.x, s.y - s.r * 1.3, s.x + s.r, s.y, s.x, s.y + s.r * 1.3, s.x - s.r, s.y); ctx.shadowBlur = 0; });
    ctx.restore();
    koT = game.winner === null ? 0 : Math.min(1, koT + 0.03);
    ctx.save(); ctx.translate(0, DY);
    fx = fx.filter(q => q.life-- > 0);
    fx.forEach(q => { if (q.ring) { ctx.strokeStyle = '#fff'; ctx.lineWidth = q.life / 2; ctx.beginPath(); ctx.arc(q.x, q.y, (15 - q.life) * 7, 0, 7); ctx.stroke(); } else { q.x += q.vx; q.y += q.vy; q.vy += q.g ?? 0.6; dot(ctx, q.c, q.x, q.y, q.life / 5); if (q.g === undefined) line(ctx, q.c, 3, q.x, q.y, q.x - q.vx * 2.5, q.y - q.vy * 2.5); } });
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(255,220,120,${flash * 0.7})`; ctx.fillRect(-10, -10, W + 20, 560); flash -= 0.05; }
    text(Math.ceil(game.time / 60), W / 2, 58, 44);
    if (intro > 0) text(intro > 35 ? 'ROUND 1' : 'FIGHT!', W / 2, 240, 90 + intro % 45);
    if (game.winner !== null) text(game.winner < 0 ? 'DRAW' : `P${game.winner + 1} WINS`, W / 2, 230, 88);
  }
  ctx.restore();
  const pv = $('pv').getContext('2d'); pv.clearRect(0, 0, 260, 300);
  const k = Math.floor(t / 16.7) % 150, demo = k < 18 ? 'punch' : k > 70 && k < 101 ? 'kick' : '';
  body(pv, { c: picks[edit].c, dir: 1, atk: demo, t: demo === 'kick' ? k - 70 : k, stun: 0 }, picks[edit].look, 130, 285, 1.45);
}
let last = performance.now(), acc = 0;
function loop(now) {
  acc = Math.min(acc + now - last, 100); last = now;
  while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
  draw(now); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (new URLSearchParams(location.search).has('frame_id')) (async () => {
  try {
    const { clientId } = await (await fetch('/config')).json();
    const sdk = new DiscordSDK(clientId);
    room = sdk.instanceId;
    await sdk.ready();
    say('เชื่อมต่อ Discord แล้ว กด “ออนไลน์” เพื่อดวลกัน');
  } catch { say('เชื่อม Discord ไม่สำเร็จ ตรวจค่า DISCORD_CLIENT_ID'); }
})();
