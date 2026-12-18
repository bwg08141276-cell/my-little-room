// 시작점: 그림 불러오기 → 방 만들기 → 화면 크기 맞추기 → 환영 인사
import { loadAssets } from './assets.js';
import { Creator } from './character.js';
import { CONFIG } from './config.js';
import { Dialogue } from './dialogue.js';
import { WELCOME } from './dialogues.js';
import { setupInteraction } from './interaction.js';
import { Room } from './room.js';
import { CREATOR_START, ROOM_OBJECTS } from './room-data.js';
import { sfx } from './sound.js';
import { onStateChange, setState, state } from './state.js';

const $ = (id) => document.getElementById(id);

// ---------- 상단 UI ----------
function renderDate() {
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  let text;
  const xmas = new Date(now.getFullYear(), 11, 25);
  const days = Math.ceil((xmas - new Date(now.getFullYear(), m - 1, d)) / 86400000);
  if (m === 12 && d === 25) text = `${m}.${d} MERRY CHRISTMAS!`;
  else if (days > 0 && days <= 30) text = `${m}.${d} · 크리스마스 D-${days}`;
  else text = `${m}.${d} · HAPPY HOLIDAYS`;
  $('date-chip').textContent = text;
}

function renderStatus() {
  $('light-chip').innerHTML =
    `<img src="assets/icons/${state.lightsOn ? 'bulb-on' : 'bulb-off'}.png" alt="" width="16" height="16">` +
    `<span>조명 ${state.lightsOn ? 'ON' : 'OFF'}</span>` +
    `<img src="assets/icons/${state.treeLightsOn ? 'tree-on' : 'tree-off'}.png" alt="" width="16" height="16">` +
    `<span>트리 ${state.treeLightsOn ? 'ON' : 'OFF'}</span>`;
  const btn = $('sound-btn');
  btn.innerHTML =
    `<img src="assets/icons/${state.soundOn ? 'sound-on' : 'sound-off'}.png" alt="" width="16" height="16">` +
    `<span>사운드 ${state.soundOn ? 'ON' : 'OFF'}</span>`;
  btn.setAttribute('aria-pressed', String(state.soundOn));
}

// ---------- 화면 크기 맞추기 (정수 배율) ----------
function layout() {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const stacked = vw / vh < 1.05; // 세로 화면이면 대화창을 방 아래에 둠
  document.body.classList.toggle('is-stacked', stacked);
  const topbar = document.querySelector('.topbar').offsetHeight;
  const dockH = stacked ? (vw >= 600 ? 220 : 168) : 0;
  // 휴대폰에서는 여백을 줄여 원본 크기(1배)가 딱 들어가게 함
  const availW = vw - (vw < 440 ? 4 : 16);
  const availH = vh - topbar - dockH - 24;
  const raw = Math.min(availW / CONFIG.roomWidth, availH / CONFIG.roomHeight);
  // 1배 이상이면 정수 배율(픽셀이 고르게 보임), 화면이 아주 작으면 그대로 축소
  const scale = raw >= 1 ? Math.floor(raw) : Math.max(raw, 0.5);
  const root = document.documentElement.style;
  root.setProperty('--scale', String(scale));
  root.setProperty('--room-w', `${CONFIG.roomWidth * scale}px`);
  root.setProperty('--room-h', `${CONFIG.roomHeight * scale}px`);
  const pk = stacked ? (vw >= 600 ? 2 : 1.5) : (scale >= 2 ? 2 : 1.5);
  root.setProperty('--pk', String(pk));
}

// ---------- 시작 ----------
async function boot() {
  renderDate();
  renderStatus();
  layout();
  window.addEventListener('resize', layout);

  try {
    await loadAssets((done, total) => {
      $('loading-fill').style.width = `${(done / total) * 100}%`;
      $('loading-text').textContent = `방 문을 여는 중… ${done}/${total}`;
    });
  } catch (err) {
    $('loading-text').innerHTML =
      `${err.message}<br><small>${(err.files || []).join('<br>')}</small><br>` +
      '<button type="button" class="retry" onclick="location.reload()">다시 시도</button>';
    $('loading').classList.add('is-error');
    return;
  }

  const creator = new Creator(CREATOR_START, CONFIG.creatorName);
  const room = new Room($('room'), ROOM_OBJECTS, creator);

  const dialogue = new Dialogue($('dialogue'), {
    onType: () => sfx.type(),
    onOpenChange: (open) => {
      $('room-hint').hidden = open;
      document.body.classList.toggle('is-talking', open);
      ui.placeButtons();
      if (!open) $('room').focus?.({ preventScroll: true });
    },
  });

  const ui = setupInteraction({
    canvas: $('room'),
    layer: $('hit-layer'),
    label: $('hover-label'),
    room,
    dialogue,
  });
  ui.placeButtons();

  // 사운드 ON/OFF
  $('sound-btn').addEventListener('click', () => {
    setState({ soundOn: !state.soundOn });
    sfx.toggle();
  });
  onStateChange(renderStatus);

  // 키보드: 대화 넘기기 / 선택지 고르기
  window.addEventListener('keydown', (e) => {
    if (dialogue.handleKey(e)) e.preventDefault();
  });
  document.addEventListener('click', (e) => {
    if (e.target.classList?.contains('dlg-choice')) sfx.choose();
  });

  // 게임 루프
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(100, now - last);
    last = now;
    room.update(dt);
    room.render(state, ui.highlightId);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  $('loading').classList.add('is-done');
  setTimeout(() => $('loading').remove(), 500);

  // 환영 인사 (처음 온 사람과 다시 온 사람이 다름)
  setTimeout(() => {
    creator.wave();
    if (state.visited) {
      dialogue.play([
        { face: 'happy', text: '또 왔네! 반가워.' },
        { face: 'normal', text: '편하게 둘러보다 가.' },
      ]);
    } else {
      setState({ visited: true });
      dialogue.play(WELCOME);
    }
  }, 600);
}

boot();
