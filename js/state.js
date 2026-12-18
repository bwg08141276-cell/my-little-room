// 방의 현재 상태. 바뀐 값은 브라우저에 저장되어 새로고침해도 유지됩니다.
const KEY = 'my-little-room:state';

const defaults = {
  lightsOn: true,      // 방 조명 (PHASE 2에서 스위치로 조작)
  treeLightsOn: true,  // 트리 전구 (PHASE 2에서 트리로 조작)
  cookies: 3,          // 접시 위 쿠키 수 (PHASE 2에서 먹기)
  soundOn: true,
  visited: false,      // 처음 방문 여부 (환영 인사)
};

function read() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...defaults };
  }
}

export const state = read();
const listeners = new Set();

export function setState(patch) {
  Object.assign(state, patch);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장 불가(사생활 보호 모드 등)여도 동작은 계속 */ }
  listeners.forEach((fn) => fn(state));
}

export function onStateChange(fn) {
  listeners.add(fn);
}
