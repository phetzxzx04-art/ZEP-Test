import { DiscordSDK } from '@discord/embedded-app-sdk';
import { CHARS, W, FLOOR, newGame, step, cpu } from './sim.js';
const $ = id => document.getElementById(id);
const ctx = $('cv').getContext('2d');
const MAPS = [
  { KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'block', KeyF: 'punch', KeyG: 'kick', KeyH: 'special', KeyT: 'super' },
  { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'block', KeyJ: 'punch', KeyK: 'kick', KeyL: 'special', KeyI: 'super' }
];
const keys = [{}, {}];
let mode = '', game = null, ws = null, slot = 0, remote = {}, remoteChar = 'sila', room = new URLSearchParams(location.search).get('room') || 'lobby';

for (const [id, c] of Object.entries(CHARS)) {
  for (const s of ['c1', 'c2']) $(s).add(new Option(c.name, id));
  $('roster').insertAdjacentHTML('beforeend', `<article style="--c:${c.color}"><h3>${c.name}</h3><p>${c.info}</p><p>เลือด ${c.hp}<br>ท่าพิเศษ: ${c.sp}<br>ท่าไม้ตาย: ${c.su}</p></article>`);
}
$('c2').value = 'mekha';

const set = (e, v) => {
  MAPS.forEach((m, i) => { if (m[e.code]) { keys[i][m[e.code]] = v; e.preventDefault(); } });
};
addEventListener('keydown', e => set(e, true));
addEventListener('keyup', e => set(e, false));
addEventListener('blur', () => keys.forEach(k => Object.keys(k).forEach(n => k[n] = false)));
document.querySelectorAll('[data-k]').forEach(b => {
  const press = v => e => { e.preventDefault(); keys[0][b.dataset.k] = v; };
  b.onpointerdown = press(true);
  b.onpointerup = b.onpointercancel = b.onpointerleave = press(false);
});

