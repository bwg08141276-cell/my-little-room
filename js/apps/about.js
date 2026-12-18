// 이 컴퓨터에 관하여
import { CONFIG } from '../config.js';
import { store } from '../storage.js';
import { esc } from '../ui.js';
import { openWindow } from '../windows.js';

export function openAbout() {
  openWindow({
    id: 'about',
    title: '이 컴퓨터에 관하여',
    icon: 'assets/icons/about.svg',
    width: 380,
    height: 340,
    render(body) {
      body.innerHTML = `
        <div class="ab">
          <img src="assets/icons/logo.svg" alt="">
          <p class="ab-name">${esc(CONFIG.osName)}</p>
          <p class="ab-ed">${esc(CONFIG.osEdition)}</p>
          <dl>
            <dt>주인</dt><dd>${esc(CONFIG.creatorName)}</dd>
            <dt>버전</dt><dd>${esc(CONFIG.version)}</dd>
            <dt>메모리</dt><dd>몽글몽글 512MB</dd>
            <dt>방문</dt><dd>이 기기에서 ${store.visits}번째</dd>
          </dl>
        </div>`;
    },
  });
}
