// Puffy Buddy: 2000년대 메신저 느낌. 로그인 → 친구 목록 → 접속 알림 → 캐릭터 대화방 구경
import { CREATOR, GROUPS, findBuddy } from '../../data/buddies.js';
import { CHAT_ROOMS } from '../../data/chats.js';
import { sfx } from '../sound.js';
import { save, store } from '../storage.js';
import { $, esc } from '../ui.js';
import { openWindow } from '../windows.js';

const ICON = 'assets/icons/buddy.svg';
const STATUS = {
  online: '온라인',
  away: '자리 비움',
  busy: '다른 용무 중',
  offline: '오프라인',
};
let loggedIn = false; // 이번 방문 동안만 로그인 유지

const plainName = (b) => b.name.replace(/^\(예시\)\s*/, '');

export function avatar(b, size = 36) {
  const dot = `<i class="pb-dot is-${esc(b.status)}" title="${esc(STATUS[b.status] || '')}"></i>`;
  const face = b.avatar
    ? `<img src="${esc(b.avatar)}" alt="">`
    : `<span style="--c:${esc(b.color || '#7fd6bd')}">${esc(Array.from(plainName(b))[0] || '?')}</span>`;
  return `<span class="pb-av" style="--s:${size}px">${face}${dot}</span>`;
}

// ---------- 오른쪽 아래 접속 알림 ----------
function toast(b, text) {
  const box = $('toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'pb-toast';
  t.innerHTML = `<p class="pb-toast-head"><img src="${ICON}" alt="">Puffy Buddy</p>
    <div class="pb-toast-body">${avatar(b, 34)}<p><b>${esc(b.nick)}</b><br>${esc(text)}</p></div>`;
  box.appendChild(t);
  sfx.ding();
  setTimeout(() => t.classList.add('is-out'), 3200);
  setTimeout(() => t.remove(), 3700);
}

function announceLogins() {
  const online = [CREATOR, ...GROUPS.flatMap((g) => g.buddies)].filter((b) => b.status !== 'offline');
  online.forEach((b, i) => setTimeout(() => {
    if (loggedIn) toast(b, '님이 로그인했습니다.');
  }, 900 + i * 1400));
}

// ---------- 메인 창 (로그인 / 친구 목록) ----------
export function openMessenger() {
  openWindow({
    id: 'buddy',
    title: 'Puffy Buddy',
    icon: ICON,
    width: 320,
    height: 520,
    render(body, win) {
      body.classList.add('pb');
      const draw = () => (loggedIn ? drawList(body, win, draw) : drawLogin(body, win, draw));
      draw();
    },
  });
}

function drawLogin(body, win, redraw) {
  win.setTitle('Puffy Buddy - 로그인');
  body.innerHTML = `
    <form class="pb-login">
      <img class="pb-logo" src="${ICON}" alt="">
      <p class="pb-brand">Puffy Buddy</p>
      <p class="pb-tag">몽글몽글 친구들과 이야기해요</p>
      <label>대화명
        <input name="nick" maxlength="20" placeholder="손님" value="${esc(store.buddyNick)}" autocomplete="off">
      </label>
      <label>접속 상태
        <select name="status">
          ${['online', 'away', 'busy'].map((s) => `<option value="${s}" ${store.buddyStatus === s ? 'selected' : ''}>${STATUS[s]}</option>`).join('')}
        </select>
      </label>
      <button class="btn btn-primary" type="submit">로그인</button>
      <p class="pb-note">손님 대화명은 이 기기에만 기억돼요.</p>
    </form>`;
  body.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    save({ buddyNick: f.nick.value.trim(), buddyStatus: f.status.value });
    loggedIn = true;
    sfx.login();
    redraw();
    announceLogins();
  });
}

function drawList(body, win, redraw) {
  win.setTitle('Puffy Buddy');
  const me = { name: store.buddyNick || '손님', nick: store.buddyNick || '손님', status: store.buddyStatus, color: '#7fd6bd' };
  const groups = [{ name: '♡ 이 컴퓨터 주인', buddies: [CREATOR] }, ...GROUPS];
  const count = (bs) => `${bs.filter((b) => b.status !== 'offline').length}/${bs.length}`;
  body.innerHTML = `
    <div class="pb-me">
      ${avatar(me, 42)}
      <div class="pb-me-text">
        <b>${esc(me.nick)}</b>
        <select class="pb-status" aria-label="내 접속 상태">
          ${['online', 'away', 'busy'].map((s) => `<option value="${s}" ${me.status === s ? 'selected' : ''}>${STATUS[s]}</option>`).join('')}
        </select>
      </div>
      <button type="button" class="btn pb-logout">로그아웃</button>
    </div>
    <div class="pb-tabs" role="tablist">
      <button type="button" role="tab" class="pb-tab is-on" data-tab="friends" aria-selected="true">친구</button>
      <button type="button" role="tab" class="pb-tab" data-tab="rooms" aria-selected="false">대화방 <small>${CHAT_ROOMS.length}</small></button>
    </div>
    <div class="pb-pane" data-pane="friends">
      ${groups.map((g, gi) => `
        <details class="pb-group" open>
          <summary>${esc(g.name)} <small>(${count(g.buddies)})</small></summary>
          <ul>${g.buddies.map((b) => `
            <li><button type="button" class="pb-row ${b.status === 'offline' ? 'is-off' : ''}" data-buddy="${esc(b.id)}" data-g="${gi}">
              ${avatar(b)}
              <span class="pb-row-text"><b>${esc(b.nick)}</b><small>${esc(b.mood)}</small></span>
            </button></li>`).join('')}</ul>
        </details>`).join('')}
    </div>
    <div class="pb-pane" data-pane="rooms" hidden>
      <ul>${CHAT_ROOMS.map((r) => {
        const last = r.messages[r.messages.length - 1];
        return `<li><button type="button" class="pb-room" data-room="${esc(r.id)}">
          <span class="pb-room-avs">${r.members.slice(0, 3).map((id) => avatar(findBuddy(id), 26)).join('')}</span>
          <span class="pb-row-text"><b>${esc(r.title)}</b><small>${esc(findBuddy(last.from)?.nick)}: ${esc(last.text)}</small></span>
        </button></li>`;
      }).join('')}</ul>
      <p class="pb-hint">대화방은 구경만 할 수 있어요.</p>
    </div>
    <p class="pb-foot">두 번 누르면 프로필이 열려요</p>`;

  body.querySelector('.pb-status').addEventListener('change', (e) => save({ buddyStatus: e.target.value }));
  body.querySelector('.pb-logout').addEventListener('click', () => { loggedIn = false; sfx.close(); redraw(); });
  body.querySelectorAll('.pb-tab').forEach((t) => t.addEventListener('click', () => {
    body.querySelectorAll('.pb-tab').forEach((x) => {
      x.classList.toggle('is-on', x === t);
      x.setAttribute('aria-selected', String(x === t));
    });
    body.querySelectorAll('.pb-pane').forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
    sfx.click();
  }));
  // 친구: 한 번 누르면 선택, 두 번(또는 손가락으로 한 번) 누르면 프로필
  let lastPointer = 'mouse';
  body.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; });
  body.querySelectorAll('.pb-row').forEach((row) => {
    row.addEventListener('click', (e) => {
      body.querySelectorAll('.pb-row').forEach((x) => x.classList.toggle('is-selected', x === row));
      if (e.detail === 0 || lastPointer !== 'mouse') openProfile(row.dataset.buddy);
    });
    row.addEventListener('dblclick', () => openProfile(row.dataset.buddy));
  });
  body.querySelectorAll('.pb-room').forEach((b) => b.addEventListener('click', () => openChat(b.dataset.room)));
}

