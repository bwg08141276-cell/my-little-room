// 효과음. 파일 없이 브라우저에서 바로 만드는 짧은 소리예요.
import { store } from './storage.js';

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.15, delay = 0, slide = 0 } = {}) {
  if (!store.soundOn) return;
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  const v = vol * store.volume;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.12, delay = 0) {
  if (!store.soundOn) return;
  const a = audio();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2400;
  src.buffer = buf;
  g.gain.value = vol * store.volume;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + delay);
}

export const sfx = {
  power() { tone(90, 0.25, { type: 'square', vol: 0.08 }); noise(0.08, 0.08); },
  boot() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.9 - i * 0.1, { type: 'triangle', vol: 0.12, delay: i * 0.12 }));
    tone(1568, 1.2, { vol: 0.05, delay: 0.5 });
  },
  login() { [784, 988, 1175].forEach((f, i) => tone(f, 0.35, { type: 'sine', vol: 0.12, delay: i * 0.09 })); },
  shutdown() { [784, 659, 523, 392].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.1, delay: i * 0.13 })); },
  click() { tone(1200, 0.04, { type: 'square', vol: 0.03 }); },
  open() { tone(520, 0.12, { vol: 0.12, slide: 1.8 }); },
  close() { tone(700, 0.12, { vol: 0.1, slide: 0.5 }); },
  minimize() { tone(600, 0.1, { vol: 0.08, slide: 0.7 }); },
  error() { tone(330, 0.18, { type: 'square', vol: 0.06 }); tone(262, 0.25, { type: 'square', vol: 0.06, delay: 0.16 }); },
  trash() { noise(0.35, 0.18); tone(180, 0.2, { type: 'sine', vol: 0.08, slide: 0.6, delay: 0.1 }); },
  restore() { [660, 880].forEach((f, i) => tone(f, 0.15, { vol: 0.1, delay: i * 0.08 })); },
  ding() { tone(1319, 0.5, { vol: 0.12 }); tone(1760, 0.6, { vol: 0.08, delay: 0.12 }); },
  unlock() { if (store.soundOn) audio(); },
};
