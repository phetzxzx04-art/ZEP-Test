import { DiscordSDK } from '@discord/embedded-app-sdk';
import { sfx, unlock } from './sfx.js';
import { CHARS, W, FLOOR, newGame, step, cpu } from './sim.js';
import { sprite, SPR, block, burst, orb, aura, pillar, slashes } from './pixel.js';
import { paintArena } from './arena.js';
const $ = id => document.getElementById(id);
const ctx = $('cv').getContext('2d');
paintArena($('bg'));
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

let fx = [], koT = 0, ghost = [1, 1], anim = [{}, {}], frame = 0, intro = 0, prev = null, shake = 0, stop = 0, cut = null, koAge = 0;
const DUR = { punch: [6, 11, 18], kick: [11, 17, 31], special: [14, 26, 45], super: [20, 38, 65] };
function sounds() {
  const now = game && { hp: game.p.map(f => f.hp), atk: game.p.map(f => f.atk), win: game.winner };
  if (now && prev) now.atk.forEach((a, i) => {
    if (a === 'super' && prev.atk[i] !== 'super') { cut = { i, age: 0 }; sfx.boom(); }
    if (a && a !== prev.atk[i]) (a === 'special' || a === 'super' ? sfx.special : sfx.swing)();
    if (now.hp[i] < prev.hp[i]) {
      const f = game.p[i], guard = f.block, heavy = prev.hp[i] - now.hp[i] > 9;
      sfx.hit(); stop = guard ? 6 : heavy ? 15 : 10; shake = guard ? 4 : heavy ? 16 : 9;
      fx.push({ x: f.x + f.dir * 22, y: f.y - (game.p[1 - i].atk === 'kick' ? 155 : 190), age: 0, guard });
    }
    if (i === 0 && now.win !== null && prev.win === null) sfx.ko();
  });
  prev = now;
}
function tick() {
  frame++; sounds();
  fx = fx.filter(q => ++q.age < (q.dust ? 18 : 12));
  if (cut && ++cut.age >= 55) cut = null;
  if (game && game.winner !== null) { koAge++; if (koAge === 46 || koAge === 68) { shake = koAge === 46 ? 12 : 5; sfx.hit(); } } else koAge = 0;
  if (cut) return;
  if (stop > 0 && mode !== 'online') return void stop--;
  if (intro > 0 && game) return void intro--;
  if (mode === 'online') {
    if (ws?.readyState !== 1) return;
    if (slot === 1) return void (frame % 2 || ws.send(JSON.stringify({ t: 'in', k: keys[0], c: picks[0].c, look: picks[0].look })));
    if (game) { step(game, [keys[0], remote]); if (frame % 2 === 0) ws.send(JSON.stringify({ t: 'state', g: game })); }
  } else if (game) step(game, [keys[0], mode === 'cpu' ? cpu(game) : keys[1]]);
}

