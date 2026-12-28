// ฉากลานประลองริมน้ำยามคืน วาดครั้งเดียว พื้นเวทีอยู่ที่ y=970 จาก 1080
export function paintArena(img) {
  const c = Object.assign(document.createElement('canvas'), { width: 1980, height: 1080 }), g = c.getContext('2d');
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  const grad = (y0, y1, ...cs) => { const k = g.createLinearGradient(0, y0, 0, y1); cs.forEach((v, i) => k.addColorStop(i / (cs.length - 1), v)); return k; };
  const rect = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  const glow = (x, y, r, col) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, col); k.addColorStop(1, col.slice(0, 7) + '00'); rect(k, x - r, y - r, r * 2, r * 2); };
  rect(grad(0, 700, '#03050e', '#101a38', '#3a3550'), 0, 0, 1980, 700);
  for (let i = 0; i < 500; i++) rect(`rgba(255,255,255,${R() * .7})`, R() * 1980, R() * 450, R() * 2 + .5, 1.5);
  glow(1560, 200, 320, '#b8c4ff30'); glow(1560, 200, 90, '#fff6e0ff');
  for (const [base, amp, col] of [[520, 190, '#1b2444'], [590, 100, '#121a32']]) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 700);
    for (let x = 0; x <= 2000; x += 20) g.lineTo(x, base - Math.abs(Math.sin(x / 330 + amp) * amp) - R() * 12);
    g.lineTo(1980, 700); g.fill();
  }
  for (let x = 0; x < 1980;) {
    const w = 40 + R() * 80, h = 50 + R() * 190; rect(grad(690 - h, 690, '#0c1022', '#1a1c30'), x, 690 - h, w, h);
    for (let y = 700 - h; y < 675; y += 13) for (let i = 6; i < w - 8; i += 11) if (R() < .18) rect(R() < .7 ? '#ffd090b0' : '#b8d8ff90', x + i, y, 4, 6);
    x += w + R() * 8;
  }
  rect(grad(690, 790, '#1c2040', '#070a16'), 0, 690, 1980, 100);
  for (let i = 0; i < 350; i++) rect(R() < .7 ? '#ffc08050' : '#a0b8ff40', R() * 1980, 695 + R() * 90, 8 + R() * 30, 1.5);
  // ผู้ชมเป็นเงาย้อนแสง
  for (let i = 0; i < 130; i++) {
    const x = i % 2 ? R() * 640 : 1340 + R() * 640, y = 745 + R() * 50;
    g.fillStyle = `hsl(${R() * 360} 18% ${7 + R() * 9}%)`; g.beginPath(); g.ellipse(x, y, 13, 16, 0, 0, 7); g.ellipse(x, y + 52, 30, 40, 0, 0, 7); g.fill();
  }
  rect(grad(810, 1080, '#24150f', '#5a3724', '#2a1810'), 0, 810, 1980, 270);
  for (let y = 812, h = 9; y < 1080; y += h, h *= 1.17) {
    rect('#0a050380', 0, y, 1980, 2); rect('#ffcf9a18', 0, y + 2, 1980, 1.5);
    for (let i = 0; i < 260; i++) rect(R() < .5 ? '#00000030' : '#ffc89014', R() * 1980, y + R() * h, 20 + R() * 110, 1);
    for (let i = 0; i < 6; i++) rect('#0a050370', R() * 1980, y, 2, h);
  }
  rect('#100a08', 0, 798, 1980, 16);
  for (const x of [300, 1680]) {
    rect(grad(600, 900, '#2a1c16', '#0c0806'), x - 8, 620, 16, 280); glow(x, 590, 230, '#ff8a2860');
    for (let i = 0; i < 14; i++) glow(x + (R() - .5) * 26, 610 - i * 4, 26 - i, '#ffb040aa');
  }
  for (let x = 70; x < 1980; x += 150) {
    const y = 60 + Math.sin(x / 190) * 22; glow(x, y, 75, '#ff502850');
    g.fillStyle = grad(y - 30, y + 30, '#7a1410', '#e8502a', '#7a1410'); g.beginPath(); g.ellipse(x, y, 22, 29, 0, 0, 7); g.fill();
    rect('#140a08', x - 11, y - 33, 22, 7); rect('#140a08', x - 11, y + 26, 22, 7);
  }
  glow(990, 900, 800, '#ffb06022');
  img.src = c.toDataURL('image/jpeg', .9);
}
