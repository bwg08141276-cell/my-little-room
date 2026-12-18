// 바탕화면: 아이콘, 메뉴 줄, 시작 메뉴, 시계, 바탕화면 그림
import { openAbout } from './apps/about.js';
import { openMessenger } from './apps/messenger.js';
import { openNotepad } from './apps/notepad.js';
import { openSettings } from './apps/settings.js';
import { openTrash, restoredItems, trashItems } from './apps/trash.js';
import { openFile } from './apps/viewer.js';
import { sfx } from './sound.js';
import { onChange, save, store } from './storage.js';
import { $, esc, fmtTime } from './ui.js';

// 바탕화면 프로그램 목록. 다음 단계에서 받은 편지함, 사진첩, 내 작품 폴더가 여기에 추가돼요.
const APPS = [
  { id: 'buddy', label: 'Puffy Buddy', icon: () => 'assets/icons/buddy.svg', open: () => openMessenger() },
  { id: 'notepad', label: '메모장', icon: () => 'assets/icons/notepad.svg', open: () => openNotepad() },
  { id: 'trash', label: '휴지통', icon: () => (trashItems().length ? 'assets/icons/trash-full.svg' : 'assets/icons/trash-empty.svg'), open: () => openTrash() },
  { id: 'settings', label: '설정', icon: () => 'assets/icons/settings.svg', open: () => openSettings() },
];

const SOUND_ON = '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const SOUND_OFF = '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

let lastPointer = 'mouse';
let commands = {};

function desktopItems() {
  return [
    ...APPS.map((a) => ({ id: a.id, label: a.label, icon: a.icon(), open: a.open })),
    ...restoredItems().map((f) => ({
      id: `file-${f.id}`,
      label: f.name,
      icon: f.type === 'image' ? 'assets/icons/file-img.svg' : 'assets/icons/file-txt.svg',
      open: () => openFile(f),
    })),
  ];
}

function renderIcons() {
  const ul = $('desktop-icons');
  const selected = ul.querySelector('.is-selected')?.dataset.id;
  const items = desktopItems();
  ul.innerHTML = items.map((it) => `
    <li><button type="button" class="icon ${it.id === selected ? 'is-selected' : ''}" data-id="${esc(it.id)}">
      <img src="${esc(it.icon)}" alt=""><span>${esc(it.label)}</span>
    </button></li>`).join('');
  ul.onclick = (e) => {
    const b = e.target.closest('.icon');
    if (!b) return;
    ul.querySelectorAll('.icon').forEach((x) => x.classList.toggle('is-selected', x === b));
    // 마우스는 두 번 클릭, 손가락·키보드는 한 번에 열기
    if (e.detail === 0 || lastPointer !== 'mouse') openItem(b, items);
    else sfx.click();
  };
  ul.ondblclick = (e) => {
    const b = e.target.closest('.icon');
    if (b && lastPointer === 'mouse') openItem(b, items);
  };
  const startApps = $('start-apps');
  startApps.innerHTML = APPS.map((a) =>
    `<button type="button" role="menuitem" data-app="${a.id}"><img src="${a.icon()}" alt="">${esc(a.label)}</button>`).join('');
}

function openItem(btn, items) {
  const it = items.find((x) => x.id === btn.dataset.id);
  if (!it) return;
  btn.classList.remove('is-opening');
  void btn.offsetWidth;
  btn.classList.add('is-opening');
  it.open();
}

function applyWallpaper() {
  $('desktop').style.backgroundImage = `url("assets/wallpapers/${store.wallpaper}.jpg")`;
}

function renderSound() {
  const b = $('menu-sound');
  b.innerHTML = `${store.soundOn ? SOUND_ON : SOUND_OFF}<span>${store.soundOn ? '소리 켜짐' : '소리 꺼짐'}</span>`;
  b.setAttribute('aria-pressed', String(store.soundOn));
}

function tickClock() {
  const d = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  $('menu-date').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
  $('tray-clock').textContent = fmtTime(d);
}

// 펼침 메뉴 열고 닫기
function menu(btnId, menuId) {
  const btn = $(btnId);
  const m = $(menuId);
  const close = () => { m.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = m.hidden;
    closeMenus();
    if (willOpen) {
      m.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      sfx.click();
      m.querySelector('button')?.focus({ preventScroll: true });
    }
  });
  m.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    close();
    if (b.dataset.app) APPS.find((a) => a.id === b.dataset.app)?.open();
    if (b.dataset.cmd) commands[b.dataset.cmd]?.();
  });
  return close;
}

const closers = [];
function closeMenus() { closers.forEach((c) => c()); }

export function setFocusedTitle(title) {
  $('menu-app').textContent = title || '바탕화면';
}

export function initDesktop({ onShutdown }) {
  commands = {
    about: openAbout,
    settings: openSettings,
    shutdown: onShutdown,
  };
  document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; }, true);
  closers.push(menu('menu-logo', 'logo-menu'), menu('start-btn', 'start-menu'));
  document.addEventListener('click', closeMenus);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenus(); });
  $('desk-area').addEventListener('click', (e) => {
    if (!e.target.closest('.icon') && !e.target.closest('.win')) {
      $('desktop-icons').querySelectorAll('.is-selected').forEach((x) => x.classList.remove('is-selected'));
    }
  });
  $('menu-sound').addEventListener('click', () => {
    save({ soundOn: !store.soundOn });
    sfx.ding();
  });

  onChange(() => { renderIcons(); applyWallpaper(); renderSound(); });
  renderIcons();
  applyWallpaper();
  renderSound();
  tickClock();
  setInterval(tickClock, 10000);
}
