// 방 안 클릭/터치 판정과 물건별 상호작용.
import { CONFIG } from './config.js';
import { OBJECT_TALK } from './dialogues.js';
import { sfx } from './sound.js';
import { state } from './state.js';

const talkCount = {};

// 물건별 동작. PHASE 2 에서 트리 전구, 조명, 쿠키 먹기 등이 여기에 추가됩니다.
function makeActions({ room, dialogue }) {
  const talk = (key) => {
    const sets = OBJECT_TALK[key];
    if (!sets) return Promise.resolve();
    const i = talkCount[key] || 0;
    talkCount[key] = i + 1;
    return dialogue.play(sets[i % sets.length]);
  };
  return {
    creator: () => {
      room.creator.wave();
      return talk('creator');
    },
    default: (key) => talk(key),
  };
}

export function setupInteraction({ canvas, layer, label, room, dialogue }) {
  const actions = makeActions({ room, dialogue });
  let hoverId = null;
  let flashId = null;
  let flashTimer = null;

  const toRoom = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - r.left) / r.width) * CONFIG.roomWidth),
      y: Math.floor(((e.clientY - r.top) / r.height) * CONFIG.roomHeight),
    };
  };

  const run = (obj) => {
    if (!obj || dialogue.isOpen) return;
    sfx.select();
    flashId = obj.id;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { flashId = null; }, 350);
    const fn = actions[obj.action] || (() => actions.default(obj.action));
    fn();
  };

  const showLabel = (obj, e) => {
    if (!obj || !obj.name) { label.hidden = true; return; }
    label.textContent = obj.name;
    label.hidden = false;
    const wrap = canvas.parentElement.getBoundingClientRect();
    label.style.left = `${e.clientX - wrap.left}px`;
    label.style.top = `${e.clientY - wrap.top}px`;
  };

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (dialogue.isOpen) {
      hoverId = null; canvas.style.cursor = 'pointer'; label.hidden = true; return;
    }
    const p = toRoom(e);
    const obj = room.pick(p.x, p.y, state);
    hoverId = obj ? obj.id : null;
    canvas.style.cursor = obj ? 'pointer' : 'default';
    showLabel(obj, e);
  });
  canvas.addEventListener('pointerleave', () => { hoverId = null; label.hidden = true; });

  canvas.addEventListener('pointerup', (e) => {
    sfx.unlock();
    if (dialogue.isOpen) { dialogue.advance(); return; }
    const p = toRoom(e);
    // 손가락은 마우스보다 덜 정확하므로 판정을 3픽셀 넓힘
    const obj = room.pick(p.x, p.y, state, e.pointerType === 'mouse' ? 0 : 3);
    run(obj);
  });

  // 키보드 사용자를 위한 보이지 않는 버튼 (Tab 으로 물건 선택, Enter 로 실행)
  const buttons = room.interactives().map((obj) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hit-btn';
    b.setAttribute('aria-label', obj.name || `${CONFIG.creatorName}와 대화하기`);
    b.addEventListener('focus', () => { hoverId = obj.id; });
    b.addEventListener('blur', () => { if (hoverId === obj.id) hoverId = null; });
    b.addEventListener('click', () => run(obj));
    layer.appendChild(b);
    return { b, obj };
  });

  const placeButtons = () => {
    for (const { b, obj } of buttons) {
      const r = room.rectOf(obj);
      b.style.left = `${(r.x / CONFIG.roomWidth) * 100}%`;
      b.style.top = `${(r.y / CONFIG.roomHeight) * 100}%`;
      b.style.width = `${(r.w / CONFIG.roomWidth) * 100}%`;
      b.style.height = `${(r.h / CONFIG.roomHeight) * 100}%`;
      b.tabIndex = dialogue.isOpen ? -1 : 0;
    }
  };

  return {
    get highlightId() { return flashId || (dialogue.isOpen ? null : hoverId); },
    placeButtons,
  };
}
