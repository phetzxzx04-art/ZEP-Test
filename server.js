const express = require('express');
const path = require('path');
const { WebSocketServer } = require('ws');
const app = express();
app.get('/config.js', (req, res) => {
  res.type('js').send(`window.DISCORD_CLIENT_ID=${JSON.stringify(process.env.DISCORD_CLIENT_ID || '')};`);
});
app.use(express.static(path.join(__dirname, 'public')));
const server = app.listen(process.env.PORT || 3000, () => console.log('ZEP ready'));

const rooms = new Map();
let next = 1;
new WebSocketServer({ server, path: '/ws', maxPayload: 8192 }).on('connection', (ws) => {
  let room, key;
  const id = next++;
  const send = (c, o) => c.readyState === 1 && c.send(JSON.stringify(o));
  const update = () => room.forEach((c) => send(c, { t: 'room', room: key, ids: [...room.keys()] }));
  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m) return;
    if (m.t === 'join' && !room) {
      const k = String(m.room || '').slice(0, 80);
      // ห้อง Discord ใช้รหัสยาว: คนแรกที่เข้าเป็นเจ้าของห้อง
      if (!rooms.has(k) && !m.create && k.length < 8) return send(ws, { t: 'err', text: 'ไม่พบห้องนี้' });
      const r = rooms.get(k) || new Map();
      if (r.size >= 4) return send(ws, { t: 'err', text: 'ห้องเต็มแล้ว (4 คน)' });
      key = k; room = r; r.set(id, ws); rooms.set(k, r);
      send(ws, { t: 'you', id });
      return update();
    }
    if (!room) return;
    room.forEach((c, other) => {
      if (other !== id && (!m.to || m.to === other)) send(c, { ...m, from: id });
    });
  });
  ws.on('close', () => {
    if (!room) return;
    room.delete(id);
    if (room.size) update(); else rooms.delete(key);
  });
});
