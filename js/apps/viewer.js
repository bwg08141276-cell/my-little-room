// 파일 보기 창 (휴지통에서 되살린 글이나 그림)
import { esc } from '../ui.js';
import { openWindow } from '../windows.js';

export function openFile(item) {
  openWindow({
    id: `file-${item.id}`,
    title: item.name,
    icon: item.type === 'image' ? 'assets/icons/file-img.svg' : 'assets/icons/file-txt.svg',
    width: item.type === 'image' ? 520 : 440,
    height: item.type === 'image' ? 420 : 340,
    render(body) {
      body.innerHTML = item.type === 'image'
        ? `<div class="viewer-img"><img src="${esc(item.src)}" alt="${esc(item.name)}"></div>`
        : `<div class="paper paper-full" tabindex="0">${esc(item.body)}</div>`;
    },
  });
}
