// Tiny WebAudio synth: card snap, hit thud, coin, mirror chime. No files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  card: () => tone(620, 0.09, "triangle", 0.06, 240),
  hit: () => tone(140, 0.16, "square", 0.07, -70),
  block: () => tone(320, 0.12, "sine", 0.07, -60),
  coin: () => { tone(990, 0.08, "sine", 0.05); setTimeout(() => tone(1320, 0.12, "sine", 0.05), 70); },
  mirror: () => tone(1560, 0.28, "sine", 0.045, -520),
  hurt: () => tone(110, 0.22, "sawtooth", 0.06, -40),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.06), i * 110)),
};
