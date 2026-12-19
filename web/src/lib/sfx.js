// Procedural 8-bit sound effects — Web Audio API only, no audio files.
let ctx = null;
let enabled = (() => { try { return localStorage.getItem('ka-sound') !== 'off'; } catch { return true; } })();

const ac = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

function tone(freq, dur, { type = 'square', vol = 0.07, delay = 0, slideTo = null } = {}) {
  if (!enabled) return;
  try {
    const c = ac(); const t = c.currentTime + delay;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch { /* audio unavailable */ }
}

export const sfx = {
  isOn: () => enabled,
  setOn(v) { enabled = v; try { localStorage.setItem('ka-sound', v ? 'on' : 'off'); } catch { /* */ } },
  click: () => tone(520, 0.05, { vol: 0.05 }),
  select: () => { tone(660, 0.05); tone(880, 0.06, { delay: 0.05 }); },
  back: () => tone(330, 0.07, { slideTo: 220 }),
  error: () => { tone(160, 0.14, { type: 'sawtooth', vol: 0.06 }); tone(120, 0.2, { type: 'sawtooth', vol: 0.06, delay: 0.12 }); },
  // classic coin drop: two quick high notes, the second one rings
  coin: () => { tone(988, 0.07, { vol: 0.09 }); tone(1319, 0.5, { vol: 0.09, delay: 0.07 }); },
  start: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.11, { delay: i * 0.09, vol: 0.07 })),
  win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, { delay: i * 0.1, vol: 0.07 })),
  chomp: () => tone(300, 0.05, { type: 'triangle', slideTo: 520 })
};