const say = t => $('status').textContent = t;
function leave() { if (ws) { ws.onclose = null; ws.close(); ws = null; } game = null; }
function start(m) {
  leave(); mode = m; document.activeElement.blur();
  if (m !== 'online') { game = newGame($('c1').value, $('c2').value); return say(m === 'cpu' ? 'สู้กับบอท' : 'สองคน คีย์บอร์ดเดียว'); }
  say('กำลังเชื่อมต่อ...');
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?room=${encodeURIComponent(room)}`);
  const hello = () => ws.send(JSON.stringify({ t: 'in', k: {}, c: $('c1').value }));
  ws.onmessage = e => {
    const d = JSON.parse(e.data);
    if (d.t === 'slot') { slot = d.slot; say(`คุณคือ P${slot + 1} รอคู่ต่อสู้ (ห้อง ${room})`); }
    if (d.t === 'ready') { say(`เริ่ม! คุณคือ P${slot + 1}`); if (slot === 1) hello(); }
    if (d.t === 'in') { remote = d.k; remoteChar = CHARS[d.c] ? d.c : 'sila'; if (slot === 0 && !game) game = newGame($('c1').value, remoteChar); }
    if (d.t === 'state' && slot === 1) game = d.g;
  };
  ws.onclose = e => { ws = null; game = null; say(e.code === 4000 ? 'ห้องเต็ม (เล่นได้ 2 คน)' : 'การเชื่อมต่อจบแล้ว กด “ออนไลน์” อีกครั้ง'); };
}
$('bcpu').onclick = () => start('cpu');
$('blocal').onclick = () => start('local');
$('bonline').onclick = () => start('online');
$('bagain').onclick = () => {
  if (mode !== 'online') return mode && start(mode);
  if (slot === 0 && game) game = newGame($('c1').value, remoteChar);
  else say('ให้ P1 เป็นคนกดเริ่มใหม่');
};

let frame = 0;
function tick() {
  frame++;
  if (mode === 'online') {
    if (ws?.readyState !== 1) return;
    if (slot === 1) return void (frame % 2 || ws.send(JSON.stringify({ t: 'in', k: keys[0], c: $('c1').value })));
    if (game) { step(game, [keys[0], remote]); if (frame % 2 === 0) ws.send(JSON.stringify({ t: 'state', g: game })); }
  } else if (game) step(game, [keys[0], mode === 'cpu' ? cpu(game) : keys[1]]);
}

const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const text = (t, x, y, size, align = 'center') => { ctx.fillStyle = '#fff'; ctx.textAlign = align; ctx.font = `700 ${size}px Kanit, sans-serif`; ctx.fillText(t, x, y); };
const circle = (color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
function body(f, i) {
  const c = CHARS[f.c], a = f.atk && f.t > 4;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
  ctx.strokeStyle = f.stun ? '#fff' : c.color; ctx.lineCap = 'round'; ctx.lineWidth = f.c === 'sila' ? 22 : 15;
  const line = (...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let n = 2; n < p.length; n += 2) ctx.lineTo(p[n], p[n + 1]); ctx.stroke(); };
  line(0, -55, -22, -5);
  if (a && (f.atk === 'kick' || f.c === 'mekha' && f.atk !== 'punch')) line(0, -55, 75, -65); else line(0, -55, 24, -5);
  line(0, -55, 0, -100);
  if (a && f.atk !== 'kick') line(0, -92, 62, -90); else if (f.block) line(0, -90, 28, -80, 26, -122); else line(0, -92, 24, -72, 40, -92);
  circle(c.color, 0, -125, 20); rect(i ? '#2b7fff' : '#e11d48', -20, -135, 40, 7);
  if (f.block) { ctx.lineWidth = 4; ctx.strokeStyle = '#bfe3ff'; ctx.beginPath(); ctx.arc(20, -80, 55, -1.2, 1.2); ctx.stroke(); }
  if (f.atk && f.c === 'sila' && (f.atk === 'special' || f.atk === 'super') && f.t >= MOVE_AT[f.atk]) rect(c.color, f.atk === 'super' ? -W : -190, -12, f.atk === 'super' ? W * 2 : 380, 12);
  ctx.restore();
}
const MOVE_AT = { special: 14, super: 20 };
function draw() {
  rect('#27134a', 0, 0, W, 540); circle('#ffcf5c', 480, 330, 130);
  for (let x = 0; x < W; x += 80) rect('#160b2e', x, 300 + (x * 7 % 110), 70, 200);
  rect('#53303f', 0, FLOOR, W, 100); rect('#f4a261', 0, FLOOR, W, 5);
  if (!game) return text('เลือกตัวละครแล้วกดโหมดเพื่อเริ่ม', W / 2, 220, 34);
  game.p.forEach((f, i) => {
    const c = CHARS[f.c], x = i ? 540 : 30, w = 390 * f.hp / c.hp;
    rect('#000', x, 24, 390, 26); rect(c.color, i ? x : x + 390 - w, 24, w, 26);
    rect('#000', x, 56, 390, 8); rect(f.en >= 100 ? '#fff35c' : '#5ce1ff', x, 56, 3.9 * f.en, 8);
    text(`P${i + 1} ${c.name}`, i ? 930 : 30, 90, 22, i ? 'right' : 'left');
    body(f, i);
  });
  game.shots.forEach(s => { const col = CHARS[game.p[s.o].c].color; circle(col, s.x, s.y, s.r); circle('#fff', s.x, s.y, s.r / 2); });
  text(Math.ceil(game.time / 60), W / 2, 56, 40);
  if (game.winner !== null) text(game.winner < 0 ? 'เสมอ' : `P${game.winner + 1} ชนะ!`, W / 2, 230, 72);
}
let last = performance.now(), acc = 0;
function loop(now) {
  acc = Math.min(acc + now - last, 100); last = now;
  while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
  draw(); requestAnimationFrame(loop);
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
