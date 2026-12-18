// 그림의 픽셀 정보(투명한지 아닌지)와 강조 테두리를 만들어 두는 도구.
import { images } from './assets.js';

const alphaCache = new Map();
const outlineCache = new Map();

function pixelData(key) {
  if (!alphaCache.has(key)) {
    const img = images[key];
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    let data = null;
    try {
      data = g.getImageData(0, 0, img.width, img.height).data;
    } catch {
      data = null; // 파일을 직접 열어 보안상 읽을 수 없으면 사각형 판정으로 대신함
    }
    alphaCache.set(key, { data, w: img.width, h: img.height });
  }
  return alphaCache.get(key);
}

// 그림 안의 (x, y) 픽셀이 불투명하면 true. frame 은 가로로 이어 붙인 프레임 번호.
export function isOpaque(key, x, y, frameW, frame = 0) {
  const { data, w, h } = pixelData(key);
  const fw = frameW || w;
  if (x < 0 || y < 0 || x >= fw || y >= h) return false;
  if (!data) return true;
  const px = x + frame * fw;
  return data[(y * w + px) * 4 + 3] > 20;
}

// 마우스를 올렸을 때 그림 둘레에 그릴 1픽셀 테두리 (크기: 프레임 + 2)
export function outlineFor(key, frameW, frame = 0, color = '#fff6d8') {
  const id = `${key}:${frame}:${color}`;
  if (outlineCache.has(id)) return outlineCache.get(id);
  const { w, h } = pixelData(key);
  const fw = frameW || w;
  const c = document.createElement('canvas');
  c.width = fw + 2;
  c.height = h + 2;
  const g = c.getContext('2d');
  g.fillStyle = color;
  for (let y = -1; y <= h; y++) {
    for (let x = -1; x <= fw; x++) {
      if (isOpaque(key, x, y, fw, frame)) continue;
      if (isOpaque(key, x + 1, y, fw, frame) || isOpaque(key, x - 1, y, fw, frame) ||
          isOpaque(key, x, y + 1, fw, frame) || isOpaque(key, x, y - 1, fw, frame)) {
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    }
  }
  outlineCache.set(id, c);
  return c;
}

// 프레임 하나를 그리기. flip=true 면 좌우 반전.
export function drawFrame(ctx, key, frameW, frame, x, y, flip = false) {
  const img = images[key];
  const fw = frameW || img.width;
  if (!flip) {
    ctx.drawImage(img, frame * fw, 0, fw, img.height, x, y, fw, img.height);
    return;
  }
  ctx.save();
  ctx.translate(x + fw, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, frame * fw, 0, fw, img.height, 0, 0, fw, img.height);
  ctx.restore();
}
