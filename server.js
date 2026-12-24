const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const C = require('./cards');
const rooms = new Map();
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0].replace(/^\/\.proxy/, '');
  if (url === '/config') return res.end(JSON.stringify({ clientId: process.env.DISCORD_CLIENT_ID || '' }));
  const file = url === '/discord.js' ? 'discord.js' : 'index.html';
  fs.readFile(path.join(__dirname, 'public', file), (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': (file.endsWith('js') ? 'text/javascript' : 'text/html') + '; charset=utf-8' });
    res.end(data);
  });
});
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nm = t => C[t][0] + ' ' + C[t][1];
const alive = r => r.players.filter(p => p.alive);
const log = (r, t) => { r.log.push(t); if (r.log.length > 12) r.log.shift(); };
const send = (p, m) => p.ws && p.ws.readyState === 1 && p.ws.send(JSON.stringify(m));
function update(r) {
  const w = r.wait;
  for (const p of r.players) send(p, { type: 'state', cards: C, me: p.id, host: r.host, started: r.started, winner: r.winner,
    players: r.players.map(q => ({ id: q.id, name: q.name, n: q.hand.length, alive: q.alive, online: !!q.ws })),
    hand: p.hand, deck: r.deck.length, top: r.discard.at(-1), turn: r.turn, turns: r.turns, log: r.log,
    wait: w && { k: w.k, p: w.p, label: w.label, nopes: w.nopes, last: w.last, cards: w.k === 'order' && w.p === p.id ? w.cards : undefined } });
}
function start(r) {
  const n = r.players.length, mul = n > 5 ? 2 : 1;
  const deck = [];
  for (const [t, c] of Object.entries(C)) for (let i = 0; i < c[3] * mul; i++) deck.push(t);
  shuffle(deck);
  for (const p of r.players) { p.alive = true; p.hand = ['defuse', ...deck.splice(0, 7)]; }
  for (let i = 0; i < Math.max(2, 6 - n); i++) deck.push('defuse');
  for (let i = 1; i < n; i++) deck.push('bomb');
  Object.assign(r, { deck: shuffle(deck), discard: [], started: true, winner: null, wait: null, turns: 1, attacked: false, log: [], turn: r.players[Math.random() * n | 0].id });
}
function next(r, turns = 1) {
  let i = r.players.findIndex(p => p.id === r.turn);
  do i = (i + 1) % r.players.length; while (!r.players[i].alive);
  r.turn = r.players[i].id; r.turns = turns; r.attacked = turns > 1;
}
const endTurn = r => { if (--r.turns <= 0) next(r); };
function kill(r, p) {
  p.alive = false; r.discard.push(...p.hand); p.hand = [];
  log(r, `💥 ${p.name} ตกรอบ`);
  const left = alive(r);
  if (left.length === 1) { r.winner = left[0].name; r.started = false; r.wait = null; }
  else if (r.turn === p.id) next(r);
}
function draw(r, p, fromBottom) {
  const c = fromBottom ? r.deck.shift() : r.deck.pop(); // ท้ายอาร์เรย์ = บนกอง
  if (c !== 'bomb') { p.hand.push(c); send(p, { type: 'toast', text: 'จั่วได้ ' + nm(c) }); return endTurn(r); }
  const d = p.hand.indexOf('defuse');
  if (d < 0) { r.discard.push('bomb'); return kill(r, p); }
  r.discard.push(...p.hand.splice(d, 1));
  r.wait = { k: 'place', p: p.id };
  log(r, `🧨 ${p.name} เจอประทัด แต่ควายช่วยดับไว้`);
}
function arm(r) { clearTimeout(r.timer); r.timer = setTimeout(() => resolve(r), 5000); }
function resolve(r) {
  const w = r.wait; if (!w || w.k !== 'nope') return;
  r.wait = null;
  const p = r.players.find(q => q.id === w.p), t = r.players.find(q => q.id === w.target);
  if (w.nopes % 2) log(r, `❌ ${w.label} ถูกยกเลิก`);
  else if (p.alive) {
    const a = w.act;
    if (a === 'attack') next(r, (r.attacked ? r.turns : 0) + 2);
    if (a === 'skip') endTurn(r);
    if (a === 'shuffle') shuffle(r.deck);
    if (a === 'bottom') draw(r, p, true);
    if (a === 'see') send(p, { type: 'toast', text: 'บนกอง (ใบแรกคือบนสุด): ' + r.deck.slice(-3).reverse().map(nm).join(' , ') });
    if (a === 'alter') r.wait = { k: 'order', p: p.id, cards: r.deck.slice(-3).reverse() };
    if (t && t.alive && t.hand.length) {
      if (a === 'favor') r.wait = { k: 'give', p: t.id, to: p.id };
      if (a === 'pair') p.hand.push(...t.hand.splice(Math.random() * t.hand.length | 0, 1));
      if (a === 'triple') { const i = t.hand.indexOf(w.want); if (i >= 0) p.hand.push(...t.hand.splice(i, 1)); else log(r, 'เป้าหมายไม่มีไพ่ที่ขอ'); }
    }
  }
  update(r);
}
function play(r, p, m) {
  const idx = [...new Set(m.cards)].filter(i => p.hand[i]);
  const types = idx.map(i => p.hand[i]), t0 = types[0];
  const nope = idx.length === 1 && t0 === 'nope';
  if (nope) {
    const w = r.wait;
    if (!w || w.k !== 'nope' || w.last === p.id) return;
    w.nopes++; w.last = p.id; log(r, `🪿 ${p.name}: ห้าม!`);
  } else {
    if (r.wait || r.turn !== p.id || !idx.length || !types.every(t => t === t0)) return;
    const act = idx.length === 2 ? 'pair' : idx.length === 3 ? 'triple' : t0;
    if (idx.length > 3 || (idx.length === 1 && !['attack','skip','see','alter','shuffle','bottom','favor'].includes(t0))) return;
    const t = alive(r).find(q => q.id === m.target && q !== p);
    if (['favor','pair','triple'].includes(act) && !t) return;
    const label = `${p.name} ใช้ ${nm(t0)}${idx.length > 1 ? ' ×' + idx.length : ''}${['favor','pair','triple'].includes(act) ? ' ใส่ ' + t.name : ''}`;
    r.wait = { k: 'nope', p: p.id, act, target: m.target, want: m.want, label, nopes: 0, last: p.id };
    log(r, label);
  }
  idx.sort((a, b) => b - a).forEach(i => r.discard.push(...p.hand.splice(i, 1)));
  arm(r);
}
function act(r, p, m) {
  if (m.type === 'start') { if (p.id === r.host && !r.started && r.players.length > 1) start(r); return; }
  if (!r.started || !p.alive) return;
  const w = r.wait, mine = w && w.p === p.id;
  if (m.type === 'play' && Array.isArray(m.cards)) play(r, p, m);
  if (m.type === 'draw' && !w && r.turn === p.id) draw(r, p, false);
  if (m.type === 'place' && mine && w.k === 'place') {
    const depth = Math.max(0, Math.min(r.deck.length, m.pos | 0)); // 0 = บนสุด
    r.discard.splice(r.discard.lastIndexOf('bomb'), r.discard.includes('bomb') ? 1 : 0);
    r.deck.splice(r.deck.length - depth, 0, 'bomb'); r.wait = null; endTurn(r);
  }
  if (m.type === 'give' && mine && w.k === 'give' && p.hand[m.i]) {
    r.players.find(q => q.id === w.to).hand.push(...p.hand.splice(m.i, 1)); r.wait = null;
  }
  if (m.type === 'order' && mine && w.k === 'order' && Array.isArray(m.order) && [...m.order].sort().join() === w.cards.map((_, i) => i).join()) {
    r.deck.splice(-w.cards.length, w.cards.length, ...m.order.map(i => w.cards[i]).reverse()); r.wait = null;
  }
}
new WebSocketServer({ server, maxPayload: 2048 }).on('connection', ws => {
  let r, p;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m) return;
    if (m.type === 'join' && !p) {
      const code = String(m.room).slice(0, 80), token = String(m.token).slice(0, 40);
      r = rooms.get(code) || { players: [], started: false, deck: [], discard: [], log: [], host: 1, seq: 0 };
      rooms.set(code, r); r.code = code;
      p = r.players.find(q => q.token === token);
      if (!p) {
        if (r.started || r.players.length >= 8) return ws.send(JSON.stringify({ type: 'toast', text: 'ห้องเต็มหรือเริ่มเกมไปแล้ว' }));
        p = { id: ++r.seq, token, hand: [], alive: true }; r.players.push(p);
        if (r.players.length === 1) r.host = p.id;
      }
      p.name = String(m.name || 'ผู้เล่น').slice(0, 20); p.ws = ws; clearTimeout(p.gone);
    } else if (p) act(r, p, m);
    if (p) update(r);
  });
  ws.on('close', () => {
    if (!p || p.ws !== ws) return;
    p.ws = null;
    p.gone = setTimeout(() => {
      if (r.started && p.alive) {
        if (r.wait) { clearTimeout(r.timer); if (r.wait.k === 'place') r.deck.push('bomb'); r.wait = null; }
        kill(r, p);
      }
      if (!r.started) r.players = r.players.filter(q => q !== p);
      if (!r.players.some(q => q.ws)) rooms.delete(r.code);
      else { if (!r.players.some(q => q.id === r.host && q.ws)) r.host = r.players.find(q => q.ws).id; update(r); }
    }, 60000);
    update(r);
  });
});
server.listen(process.env.PORT || 3000);
