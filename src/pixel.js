// สไปรต์เวกเตอร์ความละเอียดสูง: สัดส่วนคนจริง แสงเงาไล่โทน แสงขอบ
const SW = 180, SH = 172, OX = 80, OY = 166, HD = 5;
const cv = Object.assign(document.createElement('canvas'), { width: SW * HD, height: SH * HD });
const g = cv.getContext('2d');
const memo = {};
const mix = (h, t, k) => '#' + [1, 3, 5].map(i => { const a = parseInt(h.slice(i, i + 2), 16), b = parseInt(t.slice(i, i + 2), 16); return Math.round(a + (b - a) * k).toString(16).padStart(2, '0'); }).join('');
const ramp = h => memo[h] ||= [mix(h, '#140a1c', .68), mix(h, '#2a1426', .34), h, mix(h, '#ffe2bd', .3)];
let far = false;
// แขนขาและลำตัวเป็นผิวต่อเนื่องเส้นเดียว ไม่มีรอยข้อต่อแบบหุ่น
function part(chain, col) {
  const pts = [chain[0]];
  for (let i = 1; i < chain.length; i++) {
    const [[a, r1], [b, r2]] = [chain[i - 1], chain[i]];
    pts.push([lerp(a, b, .4), (r1 * .6 + r2 * .4) * 1.09], chain[i]); // กล้ามเนื้อป่องก่อนถึงข้อ
  }
  const side = d => pts.map(([q, r], i) => {
    const u = pts[Math.max(0, i - 1)][0], v = pts[Math.min(pts.length - 1, i + 1)][0], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
    return [q[0] - (v[1] - u[1]) / l * r * d, q[1] + (v[0] - u[0]) / l * r * d];
  });
  const L = side(1), R = side(-1).reverse(), c = ramp(col), o = new Path2D();
  const curve = q => { for (let i = 1; i < q.length - 1; i++) o.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); o.lineTo(...q[q.length - 1]); };
  const cap = ([q, r], from) => { const t = Math.atan2(from[1] - q[1], from[0] - q[0]); o.arc(q[0], q[1], r, t, t - Math.PI, true); };
  o.moveTo(...L[0]); curve(L); cap(pts[pts.length - 1], L[L.length - 1]); curve(R); cap(pts[0], R[R.length - 1]);
  g.save(); g.fillStyle = far ? c[0] : c[1]; g.fill(o); g.clip(o); g.lineCap = g.lineJoin = 'round';
  for (const [w, shift, v] of far ? [[1.3, .2, c[1]]] : [[1.55, .22, c[2]], [.8, .42, c[2]], [.3, .55, c[3] + '90']]) {
    g.strokeStyle = v;
    for (let i = 1; i < pts.length; i++) { const [[p1, r1], [p2, r2]] = [pts[i - 1], pts[i]], r = (r1 + r2) / 2; g.lineWidth = r * w; g.beginPath(); g.moveTo(p1[0] + r * shift, p1[1] - r * shift); g.lineTo(p2[0] + r * shift, p2[1] - r * shift); g.stroke(); }
  }
  g.restore();
}
const limb = (a, r1, b, r2, col) => part([[a, r1], [b, r2]], col);
const shape = (d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
const line = (d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
const BODY = {
  akki: { s: 1, arm: 5.5, leg: 7.5, chest: 12.5, waist: 7.5 },
  wayu: { s: .95, arm: 4.3, leg: 7, chest: 9, waist: 5.5 },
  kocha: { s: 1.08, arm: 7.5, leg: 9, chest: 17, waist: 11 },
  wari: { s: 1.02, arm: 5, leg: 6.8, chest: 11.5, waist: 7 }
};
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function sprite(id, look, pal, skins, p) {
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
  if (p.air && !p.atk) { ff = [18, -38]; fb = [-15, -28]; }
  if (p.block) { hip = [-3, -58]; chest = [-4, -88]; hf = [17, -115]; hb = [13, -101]; }
  if (p.hurt) { chest = [-13, -91]; hip = [-4, -61]; hf = [14, -68]; hb = [-28, -88]; }
  if (p.charge) { const j = Math.floor(p.t / 60) % 2; hip = [0, -52]; chest = [2 + j, -83]; fb = [-28, -5]; ff = [28, -5]; hf = [19 + j, -68]; hb = [-22 - j, -68]; }
  if (p.win) {
    const j = Math.floor(p.t / 240) % 2; hip = [0, -63]; chest = [1, -95 + j]; fb = [-20, -5]; ff = [20, -5];
    if (id === 'akki') { hf = [15, j ? -143 : -133]; hb = [-13, -68]; }
    if (id === 'wayu') { hf = [30, -122 - j * 4]; hb = [-28, -122 - j * 4]; ff = [14, -5]; fb = [-10, -34]; }
    if (id === 'kocha') { hf = [31, -116 - j * 6]; hb = [-31, -116 - j * 6]; fb = [-30, -5]; ff = [30, -5]; }
    if (id === 'wari') { chest = [8, -92 + j * 3]; hf = [16, -90]; hb = [13, -90]; }
  }
  const head = [chest[0] + (p.hurt ? -7 : 4), chest[1] - 22];
  const skin = skins[look.skin], tc = pal[look.tc], pc = pal[look.pc], hc = pal[look.hc], bare = look.top === 3;
  const glove = { akki: '#9e1f1f', wayu: '#1f7f70', kocha: '#8a6420', wari: '#24549f' }[id];
  const C = B.chest, A = B.arm, L = B.leg, sh = [chest[0], chest[1] - 3], fl = Math.sin(p.t / 130) * 3;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(HD, 0, 0, HD, OX * HD, OY * HD);
  const arm = (s, h) => {
    const e = joint(s, h, 21, 21, 1), up = bare || look.top === 0 ? skin : tc;
    part([[s, A + 1], [lerp(s, e, .35), A + .6], [e, A - 2]], up);
    part([[e, A - 2], [lerp(e, h, .3), A - .5], [h, A - 2.6]], look.top === 1 || look.top === 2 ? tc : skin);
    limb(lerp(e, h, .68), A - 2, h, A - 2.2, '#cfc8b8');
    part([[h, A - 1.6], [[h[0] + 3.5, h[1]], A - 1.2]], glove);
    for (let i = -2; i <= 2; i += 1.6) line(`M${h[0] + 1.5} ${h[1] + i}q2.500 -.400 3.500 .600`, ramp(glove)[0], .45);
    limb([h[0] - .5, h[1] - 2], 1.5, [h[0] + 3, h[1] - 2.8], 1.1, glove);
  };
  const leg = (h, f) => {
    const n = joint(h, f, 33, 33, -1), baggy = id !== 'kocha';
    part([[h, L + .5], [lerp(h, n, .4), L], [n, L - 2.6]], pc);
    part([[n, L - 2.6], [lerp(n, f, .35), baggy ? L - .8 : L - 2], [lerp(n, f, .88), L - 4]], id === 'wari' ? skin : pc);
    limb(lerp(n, f, .82), L - 4, f, L - 4.3, '#cfc8b8');
    const shoe = id === 'kocha' ? '#2a2230' : skin;
    part([[[f[0] - 1, f[1] + .5], 3.4], [[f[0] + 6, f[1] + 1.5], 2.8], [[f[0] + 11, f[1] + 2], 1.8]], shoe);
  };
  const [x, y] = head;
  if (look.acc === 0) line(`M${x - 8} ${y - 4}q-9 ${fl} -18 ${2 - fl}t-12 6`, '#b51f28', 2.6);
  if (look.hair === 1) part([[[x - 6, y - 7], 4], [[x - 18, y + 2 + fl], 4.5], [[x - 22, y + 22], .5]], hc);
  if (look.hair === 4) part([[[x - 3, y - 5], 8], [[x - 9 - fl / 2, y + 10], 7], [[x - 13 - fl, y + 27], 1]], hc);
  if (id === 'wari') part([[[hip[0] - 3, hip[1]], 5], [[hip[0] - 20 - fl, hip[1] + 26], 2]], tc);
  if (smear) {
    const [a, z, tip] = smear;
    const gr = g.createLinearGradient(a[0], a[1], z[0], z[1]); gr.addColorStop(0, '#fff0'); gr.addColorStop(1, '#fff9');
    g.strokeStyle = gr; g.lineWidth = tip === 'ff' ? 9 : 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + z[0]) / 2, (a[1] + z[1]) / 2 - 18, ...z); g.stroke();
  }
  far = true; arm([sh[0] - C * .65, sh[1]], hb); leg([hip[0] - 4, hip[1]], fb); far = false;
  const torso = bare ? skin : tc, W2 = B.waist;
  limb([chest[0] + 1, chest[1] - 8], B.arm - .6, [x, y + 6], B.arm - 1.2, skin);
  part([[hip, W2], [lerp(hip, chest, .35), W2 - .8], [lerp(hip, chest, .82), C - 2.5], [[chest[0], chest[1] - 3], C - 4]], torso);
  limb([chest[0] - C * .6, chest[1] - 4], C * .42, [chest[0] + C * .55, chest[1] - 3], C * .46, torso);
  const cx = chest[0], cy = chest[1], shade = ramp(torso)[0];
  if (bare) {
    line(`M${cx - 6} ${cy}q5 4 9 0q4 3 8 -1M${cx + 3} ${cy - 2}L${cx + 2} ${cy + 20}`, shade, .7);
    for (let i = 7; i < 19; i += 5) line(`M${cx - 2} ${cy + i}q2 1.500 4 0m1.500 0q2 1.500 3.500 -.500`, shade, .5);
  } else line(`M${cx - 5} ${cy + 8}q4 6 2 14M${cx + 7} ${cy + 6}q-4 7 -1 13`, shade, .8);
  if (look.top === 0) { shape(`M${cx - 1} ${cy - 11}L${cx + 9} ${cy - 10}L${cx + 3} ${cy + 5}Z`, ramp(skin)[1]); line(`M${cx - 3} ${cy - 11}L${cx + 3} ${cy + 6}L${cx - 4} ${cy + 22}M${cx + 10} ${cy - 10}L${cx + 3} ${cy + 6}`, '#d8d0c0', 1.8); }
  if (look.top === 1) { line(`M${cx + 4} ${cy - 9}Q${cx + 7} ${cy + 6} ${hip[0] + 4} ${hip[1] - 3}`, '#bfc3cc', 1); line(`M${cx - 2} ${cy - 11}l6 5l5 -6`, ramp(tc)[3], 2.4); }
  if (look.top === 2) { limb([cx - 2, cy - 3], C - 4, [cx + 1, cy + 9], C - 6, '#8d96a8'); for (const d of [-1, 1]) limb([cx + d * C * .65, cy - 8], 5.5, [cx + d * C * .85, cy - 4], 3.5, '#a8b0c0'); line(`M${cx - 7} ${cy + 5}q9 4 16 0M${cx + 2} ${cy - 10}v21`, '#4a5060', .7); }
  limb([hip[0] - 2, hip[1] - 1], W2 - .5, [hip[0] + 2, hip[1] + 3], W2 - 1.5, pc);
  leg([hip[0] + 4, hip[1]], ff);
  limb([hip[0] - W2 + 2, hip[1] - 3], 2.4, [hip[0] + W2 - 2, hip[1] - 3], 2.4, '#241a28');
  part([[[hip[0] + 4, hip[1] - 2], 2], [[hip[0] + 8 + fl, hip[1] + 16], 1.2]], glove);
  if (bare && id === 'wayu') limb([cx - 3, cy - 2], 7.5, [cx + 5, cy], 6.5, '#1f6f62');
  // ศีรษะ
  g.save(); g.translate(x, y);
  const face = 'M-8 -3C-8 -13 7 -14 8.5 -5L8.800 -2L11.500 2.500L9 3.500L9 6Q9.500 10 5 11Q0 11 -3 7Q-8 4 -8 -3Z';
  const fg = g.createLinearGradient(-9, 6, 9, -8); ramp(skin).forEach((v, i) => fg.addColorStop([0, .35, .7, 1][i], v));
  shape(face, fg);
  shape('M-3 -1c-3 -1 -4 3 -2 5c2 2 3 0 2 -1z', ramp(skin)[1]); line('M-3.800 .500q-1 1 0 2.500', ramp(skin)[0], .5);
  if (p.hurt) line('M3 -1.500l4 1', '#2a1418', .9);
  else { shape('M3 -1.500q2.500 -2 5 -.300q-2.500 1.800 -5 .300z', '#e9e4de'); g.fillStyle = '#2b1a14'; g.beginPath(); g.arc(6.200, -1.600, 1, 0, 7); g.fill(); line('M3 -1.800q2.500 -2 5 -.300', '#2a1418', .55); }
  line(p.atk || p.hurt ? 'M2.500 -4.800L8.500 -3.200' : 'M2.500 -4.200q3 -1.600 6 -.400', mix(hc, '#1a1010', .6), 1.3);
  line('M9.600 3.200l-1.400 .200', ramp(skin)[0], .6);
  if (p.atk || p.hurt) shape('M5 6q2.500 -1 4.200 0q-1.500 3 -4.200 0z', '#3a1018'); else line('M5 6.500q2 .500 4 -.200', mix(skin, '#7a2030', .55), 1);
  if (look.hair !== 3) {
    const hg = g.createLinearGradient(-9, 2, 5, -16); ramp(hc).forEach((v, i) => hg.addColorStop([0, .35, .7, 1][i], v));
    shape(look.hair === 2 ? 'M-7 -8Q-6 -20 8 -17Q4 -14 5 -10Q-1 -13 -7 -8Z' : look.hair === 0 ? 'M-8 2Q-11 -8 -8 -11L-12 -15L-5 -13L-5 -19L0 -14L4 -20L5 -13L12 -14L8 -7Q3 -9 0 -6L-2 -1L-5 -2L-5 4Z' : 'M-8 4Q-12 -14 1 -13.500Q9 -13 9 -5Q4 -10 0 -7L-2 -1L-5 -2Q-4 3 -8 4Z', hg);
    for (let i = 0; i < 4; i++) line(`M${-7 + i * 2} ${-4 - i * 2}q4 -5 10 -3`, ramp(hc)[i % 2 ? 3 : 1] + '99', .35);
    if (look.hair === 2) { g.globalAlpha = .35; shape('M-8 0Q-9 -11 2 -11L-2 -5Z', hc); g.globalAlpha = 1; }
  }
  if (look.acc === 0) line('M-8.500 -5.500Q0 -9 8.500 -6.500', '#b51f28', 2.8);
  if (look.acc === 1) { shape('M2 -3.500h9l-1 4q-4 2 -7 0z', '#0d0f16'); line('M2.500 -3L-3 -1', '#0d0f16', .8); line('M4 -2.300h3', '#8fd0ff', .6); }
  if (look.acc === 2) { shape('M-7 -11L-8 -20L-3 -15L0 -22L3 -15L8 -20L7 -11Q0 -14 -7 -11Z', '#d9a925'); line('M-6 -12.500q6 -2.500 12 0', '#fff0b0', .7); }
  if (look.acc === 3) { shape('M0 1.500Q6 0 11.500 2.500L9 9Q4 13 -2 7Z', '#23202c'); line('M0 2L-5 0', '#23202c', .8); }
  g.restore();
  arm([sh[0] + C * .62, sh[1] + 1], hf);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return cv;
}
export const SPR = { OX, OY, SW, SH, scale: id => BODY[id].s };

