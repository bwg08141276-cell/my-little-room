// 전원: 꺼짐 → 부팅 → 로그인 → 바탕화면, 그리고 시스템 종료
import { sfx } from './sound.js';
import { save, store } from './storage.js';
import { $, confirmBox } from './ui.js';
import { closeAll } from './windows.js';

let state = 'off'; // off | booting | login | desktop | stopping
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function show(id) {
  ['off-screen', 'boot-screen', 'login-screen', 'desktop'].forEach((x) => { $(x).hidden = x !== id; });
}

// 켜자마자 나오는 검은 글자 화면 (옛날 컴퓨터 자가 점검)
const POST_LINES = [
  'MONGLE BIOS v2.02  (C) 2002 My Little Room Inc.',
  '',
  'CPU : Puffy Cloud 800MHz',
  'Memory Test : 262144K OK',
  '',
  'Detecting Primary Master ... MONGLE HDD 20GB',
  'Detecting Primary Slave  ... CD-ROM',
  'Detecting Mouse ......... OK',
  'Detecting Messenger ..... Puffy Buddy',
  '',
  'Starting MY LITTLE ROOM ...',
];
async function postScreen() {
  const pre = $('boot-post');
  pre.textContent = '';
  pre.hidden = false;
  for (const line of POST_LINES) {
    pre.textContent += line + '\n';
    await wait(line ? 130 : 60);
  }
  await wait(400);
  pre.hidden = true;
}

async function powerOn() {
  if (state !== 'off') return;
  state = 'booting';
  sfx.unlock();
  sfx.power();
  document.body.classList.add('is-on');
  const screen = $('screen');
  screen.classList.add('turning-on');
  show('boot-screen');
  // 같은 방문 중에 다시 켜면 부팅을 짧게
  const quick = sessionStorage.getItem('mlr-booted') === '1';
  if (!quick) await postScreen();
  const msgs = ['구름 모으는 중…', '반짝이 채우는 중…', '거의 다 됐어요!'];
  for (const m of quick ? msgs.slice(2) : msgs) {
    $('boot-msg').textContent = m;
    await wait(quick ? 500 : 900);
  }
  screen.classList.remove('turning-on');
  sfx.boot();
  sessionStorage.setItem('mlr-booted', '1');
  state = 'login';
  show('login-screen');
  $('login-guest').focus({ preventScroll: true });
}

async function login() {
  if (state !== 'login') return;
  state = 'entering';
  $('login-welcome').hidden = false;
  sfx.login();
  await wait(800);
  $('login-welcome').hidden = true;
  save({ visits: store.visits + 1 });
  state = 'desktop';
  show('desktop');
}

export async function shutdown(ask = true) {
  if (state !== 'desktop') return;
  if (ask) {
    const ok = await confirmBox({ title: '시스템 종료', message: '컴퓨터를 끌까요? 열린 창이 모두 닫혀요.', ok: '끄기' });
    if (!ok) return;
  }
  state = 'stopping';
  closeAll();
  sfx.shutdown();
  const screen = $('screen');
  screen.classList.add('turning-off');
  await wait(520);
  screen.classList.remove('turning-off');
  document.body.classList.remove('is-on');
  show('off-screen');
  state = 'off';
}

export function initPower() {
  $('power-btn').addEventListener('click', () => (state === 'off' ? powerOn() : shutdown(true)));
  $('big-power').addEventListener('click', powerOn);
  $('login-guest').addEventListener('click', login);
}
