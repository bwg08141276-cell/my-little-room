// 작은 공용 도구: 확인 창, 글자 안전 처리, 날짜 표시
import { sfx } from './sound.js';

export const $ = (id) => document.getElementById(id);

// 다른 사람이 쓴 글을 화면에 넣을 때 태그로 해석되지 않게 바꿈
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export function fmtTime(d = new Date()) {
  const h = d.getHours();
  const ampm = h < 12 ? '오전' : '오후';
  return `${ampm} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 바탕화면 안에 뜨는 확인 창. 결과: true(확인) / false(취소)
export function confirmBox({ title, message, ok = '확인', cancel = '취소', danger = false }) {
  const layer = $('modal-layer');
  sfx.ding();
  return new Promise((resolve) => {
    layer.innerHTML = `
      <div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-t">
        <p class="modal-title" id="modal-t">${esc(title)}</p>
        <p>${esc(message)}</p>
        <div class="modal-actions">
          ${cancel ? `<button type="button" class="btn" data-r="0">${esc(cancel)}</button>` : ''}
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-r="1">${esc(ok)}</button>
        </div>
      </div>`;
    layer.hidden = false;
    const finish = (v) => {
      layer.hidden = true;
      layer.innerHTML = '';
      document.removeEventListener('keydown', onKey, true);
      resolve(v);
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); finish(false); } };
    document.addEventListener('keydown', onKey, true);
    layer.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => finish(b.dataset.r === '1')));
    layer.querySelector('[data-r="1"]').focus();
  });
}

export const isMobile = () => matchMedia('(max-width: 760px), (max-height: 520px)').matches;
