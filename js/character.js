// 크리에이터 캐릭터 (32×48 스프라이트).
// creator.png 프레임 순서: 0~2 정면(대기, 걸음1, 걸음2) / 3~5 후면 / 6~8 오른쪽 / 9~10 손 흔들기
// 왼쪽을 볼 때는 오른쪽 프레임을 좌우 반전해서 씁니다.
import { drawFrame, isOpaque, outlineFor } from './sprites.js';

const FRAME_W = 32;
const FRAME_H = 48;
const DIR_BASE = { down: 0, up: 3, right: 6, left: 6 };
const WALK_CYCLE = [1, 0, 2, 0];

export class Creator {
  constructor(start, name = '') {
    this.x = start.x;          // 발끝 가운데
    this.y = start.y;
    this.dir = 'down';
    this.moving = false;
    this.walkTime = 0;
    this.waveTime = 0;
    this.id = 'creator';
    this.name = name;
    this.action = 'creator';
  }

  get left() { return Math.round(this.x - FRAME_W / 2); }
  get top() { return Math.round(this.y - FRAME_H + 2); }
  get baseY() { return this.y; }

  face(dir) { this.dir = dir; }

  // 클릭 반응 / 인사: 잠깐 손을 흔듦
  wave(ms = 1400) {
    this.dir = 'down';
    this.waveTime = ms;
  }

  update(dt) {
    if (this.waveTime > 0) this.waveTime = Math.max(0, this.waveTime - dt);
    this.walkTime = this.moving ? this.walkTime + dt : 0;
  }

  currentFrame() {
    if (this.waveTime > 0) return 9 + (Math.floor(this.waveTime / 220) % 2);
    const base = DIR_BASE[this.dir];
    if (!this.moving) return base;
    return base + WALK_CYCLE[Math.floor(this.walkTime / 140) % 4];
  }

  draw(ctx, highlighted) {
    const frame = this.currentFrame();
    const flip = this.dir === 'left' && this.waveTime <= 0;
    // 발밑 그림자
    ctx.fillStyle = 'rgba(43, 29, 39, 0.28)';
    ctx.fillRect(this.left + 8, this.y - 1, 16, 3);
    ctx.fillRect(this.left + 6, this.y, 20, 1);
    if (highlighted) {
      const o = outlineFor('creator', FRAME_W, frame);
      if (flip) {
        ctx.save();
        ctx.translate(this.left - 1 + o.width, this.top - 1);
        ctx.scale(-1, 1);
        ctx.drawImage(o, 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(o, this.left - 1, this.top - 1);
      }
    }
    drawFrame(ctx, 'creator', FRAME_W, frame, this.left, this.top, flip);
  }

  hitTest(px, py, pad = 0) {
    const frame = this.currentFrame();
    const flip = this.dir === 'left' && this.waveTime <= 0;
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        let lx = px + dx - this.left;
        const ly = py + dy - this.top;
        if (flip) lx = FRAME_W - 1 - lx;
        if (isOpaque('creator', lx, ly, FRAME_W, frame)) return true;
      }
    }
    return false;
  }

  // 키보드 포커스용 사각형
  rect() { return { x: this.left + 4, y: this.top + 2, w: 24, h: 46 }; }
}