// ---------- 친구 프로필 ----------
function openProfile(id) {
  const b = findBuddy(id);
  if (!b) return;
  const rooms = CHAT_ROOMS.filter((r) => r.members.includes(id));
  openWindow({
    id: `profile-${id}`,
    title: `${plainName(b)}님의 프로필`,
    icon: ICON,
    width: 300,
    height: 380,
    render(body) {
      body.innerHTML = `
        <div class="pb-profile">
          ${avatar(b, 96)}
          <p class="pb-p-nick" style="color:${esc(b.color)}">${esc(b.nick)}</p>
          <p class="pb-p-name">${esc(b.name)} · ${esc(STATUS[b.status])}</p>
          ${b.mood ? `<p class="pb-p-mood">“${esc(b.mood)}”</p>` : ""}
          ${rooms.length ? `<p class="pb-p-label">참여 중인 대화방</p>
            <div class="pb-p-rooms">${rooms.map((r) => `<button type="button" class="btn" data-room="${esc(r.id)}">${esc(r.title)}</button>`).join('')}</div>` : ''}
          ${b.id === CREATOR.id ? '<p class="pb-p-label">쪽지 보내기는 질문함이 연결되면 열려요.</p>' : ''}
        </div>`;
      body.querySelectorAll('[data-room]').forEach((btn) => btn.addEventListener('click', () => openChat(btn.dataset.room)));
    },
  });
}

// ---------- 캐릭터 대화방 (구경 전용) ----------
function openChat(roomId) {
  const room = CHAT_ROOMS.find((r) => r.id === roomId);
  if (!room) return;
  openWindow({
    id: `chat-${room.id}`,
    title: room.title,
    icon: ICON,
    width: 440,
    height: 460,
    render(body) {
      body.innerHTML = `
        <div class="pb-chat">
          <div class="pb-chat-members">${room.members.map((id) => {
            const m = findBuddy(id);
            return `<span>${avatar(m, 28)}<small>${esc(plainName(m))}</small></span>`;
          }).join('')}</div>
          <ol class="pb-log" aria-live="polite"></ol>
          <p class="pb-typing" aria-live="polite"></p>
          <div class="pb-chat-foot">
            <input disabled placeholder="구경 중이에요 · 대화에 참여할 수는 없어요" aria-label="입력 불가">
            <button type="button" class="btn pb-replay">다시 보기</button>
          </div>
        </div>`;
      const log = body.querySelector('.pb-log');
      const typing = body.querySelector('.pb-typing');
      let token = 0;

      const line = (m) => {
        const b = findBuddy(m.from);
        const li = document.createElement('li');
        li.innerHTML = `<p class="pb-who" style="color:${esc(b?.color)}">${esc(b?.nick)} 님의 말 :</p>
          <p class="pb-say">${esc(m.text)}</p><time>${esc(m.time)}</time>`;
        log.appendChild(li);
        log.scrollTop = log.scrollHeight;
      };

      const play = async (animate) => {
        const my = ++token;
        log.innerHTML = '';
        typing.textContent = '';
        if (!animate) { room.messages.forEach(line); return; }
        for (const m of room.messages) {
          const b = findBuddy(m.from);
          typing.textContent = `${b?.nick} 님이 메시지를 입력하고 있습니다…`;
          await new Promise((r) => setTimeout(r, Math.min(2200, 600 + m.text.length * 45)));
          if (my !== token || !body.isConnected) return;
          typing.textContent = '';
          line(m);
          sfx.click();
          await new Promise((r) => setTimeout(r, 250));
        }
        if (!store.seenRooms.includes(room.id)) save({ seenRooms: [...store.seenRooms, room.id] });
      };

      body.querySelector('.pb-replay').addEventListener('click', () => play(true));
      play(!store.seenRooms.includes(room.id));
    },
  });
}
