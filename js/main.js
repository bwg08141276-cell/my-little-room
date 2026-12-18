// 시작점: 전원, 창 관리, 바탕화면을 연결해요.
import { initDesktop, setFocusedTitle } from './desktop.js';
import { initPower, shutdown } from './power.js';
import { $ } from './ui.js';
import { fitWindows, initWindows } from './windows.js';

initWindows({ container: $('windows'), tasks: $('tasks'), onFocus: setFocusedTitle });
initDesktop({ onShutdown: () => shutdown(true) });
initPower();
window.addEventListener('resize', fitWindows);
