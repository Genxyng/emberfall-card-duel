// Small synthesized sounds. No audio files, nothing loaded.
let ctx = null;
export let muted = false;

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; silence is fine */ }
}

export const sfx = {
  deal() { tone(520, 0.08, 'triangle', 0.05); tone(700, 0.08, 'triangle', 0.04, 0.06); },
  clash() { tone(140, 0.22, 'sawtooth', 0.1); tone(90, 0.3, 'square', 0.06, 0.03); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.07); tone(160, 0.24, 'sawtooth', 0.06, 0.09); },
  heal() { tone(660, 0.16, 'sine', 0.06); tone(880, 0.2, 'sine', 0.05, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.38, 'triangle', 0.08, i * 0.15)); },
};
