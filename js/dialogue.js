// 스타듀밸리 스타일 하단 대화창.
//
// 대사 형식 (js/dialogues.js):
//   { face: 'happy', text: '안녕!' }
//   { face: 'normal', text: '뭐 물어볼래?', choices: [ { label: '선택지', next: [ ...대사 ] } ] }
//   face: normal | happy | surprised | sleepy | pout  (creator-portrait.png 의 순서)
import { CONFIG } from './config.js';

const FACES = ['normal', 'happy', 'surprised', 'sleepy', 'pout'];

export class Dialogue {
  constructor(root, { onType, onOpenChange } = {}) {
    this.root = root;
    this.portrait = root.querySelector('.dlg-portrait');
    this.nameEl = root.querySelector('.dlg-name');
    this.textEl = root.querySelector('.dlg-text');
    this.choicesEl = root.querySelector('.dlg-choices');
    this.nextEl = root.querySelector('.dlg-next');
    this.onType = onType;
    this.onOpenChange = onOpenChange;
    this.isOpen = false;
    this.typing = false;
    this.waiting = null;   // 다음 클릭을 기다리는 resolve
    this.timer = null;

    root.addEventListener('click', (e) => {
      if (e.target.closest('.dlg-choice')) return;
      this.advance();
    });
  }

  // 대사 묶음 재생. 끝나면 대화창이 닫힙니다.
  async play(lines, speaker = CONFIG.creatorName) {
    if (this.isOpen) return;
    this.setOpen(true);
    try {
      await this.run(lines, speaker);
    } finally {
      this.setOpen(false);
    }
  }

  async run(lines, speaker) {
    for (const line of lines) {
      if (typeof line.do === 'function') line.do();
      if (!line.text) continue;
      this.show(line, speaker);
      await this.typeOut(line.text);
      if (line.choices?.length) {
        const picked = await this.ask(line.choices);
        if (typeof picked.do === 'function') picked.do();
        if (picked.next) await this.run(picked.next, speaker);
        return;
      }
      await this.waitClick();
    }
  }

  show(line, speaker) {
    const face = Math.max(0, FACES.indexOf(line.face || 'normal'));
    this.portrait.style.setProperty('--face', face);
    this.nameEl.textContent = line.speaker || speaker;
    this.choicesEl.hidden = true;
    this.choicesEl.innerHTML = '';
  }

  typeOut(text) {
    return new Promise((resolve) => {
      this.textEl.textContent = '';
      this.nextEl.hidden = true;
      this.typing = true;
      let i = 0;
      const chars = Array.from(text);
      const step = () => {
        if (!this.typing) return;
        i += 1;
        this.textEl.textContent = chars.slice(0, i).join('');
        const ch = chars[i - 1];
        if (ch && ch.trim() && i % 2 === 1) this.onType?.();
        if (i >= chars.length) {
          this.finishTyping(text);
          resolve();
          return;
        }
        const pause = /[.,!?…~]/.test(ch) ? CONFIG.typeSpeed * 4 : CONFIG.typeSpeed;
        this.timer = setTimeout(step, pause);
      };
      this.skip = () => { clearTimeout(this.timer); this.finishTyping(text); resolve(); };
      this.timer = setTimeout(step, CONFIG.typeSpeed);
    });
  }

  finishTyping(text) {
    this.typing = false;
    this.skip = null;
    this.textEl.textContent = text;
  }

  waitClick() {
    this.nextEl.hidden = false;
    return new Promise((resolve) => { this.waiting = resolve; });
  }

  ask(choices) {
    return new Promise((resolve) => {
      this.choicesEl.hidden = false;
      this.choicesEl.innerHTML = '';
      choices.forEach((c, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dlg-choice';
        b.textContent = c.label;
        b.dataset.key = String(idx + 1);
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          this.choicesEl.hidden = true;
          resolve(c);
        });
        this.choicesEl.appendChild(b);
      });
      this.choicesEl.querySelector('button')?.focus({ preventScroll: true });
    });
  }

  // 화면을 누르거나 Enter/Space 를 눌렀을 때
  advance() {
    if (!this.isOpen) return;
    if (this.typing && this.skip) { this.skip(); return; }
    if (!this.choicesEl.hidden) return; // 선택지는 버튼으로만 고름
    if (this.waiting) {
      const r = this.waiting;
      this.waiting = null;
      this.nextEl.hidden = true;
      r();
    }
  }

  // 키보드: 위/아래로 선택지 이동, 숫자키로 바로 선택
  handleKey(e) {
    if (!this.isOpen) return false;
    const buttons = [...this.choicesEl.querySelectorAll('.dlg-choice')];
    if (!this.choicesEl.hidden && buttons.length) {
      const idx = buttons.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const d = e.key === 'ArrowDown' ? 1 : -1;
        buttons[(idx + d + buttons.length) % buttons.length].focus();
        return true;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= buttons.length) { buttons[n - 1].click(); return true; }
      return false; // Enter 는 포커스된 버튼이 직접 처리
    }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') {
      this.advance();
      return true;
    }
    return false;
  }

  setOpen(open) {
    this.isOpen = open;
    this.root.hidden = !open;
    this.root.classList.toggle('is-open', open);
    if (!open) {
      this.textEl.textContent = '';
      this.choicesEl.innerHTML = '';
      this.waiting = null;
    }
    this.onOpenChange?.(open);
  }
}
