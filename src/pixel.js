// สไปรต์พิกเซลแท้: ระบายทีละจุด 3 โทน ไม่มีเกรเดียนต์ ไม่มีเบลอ
const SW = 180, SH = 150, OX = 80, OY = 144;
const cv = Object.assign(document.createElement('canvas'), { width: SW, height: SH });
const cx = cv.getContext('2d'), img = cx.createImageData(SW, SH), buf = new Uint32Array(img.data.buffer);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const INK = pack([24, 12, 28]);
const memo = {};
// เงาอมม่วง แสงอมเหลือง แบบที่คนวาดพิกเซลเลือกสีเอง
const ramp = h => memo[h] ||= (([r, g, b]) => [pack([r * .6, g * .45, b * .62 + 14]), pack([r, g, b]), pack(r + g + b < 150 ? [r + 66, g + 56, b + 82] : [Math.min(255, r * 1.15 + 38), Math.min(255, g * 1.12 + 30), Math.min(255, b + 14)])])(rgb(h));
const put = (x, y, c) => { x = Math.round(x) + OX; y = Math.round(y) + OY; if (x >= 0 && y >= 0 && x < SW && y < SH) buf[y * SW + x] = c; };
const box = (x, y, w, h, col, tone = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col ? ramp(col)[tone] : INK); };
// วาดทั้งสายเป็นรูปทรงเดียว: แต่ละจุดคิดแสงครั้งเดียว ไม่มีรอยต่อ
// sep = ชิ้นที่อยู่หน้าลำตัว ให้มีเงาบางๆ คั่น (ไม่ใช้เส้นดำ)
function part(chain, col, sep) {
  const c = ramp(col), xs = chain.map(q => q[0][0]), ys = chain.map(q => q[0][1]), R = Math.max(...chain.map(q => q[1])) + 2;
  for (let y = Math.floor(Math.min(...ys) - R); y <= Math.max(...ys) + R; y++)
    for (let x = Math.floor(Math.min(...xs) - R); x <= Math.max(...xs) + R; x++) {
      let best = -9, lit = 0;
      for (let i = 1; i < chain.length; i++) {
        const [[x1, y1], r1] = chain[i - 1], [[x2, y2], r2] = chain[i], dx = x2 - x1, dy = y2 - y1;
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))), r = r1 + (r2 - r1) * t;
        const ex = x - x1 - dx * t, ey = y - y1 - dy * t, in_ = r - Math.hypot(ex, ey);
        if (in_ > best) { best = in_; lit = (ex * .55 - ey * .83) / r; }
      }
      if (best >= 0) put(x, y, lit > .48 ? c[2] : lit < -.12 ? c[0] : c[1]);
      else if (sep && best > -1.2) { const px = Math.round(x) + OX, py = Math.round(y) + OY, at = py * SW + px; if (buf[at]) put(x, y, c[0]); }
    }
}
const limb = (a, r1, b, r2, col) => part([[a, r1], [b, r2]], col);
// ข้อศอก/เข่า คำนวณจากจุดต้นและปลาย
function joint(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(l1 + l2 - .1, Math.hypot(dx, dy)));
  const u = Math.atan2(dy, dx), v = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * side;
  return [a[0] + Math.cos(u + v) * l1, a[1] + Math.sin(u + v) * l1];
}
const BODY = {
  akki: { s: 1, arm: 6.5, leg: 9, chest: 14, waist: 8 },
  wayu: { s: .95, arm: 5, leg: 8, chest: 11, waist: 6.5 },
  kocha: { s: 1.1, arm: 9, leg: 11, chest: 19, waist: 12 },
  wari: { s: 1.02, arm: 6, leg: 8, chest: 13, waist: 7.5 }
};
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function sprite(id, look, pal, skins, p) {
  buf.fill(0);
  const B = BODY[id], step = p.walk ? Math.floor(p.t / 110) % 8 * Math.PI / 4 : 0, sw = Math.sin(step) * 9;
  const idle = !p.atk && !p.walk && !p.block, n = Math.floor(p.t / 170), bob = i => idle ? [0, 0, 1, 2, 2, 1][(n + i) % 6] : 0;
  const stance = STANCE[id];
  let q = { ...stance }, smear = null;
  if (p.atk) {
    const [wind, hit, tip] = MOVE[id][p.atk === 'super' ? 'special' : p.atk], [a, z] = TIME[p.atk];
    const W0 = { ...stance, ...wind }, H = { ...stance, ...hit };
    for (const n of ['hip', 'chest', 'hf', 'hb']) { H[n] = [H[n][0] + 2, H[n][1] + 4]; W0[n] = [W0[n][0] - 3, W0[n][1] + 3]; }
    if (p.ft < a) q = p.ft < a * .4 ? mixQ(stance, W0, .6) : W0;
    else if (p.ft <= z + 3) { q = p.ft < a + 3 ? mixQ(H, W0, -.08) : H; if (p.ft < a + 5) smear = [W0[tip], H[tip], tip]; }
    else q = mixQ(H, stance, p.ft < z + 8 ? .35 : .75);
  }
  let { hip, chest, fb, ff, hb, hf } = q;
  const off = (v, x, y) => [v[0] + x, v[1] + y];
  hip = off(hip, 0, bob(0) * 1.5); chest = off(chest, 0, bob(0) * 1.5); hf = off(hf, 0, bob(5) * 2); hb = off(hb, 0, bob(4) * 2);
  if (p.walk) { fb = off(fb, -sw, -Math.max(0, -Math.cos(step)) * 9); ff = off(ff, sw, -Math.max(0, Math.cos(step)) * 9); }
  if (p.air && !p.atk) { ff = [20, -32]; fb = [-18, -22]; }
  if (p.block) { hip = [-6, -50]; chest = [-6, -79]; hf = [19, -104]; hb = [15, -88]; }
  if (p.hurt) { chest = [-15, -80]; hip = [-5, -55]; hf = [12, -56]; hb = [-34, -76]; }
  if (p.charge) { const j = Math.floor(p.t / 60) % 2; hip = [0, -45]; chest = [2 + j, -73]; fb = [-34, -5]; ff = [32, -5]; hf = [19 + j, -56]; hb = [-25 - j, -56]; }
  if (p.win) {
    const j = Math.floor(p.t / 240) % 2; hip = [0, -57]; chest = [1, -87 + j]; fb = [-20, -5]; ff = [20, -5];
    if (id === 'akki') { hf = [17, j ? -137 : -126]; hb = [-13, -62]; }
    if (id === 'wayu') { hf = [34, -112 - j * 4]; hb = [-30, -112 - j * 4]; ff = [14, -5]; fb = [-10, -34]; }
    if (id === 'kocha') { hf = [31, -108 - j * 6]; hb = [-31, -108 - j * 6]; fb = [-30, -5]; ff = [30, -5]; }
    if (id === 'wari') { chest = [8, -84 + j * 3]; hf = [16, -82]; hb = [13, -82]; }
  }
  const head = [chest[0] + (p.hurt ? -7 : 5), chest[1] - 20];
  const skin = skins[look.skin], tc = pal[look.tc], pc = pal[look.pc], hc = pal[look.hc], bare = look.top === 3;
  const glove = { akki: '#c22a2a', wayu: '#2aa58f', kocha: '#d6a33c', wari: '#2f6fd6' }[id];
  const C = B.chest, A = B.arm, L = B.leg, sh = [chest[0], chest[1] - 3];
  const arm = (s, h, sep) => {
    const e = joint(s, h, 21, 21, 1);
    part([[s, A + 1], [lerp(s, e, .45), A + .5], [e, A - 1.5]], bare || look.top === 0 ? skin : tc, sep);
    part([[e, A - 1.5], [lerp(e, h, .3), A], [h, A - 2]], skin, sep);
    limb(lerp(e, h, .68), A - 1.5, h, A - 1.5, '#e8e2d0');
    part([[h, A - 1.5], [[h[0] + 4, h[1]], A - 1.5]], glove, sep);
    for (let i = -2; i <= 2; i += 2) box(h[0] + 4, h[1] + i, 2, 1, glove, 0);
  };
  const leg = (h, f, sep) => {
    const n = joint(h, f, 30, 30, -1), baggy = id !== 'kocha';
    const thigh = [[h, L + 1], [lerp(h, n, .4), L + 1.5], [n, L - 1]], shin = [[lerp(n, f, .45), baggy ? L + .5 : L - 1], [lerp(n, f, .85), baggy ? L - 1 : L - 4]];
    if (id === 'wari') { part(thigh, pc, sep); part([[n, L - 2], ...shin], skin); }
    else part([...thigh, ...shin], pc, sep);
    limb(lerp(n, f, .82), L - 4, f, L - 4.5, '#e8e2d0');
    part([[f, 3.5], [[f[0] + 11, f[1] + 1], 2.5]], id === 'kocha' ? '#33283c' : skin);
  };
  const fl = Math.floor(p.t / 110) % 3 * 3;
  if (look.acc === 0) { limb([head[0] - 9, head[1] - 4], 2, [head[0] - 24, head[1] - 4 + fl], 2, '#d8262f'); limb([head[0] - 24, head[1] - 4 + fl], 2, [head[0] - 36, head[1] + 4 - fl], 1, '#d8262f'); }
  if (look.hair === 1) { limb([head[0] - 6, head[1] - 8], 5, [head[0] - 22, head[1] + 4 + fl], 4, hc); limb([head[0] - 22, head[1] + 4 + fl], 4, [head[0] - 27, head[1] + 24], 1, hc); }
  if (look.hair === 4) limb([head[0] - 7, head[1] - 4], 9, [head[0] - 14 - fl, head[1] + 28], 4, hc);
  if (id === 'wari') limb([hip[0] - 4, hip[1]], 6, [hip[0] - 26 - fl, hip[1] + 24], 3, tc);
  if (smear) {
    const [a, z, tip] = smear, col = tip === 'ff' ? '#e8e2d0' : glove, lift = tip === 'ff' ? -22 : -14;
    for (let i = 0; i <= 40; i++) { const k = i / 40, w = Math.ceil(k * (tip === 'ff' ? 11 : 8)), x = a[0] + (z[0] - a[0]) * k, y = a[1] + (z[1] - a[1]) * k + Math.sin(k * Math.PI) * lift;
      box(x, y - w / 2, 3, w, col, 1); box(x, y - w / 2, 3, Math.ceil(w / 3), '#fff8e0', 2); }
  }
  arm([sh[0] - C * .7, sh[1]], hb);
  leg([hip[0] - 5, hip[1]], fb);
  const mid = lerp(hip, chest, .42), torso = bare ? skin : tc;
  part([[hip, B.waist], [mid, B.waist - 1], [chest, C - 2]], torso);
  part([[[chest[0] - C * .55, chest[1] - 3], C * .55], [[chest[0] + C * .4, chest[1] - 2], C * .6]], torso);
  limb([hip[0] - 2, hip[1]], B.waist, [hip[0] + 2, hip[1] + 3], B.waist - 1, pc);
  if (bare) { box(chest[0] + 2, chest[1] - 6, 1, 20, skin, 0); box(chest[0] - 6, chest[1] + 1, 17, 1, skin, 0); for (let i = 8; i < 20; i += 5) box(chest[0] - 2, chest[1] + i, 9, 1, skin, 0); }
  if (look.top === 0) for (let i = 0; i < 15; i++) { box(chest[0] + i / 3, chest[1] - 12 + i, 9 - i / 2, 1, skin); box(chest[0] + i / 3 - 2, chest[1] - 12 + i, 2, 1, '#e8e2d0'); }
  if (look.top === 1) { box(chest[0] + 4, chest[1] - 9, 4, 25, '#e8e2d0'); box(chest[0] + 8, chest[1] - 9, 1, 25); }
  if (look.top === 2) { limb([chest[0] - 4, chest[1] - 2], 8, [chest[0] + 8, chest[1] - 2], 8, '#aeb6c4'); limb([sh[0] - C * .8, sh[1] - 3], 7, [sh[0] - C * .5, sh[1] - 3], 7, '#aeb6c4'); }
  leg([hip[0] + 5, hip[1]], ff, true);
  limb([hip[0] - B.waist + 2, hip[1] - 3], 3.5, [hip[0] + B.waist - 2, hip[1] - 3], 3.5, '#2b2030');
  limb([hip[0] + 4, hip[1]], 3, [hip[0] + 8 + fl, hip[1] + 18], 2, glove);
  const [x, y] = head.map(Math.round);
  limb([x - 2, y + 9], 5, [x - 1, y + 14], 5, skin);
  part([[[x - 1, y - 3], 9], [[x + 1, y + 2], 8], [[x + 5, y + 7], 4]], skin);
  box(x - 4, y, 3, 5, skin, 0);
  if (p.hurt) { box(x + 4, y - 1, 5, 1); box(x + 4, y + 7, 4, 3); }
  else { box(x + 3, y - 5, 7, 2); box(x + 4, y - 2, 4, 3, '#f4f4f4'); box(x + 6, y - 2, 2, 3); box(x + 10, y + 1, 2, 3, skin, 0); box(x + 5, y + 7, 5, p.atk ? 3 : 1); }
  if (look.hair !== 3) { limb([x - 7, y - 7], 6, [x + 4, y - 10], 5, hc); box(x - 11, y - 7, 6, 11, hc); box(x - 11, y - 1, 2, 6, hc, 0); }
  if (look.hair === 0) for (const [a, h] of [[-10, 9], [-3, 13], [4, 11]]) limb([x + a, y - 9], 4, [x + a - 5, y - 9 - h], .5, hc);
  if (look.hair === 2) limb([x - 6, y - 12], 3, [x + 6, y - 19], 4, hc);
  if (look.acc === 0) box(x - 10, y - 7, 21, 3, '#d8262f');
  if (look.acc === 1) { box(x, y - 3, 13, 5); box(x + 3, y - 2, 3, 1, '#7fd8ff'); }
  if (look.acc === 2) { box(x - 8, y - 17, 16, 4, '#ffc933'); for (let i = -8; i < 8; i += 6) box(x + i, y - 21, 3, 4, '#ffc933', 2); }
  if (look.acc === 3) box(x - 1, y + 3, 13, 8, '#2c2836');
  arm([sh[0] + C * .65, sh[1] + 1], hf, true);
  const solid = buf.slice();
  for (let i = SW; i < buf.length - SW; i++) if (!solid[i] && (solid[i - 1] || solid[i + 1] || solid[i - SW] || solid[i + SW])) buf[i] = INK;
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

// ท่าประจำตัว: ท่ายืน และ [จังหวะง้าง, จังหวะฟาด, ปลายที่ทิ้งเส้นกวาด]
const mixQ = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, lerp(a[n], b[n], k)]));
const TIME = { punch: [6, 11], kick: [11, 17], special: [14, 26], super: [20, 38] };
const STANCE = {
  akki: { hip: [-2,-54], chest: [4,-83], fb: [-30,-5], ff: [28,-5], hb: [12,-74], hf: [32,-88] },
  wayu: { hip: [-6,-52], chest: [-3,-81], fb: [-26,-5], ff: [24,-5], hb: [-24,-100], hf: [32,-84] },
  kocha: { hip: [-2,-51], chest: [9,-77], fb: [-32,-5], ff: [30,-5], hb: [24,-62], hf: [43,-72] },
  wari: { hip: [0,-57], chest: [3,-87], fb: [-20,-5], ff: [23,-5], hb: [10,-72], hf: [30,-108] },
};
const MOVE = {
  akki: { punch: [{ hip: [-6,-53], chest: [-3,-82], hf: [-4,-72], hb: [32,-86] }, { hip: [12,-50], chest: [24,-78], fb: [-32,-5], ff: [40,-5], hf: [68,-84], hb: [10,-70] }, 'hf'], kick: [{ chest: [-4,-84], hip: [0,-58], fb: [-6,-5], ff: [18,-46] }, { hip: [2,-60], chest: [-20,-81], fb: [-6,-5], ff: [60,-88], hf: [0,-72], hb: [-38,-76] }, 'ff'], special: [{ hip: [-6,-48], chest: [-10,-76], hf: [-26,-62], hb: [-30,-68] }, { hip: [10,-47], chest: [20,-73], fb: [-34,-5], ff: [40,-5], hf: [60,-74], hb: [56,-80] }, 'hf'] },
  wayu: { punch: [{ hf: [2,-80], chest: [-10,-81] }, { hip: [10,-48], chest: [22,-76], fb: [-36,-5], ff: [40,-5], hf: [64,-88], hb: [-24,-104] }, 'hf'], kick: [{ ff: [12,-46], fb: [-4,-5], hip: [-2,-57] }, { hip: [0,-60], chest: [-18,-80], fb: [-2,-5], ff: [34,-116], hf: [-20,-108], hb: [-44,-84] }, 'ff'], special: [{ hip: [-6,-44], chest: [-12,-72], hf: [-32,-74] }, { hip: [2,-62], chest: [-16,-86], fb: [-18,-36], ff: [62,-62], hf: [-36,-100], hb: [-44,-78] }, 'ff'] },
  kocha: { punch: [{ hf: [-28,-92], chest: [-2,-80], hb: [34,-74] }, { hip: [10,-48], chest: [26,-73], ff: [42,-5], hf: [66,-80], hb: [-12,-66] }, 'hf'], kick: [{ chest: [0,-82], fb: [-10,-5], ff: [16,-44] }, { hip: [2,-56], chest: [-18,-77], fb: [-10,-5], ff: [62,-58], hf: [-8,-108], hb: [-40,-92] }, 'ff'], special: [{ hip: [0,-60], chest: [-2,-90], hf: [8,-132], hb: [-4,-130] }, { hip: [-4,-38], chest: [22,-58], fb: [-40,-5], ff: [38,-5], hf: [52,-14], hb: [40,-12] }, 'hf'] },
  wari: { punch: [{ hf: [-12,-102], chest: [-4,-87] }, { hip: [6,-53], chest: [15,-83], ff: [36,-5], hf: [62,-102], hb: [-28,-68] }, 'hf'], kick: [{ hip: [-4,-48], chest: [-2,-76], ff: [-28,-30] }, { hip: [-4,-42], chest: [-24,-62], fb: [-14,-5], ff: [56,-48], hb: [-44,-16], hf: [6,-94] }, 'ff'], special: [{ hf: [-20,-66], hb: [-28,-108], chest: [-6,-86] }, { hip: [6,-52], chest: [18,-80], ff: [38,-5], hf: [58,-92], hb: [46,-58] }, 'hf'] },
};
