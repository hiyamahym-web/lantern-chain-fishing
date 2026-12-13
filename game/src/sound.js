// Tiny oscillator sounds: cast whoosh, bite plip, perfect chime, catch fanfare.
let ac = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur);
  } catch { /* sound is decoration */ }
}
export const sfx = {
  cast: () => tone(620, 0.28, 'sine', 0.08, -380),
  splash: () => tone(240, 0.18, 'triangle', 0.1, -120),
  bite: () => { tone(880, 0.12, 'sine', 0.14); tone(1174, 0.16, 'sine', 0.14, 0, 0.1); },
  perfect: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, 0, i * 0.09)),
  good: () => tone(660, 0.2, 'triangle', 0.12, 160),
  miss: () => tone(220, 0.3, 'sawtooth', 0.05, -90),
  catch: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, 0, i * 0.11)),
  coin: () => { tone(1319, 0.1, 'square', 0.05); tone(1760, 0.22, 'square', 0.05, 0, 0.08); },
  snap: () => tone(1400, 0.14, 'sawtooth', 0.09, -1200),
};
