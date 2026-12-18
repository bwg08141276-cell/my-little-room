// 메모장: 닷지의 메모(읽기 전용) + 내 메모(이 브라우저에만 저장)
import { CREATOR_NOTES } from '../../data/notes.js';
import { save, store } from '../storage.js';
import { confirmBox, esc, fmtDate } from '../ui.js';
import { openWindow } from '../windows.js';

const MAX_NOTES = 30;
const MAX_BODY = 5000;

export function openNotepad(startId) {
  openWindow({
    id: 'notepad',
    title: '메모장',
    icon: 'assets/icons/notepad.svg',
    width: 600,
    height: 420,
    render(body, win) {
      let current = startId || CREATOR_NOTES[0]?.id;
      let timer = null;

      body.innerHTML = `
        <div class="np">
          <aside class="np-side">
            <p class="np-group">닷지의 메모</p>
            <ul class="np-list" data-list="creator"></ul>
            <p class="np-group">내 메모 <small>이 기기에만 저장돼요</small></p>
            <ul class="np-list" data-list="mine"></ul>
            <button type="button" class="btn np-new">+ 새 메모</button>
          </aside>
          <section class="np-main"></section>
        </div>`;
      const side = body.querySelector('.np-side');
      const main = body.querySelector('.np-main');

      const findNote = (id) => {
        const c = CREATOR_NOTES.find((n) => n.id === id);
        if (c) return { ...c, readOnly: true };
        const m = store.myNotes.find((n) => n.id === id);
        return m ? { ...m, readOnly: false } : null;
      };

      const renderList = () => {
        side.querySelector('[data-list="creator"]').innerHTML = CREATOR_NOTES.map((n) =>
          `<li><button type="button" data-id="${esc(n.id)}" class="${n.id === current ? 'is-on' : ''}">${esc(n.title)}</button></li>`).join('');
        side.querySelector('[data-list="mine"]').innerHTML = store.myNotes.length
          ? store.myNotes.map((n) =>
            `<li><button type="button" data-id="${esc(n.id)}" class="${n.id === current ? 'is-on' : ''}">${esc(n.title || '제목 없음')}</button></li>`).join('')
          : '<li class="np-empty">아직 없어요</li>';
        side.querySelector('.np-new').disabled = store.myNotes.length >= MAX_NOTES;
      };

      const renderMain = () => {
        const n = findNote(current);
        if (!n) { main.innerHTML = '<p class="np-placeholder">왼쪽에서 메모를 골라 주세요.</p>'; return; }
        if (n.readOnly) {
          main.innerHTML = `
            <div class="np-head"><strong>${esc(n.title)}</strong><span>${esc(n.date)}</span></div>
            <div class="paper" tabindex="0">${esc(n.body)}</div>`;
          win.setTitle(`${n.title} - 메모장`);
          return;
        }
        main.innerHTML = `
          <div class="np-head">
            <input class="np-title" maxlength="40" placeholder="제목" value="${esc(n.title)}" aria-label="메모 제목">
            <span class="np-saved">${fmtDate(n.updatedAt)} 저장됨</span>
            <button type="button" class="btn btn-danger np-del">지우기</button>
          </div>
          <textarea class="paper" maxlength="${MAX_BODY}" placeholder="여기에 자유롭게 적어 보세요" aria-label="메모 내용">${esc(n.body)}</textarea>`;
        win.setTitle(`${n.title || '제목 없음'} - 메모장`);
        const title = main.querySelector('.np-title');
        const text = main.querySelector('textarea');
        const status = main.querySelector('.np-saved');
        const persist = () => {
          clearTimeout(timer);
          status.textContent = '저장 중…';
          timer = setTimeout(() => {
            const notes = store.myNotes.map((m) => (m.id === n.id
              ? { ...m, title: title.value.trim(), body: text.value, updatedAt: Date.now() } : m));
            save({ myNotes: notes });
            status.textContent = '저장됨';
            renderList();
            win.setTitle(`${title.value.trim() || '제목 없음'} - 메모장`);
          }, 400);
        };
        title.addEventListener('input', persist);
        text.addEventListener('input', persist);
        main.querySelector('.np-del').addEventListener('click', async () => {
          const ok = await confirmBox({ title: '메모 지우기', message: '이 메모를 지울까요? 되돌릴 수 없어요.', ok: '지우기', danger: true });
          if (!ok) return;
          save({ myNotes: store.myNotes.filter((m) => m.id !== n.id) });
          current = CREATOR_NOTES[0]?.id;
          renderList();
          renderMain();
        });
      };

      side.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-id]');
        if (!b) return;
        current = b.dataset.id;
        renderList();
        renderMain();
      });
      side.querySelector('.np-new').addEventListener('click', () => {
        const note = { id: `m${Date.now()}`, title: '', body: '', updatedAt: Date.now() };
        save({ myNotes: [note, ...store.myNotes] });
        current = note.id;
        renderList();
        renderMain();
        main.querySelector('.np-title')?.focus();
      });

      renderList();
      renderMain();
    },
  });
}
