// สไปรต์พิกเซลแท้: ระบายทีละจุด 3 โทน ไม่มีเกรเดียนต์ ไม่มีเบลอ
const SW = 180, SH = 150, OX = 80, OY = 144;
const cv = Object.assign(document.createElement('canvas'), { width: SW, height: SH });
const cx = cv.getContext('2d'), img = cx.createImageData(SW, SH), buf = new Uint32Array(img.data.buffer);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const INK = pack([24, 12, 28]);
const memo = {};
// เงาอมม่วง แสงอมเหลือง แบบที่คนวาดพิกเซลเลือกสีเอง
const ramp = h => memo[h] ||= (([r, g, b]) => [pack([r * .6, g * .45, b * .62 + 14]), pack([r, g, b]), pack([Math.min(255, r * 1.15 + 38), Math.min(255, g * 1.12 + 30), Math.min(255, b + 14)])])(rgb(h));
const put = (x, y, c) => { x = Math.round(x) + OX; y = Math.round(y) + OY; if (x >= 0 && y >= 0 && x < SW && y < SH) buf[y * SW + x] = c; };
const box = (x, y, w, h, col, tone = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col ? ramp(col)[tone] : INK); };
function limb([x1, y1], r1, [x2, y2], r2, col) {
  const c = ramp(col), R = Math.max(r1, r2) + 2, dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(y1, y2) - R); y <= Math.max(y1, y2) + R; y++)
    for (let x = Math.floor(Math.min(x1, x2) - R); x <= Math.max(x1, x2) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len)), r = r1 + (r2 - r1) * t;
      const ex = x - x1 - dx * t, ey = y - y1 - dy * t, d = Math.hypot(ex, ey);
      if (d > r + 1) continue;
      const lit = (ex * .5 - ey * .85) / r;
      put(x, y, d > r ? INK : lit > .48 ? c[2] : lit < -.15 ? c[0] : c[1]);
    }
}
// ข้อศอก/เข่า คำนวณจากจุดต้นและปลาย
function joint(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(l1 + l2 - .1, Math.hypot(dx, dy)));
  const u = Math.atan2(dy, dx), v = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * side;
  return [a[0] + Math.cos(u + v) * l1, a[1] + Math.sin(u + v) * l1];
}
const BODY = {
  akki: { s: 1, arm: 6, leg: 8, chest: 13, waist: 9 },
  wayu: { s: .94, arm: 4.5, leg: 7, chest: 10, waist: 7 },
  kocha: { s: 1.1, arm: 9, leg: 10.5, chest: 19, waist: 13 },
  wari: { s: 1.02, arm: 5, leg: 7.5, chest: 12, waist: 8 }
};
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function sprite(id, look, pal, skins, p) {
  buf.fill(0);
  const B = BODY[id], k = p.ext, step = p.walk ? Math.floor(p.t / 80) % 8 * Math.PI / 4 : 0, sw = Math.sin(step) * 10;
  const b = p.atk || p.walk ? 0 : [0, 1, 2, 1][Math.floor(p.t / 130) % 4];
  let hip = [0, -50 + b], chest = [5, -76 + b], fb = [-23 - sw, -5], ff = [21 + sw, -5], hb = [2, -66 + b], hf = [27, -78 + b];
  if (p.walk) { ff[1] -= Math.max(0, Math.cos(step)) * 7; fb[1] -= Math.max(0, -Math.cos(step)) * 7; }
  if (p.air) { ff = [16, -24]; fb = [-12, -18]; }
  if (p.block) { hf = [19, -90]; hb = [14, -80]; chest = [0, -74]; }
  if (p.atk === 'punch') { hf = lerp(hf, [55, -82], k); hb = [6, -76]; chest = lerp(chest, [13, -76], k); }
  if (p.atk === 'kick') { ff = lerp(ff, [58, -68], k); chest = lerp(chest, [-8, -73], k); hf = lerp(hf, [14, -70], k); }
  if (p.atk === 'special' || p.atk === 'super') { hf = lerp([-10, -60], [46, -68], k); hb = lerp([-14, -60], [42, -62], k); hip = [0, -46]; chest = lerp([-3, -71], [13, -71], k); }
  if (p.hurt) { chest = [-12, -73]; hip = [-3, -49]; hf = [8, -52]; hb = [-28, -70]; }
  if (p.charge) { const q = Math.floor(p.t / 60) % 2; hip = [0, -42]; chest = [2 + q, -65]; fb = [-30, -5]; ff = [28, -5]; hf = [15 + q, -52]; hb = [-20 - q, -52]; }
  if (p.win) {
    const q = Math.floor(p.t / 220) % 2; chest = [1, -77 + q * 2]; fb = [-18, -5]; ff = [18, -5];
    if (id === 'akki') { hf = [18, q ? -126 : -100]; hb = [-12, -55]; }
    if (id === 'wayu') { hip = [0, -50 - q * 8]; chest = [2, -76 - q * 8]; hf = [30, -108 - q * 8]; hb = [-26, -104 - q * 8]; ff = [18, -5 - q * 10]; fb = [-14, -5 - q * 16]; }
    if (id === 'kocha') { hf = [28, -100 - q * 8]; hb = [-28, -100 - q * 8]; fb = [-26, -5]; ff = [26, -5]; }
    if (id === 'wari') { chest = [6 + q * 5, -74 + q * 4]; hf = [15, -74]; hb = [11, -74]; }
  }
  const head = [chest[0] + (p.hurt ? -7 : 4), chest[1] - 22];
  const skin = skins[look.skin], tc = pal[look.tc], pc = pal[look.pc], hc = pal[look.hc], bare = look.top === 3;
  const glove = { akki: '#c22a2a', wayu: '#2aa58f', kocha: '#d6a33c', wari: '#2f6fd6' }[id];
  const sh = [chest[0] - 2, chest[1] - 6];
  const arm = (s, h) => { const e = joint(s, h, 19, 19, 1); limb(s, B.arm + 1, e, B.arm - 1, bare || look.top === 0 ? skin : tc); limb(e, B.arm, h, B.arm - 2, skin); limb(lerp(e, h, .6), B.arm - 1, h, B.arm - 1, '#e8e2d0'); limb(h, B.arm, [h[0] + 2, h[1]], B.arm, glove); box(h[0] + 2, h[1] - 3, 1, 6); };
  const leg = (h, f) => { const n = joint(h, f, 26, 26, -1); limb(h, B.leg + 1, n, B.leg - 1, pc); limb(n, B.leg, f, B.leg - 3, id === 'wari' ? skin : pc); limb(lerp(n, f, .55), B.leg - 2, f, B.leg - 3, id === 'kocha' ? '#33283c' : '#e8e2d0'); limb(f, 4, [f[0] + 9, f[1] + 1], 3, id === 'kocha' ? '#33283c' : skin); };
  // ผ้าสะบัดด้านหลัง ขยับเป็นจังหวะเฟรม
  const fl = Math.floor(p.t / 110) % 3 * 3;
  if (look.acc === 0) { limb([head[0] - 9, head[1] - 4], 2, [head[0] - 24, head[1] - 4 + fl], 2, '#d8262f'); limb([head[0] - 24, head[1] - 4 + fl], 2, [head[0] - 36, head[1] + 4 - fl], 1, '#d8262f'); }
  if (look.hair === 1) { limb([head[0] - 6, head[1] - 8], 5, [head[0] - 22, head[1] + 4 + fl], 4, hc); limb([head[0] - 22, head[1] + 4 + fl], 4, [head[0] - 27, head[1] + 24], 1, hc); }
  if (look.hair === 4) limb([head[0] - 7, head[1] - 4], 9, [head[0] - 14 - fl, head[1] + 28], 4, hc);
  if (id === 'wari') limb([hip[0] - 4, hip[1]], 6, [hip[0] - 26 - fl, hip[1] + 24], 3, tc);
  arm([sh[0] - B.chest * .7, sh[1]], hb);
  leg([hip[0] - 5, hip[1]], fb);
  limb(hip, B.waist, chest, B.chest, bare ? skin : tc);
  if (bare) { box(chest[0] + 2, chest[1] - 6, 1, 20, skin, 0); box(chest[0] - 6, chest[1] + 1, 17, 1, skin, 0); for (let i = 8; i < 20; i += 5) box(chest[0] - 2, chest[1] + i, 9, 1, skin, 0); }
  if (look.top === 0) for (let i = 0; i < 15; i++) { box(chest[0] + i / 3, chest[1] - 12 + i, 9 - i / 2, 1, skin); box(chest[0] + i / 3 - 2, chest[1] - 12 + i, 2, 1, '#e8e2d0'); }
  if (look.top === 1) { box(chest[0] + 4, chest[1] - 9, 4, 25, '#e8e2d0'); box(chest[0] + 8, chest[1] - 9, 1, 25); }
  if (look.top === 2) { limb([chest[0] - 4, chest[1] - 2], 8, [chest[0] + 8, chest[1] - 2], 8, '#aeb6c4'); limb([sh[0] - B.chest * .8, sh[1] - 3], 7, [sh[0] - B.chest * .5, sh[1] - 3], 7, '#aeb6c4'); }
  leg([hip[0] + 5, hip[1]], ff);
  limb([hip[0] - B.waist + 2, hip[1] - 3], 3.5, [hip[0] + B.waist - 2, hip[1] - 3], 3.5, '#2b2030');
  limb([hip[0] + 4, hip[1]], 3, [hip[0] + 8 + fl, hip[1] + 18], 2, glove);
  const [x, y] = head.map(Math.round);
  limb([x - 2, y + 9], 5, [x - 1, y + 14], 5, skin);
  limb([x, y - 2], 10, [x + 2, y + 3], 8, skin);
  box(x - 4, y, 3, 5, skin, 0);
  if (p.hurt) { box(x + 4, y - 1, 5, 1); box(x + 4, y + 7, 4, 3); }
  else { box(x + 3, y - 5, 7, 2); box(x + 4, y - 2, 4, 3, '#f4f4f4'); box(x + 6, y - 2, 2, 3); box(x + 10, y + 1, 2, 3, skin, 0); box(x + 5, y + 7, 5, p.atk && k > .5 ? 3 : 1); }
  if (look.hair !== 3) { limb([x - 7, y - 7], 6, [x + 4, y - 10], 5, hc); box(x - 11, y - 7, 6, 11, hc); box(x - 11, y - 1, 2, 6, hc, 0); }
  if (look.hair === 0) for (const [a, h] of [[-10, 9], [-3, 13], [4, 11]]) limb([x + a, y - 9], 4, [x + a - 5, y - 9 - h], .5, hc);
  if (look.hair === 2) limb([x - 6, y - 12], 3, [x + 6, y - 19], 4, hc);
  if (look.acc === 0) box(x - 10, y - 7, 21, 3, '#d8262f');
  if (look.acc === 1) { box(x, y - 3, 13, 5); box(x + 3, y - 2, 3, 1, '#7fd8ff'); }
  if (look.acc === 2) { box(x - 8, y - 17, 16, 4, '#ffc933'); for (let i = -8; i < 8; i += 6) box(x + i, y - 21, 3, 4, '#ffc933', 2); }
  if (look.acc === 3) box(x - 1, y + 3, 13, 8, '#2c2836');
  arm([sh[0] + B.chest * .55, sh[1] + 2], hf);
  cx.putImageData(img, 0, 0);
  return cv;
}
export const SPR = { OX, OY, SW, SH, scale: id => BODY[id].s };

