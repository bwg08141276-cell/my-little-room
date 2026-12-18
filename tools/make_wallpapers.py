"""바탕화면 그림 3장 생성기 (임시 그림).

실행: python3 tools/make_wallpapers.py
결과: assets/wallpapers/*.jpg (1600×1000)
직접 만든 그림으로 바꿀 때는 같은 이름, 같은 크기로 덮어쓰면 됩니다.
"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1600, 1000
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'wallpapers')
os.makedirs(OUT, exist_ok=True)


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def vgrad(stops, h=H, w=W):
    """세로 그라데이션. stops = [(0~1 위치, '#색'), ...]"""
    ys = np.linspace(0, 1, h)
    arr = np.zeros((h, w, 3), dtype=np.float32)
    for c in range(3):
        xs = [s[0] for s in stops]
        vs = [rgb(s[1])[c] for s in stops]
        arr[:, :, c] = np.interp(ys, xs, vs)[:, None]
    return Image.fromarray(arr.astype(np.uint8), 'RGB').convert('RGBA')


def hill_mask(fn, top_color, bottom_color, y_top, y_bottom):
    """fn(x) 가 위쪽 경계인 언덕. 언덕 안은 세로 그라데이션."""
    layer = vgrad([(0, top_color), (1, bottom_color)])
    mask = Image.new('L', (W, H), 0)
    pts = [(x, fn(x)) for x in range(0, W + 1, 4)] + [(W, H), (0, H)]
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.paste(layer, (0, 0), mask)
    return out, mask


def cloud(img, cx, cy, size, body='#ffffff', shade='#d9d2ff', glow=0.6, seed=0):
    rnd = random.Random(seed)
    layer = Image.new('RGBA', (W, H), rgb(body) + (0,))  # 투명 부분도 구름색 → 흐림 처리 때 테두리가 탁해지지 않음
    d = ImageDraw.Draw(layer)
    puffs = []
    n = 7
    for i in range(n):
        t = i / (n - 1)
        x = cx + (t - 0.5) * size * 2.2
        r = size * (0.45 + 0.5 * math.sin(math.pi * t)) * rnd.uniform(0.85, 1.1)
        y = cy - r * 0.35 + rnd.uniform(-6, 6)
        puffs.append((x, y, r))
    # 그림자 (아래쪽 연보라)
    for x, y, r in puffs:
        d.ellipse([x - r, y - r + size * 0.12, x + r, y + r + size * 0.12], fill=rgb(shade) + (255,))
    for x, y, r in puffs:
        d.ellipse([x - r, y - r, x + r, y + r], fill=rgb(body) + (255,))
    # 바닥을 평평하게
    d.rectangle([cx - size * 1.25, cy + size * 0.36, cx + size * 1.25, cy + size], fill=rgb(body) + (0,))
    layer = layer.filter(ImageFilter.GaussianBlur(2))
    if glow:
        g = layer.filter(ImageFilter.GaussianBlur(size * 0.25))
        a = np.array(g)
        a[:, :, 3] = (a[:, :, 3] * glow).astype(np.uint8)
        img.alpha_composite(Image.fromarray(a))
    img.alpha_composite(layer)


def grid_on(img, mask, color, vp_x, horizon_y, alpha=90, lines=18, rows=14):
    """원근 격자선을 mask 안에만 그림 (사이버 느낌)."""
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    c = rgb(color) + (alpha,)
    for i in range(-lines, lines + 1):
        x_bottom = vp_x + i * (W / lines) * 1.6
        d.line([(vp_x, horizon_y), (x_bottom, H)], fill=c, width=2)
    for k in range(1, rows + 1):
        t = (k / rows) ** 2.2
        y = horizon_y + (H - horizon_y) * t
        d.line([(0, y), (W, y)], fill=c, width=2)
    glow = g.filter(ImageFilter.GaussianBlur(4))
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.alpha_composite(glow)
    out.alpha_composite(g)
    clipped = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    clipped.paste(out, (0, 0), mask)
    img.alpha_composite(clipped)


def sparkle(d, x, y, r, color):
    c = rgb(color) + (235,)
    d.polygon([(x, y - r), (x + r * 0.22, y - r * 0.22), (x + r, y), (x + r * 0.22, y + r * 0.22),
               (x, y + r), (x - r * 0.22, y + r * 0.22), (x - r, y), (x - r * 0.22, y - r * 0.22)], fill=c)


def bubble(img, x, y, r, tint):
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([x - r, y - r, x + r, y + r], fill=rgb(tint) + (40,), outline=(255, 255, 255, 150), width=3)
    d.ellipse([x - r * 0.55, y - r * 0.6, x - r * 0.15, y - r * 0.3], fill=(255, 255, 255, 190))
    img.alpha_composite(layer.filter(ImageFilter.GaussianBlur(0.8)))


def deco(img, seed, star_colors, bubble_tint, n_sparkles=26, n_bubbles=7, top_only=0.62):
    rnd = random.Random(seed)
    layer = Image.new('RGBA', (W, H), (255, 255, 255, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(n_sparkles):
        sparkle(d, rnd.uniform(30, W - 30), rnd.uniform(20, H * top_only), rnd.uniform(5, 15), rnd.choice(star_colors))
    glow = layer.filter(ImageFilter.GaussianBlur(5))
    img.alpha_composite(glow)
    img.alpha_composite(layer)
    for _ in range(n_bubbles):
        bubble(img, rnd.uniform(60, W - 60), rnd.uniform(80, H * 0.85), rnd.uniform(14, 40), bubble_tint)


def wave(base, amps):
    return lambda x: base + sum(a * math.sin(x / p + ph) for a, p, ph in amps)


def save(img, name):
    img.convert('RGB').save(os.path.join(OUT, name), quality=88, optimize=True)


# 1. 구름 언덕 (낮, 민트)
def cloud_hill():
    img = vgrad([(0, '#7fc8ff'), (0.45, '#bfe4ff'), (0.68, '#ffe3f1'), (1, '#ffe3f1')])
    for (cx, cy, s, sd) in ((260, 150, 70, 1), (780, 230, 120, 2), (1290, 120, 80, 3), (520, 400, 46, 4), (1450, 380, 55, 5)):
        cloud(img, cx, cy, s, seed=sd)
    back, _ = hill_mask(wave(640, [(40, 260, 0.3), (22, 120, 1.0)]), '#b8f0d8', '#8edcbc', 600, H)
    img.alpha_composite(back)
    front, mask = hill_mask(wave(735, [(55, 330, 2.2), (18, 140, 0.4)]), '#8fe6bf', '#3fb98f', 700, H)
    img.alpha_composite(front)
    grid_on(img, mask, '#ffffff', W * 0.55, 700, alpha=70)
    deco(img, 11, ['#ffffff', '#fff3a8', '#ffc4e6'], '#c9f3ff')
    save(img, 'cloud-hill.jpg')


# 2. 노을 그리드 (분홍 노을 + 네온 격자)
def sunset_grid():
    img = vgrad([(0, '#3a2a7a'), (0.35, '#8a5ad6'), (0.6, '#ff8ec7'), (0.72, '#ffd1a8'), (1, '#ffd1a8')])
    sun = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(sun)
    cx, cy, r = W * 0.5, 700, 220
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=rgb('#fff1b8') + (255,))
    for k in range(6):
        y = cy - 40 + k * 34
        d.rectangle([cx - r, y, cx + r, y + 6 + k * 2], fill=(0, 0, 0, 0))
    glow = sun.filter(ImageFilter.GaussianBlur(40))
    img.alpha_composite(glow)
    img.alpha_composite(sun)
    for (cx2, cy2, s, sd) in ((300, 220, 80, 7), (1230, 170, 100, 8), (860, 380, 50, 9)):
        cloud(img, cx2, cy2, s, body='#ffe6f5', shade='#c9a6ff', glow=0.5, seed=sd)
    floor, mask = hill_mask(lambda x: 700 + 6 * math.sin(x / 200), '#5b2f9a', '#25124a', 700, H)
    img.alpha_composite(floor)
    grid_on(img, mask, '#7ff3ff', W * 0.5, 700, alpha=150, lines=20, rows=16)
    deco(img, 21, ['#ffffff', '#7ff3ff', '#ffb8e6'], '#ffd1f0', n_sparkles=30, top_only=0.5)
    save(img, 'sunset-grid.jpg')


# 3. 밤 별빛 (남색 밤 + 몽글 구름)
def starry_night():
    img = vgrad([(0, '#0f1640'), (0.5, '#2c2f78'), (0.75, '#6a5ab8'), (1, '#6a5ab8')])
    rnd = random.Random(31)
    stars = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(stars)
    for _ in range(260):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H * 0.7)
        a = rnd.randint(120, 255)
        s = rnd.choice([1, 1, 1, 2])
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255, a))
    img.alpha_composite(stars)
    moon = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(moon)
    md.ellipse([1180, 90, 1330, 240], fill=rgb('#fff6c8') + (255,))
    md.ellipse([1215, 70, 1365, 220], fill=(0, 0, 0, 0))
    img.alpha_composite(moon.filter(ImageFilter.GaussianBlur(26)))
    img.alpha_composite(moon)
    for (cx, cy, s, sd) in ((330, 260, 90, 12), (900, 340, 70, 13), (1420, 420, 60, 14)):
        cloud(img, cx, cy, s, body='#d9d4ff', shade='#8f86d9', glow=0.35, seed=sd)
    back, _ = hill_mask(wave(690, [(35, 240, 1.3), (14, 90, 0.2)]), '#2a6b8a', '#1d4a6a', 650, H)
    img.alpha_composite(back)
    front, mask = hill_mask(wave(770, [(50, 300, 0.7), (16, 130, 2.0)]), '#1f5d73', '#0f2c44', 720, H)
    img.alpha_composite(front)
    grid_on(img, mask, '#7ff3ff', W * 0.45, 720, alpha=110)
    deco(img, 41, ['#ffffff', '#fff3a8', '#b8f3ff'], '#b8c8ff', n_sparkles=18)
    save(img, 'starry-night.jpg')


if __name__ == '__main__':
    cloud_hill()
    sunset_grid()
    starry_night()
    print('done')
