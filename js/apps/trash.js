// 휴지통: 지운 척한 파일을 열어 보거나, 되살리거나(바탕화면에 나타남), 비우기
import { TRASH_ITEMS } from '../../data/trash.js';
import { sfx } from '../sound.js';
import { save, store } from '../storage.js';
import { confirmBox, esc } from '../ui.js';
import { openWindow } from '../windows.js';
import { openFile } from './viewer.js';

export const trashItems = () => (store.trashEmptied ? [] : TRASH_ITEMS.filter((t) => !store.restored.includes(t.id)));
export const restoredItems = () => TRASH_ITEMS.filter((t) => store.restored.includes(t.id));

export function openTrash() {
  openWindow({
    id: 'trash',
    title: '휴지통',
    icon: trashItems().length ? 'assets/icons/trash-full.svg' : 'assets/icons/trash-empty.svg',
    width: 520,
    height: 360,
    render(body) {
      let selected = null;
      body.innerHTML = `
        <div class="tr">
          <div class="tr-tools">
            <button type="button" class="btn" data-act="open" disabled>열기</button>
            <button type="button" class="btn" data-act="restore" disabled>되살리기</button>
            <span class="tr-spacer"></span>
            <button type="button" class="btn btn-danger" data-act="empty">휴지통 비우기</button>
          </div>
          <ul class="tr-files"></ul>
          <p class="tr-status"></p>
        </div>`;
      const list = body.querySelector('.tr-files');
      const status = body.querySelector('.tr-status');
      const btn = (a) => body.querySelector(`[data-act="${a}"]`);

      const render = () => {
        const items = trashItems();
        if (!items.find((i) => i.id === selected)) selected = null;
        list.innerHTML = items.length
          ? items.map((t) => `
            <li><button type="button" class="tr-file ${t.id === selected ? 'is-selected' : ''}" data-id="${esc(t.id)}">
              <img src="assets/icons/${t.type === 'image' ? 'file-img' : 'file-txt'}.svg" alt="">
              <span>${esc(t.name)}</span>
            </button></li>`).join('')
          : '<li class="tr-empty">휴지통이 비어 있어요.</li>';
        btn('open').disabled = !selected;
        btn('restore').disabled = !selected;
        btn('empty').disabled = !items.length;
        status.textContent = `항목 ${items.length}개${selected ? ' · 1개 선택됨' : ''}`;
      };

      list.addEventListener('click', (e) => {
        const b = e.target.closest('.tr-file');
        if (!b) return;
        selected = b.dataset.id;
        render();
        list.querySelector(`[data-id="${CSS.escape(selected)}"]`)?.focus();
      });
      list.addEventListener('dblclick', (e) => {
        const b = e.target.closest('.tr-file');
        if (b) openFile(TRASH_ITEMS.find((t) => t.id === b.dataset.id));
      });
      btn('open').addEventListener('click', () => selected && openFile(TRASH_ITEMS.find((t) => t.id === selected)));
      btn('restore').addEventListener('click', () => {
        if (!selected) return;
        save({ restored: [...store.restored, selected] });
        sfx.restore();
        selected = null;
        render();
        status.textContent = '바탕화면으로 되살렸어요!';
      });
      btn('empty').addEventListener('click', async () => {
        const ok = await confirmBox({
          title: '휴지통 비우기',
          message: `항목 ${trashItems().length}개를 완전히 지울까요? 설정에서 '처음 상태로'를 누르기 전까지 되돌릴 수 없어요.`,
          ok: '비우기',
          danger: true,
        });
        if (!ok) return;
        sfx.trash();
        save({ trashEmptied: true });
        render();
      });
      render();
    },
  });
}