// ตัวละคร 1 จุดสไปรต์ = 2 หน่วยโลก
function body(g, id, look, x, y, dir, pose, unit = 2, fallen = 0) {
  const s = sprite(id, look, PAL, SKIN, pose), k = unit * SPR.scale(id);
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir * k, k);
  if (fallen >= 1) { g.translate(75, -24); g.rotate(-Math.PI / 2); }
  if (fallen > 0 && fallen < 1) { g.translate(0, -60); g.rotate(-Math.floor(fallen * 6) * Math.PI / 2); g.translate(0, 60); }
  g.imageSmoothingQuality = 'high';
  g.drawImage(s, -SPR.OX, -SPR.OY, SPR.SW, SPR.SH);
  g.restore();
}
const text = (t, x, y, size, color = '#fff', align = 'center') => {
  ctx.font = `${size}px "Press Start 2P", Kanit, monospace`; ctx.textAlign = align;
  ctx.fillStyle = '#18091c'; for (const d of [[-1, 0], [1, 0], [0, -1], [1, 2]]) ctx.fillText(t, x + d[0] * size / 9, y + d[1] * size / 9);
  ctx.fillStyle = color; ctx.fillText(t, x, y);
};
function hud(cw) {
  const u = Math.min(cw / 960, $('cv').height / 440), vw = cw / u;
  ctx.setTransform(u, 0, 0, u, 0, 0);
  const rect = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  game.p.forEach((f, i) => {
    const c = CHARS[f.c], len = vw / 2 - 70, x = i ? vw / 2 + 50 : 20, r = f.hp / c.hp;
    const bar = (color, q, y, h) => rect(color, i ? x : x + len * (1 - q), y, len * q, h);
    ghost[i] = Math.max(r, ghost[i] - .004);
    rect('#18091c', x - 5, 17, len + 10, 36); rect('#f2e9d0', x - 2, 20, len + 4, 30); rect('#5a1018', x, 22, len, 26);
    bar('#ff6a2a', ghost[i], 22, 26); bar('#f6c21c', r, 22, 26); bar('#fff08a', r, 22, 9);
    rect('#18091c', x - 3, 57, len + 6, 14); bar(f.en >= 100 && frame % 10 < 5 ? '#fff' : '#35b8f0', f.en / 100, 60, 8);
    text(`P${i + 1} ${c.name}`, i ? x + len : x, 94, 16, '#fff', i ? 'right' : 'left');
  });
  text(String(Math.ceil(game.time / 60)).padStart(2, '0'), vw / 2, 52, 30, '#ffd21f');
  if (intro > 0) text(intro > 35 ? 'ROUND 1' : 'FIGHT!', vw / 2, 200, 48, intro > 35 ? '#fff' : '#ffd21f');
  if (game.winner !== null) {
    const w = game.p[game.winner], ko = game.p.some(f => f.hp <= 0);
    if (koAge < 90) text(ko ? 'K.O.' : 'TIME UP', vw / 2, 200, Math.max(64, 160 - koAge * 9), '#ff3b2a');
    else { text(w ? `${CHARS[w.c].name} WINS` : 'DRAW', vw / 2, 170, 36, '#ffd21f'); if (w && w.hp >= CHARS[w.c].hp) text('PERFECT', vw / 2, 220, 24, '#8fe4ff'); }
  }
}
const c_ = f => CHARS[f.c].color;
function overlay(cw, ch, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const u = ch / 540, rect = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  if (cut && game.winner === null) {
    const f = game.p[cut.i], a = cut.age, side = cut.i ? -1 : 1, slide = a < 10 ? 1 - a / 10 : a > 46 ? (a - 46) / 9 : 0, y = ch * .28, h = ch * .42;
    rect('#0b0418b0', 0, 0, cw, ch);
    rect('#fff', 0, y - 8 * u, cw, h + 16 * u); rect('#18091c', 0, y - 3 * u, cw, h + 6 * u); rect(c_(f), 0, y + 4 * u, cw, h - 8 * u);
    for (let n = 0; n < 34; n++) { const x = ((n * 263 + a * 70 * u) % (cw * 1.4)) - cw * .2; rect(n % 3 ? '#ffffff90' : '#18091c80', side > 0 ? x : cw - x, y + ((n * 53) % 97) / 100 * h, (60 + n % 5 * 30) * u, (2 + n % 3 * 2) * u); }
    ctx.save(); ctx.beginPath(); ctx.rect(0, y + 4 * u, cw, h - 8 * u); ctx.clip();
    body(ctx, f.c, game.looks[cut.i], cw * (.5 - side * .28) - side * slide * cw * .6, y + h + 340 * u, side, { t, atk: '', charge: true }, 4.2 * u);
    ctx.restore();
    text(CHARS[f.c].su, cw * (.5 + side * .16) + side * slide * cw, y + h * .6, Math.min(40 * u, cw / 22));
  }
  if (game.winner !== null) {
    if (koAge < 18 && koAge % 6 < 3) rect('#ffffffd0', 0, 0, cw, ch);
    const bar = Math.min(1, koAge / 20) * ch * .08; rect('#000', 0, 0, cw, koAge < 90 ? bar : 0); rect('#000', 0, ch - bar, cw, koAge < 90 ? bar : 0);
    if (koAge > 70 && game.winner >= 0) for (let n = 0; n < 90; n++) rect(['#ffd21f', '#ff4f6d', '#5fd0ff', '#fff'][n % 4], (n * 173) % cw + ((koAge + n * 7) % 40 < 20 ? 6 : -6) * u, (n * 97 + (koAge - 70) * (2 + n % 3) * u) % ch, 6 * u, ((koAge + n) % 16 < 8 ? 10 : 4) * u);
  }
}
function draw(t) {
  const c = $('cv'), dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.round(innerWidth * dpr), ch = Math.round(innerHeight * dpr);
  if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, ch);
  if (game) {
    // พื้นเวทีตรงกับพื้นในภาพฉากแบบ cover ชิดล่าง
    const floor = ch - 110 * Math.max(cw / 1980, ch / 1080), u = Math.min(cw / 960, ch / 440);
    const sx = shake > 0 ? (frame % 4 < 2 ? shake : -shake) : 0; if (shake > 0) shake -= .5;
    ctx.setTransform(u, 0, 0, u, (cw - 960 * u) / 2 + sx * u, floor - FLOOR * u);
    if (game.winner === null && game.p.some(f => f.atk === 'super' && f.t < 20)) { ctx.fillStyle = '#0b0418d0'; ctx.fillRect(-2000, -2000, 5000, 4000); }
    koT = game.winner === null ? 0 : Math.min(1, koT + .03);
    game.p.forEach((f, i) => {
      const m = anim[i], dx = f.x - (m.x ?? f.x), land = m.y < FLOOR && f.y >= FLOOR; m.x = f.x; m.y = f.y;
      m.idle = dx ? 0 : (m.idle || 0) + 1;
      if (land) { fx.push({ x: f.x, y: FLOOR, age: 0, dust: 1 }); shake = Math.max(shake, 4); }
      // ย่ำเท้าตอนออกอาวุธ: ฝุ่นฟุ้งและจอสะเทือน
      if (game.winner === null && f.atk && f.t >= DUR[f.atk][0] && m.stomp !== f.atk) { m.stomp = f.atk; fx.push({ x: f.x + f.dir * 30, y: FLOOR, age: 0, dust: 1 }); shake = Math.max(shake, f.atk === 'punch' ? 2 : 5); }
      if (!f.atk || f.t < DUR[f.atk][0]) m.stomp = '';
      const over = game.winner !== null, lost = over && game.winner >= 0 && game.winner !== i;
      const dead = lost && f.hp <= 0, q = Math.min(1, koAge / 46), q2 = Math.max(0, Math.min(1, (koAge - 46) / 22));
      const fy = dead ? FLOOR - (q < 1 ? Math.sin(q * Math.PI) * 170 : Math.sin(q2 * Math.PI) * 40) : over ? f.y + (FLOOR - f.y) * koT : f.y;
      const fxpos = dead ? Math.max(140, Math.min(820, f.x - f.dir * (q * 130 + q2 * 40))) : f.x;
      if (f.atk === 'super' && !over) { aura(ctx, f.x, f.y, t, c_(f)); if (f.t >= 20) { const o = game.p[1 - i]; if (f.c === 'akki' || f.c === 'wari') pillar(ctx, f.c === 'wari' ? f.x : o.x, FLOOR, t, f.c === 'akki'); if (f.c === 'wayu') slashes(ctx, f.x + f.dir * 70, f.y - 130, f.t - 20); if (f.c === 'wari') for (let n = 0; n < 6; n++) { const py = f.y - 60 - (f.t * 5 + n * 31) % 180, px = f.x - 60 + n * 24; block(ctx, '#7dff8a', px - 8, py, 5, 1); block(ctx, '#7dff8a', px, py - 8, 1, 5); } if (f.c === 'kocha') for (let n = 0; n < 14; n++) { const py = (f.t * 17 + n * 89) % 420; block(ctx, '#18091c', n * 70, py, 7, 7); block(ctx, '#a8743c', n * 70 + 4, py + 4, 5, 4); } } }
      { const air = 1 - Math.min(.6, (FLOOR - f.y) / 400); for (const k of [1, .7, .4]) { ctx.fillStyle = '#05020840'; ctx.beginPath(); ctx.ellipse(f.x, FLOOR, 70 * k * air, 11 * k * air, 0, 0, 7); ctx.fill(); } }
      body(ctx, f.c, game.looks[i], fxpos + (!over && f.stun > 10 ? (frame % 4 < 2 ? 3 : -3) : 0), fy, f.dir,
        { t, atk: over ? '' : f.atk, ft: f.t, charge: !over && f.atk === 'super' && f.t < 14, walk: !over && m.idle < 4 && !f.atk, air: f.y < FLOOR, block: f.block, hurt: lost || !over && f.stun > 0, win: game.winner === i && koAge > 40 }, 2, dead ? (koAge >= 46 ? 1 : Math.max(.01, q * .99)) : 0);
      if (dead && koAge > 68) for (let n = 0; n < 4; n++) { const a = t / 260 + n * Math.PI / 2, px = fxpos - f.dir * 70 + Math.cos(a) * 38, py = FLOOR - 70 + Math.sin(a) * 12; block(ctx, '#ffe14a', px - 8, py, 5, 1); block(ctx, '#ffe14a', px, py - 8, 1, 5); }
      if (dead) for (const at of [46, 68]) { const a = koAge - at; if (a >= 0 && a < 16) for (let n = -4; n <= 4; n++) block(ctx, '#e8d0b0', fxpos + n * (12 + a * 4), FLOOR - 8 - (n % 2 ? a * 3 : a), 4 - (a >> 2), 3 - (a >> 3)); }
      if (!over && f.c === 'kocha' && (f.atk === 'special' && f.t >= 14 || f.atk === 'super' && f.t >= 20)) {
        const r = f.atk === 'super' ? 960 : 190;
        for (let q = -r; q <= r; q += 36) { const h = 4 + ((q / 36 + Math.floor(t / 60)) % 3 + 3) % 3 * 4; for (let j = 0; j < h; j++) block(ctx, j > h - 3 ? '#f2d08a' : '#8a5a30', f.x + q + j, FLOOR - j * 4, Math.max(1, (h - j) >> 1), 1); }
      }
    });
    game.shots.forEach(s => orb(ctx, s.x, s.y - 90, s.r * 1.25, Math.sign(s.v), t, game.p[s.o].c === 'akki'));
    fx.forEach(q => { if (!q.dust) return burst(ctx, q.x, q.y, q.age, q.guard); const f = Math.floor(q.age / 4); for (const d of [-1, 1]) block(ctx, '#e8d0b0', q.x + d * (24 + f * 14), q.y - 8 - f * 5, 4 - f || 1, 3 - f || 1); });
    hud(cw); overlay(cw, ch, t);
  }
  const pv = $('pv').getContext('2d'); pv.clearRect(0, 0, 260, 300);
  const k = Math.floor(t / 16.7) % 150, atk = k < 18 ? 'punch' : k > 70 && k < 101 ? 'kick' : '';
  body(pv, picks[edit].c, picks[edit].look, 105, 290, 1, { t, atk, ft: atk === 'kick' ? k - 70 : k });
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