// เอฟเฟกต์: บล็อกพิกเซลสีทึบ ขยับทีละเฟรม
const Q = 4;
export const block = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x / Q) * Q, Math.round(y / Q) * Q, w * Q, h * Q); };
export function burst(g, x, y, age, guard) {
  const f = Math.floor(age / 3), c = guard ? ['#fff', '#8fe4ff', '#2b6cd6'] : ['#fff', '#ffe14a', '#e5461c'];
  if (f === 0) for (let i = -7; i <= 7; i++) { const w = 8 - Math.abs(i); block(g, c[0], x - w * Q, y + i * Q, w * 2, 1); }
  else for (let n = 0; n < 8; n++) {
    const a = n * Math.PI / 4 + .25, len = n % 2 ? 5 : 8;
    for (let r = f * 4; r < f * 4 + len - f; r++) block(g, c[r < f * 4 + 2 ? 2 : 1], x + Math.cos(a) * r * Q, y + Math.sin(a) * r * Q, f < 3 ? 2 : 1, f < 3 ? 2 : 1);
  }
}
export function orb(g, x, y, r, dir, t, fire) {
  const f = Math.floor(t / 70) % 3, c = fire ? ['#7a1220', '#e5461c', '#ffb51f', '#fff4b0'] : ['#16307a', '#2f6fd6', '#5fd0ff', '#eaffff'];
  c.forEach((col, l) => {
    const rr = r * (1 - l * .23);
    for (let j = -rr; j <= rr; j += Q) {
      const half = Math.sqrt(rr * rr - j * j), row = Math.abs(Math.round(j / Q) + f) % 3, tail = half + (l < 3 ? row * r * (.7 - l * .2) : 0);
      block(g, col, x + l * 3 * dir - (dir > 0 ? tail : half), y + j, Math.ceil((tail + half) / Q), 1);
    }
  });
}

export function aura(g, x, y, t, col) {
  const f = Math.floor(t / 60);
  for (let n = 0; n < 22; n++) { const k = (f + n * 5) % 16, px = x + ((n * 37) % 120) - 60; block(g, k < 6 ? '#fff' : col, px, y - k * 16 - (n % 3) * 8, k < 9 ? 2 : 1, 7 - (k >> 2)); }
}
export function pillar(g, x, y, t, fire) {
  const c = fire ? ['#e5461c', '#ffb51f', '#fff4b0'] : ['#2f6fd6', '#5fd0ff', '#eaffff'], f = Math.floor(t / 70);
  c.forEach((col, l) => { for (let j = 0; j < 70; j++) { const w = 56 - l * 18 + ((j + f * 3 + l) % 5) * 5; block(g, col, x - w, y - j * 8, w >> 1, 2); } });
}
export function slashes(g, x, y, age) {
  for (let n = 0; n < 4; n++) { const len = Math.min(30, (age - n * 5) * 6); for (let i = 0; i < len; i++) block(g, i > len - 8 ? '#fff' : '#35d6c2', x - 120 + i * 8, y + (n % 2 ? 1 : -1) * (i * 5 - 75), 3, 1); }
}
