"""MY LITTLE ROOM 임시 픽셀 아트 생성기.

실행: python3 tools/make_assets.py
결과: assets/ 아래 PNG 파일들 (규격은 ASSETS.md 참고)

진짜 그림으로 바꿀 때는 같은 이름·같은 크기의 PNG로 덮어쓰기만 하면 됩니다.
이 스크립트는 다시 실행하면 임시 그림으로 되돌리므로, 교체 후에는 실행하지 마세요.
"""
import os
import random
from pixel import Spr, sheet, OUTLINE

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets')

# ---------- 팔레트 (기획서 기본 색상: 우드 브라운, 크림 베이지, 딥 그린, 버건디, 웜 옐로우, 포인트 레드) ----------
OL = '#2b1d27'
WOOD_D, WOOD, WOOD_L, WOOD_H = '#5e3526', '#8a5236', '#b0703f', '#cf9260'
CREAM, CREAM_D, CREAM_L = '#efdcb8', '#d9bf92', '#fff4dc'
GREEN_D, GREEN, GREEN_L = '#1f4d36', '#2f6b45', '#4a8f55'
BURG_D, BURG, BURG_L = '#5c1f2e', '#7d2a3c', '#9c3a4c'
YEL_D, YEL, YEL_L = '#c98a1e', '#f2b33d', '#ffe08a'
RED_D, RED, RED_L = '#9a2a33', '#c8434a', '#e86a66'
NIGHT_D, NIGHT, NIGHT_L = '#141c3d', '#24336a', '#3c5596'
WHITE = '#fffaf0'
SKIN, SKIN_D = '#f6d0a8', '#e2a882'
HAIR_D, HAIR, HAIR_L = '#3e2219', '#63372a', '#8a5139'
PANTS, PANTS_D = '#3f4670', '#2e3356'
SHOE = '#4a2c2a'
METAL, METAL_D = '#c9c3b5', '#8f887a'


def out(*parts):
    p = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


