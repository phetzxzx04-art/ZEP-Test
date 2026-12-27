let ac;
export const unlock = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
function tone(f, to, d, type = 'square', v = 0.12, at = 0) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
export const sfx = {
  move: () => tone(620, 930, 0.07),
  ok: () => { tone(330, 660, 0.09); tone(660, 1320, 0.16, 'square', 0.12, 0.08); },
  charge: p => tone(110 + p * 500, 150 + p * 700, 0.12, 'sawtooth', 0.07),
  boom: () => { tone(160, 30, 0.6, 'sawtooth', 0.3); tone(90, 25, 0.7, 'triangle', 0.4); },
  fight: () => [262, 262, 392, 523].forEach((f, i) => tone(f, f, i > 2 ? 0.5 : 0.11, 'sawtooth', 0.15, i * 0.13)),
  swing: () => tone(400, 90, 0.08, 'triangle', 0.1),
  hit: () => { tone(130, 28, 0.24, 'square', 0.28); tone(70, 25, 0.28, 'triangle', 0.35); tone(900, 100, 0.05, 'sawtooth', 0.1); },
  special: () => tone(180, 900, 0.3, 'sawtooth', 0.14),
  ko: () => [392, 330, 262, 131].forEach((f, i) => tone(f, f * 0.9, 0.3, 'sawtooth', 0.16, i * 0.2))
};
