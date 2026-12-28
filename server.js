import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
const app = express();
app.use(express.static('public'));
app.get('/config', (q, r) => r.json({ clientId: process.env.DISCORD_CLIENT_ID || '' }));
const server = createServer(app);
const rooms = new Map();
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16384 });
wss.on('connection', (ws, req) => {
  const id = (new URL(req.url, 'http://x').searchParams.get('room') || 'lobby').slice(0, 80);
  const room = rooms.get(id) || [null, null];
  const slot = room.indexOf(null);
  if (slot < 0) return ws.close(4000, 'full');
  room[slot] = ws; rooms.set(id, room);
  const send = (s, m) => s?.readyState === 1 && s.send(m);
  send(ws, JSON.stringify({ t: 'slot', slot }));
  if (room[0] && room[1]) room.forEach(s => send(s, '{"t":"ready"}'));
  ws.on('message', m => send(room[1 - slot], m.toString()));
  ws.on('close', () => {
    room[slot] = null;
    room[1 - slot]?.close(4001, 'left');
    if (!room[0] && !room[1]) rooms.delete(id);
  });
});
server.listen(process.env.PORT || 3000, () => console.log('ready'));
