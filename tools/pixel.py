"""작은 픽셀 아트 도구 모음 (임시 에셋 생성기에서 사용).

모든 좌표는 픽셀 단위이고, rect 의 끝 좌표는 포함(inclusive)입니다.
"""
from PIL import Image

OUTLINE = (43, 29, 39, 255)


def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


class Spr:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.p = self.img.load()

    # ---- 기본 도형 ----
    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[x, y] = hexc(c) if isinstance(c, str) else c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.p[x, y]
        return (0, 0, 0, 0)

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c)

    def hline(self, x0, x1, y, c):
        self.rect(x0, y, x1, y, c)

    def vline(self, x, y0, y1, c):
        self.rect(x, y0, x, y1, c)

    def frame(self, x0, y0, x1, y1, c):
        self.hline(x0, x1, y0, c)
        self.hline(x0, x1, y1, c)
        self.vline(x0, y0, y1, c)
        self.vline(x1, y0, y1, c)

    def ellipse(self, x0, y0, x1, y1, c):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        rx, ry = (x1 - x0 + 1) / 2, (y1 - y0 + 1) / 2
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                dx = (x + 0.5 - (cx + 0.5)) / rx
                dy = (y + 0.5 - (cy + 0.5)) / ry
                if dx * dx + dy * dy <= 1.0:
                    self.px(x, y, c)

    def tri(self, apex_x, y0, y1, half_w_bottom, c):
        """위가 뾰족한 삼각형 (트리 층)."""
        h = y1 - y0
        for i, y in enumerate(range(y0, y1 + 1)):
            hw = round(half_w_bottom * (i / h)) if h else half_w_bottom
            self.hline(apex_x - hw, apex_x + hw, y, c)

    def grid(self, rows, pal, ox=0, oy=0):
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in pal and pal[ch]:
                    self.px(ox + x, oy + y, pal[ch])

    # ---- 후처리 ----
    def outline(self, c=OUTLINE):
        """불투명한 모양 바깥쪽에 1픽셀 외곽선을 두릅니다."""
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.p[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if self.get(x + dx, y + dy)[3] > 0 and self.get(x + dx, y + dy) != c:
                            add.append((x, y))
                            break
        for x, y in add:
            self.p[x, y] = c

    def paste(self, other, ox, oy):
        self.img.alpha_composite(other.img, (ox, oy))

    def flip(self):
        s = Spr(self.w, self.h)
        s.img = self.img.transpose(Image.FLIP_LEFT_RIGHT)
        s.p = s.img.load()
        return s

    def save(self, path):
        self.img.save(path)


def sheet(frames):
    w = sum(f.w for f in frames)
    h = max(f.h for f in frames)
    s = Spr(w, h)
    x = 0
    for f in frames:
        s.paste(f, x, 0)
        x += f.w
    return s
