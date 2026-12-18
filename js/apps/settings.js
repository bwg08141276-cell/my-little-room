// 설정: 바탕화면 그림, 소리, 볼륨, 처음 상태로 되돌리기
import { WALLPAPERS } from '../config.js';
import { sfx } from '../sound.js';
import { resetAll, save, store } from '../storage.js';
import { confirmBox, esc } from '../ui.js';
import { closeAll, openWindow } from '../windows.js';

export function openSettings() {
  openWindow({
    id: 'settings',
    title: '설정',
    icon: 'assets/icons/settings.svg',
    width: 500,
    height: 440,
    render(body) {
      body.innerHTML = `
        <div class="st">
          <fieldset class="st-box">
            <legend>바탕화면</legend>
            <div class="st-walls">
              ${WALLPAPERS.map((w) => `
                <label class="st-wall">
                  <input type="radio" name="wallpaper" value="${esc(w.id)}" ${store.wallpaper === w.id ? 'checked' : ''}>
                  <img src="assets/wallpapers/${esc(w.id)}.jpg" alt="">
                  <span>${esc(w.name)}</span>
                </label>`).join('')}
            </div>
          </fieldset>
          <fieldset class="st-box">
            <legend>소리</legend>
            <label class="st-row"><input type="checkbox" id="st-sound" ${store.soundOn ? 'checked' : ''}> 효과음 켜기</label>
            <label class="st-row">볼륨 <input type="range" id="st-volume" min="0" max="1" step="0.05" value="${store.volume}"></label>
          </fieldset>
          <fieldset class="st-box">
            <legend>초기화</legend>
            <p class="st-help">내 메모, 휴지통, 바탕화면 설정을 처음 상태로 되돌려요.</p>
            <button type="button" class="btn btn-danger" id="st-reset">처음 상태로</button>
          </fieldset>
        </div>`;
      body.querySelectorAll('input[name="wallpaper"]').forEach((r) => r.addEventListener('change', () => {
        save({ wallpaper: r.value });
        sfx.click();
      }));
      body.querySelector('#st-sound').addEventListener('change', (e) => {
        save({ soundOn: e.target.checked });
        sfx.ding();
      });
      const vol = body.querySelector('#st-volume');
      vol.addEventListener('input', () => save({ volume: Number(vol.value) }));
      vol.addEventListener('change', () => sfx.ding());
      body.querySelector('#st-reset').addEventListener('click', async () => {
        const ok = await confirmBox({ title: '처음 상태로', message: '내 메모와 휴지통이 모두 처음으로 돌아가요. 계속할까요?', ok: '되돌리기', danger: true });
        if (!ok) return;
        closeAll();
        resetAll();
      });
    },
  });
}
