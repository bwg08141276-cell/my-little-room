// 창 관리: 열기, 닫기, 최소화, 최대화, 끌어서 옮기기, 크기 조절, 작업 표시줄 연동
import { sfx } from './sound.js';
import { esc, isMobile } from './ui.js';

const ICON = {
  min: '<svg viewBox="0 0 10 10"><path d="M2 7h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  max: '<svg viewBox="0 0 10 10"><rect x="2" y="2" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  close: '<svg viewBox="0 0 10 10"><path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
};

const wins = new Map();
let area;
let taskList;
let zTop = 10;
let onFocusChange = () => {};

export function initWindows({ container, tasks, onFocus }) {
  area = container;
  taskList = tasks;
  onFocusChange = onFocus || onFocusChange;
}

function areaSize() {
  return { w: area.clientWidth, h: area.clientHeight };
}

// opts: { id, title, icon, width, height, render(body, win), onClose }
export function openWindow(opts) {
  if (wins.has(opts.id)) {
    const w = wins.get(opts.id);
    restore(w);
    focus(w);
    return w;
  }
  const { w: aw, h: ah } = areaSize();
  const width = Math.min(opts.width || 480, aw - 16);
  const height = Math.min(opts.height || 360, ah - 16);
  const n = wins.size;
  // 왼쪽 아이콘 줄을 가리지 않도록 100px 오른쪽부터
  const left = Math.max(Math.min(100, aw - width - 8), Math.round((aw - width) / 2 + (n % 5) * 26 - 40), 8);
  const top = Math.max(8, Math.round((ah - height) / 2 + (n % 5) * 22 - 30));

  const el = document.createElement('div');
  el.className = 'win';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', opts.title);
  el.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  el.innerHTML = `
    <div class="win-titlebar">
      <img src="${opts.icon}" alt="">
      <span class="win-title">${esc(opts.title)}</span>
      <div class="win-btns">
        <button type="button" class="win-btn" data-act="min" aria-label="최소화">${ICON.min}</button>
        <button type="button" class="win-btn" data-act="max" aria-label="최대화">${ICON.max}</button>
        <button type="button" class="win-btn" data-act="close" aria-label="닫기">${ICON.close}</button>
      </div>
    </div>
    <div class="win-body"></div>
    <div class="win-resize" aria-hidden="true"></div>`;
  area.appendChild(el);

  const task = document.createElement('button');
  task.type = 'button';
  task.className = 'task';
  task.innerHTML = `<img src="${opts.icon}" alt=""><span>${esc(opts.title)}</span>`;
  taskList.appendChild(task);

  const win = {
    id: opts.id,
    el,
    task,
    title: opts.title,
    body: el.querySelector('.win-body'),
    onClose: opts.onClose,
    close: () => closeWindow(opts.id),
    setTitle: (t) => {
      win.title = t;
      el.querySelector('.win-title').textContent = t;
      task.querySelector('span').textContent = t;
      el.setAttribute('aria-label', t);
      if (el.classList.contains('is-focused')) onFocusChange(t);
    },
  };
  wins.set(opts.id, win);

  if (isMobile()) el.classList.add('is-max');

  el.addEventListener('pointerdown', () => focus(win));
  el.querySelector('[data-act="min"]').addEventListener('click', (e) => { e.stopPropagation(); minimize(win); });
  el.querySelector('[data-act="max"]').addEventListener('click', (e) => { e.stopPropagation(); toggleMax(win); });
  el.querySelector('[data-act="close"]').addEventListener('click', (e) => { e.stopPropagation(); closeWindow(win.id); });
  el.querySelector('.win-titlebar').addEventListener('dblclick', (e) => {
    if (!e.target.closest('.win-btn')) toggleMax(win);
  });
  task.addEventListener('click', () => {
    if (el.classList.contains('is-focused') && !el.classList.contains('is-min')) minimize(win);
    else { restore(win); focus(win); }
  });
  enableDrag(win);
  enableResize(win);

  opts.render(win.body, win);
  sfx.open();
  focus(win);
  return win;
}

export function closeWindow(id) {
  const win = wins.get(id);
  if (!win) return;
  wins.delete(id);
  sfx.close();
  win.el.classList.add('is-closing');
  win.task.remove();
  setTimeout(() => win.el.remove(), 160);
  win.onClose?.();
  const next = [...wins.values()].filter((w) => !w.el.classList.contains('is-min'))
    .sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex))[0];
  if (next) focus(next); else onFocusChange(null);
}

export function closeAll() {
  [...wins.keys()].forEach((id) => {
    const w = wins.get(id);
    wins.delete(id);
    w.el.remove();
    w.task.remove();
    w.onClose?.();
  });
  onFocusChange(null);
}

export function getWindow(id) { return wins.get(id); }

function focus(win) {
  wins.forEach((w) => {
    w.el.classList.toggle('is-focused', w === win);
    w.task.classList.toggle('is-active', w === win);
  });
  win.el.style.zIndex = String(++zTop);
  onFocusChange(win.title);
}

function minimize(win) {
  sfx.minimize();
  win.el.classList.add('is-min');
  win.el.classList.remove('is-focused');
  win.task.classList.add('is-min');
  win.task.classList.remove('is-active');
  onFocusChange(null);
}

function restore(win) {
  win.el.classList.remove('is-min');
  win.task.classList.remove('is-min');
}

function toggleMax(win) {
  if (isMobile()) return;
  win.el.classList.toggle('is-max');
}

// 제목 줄을 잡고 끌어서 옮기기 (마우스, 터치 모두)
function enableDrag(win) {
  const bar = win.el.querySelector('.win-titlebar');
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.win-btn') || win.el.classList.contains('is-max') || e.button > 0) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const ox = win.el.offsetLeft;
    const oy = win.el.offsetTop;
    bar.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const { w, h } = areaSize();
      const nx = Math.min(w - 80, Math.max(80 - win.el.offsetWidth, ox + ev.clientX - startX));
      const ny = Math.min(h - 34, Math.max(0, oy + ev.clientY - startY));
      win.el.style.left = `${nx}px`;
      win.el.style.top = `${ny}px`;
    };
    const up = () => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up);
      bar.removeEventListener('pointercancel', up);
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  });
}

// 오른쪽 아래 모서리를 끌어서 크기 조절
function enableResize(win) {
  const grip = win.el.querySelector('.win-resize');
  grip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const sw = win.el.offsetWidth;
    const sh = win.el.offsetHeight;
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const { w, h } = areaSize();
      win.el.style.width = `${Math.min(w - win.el.offsetLeft, Math.max(260, sw + ev.clientX - sx))}px`;
      win.el.style.height = `${Math.min(h - win.el.offsetTop, Math.max(160, sh + ev.clientY - sy))}px`;
    };
    const up = () => grip.removeEventListener('pointermove', move);
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
  });
}

// 화면 크기가 바뀌면 창이 밖으로 나가지 않게 안쪽으로 당김
export function fitWindows() {
  const { w, h } = areaSize();
  const mobile = isMobile();
  wins.forEach((win) => {
    if (mobile) { win.el.classList.add('is-max'); return; }
    const el = win.el;
    if (el.offsetWidth > w) el.style.width = `${w - 8}px`;
    if (el.offsetHeight > h) el.style.height = `${h - 8}px`;
    if (el.offsetLeft + 80 > w) el.style.left = `${Math.max(0, w - el.offsetWidth)}px`;
    if (el.offsetTop + 34 > h) el.style.top = `${Math.max(0, h - el.offsetHeight)}px`;
  });
}
