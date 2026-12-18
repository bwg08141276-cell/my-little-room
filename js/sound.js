// 효과음. 별도 파일 없이 브라우저에서 바로 만든 짧은 8비트 소리입니다.
// (PHASE 2 의 쿠키 소리 등 녹음 파일은 assets/sounds/ 에 넣습니다.)
import { state } from './state.js';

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

function beep(freq, dur, type = 'square', vol = 0.04) {
  if (!state.soundOn) return;
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur);
}

export const sfx = {
  // 대사 글자가 찍힐 때
  type() { beep(520 + Math.random() * 120, 0.035); },
  // 물건을 눌렀을 때
  select() { beep(660, 0.06); setTimeout(() => beep(880, 0.08), 60); },
  // 선택지 고를 때
  choose() { beep(990, 0.05, 'triangle', 0.06); },
  // 사운드를 켰을 때 확인음
  toggle() { beep(784, 0.07, 'triangle', 0.06); },
  // 첫 터치 때 오디오 잠금 해제 (iOS)
  unlock() { if (state.soundOn) audio(); },
};
