// 이 브라우저에만 저장되는 설정과 기록 (바탕화면, 소리, 내 메모, 휴지통 상태).
// 다른 사람이나 다른 기기에서는 보이지 않아요.
const KEY = 'my-little-room:desktop:v1';

const defaults = {
  wallpaper: 'cloud-hill',
  soundOn: true,
  volume: 0.6,
  myNotes: [],          // [{ id, title, body, updatedAt }]
  restored: [],         // 휴지통에서 되살린 파일 id
  trashEmptied: false,  // 휴지통을 비웠는지
  visits: 0,
};

function load() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...defaults };
  }
}

export const store = load();
const listeners = new Set();

export function save(patch = {}) {
  Object.assign(store, patch);
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* 저장이 안 되는 브라우저여도 계속 동작 */ }
  listeners.forEach((fn) => fn(store));
}

export function onChange(fn) { listeners.add(fn); }

export function resetAll() {
  const visits = store.visits;
  Object.keys(store).forEach((k) => delete store[k]);
  save({ ...structuredClone(defaults), visits });
}
