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
const PX = 2, BOX = [-240, -270, 420, 300];
const off = Object.assign(document.createElement('canvas'), { width: BOX[2] / PX, height: BOX[3] / PX });
const o = off.getContext('2d', { willReadFrequently: true });
const oval = (color, x, y, rx, ry, a = 0) => { o.fillStyle = color; o.beginPath(); o.ellipse(x, y, rx, ry, a, 0, 7); o.fill(); };
// กล้ามเนื้อทรงเรียว พร้อมเงาด้านล่างและแสงด้านบน
function seg(color, x1, y1, w1, x2, y2, w2) {
  const a = Math.atan2(y2 - y1, x2 - x1), sx = -Math.sin(a) / 2, sy = Math.cos(a) / 2;
  const shape = (c, k, dx, dy) => { poly(o, c, x1 + sx * w1 * k + dx, y1 + sy * w1 * k + dy, x2 + sx * w2 * k + dx, y2 + sy * w2 * k + dy, x2 - sx * w2 * k + dx, y2 - sy * w2 * k + dy, x1 - sx * w1 * k + dx, y1 - sy * w1 * k + dy); dot(o, c, x1 + dx, y1 + dy, w1 * k / 2); dot(o, c, x2 + dx, y2 + dy, w2 * k / 2); };
  shape('#140a1e', 1.25, 0, 0); shape(color, 1, 0, 0); shape('#0004', 0.45, 2, 4); shape('#fff3', 0.25, -2, -4);
}
function sprite(f, l, m) {
  const t = performance.now(), col = CHARS[f.c].color;
  let ext = 0;
  if (f.atk) { const [st, en, total] = DUR[f.atk]; ext = f.t < st ? (f.t / st) ** 3 : f.t <= en ? 1 : Math.max(0, 1 - (f.t - en) / (total - en)); }
  const air = f.y < FLOOR && m.phase !== undefined, walk = m.walk ? Math.sin(m.phase) : 0;
  const bob = f.atk ? 0 : Math.sin(t / 200) * 3 - Math.abs(walk) * 4, sway = Math.sin(t / 110) * 6 - Math.abs(walk) * 10;
  const skin = SKIN[l.skin], tc = PAL[l.tc], pc = PAL[l.pc], hc = PAL[l.hc], bare = l.top === 3;
  const kick = f.atk === 'kick' || f.c === 'wayu' && (f.atk === 'special' || f.atk === 'super');
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height);
  o.setTransform(1 / PX, 0, 0, 1 / PX, -BOX[0] / PX, -BOX[1] / PX);
  if (m.ko) { o.translate(-m.ko * 50, -m.ko * 20 - Math.sin(m.ko * Math.PI) * 60); o.rotate(-m.ko * 1.5); }
  else if (f.stun) o.rotate(-f.stun / 70); else o.rotate(walk * 0.04 + ext * 0.1);
  const leg = (hx, hy, kx, ky, fx, fy) => {
    seg(pc, hx, hy, 30, kx, ky, 24); seg(pc, kx, ky, 24, fx, fy - 6, 17);
    seg('#3a2c4a', (kx + fx) / 2, (ky + fy) / 2, 22, fx, fy - 4, 20); seg('#3a2c4a', fx, fy - 3, 18, fx + 17, fy, 13);
    line(o, col, 5, (kx + fx) / 2 - 9, (ky + fy) / 2, (kx + fx) / 2 + 10, (ky + fy) / 2);
  };
  const arm = (sx, sy, ex, ey, hx, hy) => {
    seg(bare || l.top === 0 ? skin : tc, sx, sy, 24, ex, ey, 18); seg(l.top === 1 ? tc : skin, ex, ey, 19, hx, hy, 14);
    const big = f.c === 'kocha' ? 1.35 : 1;
    seg(f.c === 'kocha' ? '#8d8f9c' : col, (ex + hx) / 2, (ey + hy) / 2, 18 * big, hx, hy, 17 * big);
    seg(col, hx - 2, hy, 23 * big, hx + 7, hy, 22 * big); line(o, '#140a1e', 3, hx + 4, hy - 7, hx + 13, hy - 7); line(o, '#140a1e', 3, hx + 4, hy + 2, hx + 13, hy + 2);
  };
  const tuck = air ? 24 : 0;
  leg(-10, -68 + bob, -30 + walk * 14, -40 - tuck, -36 + walk * 28, -8 - tuck - Math.max(0, walk) * 16);
  let front = [10, -68 + bob, 28 - walk * 14, -40 - tuck, 30 - walk * 28, -8 - tuck - Math.max(0, -walk) * 16];
  if (kick) front = mix(front, [10, -68, 50, -72, 96, -84], ext);
  o.save(); o.translate(0, bob);
  arm(-24, -114, -38, -86 + walk * 8, -14 - walk * 16, -94);
  // สัญลักษณ์ประจำธาตุที่พลิ้วด้านหลัง
  if (f.c === 'akki') { poly(o, '#ff3b1f', -8, -122, -46, -126 + sway, -78, -104 - sway, -52, -110, -70, -82 + sway, -14, -108); }
  if (f.c === 'wayu') { line(o, col, 11, -12, -72, -48, -58 + sway, -74, -70 - sway); line(o, '#fff', 4, -12, -72, -46, -60 + sway); }
  if (f.c === 'wari') { poly(o, col, -18, -74, -52 + sway, -26, -26, -34, -8, -68); }
  o.restore();
  leg(...front);
  o.save(); o.translate(0, bob);
  poly(o, '#140a1e', -37, -126, 36, -126, 25, -84, 23, -60, -23, -60, -25, -84);
  poly(o, bare ? skin : tc, -33, -122, 32, -122, 21, -84, 19, -63, -19, -63, -21, -84);
  poly(o, '#0004', -33, -122, -12, -118, -7, -63, -19, -63, -21, -84); poly(o, '#fff3', 16, -122, 32, -122, 21, -84);
  if (l.top === 0) { poly(o, skin, -11, -122, 16, -122, 4, -90); line(o, '#fff', 5, -13, -122, 4, -88, 19, -122); }
  if (l.top === 1) { line(o, '#eee', 4, 5, -118, 5, -66); poly(o, '#eee', -18, -126, 3, -114, -4, -128); poly(o, '#eee', 24, -126, 7, -114, 12, -128); line(o, col, 6, -28, -108, -12, -100); }
  if (l.top === 2) { poly(o, '#c9ced6', -24, -116, 30, -116, 18, -88, 4, -78, -12, -88); poly(o, col, 3, -110, 12, -100, 3, -90, -6, -100); oval('#8d8f9c', -28, -118, 17, 13); oval('#c9ced6', 28, -119, 18, 13); }
  if (bare) { line(o, '#0005', 4, 3, -116, 3, -68); line(o, '#0005', 4, -20, -102, 3, -96, 24, -102); line(o, '#0004', 3, -10, -86, 14, -86); line(o, '#0004', 3, -9, -76, 13, -76); }
  poly(o, '#140a1e', -24, -70, 24, -70, 22, -57, -22, -57); line(o, col, 7, -19, -64, 19, -64); line(o, col, 6, 6, -62, 12 - walk * 8, -40 + sway / 3); dot(o, '#ffd21f', 4, -64, 6);
  seg(skin, 1, -126, 18, 3, -136, 17);
  if (l.hair === 4) poly(o, hc, -30, -162, 8, -174, -10, -108, -44 + sway, -100);
  if (l.hair === 1) seg(hc, -22, -166, 18, -52, -132 + sway, 6);
  poly(o, '#140a1e', -25, -172, 17, -176, 31, -156, 27, -137, 10, -127, -12, -131, -25, -148);
  poly(o, skin, -21, -169, 16, -172, 27, -155, 23, -139, 9, -131, -10, -135, -21, -149);
  poly(o, '#0003', -21, -169, -8, -165, -5, -137, -10, -135, -21, -149); oval(skin, -13, -150, 5, 7);
  const hurt = f.stun || m.ko, yell = f.atk && ext > 0.6;
  if (hurt) { line(o, '#140a1e', 3, 5, -156, 13, -150, 5, -146); line(o, '#140a1e', 3, 27, -156, 20, -150, 27, -146); }
  else { oval('#fff', 9, -151, 6, 5); oval('#fff', 23, -151, 4, 5); dot(o, m.win ? '#140a1e' : col, 11, -150, 3.5); dot(o, '#140a1e', 24, -150, 3); line(o, '#140a1e', 4, 1, -162, 15, -156); line(o, '#140a1e', 4, 20, -156, 28, -161); }
  if (yell || hurt) oval('#5a0a14', 18, -138, 5, 5); else line(o, '#5a0a14', 3, 12, -139, 22, -139);
  if (l.hair === 0) poly(o, hc, -26, -150, -40, -176, -22, -174, -24, -200, -4, -182, 10, -204, 16, -182, 38, -190, 28, -170, 32, -158, 14, -168, -12, -164);
  if (l.hair === 1) poly(o, hc, -27, -148, -23, -176, 2, -186, 27, -174, 31, -160, 10, -168, -14, -162);
  if (l.hair === 2) poly(o, hc, -22, -170, -16, -198, 4, -184, 14, -202, 26, -172, 2, -174);
  if (l.hair === 4) poly(o, hc, -28, -146, -24, -178, 4, -188, 28, -176, 32, -154, 18, -170, -10, -162);
  if (l.hair !== 3) line(o, '#fff5', 3, -12, -176, 8, -180);
  if (l.acc === 0) { line(o, '#e11d2a', 8, -22, -165, 29, -165); line(o, '#e11d2a', 6, -22, -165, -42, -160 + sway, -60, -166 - sway); }
  if (l.acc === 1) { poly(o, '#140a1e', 0, -159, 31, -159, 27, -144, 17, -144, 15, -152, 4, -145); line(o, '#7fe0ff', 3, 5, -155, 12, -155); }
  if (l.acc === 2) poly(o, '#ffc933', -20, -174, -24, -202, -10, -188, 0, -208, 10, -188, 24, -202, 22, -174);
  if (l.acc === 3) { poly(o, '#24202c', -2, -145, 30, -145, 22, -128, 4, -129); line(o, col, 3, 4, -138, 24, -138); }
  let hand = [24, -114, 44 + walk * 6, -90, 48 + walk * 10, -118];
  if (m.win) hand = [24, -114, 46, -140, 40, -188 + Math.sin(t / 120) * 8];
  else if (f.block) hand = [24, -114, 42, -94, 32, -138];
  else if (f.atk && !kick) hand = mix(hand, f.atk === 'punch' ? [24, -114, 56, -110, 96, -112] : [24, -114, 58, -102, 86, -96], ext);
  arm(...hand);
  o.restore();
  // ทำขอบคมและเส้นขอบแบบพิกเซลอาร์ต
  const img = o.getImageData(0, 0, off.width, off.height), d = img.data, w = off.width, solid = new Uint8Array(d.length / 4);
  for (let i = 0; i < solid.length; i++) solid[i] = d[i * 4 + 3] > 110;
  for (let i = 0; i < solid.length; i++) {
    const n = i * 4;
    if (solid[i]) d[n + 3] = 255;
    else if (solid[i - 1] || solid[i + 1] || solid[i - w] || solid[i + w]) { d[n] = 14; d[n + 1] = 6; d[n + 2] = 22; d[n + 3] = 255; }
    else d[n + 3] = 0;
  }
  o.putImageData(img, 0, 0);
  return { ext, kick };
}
function body(g, f, l, x, y, scale = 1, m = {}) {
  const t = performance.now(), big = f.c === 'kocha' ? 1.15 : 1, col = CHARS[f.c].color;
  const power = f.atk === 'super' || f.atk === 'special' ? 3 : 1;
  const { ext, kick } = sprite(f, l, m);
  g.save(); g.translate(x, y); g.scale(f.dir * scale * big, scale * big);
  const halo = g.createRadialGradient(0, -90, 8, 0, -90, 90 + power * 12);
  halo.addColorStop(0, col + '55'); halo.addColorStop(1, col + '00'); dot(g, halo, 0, -90, 90 + power * 12);
  element(g, f.c, col, t, power);
  g.imageSmoothingEnabled = false;
  if (f.stun % 6 > 3) g.filter = 'brightness(3)';
  g.drawImage(off, ...BOX); g.filter = 'none';
  if (ext > 0.9 && f.atk === 'punch') for (let n = -1; n <= 1; n++) line(g, '#fffc', 3, 50, -112 + n * 15, 78, -112 + n * 15);
  if (ext > 0.9 && kick) line(g, '#fffc', 7, 55, -138, 108, -112, 116, -62);
  if (f.block) { g.strokeStyle = '#7fe0ff'; g.fillStyle = '#44baff33'; g.lineWidth = 4 + Math.sin(t / 50) * 2; g.beginPath(); for (let n = 0; n <= 6; n++) g.lineTo(36 + Math.cos(n * 1.047) * 44, -104 + Math.sin(n * 1.047) * 80); g.fill(); g.stroke(); }
  g.restore();
}
function draw(t) {
  ctx.save();
  ctx.setTransform(2.0625, 0, 0, 2.0625, 0, -33.75);
  if (shake > 0) { shake -= 0.6; ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake); }
  ctx.clearRect(-40, -40, W + 80, 620);
  if (game?.winner === null && game.p.some(f => f.atk === 'super')) {
    ctx.fillStyle = '#000a'; ctx.fillRect(-40, -40, W + 80, 620);
    for (let n = 0; n < 26; n++) { const y = (n * 97) % 540, x = (t * 2 + n * 211) % 1200 - 200; line(ctx, '#ffffff66', 2 + n % 3, x, y, x + 130, y); }
  }
  if (game) {
    const DY = 47, SIZE = 1.3;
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
      if (game.winner === null && f.c === 'wayu' && f.atk && f.atk !== 'punch') { ctx.globalAlpha = 0.25; for (let n = 1; n < 4; n++) body(ctx, f, game.looks[i], f.x - f.dir * n * 28, f.y, SIZE, m); ctx.globalAlpha = 1; }
      const over = game.winner !== null && game.winner >= 0, loser = over && game.p[1 - game.winner];
      const lx = over && Math.max(300, Math.min(W - 300, loser.x));
      const to = !over ? f.x : m.win ? lx + loser.dir * 230 : lx, bx = f.x + (to - f.x) * koT, tag = i ? '#2fc8ff' : '#ff2a4a';
      ctx.strokeStyle = tag; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(bx, FLOOR + 2, 55, 12, 0, 0, 7); ctx.stroke();
      const vf = game.winner === null ? f : { ...f, atk: '', stun: 0, block: false, dir: m.win && over ? -loser.dir : f.dir };
      body(ctx, vf, game.looks[i], bx, f.y + (FLOOR - f.y) * (game.winner === null ? 0 : koT), SIZE, m);
      if (!m.ko) { const ty = f.y - (f.c === 'kocha' ? 300 : 285) + Math.sin(t / 200) * 4; poly(ctx, '#000', bx - 17, ty - 4, bx + 17, ty - 4, bx, ty + 20); poly(ctx, tag, bx - 12, ty, bx + 12, ty, bx, ty + 15); }
      if (game.winner === null && f.c === 'kocha' && (f.atk === 'special' && f.t >= 14 || f.atk === 'super' && f.t >= 20)) { const r = f.atk === 'super' ? W : 190; for (let q = -r; q < r; q += 40) poly(ctx, c.color, f.x + q, FLOOR, f.x + q + 20, FLOOR - 25 - Math.random() * 45, f.x + q + 40, FLOOR); }
      ctx.restore();
    });
    ctx.save(); ctx.translate(0, DY - 26);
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
  body(pv, { c: picks[edit].c, dir: 1, atk: demo, t: demo === 'kick' ? k - 70 : k, stun: 0 }, picks[edit].look, 120, 285, 1.3);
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
