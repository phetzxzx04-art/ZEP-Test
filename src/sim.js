export const W = 960, FLOOR = 440;
export const CHARS = {
  akki: { name: 'ไค', color: '#ff3b1f', hp: 100, speed: 4.5, jump: 15, power: 1,
    sp: 'ลูกไฟ', su: 'ดวงอาทิตย์ระเบิด', info: 'สมดุล ยิงลูกไฟคุมระยะ' },
  wayu: { name: 'เหมย', color: '#35d6c2', hp: 85, speed: 6.5, jump: 17, power: 0.9,
    sp: 'พุ่งเตะสายลม', su: 'พายุทะลวง', info: 'เร็วที่สุด กระโดดสูง แต่เลือดน้อย' },
  kocha: { name: 'บรูโน่', color: '#d6a33c', hp: 125, speed: 3.2, jump: 12, power: 1.3,
    sp: 'ทุบดิน', su: 'แผ่นดินถล่ม', info: 'ช้าแต่ถึกและตีแรง คลื่นทุบดินหลบได้ด้วยการกระโดด' },
  wari: { name: 'ชล', color: '#4d8dff', hp: 95, speed: 4.8, jump: 15, power: 0.95,
    sp: 'คลื่นผลัก', su: 'กระแสน้ำคืนชีพ', info: 'ดันศัตรูออกไกล ท่าไม้ตายฟื้นเลือด 20' }
};
const fighter = (c, x, dir) => ({ c, x, y: FLOOR, vy: 0, dir, hp: CHARS[c].hp, en: 0, atk: '', t: 0, stun: 0, block: false, hit: false });
export const newGame = (a, b) => ({ p: [fighter(a, 260, 1), fighter(b, 700, -1)], shots: [], time: 99 * 60, winner: null });
const MOVES = { punch: [6, 11, 18, 80, 6], kick: [11, 17, 31, 108, 11], special: [14, 26, 45], super: [20, 38, 65] };

function damage(f, from, dmg, push) {
  const blocked = f.block && (from.x - f.x) * f.dir > 0;
  f.hp = Math.max(0, f.hp - dmg * (blocked ? 0.2 : 1));
  f.x += Math.sign(f.x - from.x || 1) * (blocked ? push / 2 : push);
  if (!blocked) { f.stun = 16; f.atk = ''; }
  f.en = Math.min(100, f.en + 7);
}

export function step(g, inputs) {
  if (g.winner !== null) return g;
  g.p.forEach((f, i) => {
    const o = g.p[1 - i], k = inputs[i], c = CHARS[f.c];
    const ground = f.y >= FLOOR;
    f.block = false;
    if (f.stun > 0) f.stun--;
    else if (!f.atk) {
      f.dir = o.x >= f.x ? 1 : -1;
      f.block = !!(k.block || k.left && k.right) && ground;
      if (!f.block) {
        f.x += ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * c.speed;
        if (k.up && ground) f.vy = -c.jump;
        const a = k.super && f.en >= 100 ? 'super' : k.special ? 'special' : k.kick ? 'kick' : k.punch ? 'punch' : '';
        if (a) { f.atk = a; f.t = 0; f.hit = false; if (a === 'super') f.en = 0; }
      }
    }
    if (f.atk) {
      const [start, end, total, range, base] = MOVES[f.atk];
      const sup = f.atk === 'super', special = sup || f.atk === 'special';
      f.t++;
      const active = f.t >= start && f.t <= end;
      let reach = range, dmg = base, push = 24, hits = active;
      if (special) {
        reach = 0; hits = false;
        if (f.c === 'akki' || f.c === 'wari') {
          if (f.t === start) {
            const fire = f.c === 'akki';
            g.shots.push({ o: i, x: f.x + f.dir * 45, y: f.y - 75, v: f.dir * (fire ? 9 : 6), r: sup ? 55 : 20,
              dmg: sup ? (fire ? 32 : 22) : (fire ? 11 : 8), push: fire ? 30 : sup ? 130 : 95 });
            if (sup && !fire) f.hp = Math.min(c.hp, f.hp + 20);
          }
        } else if (f.c === 'wayu') {
          if (active) { f.x += f.dir * (sup ? 18 : 12); reach = 80; dmg = sup ? 30 : 12; push = 50; hits = true; }
        } else if (f.t === start) {
          reach = sup ? W : 190; dmg = sup ? 28 : 12; push = 55; hits = o.y >= FLOOR;
        }
      }
      if (hits && !f.hit && Math.abs(o.x - f.x) <= reach && Math.abs(o.y - f.y) < 100) {
        f.hit = true; damage(o, f, dmg * c.power, push);
        if (!sup) f.en = Math.min(100, f.en + 14);
      }
      if (f.t >= total) f.atk = '';
    }
    f.vy += 0.8; f.y = Math.min(FLOOR, f.y + f.vy); if (f.y >= FLOOR) f.vy = 0;
  });
  g.p.forEach(f => f.x = Math.max(35, Math.min(W - 35, f.x)));
  g.shots = g.shots.filter(s => {
    s.x += s.v;
    const t = g.p[1 - s.o];
    if (Math.abs(t.x - s.x) < s.r + 25 && s.y + s.r > t.y - 130 && s.y - s.r < t.y) {
      damage(t, { x: s.x - s.v * 10 }, s.dmg, s.push); return false;
    }
    return s.x > -60 && s.x < W + 60;
  });
  const [a, b] = g.p;
  if (--g.time <= 0 || a.hp <= 0 || b.hp <= 0) {
    const ra = a.hp / CHARS[a.c].hp, rb = b.hp / CHARS[b.c].hp;
    g.winner = ra === rb ? -1 : ra > rb ? 0 : 1;
  }
  return g;
}

export function cpu(g) {
  const me = g.p[1], o = g.p[0], d = Math.abs(o.x - me.x), r = Math.random();
  return {
    left: d > 90 && o.x < me.x, right: d > 90 && o.x > me.x,
    punch: d < 80 && r < 0.05, kick: d < 108 && r > 0.96,
    special: d > 130 && r < 0.012, super: me.en >= 100 && r < 0.03,
    block: !!o.atk && d < 130 && r < 0.5, up: g.shots.some(s => s.o === 0 && Math.abs(s.x - me.x) < 130) && r < 0.2
  };
}
