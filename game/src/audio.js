// Synthesized WebAudio sounds — no audio files, no network.
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.18, 0.05, 2400); tone(620, 0.16, 'sine', 0.04, 240); },
  splash() { noiseBurst(0.32, 0.16, 1100); },
  bite() { tone(880, 0.09, 'square', 0.06); setTimeout(() => tone(1174, 0.12, 'square', 0.06), 90); },
  hook() { tone(440, 0.14, 'triangle', 0.14, 880); noiseBurst(0.2, 0.1, 1600); },
  reelTick() { tone(1500, 0.03, 'square', 0.025); },
  strain() { tone(196, 0.1, 'sawtooth', 0.05, 160); },
  snap() { noiseBurst(0.12, 0.2, 3200); tone(1200, 0.2, 'sine', 0.1, 300); },
  escape() { tone(520, 0.3, 'sine', 0.09, 220); noiseBurst(0.25, 0.08, 900); },
  coin() { tone(1318, 0.09, 'square', 0.05); setTimeout(() => tone(1760, 0.16, 'square', 0.05), 80); },
  buy() { tone(784, 0.1, 'triangle', 0.12); setTimeout(() => tone(1046, 0.14, 'triangle', 0.12), 90); },
  deny() { tone(220, 0.16, 'square', 0.07, 185); },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => tone(f, 0.28, 'triangle', 0.12), i * 130));
  },
};
