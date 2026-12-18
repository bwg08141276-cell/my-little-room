// 방 그리기: 배경 → 바닥 장식 → 벽 장식 → 가구와 캐릭터(앞뒤 순서대로)
import { images } from './assets.js';
import { CONFIG } from './config.js';
import { drawFrame, isOpaque, outlineFor } from './sprites.js';

export class Room {
  constructor(canvas, objects, creator) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CONFIG.roomWidth;
    canvas.height = CONFIG.roomHeight;
    this.ctx.imageSmoothingEnabled = false;
    this.objects = objects;
    this.creator = creator;
    this.time = 0;
  }

  size(obj) {
    const img = images[obj.image];
    return { w: obj.frameW || img.width, h: img.height };
  }

  frameOf(obj, state) {
    return obj.frame ? obj.frame(state) : 0;
  }

  baseOf(obj) {
    return obj.baseY ?? obj.y + this.size(obj).h;
  }

  rectOf(obj) {
    if (obj === this.creator) return this.creator.rect();
    const { w, h } = this.size(obj);
    return { x: obj.x, y: obj.y, w, h };
  }

  // 그리는 순서대로 정렬 (뒤 → 앞)
  drawList() {
    const floor = this.objects.filter((o) => o.layer === 'floor');
    const wall = this.objects.filter((o) => o.layer === 'wall');
    const standing = [...this.objects.filter((o) => o.layer === 'object'), this.creator];
    standing.sort((a, b) => (a === this.creator ? a.baseY : this.baseOf(a)) - (b === this.creator ? b.baseY : this.baseOf(b)));
    return [...floor, ...wall, ...standing];
  }

  update(dt) {
    this.time += dt;
    this.creator.update(dt);
  }

  render(state, hoverId) {
    const g = this.ctx;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.drawImage(images.room, 0, 0);
    for (const obj of this.drawList()) {
      const hover = hoverId && obj.id === hoverId;
      if (obj === this.creator) {
        this.creator.draw(g, hover);
        continue;
      }
      const frame = this.frameOf(obj, state);
      if (hover) g.drawImage(outlineFor(obj.image, obj.frameW, frame), obj.x - 1, obj.y - 1);
      drawFrame(g, obj.image, obj.frameW, frame, obj.x, obj.y);
      if (obj.overlay && obj.overlay.visible(state)) {
        const f = Math.floor(this.time / 600) % 2;
        drawFrame(g, obj.overlay.image, obj.overlay.frameW, f, obj.x, obj.y);
      }
    }
  }

  // (x, y) 위치에서 맨 앞에 있는 클릭 가능한 물건. 투명한 부분은 통과합니다.
  pick(x, y, state, pad = 0) {
    const list = this.drawList().reverse();
    for (const obj of list) {
      if (!obj.action) continue;
      if (obj === this.creator) {
        if (this.creator.hitTest(x, y, pad)) return obj;
        continue;
      }
      const p = (obj.hitPad || 0) + pad;
      const { w, h } = this.size(obj);
      if (x < obj.x - p || y < obj.y - p || x >= obj.x + w + p || y >= obj.y + h + p) continue;
      const frame = this.frameOf(obj, state);
      if (obj.hitPad && x >= obj.x - obj.hitPad && y >= obj.y - obj.hitPad &&
          x < obj.x + w + obj.hitPad && y < obj.y + h + obj.hitPad) return obj;
      for (let dy = -pad; dy <= pad; dy++) {
        for (let dx = -pad; dx <= pad; dx++) {
          if (isOpaque(obj.image, x + dx - obj.x, y + dy - obj.y, obj.frameW, frame)) return obj;
        }
      }
    }
    return null;
  }

  interactives() {
    return [...this.objects.filter((o) => o.action), this.creator];
  }
}