# =====================================================================
# 방 배경 384×320 (가로 12타일 × 세로 10타일, 타일 32px)
# =====================================================================
def room_background():
    W, H = 384, 320
    s = Spr(W, H)
    rnd = random.Random(7)
    # 바닥 (y 96~311): 가로로 놓인 나무 판자, 판자 높이 16px
    for r in range(14):
        y0 = 96 + r * 16
        base = [WOOD_L, '#a7683a', '#b77a47'][r % 3]
        s.rect(8, y0, W - 9, y0 + 15, base)
        s.hline(8, W - 9, y0, WOOD_H)
        s.hline(8, W - 9, y0 + 15, WOOD)
        off = (r * 37) % 96
        for x in range(8 + off, W - 8, 96):
            s.vline(x, y0 + 1, y0 + 14, WOOD)
            s.vline(x + 1, y0 + 1, y0 + 14, WOOD_H)
        for _ in range(26):
            gx, gy = rnd.randrange(10, W - 12), y0 + rnd.randrange(3, 13)
            s.hline(gx, gx + rnd.randrange(2, 6), gy, '#9e6136')
    # 벽 그림자
    s.hline(8, W - 9, 96, WOOD_D)
    s.hline(8, W - 9, 97, WOOD)
    # 벽지 (y 8~71): 크림 바탕 + 버건디 세로 줄무늬 + 작은 별
    s.rect(8, 8, W - 9, 71, CREAM)
    for x in range(8, W - 8, 24):
        s.rect(x + 10, 8, x + 13, 71, '#e5cda4')
        s.vline(x + 11, 8, 71, '#dcc195')
    for x in range(8, W - 8, 24):
        for y in (20, 44):
            cx, cy = x + 22 if x + 22 < W - 9 else x, y + (12 if (x // 24) % 2 else 0)
            s.px(cx, cy - 1, BURG_L); s.px(cx - 1, cy, BURG_L); s.px(cx, cy, BURG); s.px(cx + 1, cy, BURG_L); s.px(cx, cy + 1, BURG_L)
    # 천장 몰딩
    s.rect(8, 8, W - 9, 11, WOOD)
    s.hline(8, W - 9, 12, WOOD_D)
    # 징두리 벽판 (y 72~95)
    s.hline(8, W - 9, 72, WOOD_H)
    s.hline(8, W - 9, 73, WOOD_L)
    s.rect(8, 74, W - 9, 93, WOOD)
    for x in range(8, W - 8, 32):
        s.frame(x + 4, 77, x + 27, 90, WOOD_D)
        s.hline(x + 5, x + 26, 78, '#9a5e3c')
    s.hline(8, W - 9, 94, WOOD_D)
    s.hline(8, W - 9, 95, '#3e2420')
    # 바깥 테두리 (방 밖)
    dark, inner = '#3a2830', '#523a3f'
    s.rect(0, 0, W - 1, 7, dark)
    s.rect(0, 0, 7, H - 1, dark)
    s.rect(W - 8, 0, W - 1, H - 1, dark)
    s.rect(0, H - 8, W - 1, H - 1, dark)
    s.vline(7, 8, H - 9, inner); s.vline(W - 8, 8, H - 9, inner)
    s.hline(7, W - 8, 7, inner); s.hline(7, W - 8, H - 8, inner)
    s.save(out('background', 'room.png'))


# =====================================================================
# 오브젝트
# =====================================================================
def window():
    """창문 64×56. 밖 풍경(밤하늘)은 유리 안쪽에 그리고, 눈 내리는 효과는 코드로 덧그립니다."""
    s = Spr(64, 56)
    # 커튼 뒤 창틀
    s.rect(6, 2, 57, 47, WOOD)
    s.rect(9, 5, 54, 44, NIGHT_D)
    # 밤하늘 그라데이션
    for y in range(5, 45):
        c = NIGHT_D if y < 18 else (NIGHT if y < 32 else NIGHT_L)
        s.hline(9, 54, y, c)
    # 먼 언덕과 눈 덮인 지붕
    for x in range(9, 55):
        hy = 38 + int(3 * ((x * 7) % 11) / 11)
        s.vline(x, hy, 44, '#dfe7f2')
    s.rect(14, 32, 22, 39, '#5b4150'); s.tri(18, 27, 32, 6, '#eef3fa')
    s.px(18, 35, YEL); s.px(18, 36, YEL)
    # 달과 별
    s.ellipse(40, 9, 47, 16, '#fff3c4'); s.ellipse(42, 8, 48, 14, NIGHT_D)
    for x, y in ((14, 9), (24, 13), (33, 7), (50, 22), (28, 21), (13, 20)):
        s.px(x, y, WHITE)
    # 창살
    s.rect(31, 5, 32, 44, WOOD_L)
    s.rect(9, 23, 54, 24, WOOD_L)
    s.frame(8, 4, 55, 45, WOOD_D)
    # 창턱
    s.rect(3, 46, 60, 51, WOOD_L)
    s.hline(3, 60, 46, WOOD_H)
    s.hline(3, 60, 51, WOOD_D)
    s.rect(10, 44, 26, 45, WHITE); s.rect(38, 44, 50, 45, WHITE)
    # 커튼 (버건디)
    for side in (0, 1):
        x0 = 0 if side == 0 else 52
        s.rect(x0, 0, x0 + 11, 41, BURG)
        for i in range(0, 12, 4):
            s.vline(x0 + i + 1, 0, 41, BURG_L)
            s.vline(x0 + i + 3, 0, 41, BURG_D)
        tie_y = 24
        s.rect(x0, tie_y, x0 + 11, tie_y + 2, YEL)
    s.rect(0, 0, 63, 2, WOOD_D)  # 커튼봉
    s.px(0, 1, YEL); s.px(63, 1, YEL)
    s.outline()
    s.save(out('objects', 'window.png'))


def light_switch():
    """방 조명 스위치 12×18, 프레임 2개(켜짐/꺼짐)."""
    frames = []
    for on in (True, False):
        s = Spr(12, 18)
        s.rect(1, 1, 10, 16, CREAM_L)
        s.frame(1, 1, 10, 16, CREAM_D)
        s.rect(4, 4, 7, 13, METAL_D)
        if on:
            s.rect(4, 4, 7, 8, WHITE); s.hline(4, 7, 9, METAL)
        else:
            s.rect(4, 9, 7, 13, WHITE); s.hline(4, 7, 8, METAL)
        s.outline()
        frames.append(s)
    sheet(frames).save(out('objects', 'light-switch.png'))


def bookshelf():
    s = Spr(64, 96)
    rnd = random.Random(3)
    s.rect(2, 6, 61, 93, WOOD)              # 몸통
    s.rect(2, 0, 61, 7, WOOD_L)             # 윗면 (위에서 본 면)
    s.hline(2, 61, 0, WOOD_H)
    s.hline(2, 61, 7, WOOD_D)
    s.rect(6, 10, 57, 89, '#4a2a20')        # 안쪽 그늘
    shelves = [10, 36, 62]
    for sy in shelves:
        y_bottom = sy + 23
        x = 7
        while x < 55:
            w = rnd.choice([3, 4, 4, 5])
            h = rnd.choice([16, 18, 19, 20, 21])
            col = rnd.choice([RED, GREEN, BURG_L, YEL_D, NIGHT_L, CREAM_D, GREEN_L, RED_D])
            if x + w > 56:
                break
            if rnd.random() < 0.12 and x + 8 < 56:   # 기울어진 책
                for i in range(h - 2):
                    s.hline(x + i // 4, x + i // 4 + 3, y_bottom - i, col)
                x += 8
                continue
            s.rect(x, y_bottom - h + 1, x + w - 1, y_bottom, col)
            s.vline(x, y_bottom - h + 1, y_bottom, OL)
            s.hline(x + 1, x + w - 1, y_bottom - h + 4, YEL_L if col != YEL_D else CREAM_L)
            x += w
        s.rect(4, y_bottom + 1, 59, y_bottom + 2, WOOD_L)
        s.hline(4, 59, y_bottom + 3, WOOD_D)
    s.vline(2, 6, 93, WOOD_D); s.vline(61, 6, 93, WOOD_D)
    s.rect(2, 90, 61, 93, WOOD_D)
    # 윗면 장식: 작은 스노우볼
    s.ellipse(44, -2, 53, 6, '#cfe6f5'); s.px(48, 2, WHITE); s.rect(44, 5, 53, 7, RED)
    s.rect(10, 1, 22, 4, CREAM_L); s.hline(10, 22, 4, CREAM_D)  # 눕힌 책
    s.outline()
    s.save(out('objects', 'bookshelf.png'))


def plant():
    s = Spr(28, 44)
    s.rect(7, 30, 20, 42, '#b0603a'); s.rect(6, 28, 21, 31, '#c8754a'); s.vline(8, 32, 41, '#cf8a5c')
    s.hline(7, 20, 42, '#8a4528')
    for (x0, y0, x1, y1, c) in ((3, 10, 13, 24, GREEN), (13, 6, 24, 22, GREEN), (8, 0, 18, 16, GREEN_L),
                                (1, 18, 10, 29, GREEN_D), (16, 16, 26, 28, GREEN_D)):
        s.ellipse(x0, y0, x1, y1, c)
    for x, y in ((10, 6), (18, 11), (6, 16), (20, 20)):
        s.px(x, y, '#7cbf6a')
    s.outline()
    s.save(out('objects', 'plant.png'))


def desk():
    """책상 + 레트로 컴퓨터 80×72."""
    s = Spr(80, 72)
    # 다리
    s.rect(3, 50, 7, 69, WOOD_D); s.rect(72, 50, 76, 69, WOOD_D)
    # 앞판과 서랍
    s.rect(1, 40, 78, 55, WOOD)
    s.hline(1, 78, 55, WOOD_D)
    s.rect(52, 43, 75, 53, WOOD_L); s.frame(52, 43, 75, 53, WOOD_D); s.rect(62, 47, 65, 48, YEL)
    # 윗면
    s.rect(0, 30, 79, 39, WOOD_L)
    s.hline(0, 79, 30, WOOD_H)
    s.hline(0, 79, 39, WOOD_D)
    # 모니터 (CRT)
    s.rect(10, 2, 45, 31, CREAM)
    s.rect(10, 2, 45, 3, CREAM_L)
    s.vline(45, 2, 31, CREAM_D)
    s.rect(14, 6, 41, 24, '#1d3b3a')
    s.rect(15, 7, 40, 23, '#2c6b5e')
    s.hline(16, 30, 9, '#a8f0c8'); s.hline(16, 24, 12, '#7fd6a8'); s.hline(16, 34, 15, '#7fd6a8')
    s.rect(16, 18, 19, 20, YEL_L)                 # 깜빡이는 커서 자리
    s.rect(14, 26, 21, 27, CREAM_D); s.px(39, 27, '#5fd35f')  # 전원 표시등
    s.rect(20, 31, 35, 33, CREAM_D)               # 받침
    # 키보드
    s.rect(14, 34, 43, 38, CREAM)
    for x in range(15, 43, 3):
        s.hline(x, x + 1, 35, CREAM_D); s.hline(x + 1, x + 2, 37, CREAM_D)
    # 머그컵과 메모
    s.rect(56, 22, 63, 31, RED); s.rect(57, 22, 62, 23, '#5a2a1a'); s.vline(64, 25, 28, RED_D)
    s.rect(66, 24, 75, 33, YEL_L); s.hline(68, 73, 27, YEL_D); s.hline(68, 72, 30, YEL_D)
    s.outline()
    s.save(out('objects', 'desk.png'))


def chair():
    s = Spr(28, 36)
    s.rect(4, 0, 23, 17, BURG)
    s.rect(6, 2, 21, 15, BURG_L)
    s.hline(4, 23, 0, '#b24a5c')
    s.rect(2, 16, 25, 23, BURG)
    s.hline(2, 25, 16, BURG_L)
    s.rect(4, 24, 6, 34, WOOD_D); s.rect(21, 24, 23, 34, WOOD_D)
    s.outline()
    s.save(out('objects', 'chair.png'))


def bed():
    s = Spr(64, 104)
    # 헤드보드
    s.rect(2, 4, 61, 25, WOOD)
    s.ellipse(2, 0, 61, 12, WOOD)
    s.rect(6, 8, 57, 22, WOOD_L)
    s.hline(6, 57, 8, WOOD_H)
    s.ellipse(29, 1, 34, 6, YEL)  # 하트 대신 작은 별 장식
    # 매트리스 + 시트
    s.rect(3, 24, 60, 95, WHITE)
    s.vline(60, 24, 95, CREAM_D)
    # 베개
    s.rect(9, 28, 54, 43, CREAM_L)
    s.hline(9, 54, 43, CREAM_D)
    s.ellipse(9, 27, 54, 44, CREAM_L)
    s.hline(12, 51, 40, CREAM)
    # 퀼트 이불 (빨강/크림 체크 + 초록 테두리)
    s.rect(2, 50, 61, 96, GREEN)
    for y in range(53, 94, 8):
        for x in range(5, 58, 8):
            c = RED if ((x // 8) + (y // 8)) % 2 == 0 else CREAM_L
            s.rect(x, y, x + 7, y + 7, c)
            if c == RED:
                s.px(x + 3, y + 3, RED_L); s.px(x + 4, y + 4, RED_D)
    s.hline(2, 61, 50, GREEN_L)
    s.hline(2, 61, 51, WHITE)  # 접힌 시트
    s.hline(2, 61, 96, GREEN_D)
    # 발판
    s.rect(1, 96, 62, 103, WOOD)
    s.hline(1, 62, 96, WOOD_L)
    s.outline()
    s.save(out('objects', 'bed.png'))


def tree():
    """크리스마스 트리 64×104. 전구는 tree-lights.png 로 따로 겹칩니다."""
    s = Spr(64, 104)
    # 화분
    s.rect(18, 84, 45, 101, RED)
    s.rect(16, 82, 47, 87, RED_L)
    s.rect(18, 92, 45, 94, YEL)
    s.vline(21, 88, 100, '#e0605f')
    s.hline(18, 45, 101, RED_D)
    s.rect(28, 76, 35, 82, WOOD_D)
    # 세 층의 잎
    for (y0, y1, hw) in ((10, 36, 14), (26, 58, 22), (44, 80, 30)):
        s.tri(32, y0, y1, hw, GREEN)
        # 왼쪽 밝은 면
        h = y1 - y0
        for i, y in enumerate(range(y0, y1 + 1)):
            w = round(hw * i / h)
            s.hline(32 - w, 32 - w + max(1, w // 3), y, GREEN_L)
        # 아래 톱니 그늘
        for x in range(32 - hw, 32 + hw + 1):
            if (x // 3) % 2 == 0:
                s.px(x, y1, GREEN_D); s.px(x, y1 - 1, GREEN_D)
    # 고정 장식(오너먼트)
    for (x, y, c) in ((26, 30, RED), (40, 46, YEL), (22, 52, BURG_L), (36, 64, RED), (17, 72, YEL), (46, 74, RED), (30, 50, CREAM_L)):
        s.rect(x, y, x + 2, y + 2, c); s.px(x, y, WHITE)
    # 별
    s.grid([
        '....y....',
        '...yYy...',
        'yyyYYYyyy',
        '.yYYYYYy.',
        '..yYYYy..',
        '..yY.Yy..',
        '.yy...yy.',
    ], {'y': YEL_D, 'Y': YEL_L}, 28, 2)
    s.outline()
    s.save(out('objects', 'tree.png'))
    return s


# 트리 전구 위치 (tree.png 기준 좌표) — 코드(js/room-data.js)와 같은 값을 씁니다.
TREE_BULBS = [(30, 20), (35, 26), (24, 34), (39, 38), (29, 42), (19, 50), (44, 52), (33, 56),
              (25, 62), (14, 66), (49, 66), (38, 70), (21, 76), (31, 78), (44, 78), (10, 78), (53, 78)]


def tree_lights():
    """전구 레이어 64×104 × 2프레임 (반짝임 교대). PHASE 2 에서 켜고 끕니다."""
    colors = [YEL_L, RED_L, '#7fd0ff', '#b6f07a']
    frames = []
    for f in range(2):
        s = Spr(64, 104)
        for i, (x, y) in enumerate(TREE_BULBS):
            c = colors[i % 4]
            bright = (i + f) % 2 == 0
            if bright:
                s.px(x, y - 1, c); s.px(x - 1, y, c); s.px(x + 1, y, c); s.px(x, y + 1, c)
                s.px(x, y, WHITE)
            else:
                s.px(x, y, c)
        frames.append(s)
    sheet(frames).save(out('objects', 'tree-lights.png'))


def snack_table():
    s = Spr(48, 40)
    s.rect(22, 18, 25, 36, WOOD_D)
    s.ellipse(14, 34, 33, 39, WOOD_D)
    s.ellipse(0, 4, 47, 21, CREAM_L)      # 식탁보
    s.rect(1, 12, 46, 22, CREAM_L)
    for x in range(1, 47, 6):
        s.rect(x, 21, x + 2, 24, RED)
    s.hline(1, 46, 20, CREAM_D)
    s.ellipse(0, 2, 47, 17, WOOD_L)       # 상판
    s.ellipse(2, 3, 45, 15, '#c48553')
    s.outline()
    s.save(out('objects', 'snack-table.png'))


def cookie_plate():
    """쿠키 접시 32×16 × 4프레임 (쿠키 3,2,1,0개)."""
    frames = []
    spots = [(7, 3), (16, 2), (12, 7)]
    for n in (3, 2, 1, 0):
        s = Spr(32, 16)
        s.ellipse(1, 4, 30, 14, '#7fa8c9')
        s.ellipse(2, 4, 29, 13, WHITE)
        s.ellipse(6, 6, 25, 12, '#eef3f6')
        for (x, y) in spots[:n]:
            s.ellipse(x, y, x + 8, y + 6, '#b9733f')
            s.ellipse(x + 1, y, x + 7, y + 5, '#d08a4f')
            s.px(x + 3, y + 2, WHITE); s.px(x + 5, y + 3, WHITE); s.px(x + 3, y + 4, RED)
        s.outline()
        frames.append(s)
    sheet(frames).save(out('objects', 'cookie-plate.png'))


def rug():
    s = Spr(128, 80)
    s.ellipse(0, 0, 127, 79, BURG)
    s.ellipse(5, 4, 122, 75, RED)
    s.ellipse(12, 9, 115, 70, BURG_L)
    s.ellipse(18, 13, 109, 66, RED)
    # 가운데 눈꽃 무늬
    cx, cy = 63, 39
    for i in range(-14, 15):
        s.px(cx + i, cy, CREAM_L)
        s.px(cx, cy + i // 2, CREAM_L)
        if abs(i) < 10:
            s.px(cx + i, cy + i // 2, CREAM)
            s.px(cx + i, cy - i // 2, CREAM)
    for dx in (-36, 36):
        s.rect(cx + dx - 2, cy - 2, cx + dx + 2, cy + 2, YEL)
        s.px(cx + dx, cy, YEL_L)
    s.save(out('objects', 'rug.png'))


# =====================================================================
# 캐릭터 32×48 (정면/후면/오른쪽 × 대기 + 걷기 2프레임, 왼쪽은 코드에서 좌우 반전)
# =====================================================================
def character_frame(direction, step):
    s = Spr(32, 48)
    lift_l = step == 1   # 왼발을 든 프레임
    lift_r = step == 2
    bob = 1 if step else 0  # 걸을 때 1픽셀 위아래
    y = -bob

    if direction in ('down', 'up'):
        # 다리
        for (x0, x1, lift) in ((10, 14, lift_l), (17, 21, lift_r)):
            ly = 40 + y
            leg_end = 43 - (2 if lift else 0)
            s.rect(x0, ly, x1, leg_end, PANTS)
            s.rect(x0, leg_end + 1, x1, leg_end + 2, SHOE)
        # 몸 (스웨터)
        s.rect(8, 27 + y, 23, 40 + y, RED)
        s.rect(9, 26 + y, 22, 27 + y, RED)
        s.rect(8, 38 + y, 23, 41 + y, PANTS)
        s.hline(8, 23, 37 + y, RED_D)
        if direction == 'down':
            s.rect(13, 26 + y, 18, 28 + y, CREAM_L)     # 목폴라
            for x in range(9, 23, 3):
                s.px(x, 32 + y, CREAM_L); s.px(x + 1, 33 + y, CREAM_L)
            s.px(15, 35 + y, YEL); s.px(16, 35 + y, YEL)
        else:
            for x in range(9, 23, 3):
                s.px(x, 32 + y, CREAM_L); s.px(x + 1, 33 + y, CREAM_L)
        # 팔
        sw = {0: 0, 1: 1, 2: -1}[step]
        s.rect(5, 28 + y + sw, 7, 37 + y + sw, RED_D)
        s.rect(5, 38 + y + sw, 7, 39 + y + sw, SKIN)
        s.rect(24, 28 + y - sw, 26, 37 + y - sw, RED_D)
        s.rect(24, 38 + y - sw, 26, 39 + y - sw, SKIN)
        # 머리
        s.ellipse(5, 2 + y, 26, 25 + y, HAIR)
        if direction == 'down':
            s.ellipse(8, 9 + y, 23, 27 + y, SKIN)
            # 앞머리
            s.rect(7, 6 + y, 24, 11 + y, HAIR)
            for x in (9, 10, 14, 15, 16, 20, 21):
                s.px(x, 12 + y, HAIR)
            s.px(15, 13 + y, HAIR)
            s.hline(10, 14, 5 + y, HAIR_L); s.hline(11, 13, 4 + y, HAIR_L)
            # 옆머리
            s.rect(6, 12 + y, 8, 21 + y, HAIR); s.rect(23, 12 + y, 25, 21 + y, HAIR)
            # 눈 (2×3, 하이라이트)
            for ex in (11, 19):
                s.rect(ex, 16 + y, ex + 1, 18 + y, OL)
                s.px(ex, 16 + y, WHITE)
            # 볼과 입
            s.hline(9, 10, 20 + y, '#f0948a'); s.hline(21, 22, 20 + y, '#f0948a')
            s.hline(15, 16, 22 + y, '#c06a5a')
        else:
            s.hline(9, 16, 6 + y, HAIR_L); s.hline(11, 14, 5 + y, HAIR_L)
            s.rect(13, 25 + y, 18, 26 + y, SKIN_D)
            for x in range(8, 24, 4):
                s.vline(x, 18 + y, 23 + y, HAIR_D)
    else:  # side (오른쪽을 봄)
        # 다리: 걷는 프레임에서는 앞뒤로 벌어짐
        ly = 40 + y
        if step == 0:
            s.rect(12, ly, 19, 43, PANTS)
            s.rect(12, 44, 21, 45, SHOE)
        else:
            back, front = (PANTS_D, PANTS) if step == 1 else (PANTS, PANTS_D)
            s.rect(9, ly, 13, 42, back); s.rect(8, 43, 13, 44, SHOE)
            s.rect(18, ly, 22, 42, front); s.rect(18, 43, 24, 44, SHOE)
        s.rect(10, 27 + y, 21, 40 + y, RED)
        s.rect(11, 26 + y, 20, 27 + y, RED)
        s.rect(10, 38 + y, 21, 41 + y, PANTS)
        s.rect(17, 26 + y, 20, 28 + y, CREAM_L)
        for x in range(11, 21, 3):
            s.px(x, 32 + y, CREAM_L); s.px(x + 1, 33 + y, CREAM_L)
        sw = {0: 0, 1: 2, 2: -2}[step]
        s.rect(14 + sw, 28 + y, 17 + sw, 37 + y, RED_D)
        s.rect(14 + sw, 38 + y, 17 + sw, 39 + y, SKIN)
        # 머리
        s.ellipse(5, 2 + y, 26, 25 + y, HAIR)
        s.ellipse(13, 9 + y, 27, 26 + y, SKIN)
        s.rect(12, 6 + y, 26, 11 + y, HAIR)
        for x in (21, 22, 25):
            s.px(x, 12 + y, HAIR)
        s.rect(5, 10 + y, 14, 22 + y, HAIR)
        s.hline(9, 15, 5 + y, HAIR_L); s.hline(11, 14, 4 + y, HAIR_L)
        s.rect(14, 15 + y, 15, 18 + y, SKIN_D)  # 귀
        s.rect(22, 16 + y, 23, 18 + y, OL); s.px(22, 16 + y, WHITE)
        s.hline(24, 25, 20 + y, '#f0948a')
        s.px(25, 22 + y, '#c06a5a')
    s.outline()
    return s


def character_sheet():
    frames = []
    for d in ('down', 'up', 'side'):
        for st in (0, 1, 2):
            frames.append(character_frame(d, st))
    # 인사 프레임 2개 (정면, 오른손 들기)
    for k in (0, 1):
        f = character_frame('down', 0)
        # 오른팔(화면 오른쪽) 위로
        f.rect(24, 28, 27, 37, (0, 0, 0, 0))
        f.rect(24, 28, 27, 39, (0, 0, 0, 0))
        f2 = Spr(32, 48)
        f2.paste(f, 0, 0)
        ay = 18 if k == 0 else 16
        f2.rect(24, ay, 26, 28, RED_D)
        f2.rect(24, ay - 3, 27, ay - 1, SKIN)
        f2.px(28 if k else 23, ay - 3, SKIN)
        # 외곽선 다시
        g = Spr(32, 48)
        for yy in range(48):
            for xx in range(32):
                c = f2.get(xx, yy)
                if c[3] and c != (43, 29, 39, 255):
                    g.p[xx, yy] = c
        g.outline()
        frames.append(g)
    sheet(frames).save(out('characters', 'creator.png'))


def portrait(expr):
    """대화창 초상화 64×64. expr: normal, happy, surprised, sleepy, pout"""
    s = Spr(64, 64)
    # 어깨와 스웨터
    s.ellipse(6, 46, 57, 80, RED)
    s.rect(24, 46, 39, 52, CREAM_L)
    for x in range(10, 56, 5):
        s.px(x, 56, CREAM_L); s.px(x + 1, 57, CREAM_L); s.px(x + 2, 56, CREAM_L)
    s.rect(27, 40, 36, 47, SKIN_D)
    # 머리 뒤
    s.ellipse(8, 2, 55, 48, HAIR)
    # 얼굴
    s.ellipse(14, 14, 49, 47, SKIN)
    # 귀
    s.ellipse(10, 26, 16, 34, SKIN); s.ellipse(47, 26, 53, 34, SKIN)
    # 앞머리 (끝이 들쭉날쭉)
    s.ellipse(10, 3, 53, 26, HAIR)
    for (x0, x1, y1) in ((12, 18, 30), (19, 26, 24), (27, 33, 27), (34, 41, 23), (42, 47, 26), (48, 52, 31)):
        for i, x in enumerate(range(x0, x1 + 1)):
            s.vline(x, 18, y1 - abs(i - (x1 - x0) // 2) // 2, HAIR)
    s.ellipse(17, 6, 36, 13, HAIR_L)
    s.hline(20, 30, 7, '#a8664a')
    # 표정
    eyeL, eyeR = 22, 38
    if expr in ('normal', 'pout'):
        for ex in (eyeL, eyeR):
            s.rect(ex, 30, ex + 3, 35, OL)
            s.rect(ex, 30, ex + 1, 31, WHITE)
            s.px(ex + 3, 35, '#5a3a3a')
    elif expr == 'happy':
        for ex in (eyeL, eyeR):
            s.px(ex, 33, OL); s.px(ex + 1, 32, OL); s.px(ex + 2, 32, OL); s.px(ex + 3, 33, OL)
            s.px(ex - 1, 34, OL); s.px(ex + 4, 34, OL)
    elif expr == 'surprised':
        for ex in (eyeL, eyeR):
            s.rect(ex - 1, 29, ex + 4, 36, OL)
            s.rect(ex, 30, ex + 3, 35, '#4a3040')
            s.rect(ex, 30, ex + 1, 31, WHITE)
    elif expr == 'sleepy':
        for ex in (eyeL, eyeR):
            s.hline(ex - 1, ex + 4, 33, OL)
            s.px(ex + 4, 32, OL)
    # 볼
    s.rect(17, 37, 21, 38, '#f2998e'); s.rect(42, 37, 46, 38, '#f2998e')
    # 입
    if expr == 'happy':
        s.rect(29, 40, 34, 41, '#a8484a'); s.hline(30, 33, 42, '#e57a70')
    elif expr == 'surprised':
        s.ellipse(29, 39, 34, 44, '#8a3a40')
    elif expr == 'pout':
        s.hline(29, 34, 42, '#a8484a'); s.px(28, 41, '#a8484a'); s.px(35, 41, '#a8484a')
        s.hline(21, 25, 27, OL); s.px(26, 28, OL)   # 찌푸린 눈썹
        s.hline(38, 42, 27, OL); s.px(37, 28, OL)
    else:
        s.hline(30, 33, 41, '#a8484a'); s.px(29, 40, '#a8484a'); s.px(34, 40, '#a8484a')
    s.outline()
    return s


def portraits():
    exprs = ['normal', 'happy', 'surprised', 'sleepy', 'pout']
    sheet([portrait(e) for e in exprs]).save(out('characters', 'creator-portrait.png'))


# =====================================================================
# 아이콘 (상단 UI) 16×16
# =====================================================================
def icons():
    # 사운드 켜짐/꺼짐
    for name, on in (('sound-on', True), ('sound-off', False)):
        s = Spr(16, 16)
        s.rect(2, 6, 4, 9, CREAM_L)
        for i in range(4):
            s.vline(5 + i, 6 - i, 9 + i, CREAM_L)
        if on:
            s.vline(11, 5, 10, CREAM_L); s.vline(13, 3, 12, CREAM_L)
        else:
            for i in range(5):
                s.px(10 + i, 5 + i, RED_L); s.px(14 - i, 5 + i, RED_L)
        s.outline()
        s.save(out('icons', name + '.png'))
    # 전구 (조명 상태)
    for name, on in (('bulb-on', True), ('bulb-off', False)):
        s = Spr(16, 16)
        c = YEL_L if on else '#8a8a9a'
        s.ellipse(3, 1, 12, 10, c)
        s.rect(6, 10, 9, 12, c)
        s.rect(6, 12, 9, 14, METAL_D)
        if on:
            s.px(5, 4, WHITE); s.px(5, 5, WHITE)
        s.outline()
        s.save(out('icons', name + '.png'))
    # 트리 상태
    for name, on in (('tree-on', True), ('tree-off', False)):
        s = Spr(16, 16)
        s.tri(8, 1, 12, 6, GREEN)
        s.rect(7, 13, 8, 14, WOOD)
        if on:
            for x, y in ((7, 5), (9, 8), (5, 10), (10, 11)):
                s.px(x, y, YEL_L)
            s.px(8, 1, YEL_L)
        s.outline()
        s.save(out('icons', name + '.png'))


# =====================================================================
# UI 프레임 (9-slice, 가장자리 8px) 과 페이지 배경 타일
# =====================================================================
def ui_frames():
    # 대화창 나무 프레임 24×24
    s = Spr(24, 24)
    s.rect(0, 0, 23, 23, OL)
    s.rect(1, 1, 22, 22, WOOD_D)
    s.rect(2, 2, 21, 21, WOOD_L)
    s.hline(2, 21, 2, WOOD_H); s.vline(2, 2, 21, WOOD_H)
    s.hline(3, 21, 21, WOOD); s.vline(21, 3, 21, WOOD)
    s.rect(5, 5, 18, 18, OL)
    s.rect(6, 6, 17, 17, CREAM_L)
    s.hline(6, 17, 6, WHITE)
    for (x, y) in ((3, 3), (20, 3), (3, 20), (20, 20)):
        s.px(x, y, YEL)
    s.save(out('icons', 'frame-wood.png'))
    # 크림 종이 프레임 (이름표, 선택지) 24×24
    s = Spr(24, 24)
    s.rect(0, 0, 23, 23, OL)
    s.rect(1, 1, 22, 22, BURG)
    s.rect(3, 3, 20, 20, CREAM)
    s.hline(3, 20, 3, CREAM_L)
    s.hline(3, 20, 20, CREAM_D)
    s.save(out('icons', 'frame-paper.png'))
    # 페이지 배경 타일 32×32 (딥 그린 + 작은 별)
    s = Spr(32, 32)
    s.rect(0, 0, 31, 31, '#1d3a2c')
    s.rect(0, 0, 15, 15, '#21412f'); s.rect(16, 16, 31, 31, '#21412f')
    for (x, y) in ((7, 7), (23, 23)):
        s.px(x, y - 1, '#6f8f5f'); s.px(x - 1, y, '#6f8f5f'); s.px(x + 1, y, '#6f8f5f'); s.px(x, y + 1, '#6f8f5f')
        s.px(x, y, CREAM_L)
    s.px(23, 6, '#4d6f4a'); s.px(6, 22, '#4d6f4a')
    s.save(out('background', 'page-tile.png'))


if __name__ == '__main__':
    ui_frames()
    room_background()
    window(); light_switch(); bookshelf(); plant(); desk(); chair(); bed()
    tree(); tree_lights(); snack_table(); cookie_plate(); rug()
    character_sheet(); portraits(); icons()
    print('done')