// เอฟเฟกต์แสงนุ่ม
export const block = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + w * 2, y + h * 2, Math.max(0, w * 2.4), Math.max(0, h * 2.4), 0, 0, 7); g.fill(); };
const glow = (g, x, y, r, stops, add = true) => { if (r <= 0) return; g.save(); if (add) g.globalCompositeOperation = 'lighter'; const k = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((c, i) => k.addColorStop(i / (stops.length - 1), c)); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
const streak = (g, x1, y1, x2, y2, c, w) => { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
export function burst(g, x, y, age, guard) {
  const k = age / 12, c = guard ? '#8fd8ff' : '#ffb040';
  glow(g, x, y, 50 * (1 - k) + 10, ['#ffffff', c + 'aa', c + '00']);
  for (let n = 0; n < 11; n++) { const a = n * 2.4, r = 14 + age * (6 + n % 3 * 2); streak(g, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 22 * (1 - k)), y + Math.sin(a) * (r + 22 * (1 - k)), c, 3 * (1 - k)); }
}
export function orb(g, x, y, r, dir, t, fire) {
  const c = fire ? ['#ff6a10', '#ffd060'] : ['#1f70ff', '#70d8ff'];
  for (let n = 8; n >= 0; n--) glow(g, x - dir * n * r * .28, y + Math.sin(t / 60 + n) * n * 2, r * (1.35 - n * .11), [c[n < 3 ? 1 : 0] + 'bb', c[0] + '00']);
  glow(g, x, y, r * .7, ['#ffffff', c[1], c[0] + '00']);
}
export function aura(g, x, y, t, col) {
  glow(g, x, y - 100, 130, [col + '66', col + '00']);
  for (let n = 0; n < 22; n++) { const k = (t / 9 + n * 41) % 220, px = x + (n * 37) % 120 - 60; streak(g, px, y - k, px, y - k - 18, col, 3 * (1 - k / 220)); }
}
export function pillar(g, x, y, t, fire) {
  const c = fire ? ['#ff5a10', '#ffd060'] : ['#1f70ff', '#90e0ff'];
  for (let n = 0; n < 16; n++) glow(g, x + Math.sin(t / 80 + n) * 14, y - n * 34, 75 - n * 2, [c[1] + '77', c[0] + '00']);
}
export function slashes(g, x, y, age) {
  for (let n = 0; n < 4; n++) { const len = Math.max(0, Math.min(240, (age - n * 5) * 48)), d = n % 2 ? 1 : -1; if (len) streak(g, x - 120, y - d * 75, x - 120 + len, y - d * 75 + d * len * .62, '#8ffff0', 5); }
}

// ท่าประจำตัว: ท่ายืน และ [จังหวะง้าง, จังหวะฟาด, ปลายที่ทิ้งเส้นกวาด]
const mixQ = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, lerp(a[n], b[n], k)]));
const TIME = { punch: [6, 11], kick: [11, 17], special: [14, 26], super: [20, 38] };
const STANCE = {
  akki: { hip: [0,-61], chest: [3,-92], fb: [-22,-5], ff: [22,-5], hb: [20,-95], hf: [33,-93] },
  wayu: { hip: [-2,-62], chest: [0,-93], fb: [-17,-5], ff: [18,-5], hb: [14,-90], hf: [31,-99] },
  kocha: { hip: [0,-59], chest: [5,-89], fb: [-25,-5], ff: [25,-5], hb: [27,-80], hf: [39,-85] },
  wari: { hip: [0,-63], chest: [2,-95], fb: [-18,-5], ff: [19,-5], hb: [17,-82], hf: [30,-105] },
};
const MOVE = {
  akki: { punch: [{ hip: [-6,-60], chest: [-3,-93], hf: [-4,-83], hb: [32,-97] }, { hip: [12,-57], chest: [24,-89], fb: [-32,-5], ff: [40,-5], hf: [68,-95], hb: [10,-81] }, 'hf'], kick: [{ chest: [-4,-95], hip: [0,-65], fb: [-6,-5], ff: [18,-54] }, { hip: [2,-67], chest: [-20,-92], fb: [-6,-5], ff: [60,-96], hf: [0,-83], hb: [-38,-87] }, 'ff'], special: [{ hip: [-6,-55], chest: [-10,-87], hf: [-26,-73], hb: [-30,-79] }, { hip: [10,-54], chest: [20,-84], fb: [-34,-5], ff: [40,-5], hf: [60,-85], hb: [56,-91] }, 'hf'] },
  wayu: { punch: [{ hf: [2,-91], chest: [-10,-92] }, { hip: [10,-55], chest: [22,-87], fb: [-36,-5], ff: [40,-5], hf: [64,-99], hb: [-24,-115] }, 'hf'], kick: [{ ff: [12,-54], fb: [-4,-5], hip: [-2,-64] }, { hip: [0,-67], chest: [-18,-91], fb: [-2,-5], ff: [34,-124], hf: [-20,-119], hb: [-44,-95] }, 'ff'], special: [{ hip: [-6,-51], chest: [-12,-83], hf: [-32,-85] }, { hip: [2,-69], chest: [-16,-97], fb: [-18,-36], ff: [62,-70], hf: [-36,-111], hb: [-44,-89] }, 'ff'] },
  kocha: { punch: [{ hf: [-28,-103], chest: [-2,-91], hb: [34,-85] }, { hip: [10,-55], chest: [26,-84], ff: [42,-5], hf: [66,-91], hb: [-12,-77] }, 'hf'], kick: [{ chest: [0,-93], fb: [-10,-5], ff: [16,-52] }, { hip: [2,-63], chest: [-18,-88], fb: [-10,-5], ff: [62,-66], hf: [-8,-119], hb: [-40,-103] }, 'ff'], special: [{ hip: [0,-67], chest: [-2,-101], hf: [8,-143], hb: [-4,-141] }, { hip: [-4,-45], chest: [22,-69], fb: [-40,-5], ff: [38,-5], hf: [52,-14], hb: [40,-12] }, 'hf'] },
  wari: { punch: [{ hf: [-12,-113], chest: [-4,-98] }, { hip: [6,-60], chest: [15,-94], ff: [36,-5], hf: [62,-113], hb: [-28,-79] }, 'hf'], kick: [{ hip: [-4,-55], chest: [-2,-87], ff: [-28,-30] }, { hip: [-4,-49], chest: [-24,-73], fb: [-14,-5], ff: [56,-56], hb: [-44,-16], hf: [6,-105] }, 'ff'], special: [{ hf: [-20,-77], hb: [-28,-119], chest: [-6,-97] }, { hip: [6,-59], chest: [18,-91], ff: [38,-5], hf: [58,-103], hb: [46,-69] }, 'hf'] },
};

// ข้อศอก/เข่า คำนวณจากจุดต้นและปลาย
function joint(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(l1 + l2 - .1, Math.hypot(dx, dy)));
  const u = Math.atan2(dy, dx), v = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * side;
  return [a[0] + Math.cos(u + v) * l1, a[1] + Math.sin(u + v) * l1];
}
