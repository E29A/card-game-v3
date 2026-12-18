// AETHERFALL ARCHIVE — tiny WebAudio synth. No audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.14, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game */ }
}

export const sfx = {
  play: () => { tone(520, 0.12, 'triangle'); tone(780, 0.16, 'triangle', 0.07, 0.07); },
  attack: () => { tone(180, 0.18, 'sawtooth', 0.06); tone(90, 0.22, 'square', 0.05, 0.05); },
  hurt: () => tone(140, 0.2, 'square', 0.06),
  draw: () => tone(660, 0.08, 'sine', 0.05),
  spell: () => { tone(880, 0.2, 'sine'); tone(1174, 0.24, 'sine', 0.06, 0.09); tone(1568, 0.3, 'sine', 0.05, 0.18); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, i * 0.15)),
  click: () => tone(440, 0.06, 'sine', 0.04),
  season: () => { tone(740, 0.25, 'sine', 0.07); tone(554, 0.3, 'sine', 0.07, 0.12); },
};
