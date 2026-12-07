# LOGO IDEAS REVIEW (2026-12-07, user: "colour changes are the bare minimum, I need new ideas; make as many as you
# can"): the current logo (shapes logo-design.py, finish logo-finish.py style A) with a different IDEA added in each
# tile: sword through the S, tower i with a moon dot, eyes in the O, keyhole O, skull O, treasure, gate, banner,
# crossed weapons, stone slab with torches, chains, vines, flames, light rays, and a mix. Every extra is pixel art
# drawn here (outlined, lit from the top like the letters). Published over the Skill Effects page (CLAUDE.md: reuse
# it). Picks + notes in the page's db, collection `logo3` (doc 'style': {pick, text}; 'general': {text}).
# Usage:
#   python3 scripts/art/logo-design.py rows.json preview.png shapes.npz
#   python3 docs/proposals/skill-fx/make-logo-ideas.py shapes.npz bg.png out.html [tiles dir]
import sys, os, io, re, base64, importlib.util
from collections import deque
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('finish', os.path.join(HERE, '../../../scripts/art/logo-finish.py'))
F = importlib.util.module_from_spec(spec); spec.loader.exec_module(F)
SHP, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TILES = sys.argv[4] if len(sys.argv) > 4 else None
z = np.load(SHP)
chars, kind, tmap, lid = z['chars'], z['kind'], z['t'], z['lid']
STA = F.STYLES[0][3]

CW, CH = 195, 140                          # the tile canvas in art px (shown at 2x = 390 x 280 screen px)
YY, XX = np.mgrid[0:CH, 0:CW]
PX, PY = XX + 0.5, YY + 0.5
DARK = '#1c1226'
GOLDR = ['#5e1e26', '#b85a1c', '#f0a22a', '#ffd24e', '#fff4c8']
GSIDE = ('#5e1e26', '#8a3420')
STEEL = ['#1e1836', '#4a4270', '#8a84b0', '#c4c0e0', '#f4f2ff']
STONE = ['#1a1822', '#3a3646', '#585466', '#7c788c', '#a29eb2']
WOOD = ['#2a140c', '#5a2e18', '#8a4e26', '#b8783e', '#dca266']
RED = ['#24060e', '#6a1020', '#b02234', '#e04a4a', '#ff8a7a']
BLUE = ['#0e1438', '#1e2e72', '#2e52b0', '#4a86e0', '#9ac8ff']
CYAN = ['#0e2840', '#1e4a6e', '#2a8ac0', '#5ad4f4', '#d4f8ff']
GREEN = ['#08220e', '#1a5226', '#2e8a3a', '#5cc04a', '#a8ec6a']
MOON = ['#2a2438', '#a89878', '#e0d4b0', '#f4ecd0', '#fffbe8']
rng = np.random.default_rng(11)


def hexrgb(c):
    c = c.lstrip('#'); return [int(c[i:i + 2], 16) for i in (0, 2, 4)]


class Cv:
    def __init__(self): self.a = np.zeros((CH, CW, 4), np.uint8)
    def put(self, m, c):
        self.a[m, :3] = hexrgb(c); self.a[m, 3] = 255
    def paste(self, img, ox, oy):
        h, w = img.shape[:2]
        sub = self.a[oy:oy + h, ox:ox + w]
        m = img[:, :, 3] > 0
        sub[m] = img[m]


def sh(m, dx, dy):
    out = np.zeros_like(m)
    ys = slice(max(dy, 0), CH + min(dy, 0)); yd = slice(max(-dy, 0), CH + min(-dy, 0))
    xs = slice(max(dx, 0), CW + min(dx, 0)); xd = slice(max(-dx, 0), CW + min(-dx, 0))
    out[ys, xs] = m[yd, xd]
    return out


def ring(m):
    d = m.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            d |= sh(m, dx, dy)
    return d & ~m


def poly(pts):
    m = np.zeros((CH, CW), bool)
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        cond = ((y1 <= PY) & (PY < y2)) | ((y2 <= PY) & (PY < y1))
        xint = x1 + (PY - y1) * (x2 - x1) / ((y2 - y1) or 1e-9)
        m ^= cond & (PX < xint)
    return m


def rect(x0, y0, x1, y1): return (XX >= x0) & (XX <= x1) & (YY >= y0) & (YY <= y1)
def ell(cx, cy, rx, ry): return ((PX - cx) / rx) ** 2 + ((PY - cy) / ry) ** 2 <= 1
def disk(cx, cy, r): return ell(cx, cy, r, r)


def seg(x0, y0, x1, y1, w):
    dx, dy = x1 - x0, y1 - y0
    t = np.clip(((PX - x0) * dx + (PY - y0) * dy) / (dx * dx + dy * dy), 0, 1)
    return (PX - x0 - t * dx) ** 2 + (PY - y0 - t * dy) ** 2 <= (w / 2) ** 2


def bb(m):
    ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max(), ys.max()


def solid(cv, m, R, side=None, depth=3, outline=True, split=None):
    """An outlined pixel-art object lit from the top: mid fill, bright top edge, light left edge, shade on the
    right / bottom edges. split = a row: above it the light tone, below the mid (like the logo letters).
    side = (lowest row, face) colours of a 3D side pushed down `depth` px, like the letters."""
    full = m
    if side:
        s = np.zeros_like(m)
        for d in range(1, depth + 1): s |= sh(m, 0, d)
        s &= ~m
        cv.put(s, side[1]); cv.put(s & ~sh(s, 0, -1), side[0]); full = m | s
    if outline: cv.put(ring(full), DARK)
    if split is not None:
        cv.put(m & (YY < split), R[3]); cv.put(m & (YY >= split), R[2])
    else:
        cv.put(m, R[2]); cv.put(m & ~sh(m, 1, 0), R[3]); cv.put(m & ~sh(m, -1, 0), R[1])
    cv.put(m & ~sh(m, 0, -1), R[1]); cv.put(m & ~sh(m, 0, 1), R[4])


def holes(m):
    """Empty px of m's box that cannot reach the box's border (the inside of a closed letter)."""
    x0, y0, x1, y1 = bb(m)
    out = np.zeros_like(m); q = deque()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (y in (y0, y1) or x in (x0, x1)) and not m[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if y0 <= yy <= y1 and x0 <= xx <= x1 and not m[yy, xx] and not out[yy, xx]:
                out[yy, xx] = True; q.append((yy, xx))
    return rect(x0, y0, x1, y1) & ~m & ~out


# ---- the logo in the canvas; letter masks (LID ids: 0 S, 1 O, 2 o, 3 f, 4 L, 5 D, 6 i, 7 dot, 8 A, 9-15 DUNGEON)
def base(remove=()):
    c2 = chars.copy()
    if remove: c2[np.isin(lid, list(remove))] = '.'
    st = dict(STA, glints=not remove)
    return F.finish(c2, kind, tmap, st)[0]


IMG0 = base()
h, w = IMG0.shape[:2]
OX, OY = (CW - w) // 2, (CH - h) // 2
LID = np.full((CH, CW), -1); CHR = np.full((CH, CW), '.', dtype='<U1'); TM = np.zeros((CH, CW))
for A, src in ((LID, lid), (CHR, chars), (TM, tmap)):
    A[OY + 3:OY + 3 + src.shape[0], OX + 3:OX + 3 + src.shape[1]] = src
FACE = np.isin(CHR, list('GabcdhSpqrut'))
M = lambda *ids: np.isin(LID, ids) & FACE
BIG = M(*range(9))
SPLIT = int(np.nonzero((M(4) & (TM >= 0.5)).any(1))[0].min())     # the row where the letters' light tone ends
LOGO = np.zeros((CH, CW), bool); LOGO[OY:OY + h, OX:OX + w] = IMG0[:, :, 3] > 0
LX0, LY0, LX1, LY1 = bb(LOGO)
LCX, LCY = (LX0 + LX1) / 2, (LY0 + LY1) / 2


def logo(cv, img=IMG0): cv.paste(img, OX, OY)


def tops(m):
    """For each column: the topmost px of m (or -1)."""
    t = np.full(CW, -1)
    for x in range(CW):
        ys = np.nonzero(m[:, x])[0]
        if len(ys): t[x] = ys.min()
    return t


# ---- the extras -------------------------------------------------------------------------------------------------
def sword_v(cv, cx, gy, tip, front):
    """A vertical sword: blade from the guard (row gy) down to `tip`; front() is called between blade and hilt."""
    blade = rect(cx - 2, gy + 1, cx + 2, tip - 4) | poly([(cx - 2, tip - 3), (cx + 3, tip - 3), (cx + 0.5, tip + 1)])
    front()
    solid(cv, blade, STEEL)
    cv.put(rect(cx, gy + 2, cx, tip - 5), STEEL[4])
    solid(cv, rect(cx - 1, gy - 9, cx + 1, gy - 3), WOOD)
    cv.put(rect(cx - 1, gy - 9, cx + 1, gy - 3) & (YY % 2 == 0), WOOD[1])
    solid(cv, poly([(cx - 9, gy - 2), (cx + 10, gy - 2), (cx + 11, gy - 1), (cx + 10, gy + 1), (cx - 9, gy + 1), (cx - 10, gy - 1)]), GOLDR)
    solid(cv, disk(cx + 0.5, gy - 11.5, 2.6), GOLDR)


def s_top():
    m = M(0); counts = m.sum(1)
    return int(np.nonzero(counts >= 15)[0].min())


def v_sword():
    cv = Cv(); x0, y0, x1, y1 = bb(M(0)); cx = x0 + 14
    sword_v(cv, cx, s_top() - 3, y1 + 11, lambda: logo(cv))
    return cv


def tower(cv):
    x0, y0, x1, y1 = bb(M(6))
    fx = np.nonzero(M(6)[y1])[0]; cx = (fx.min() + fx.max()) // 2
    ty = y0 - 4
    body = rect(cx - 4, ty + 2, cx + 4, y1) | rect(cx - 5, y1 - 2, cx + 5, y1) | rect(cx - 5, ty - 1, cx + 5, ty + 1)
    body |= rect(cx - 5, ty - 4, cx - 4, ty - 2) | rect(cx - 1, ty - 4, cx + 1, ty - 2) | rect(cx + 4, ty - 4, cx + 5, ty - 2)
    solid(cv, body, GOLDR, side=GSIDE, split=SPLIT)
    for k, yy in enumerate(range(ty + 5, y1 - 3, 4)):           # brick rows, staggered joints
        cv.put(rect(cx - 3, yy, cx + 3, yy), '#d9822a')
        jx = cx - 1 if k % 2 else cx + 2
        cv.put(rect(jx, yy + 1, jx, yy + 3) & (YY < y1 - 3), '#d9822a')
    win = rect(cx - 1, ty + 6, cx + 1, ty + 9)
    cv.put(ring(win), DARK); cv.put(win, '#ffe066'); cv.put(rect(cx - 1, ty + 6, cx + 1, ty + 6), '#fffbe8')
    cv.put(rect(cx, ty + 6, cx, ty + 9), '#ff9a22')
    dx0, dy0, dx1, dy1 = bb(M(7))
    moon = disk((dx0 + dx1 + 1) / 2, (dy0 + dy1 + 1) / 2 - 2, 5.3)
    solid(cv, moon, MOON)
    for ox_, oy_, r in ((-1.5, -1, 1.4), (2, 1.5, 1.1), (-1, 2.5, 0.8)):
        cv.put(disk((dx0 + dx1 + 1) / 2 + ox_, (dy0 + dy1 + 1) / 2 - 2 + oy_, r) & moon, '#cbbd96')


def v_tower():
    cv = Cv(); logo(cv, base((6, 7))); tower(cv); return cv


def eyes(cv):
    x0, y0, x1, y1 = bb(M(1)); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2 + 1
    cv.put(rect(cx - 3, cy - 4, cx + 3, cy + 4), '#0a0610')
    cv.put(rect(cx - 3, cy - 4, cx + 3, cy - 4), GSIDE[1]); cv.put(rect(cx - 3, cy - 3, cx + 3, cy - 3), GSIDE[0])
    for ex in (cx - 2, cx + 1):
        cv.put(rect(ex, cy, ex + 1, cy), '#fff070'); cv.put(rect(ex, cy + 1, ex + 1, cy + 1), '#ff5a1a')
    cv.put(rect(cx - 2, cy, cx - 2, cy) | rect(cx + 2, cy, cx + 2, cy), '#ff9a22')          # angry slant


def v_eyes():
    cv = Cv(); logo(cv); eyes(cv); return cv


def v_keyhole():
    cv = Cv(); logo(cv)
    x0, y0, x1, y1 = bb(M(1)); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    hole = disk(cx + 0.5, cy - 1.5, 2.6) | poly([(cx - 0.5, cy), (cx + 1.5, cy), (cx + 3, cy + 6), (cx - 2, cy + 6)])
    plate = rect(cx - 5, cy - 6, cx + 5, cy + 8)
    solid(cv, plate, STEEL)
    for px_, py_ in ((cx - 4, cy - 5), (cx + 4, cy - 5), (cx - 4, cy + 7), (cx + 4, cy + 7)):
        cv.put(rect(px_, py_, px_, py_), STEEL[0])
    cv.put(hole, '#0a0610'); cv.put(sh(hole, 0, 1) & ~hole & plate, STEEL[4])
    return cv


def v_skull():
    cv = Cv(); logo(cv, base((1,)))
    x0, y0, x1, y1 = bb(M(1)); cx = (x0 + x1 + 1) / 2
    sk = ell(cx, y0 + 7.5, 7.6, 7.8) | poly([(cx - 5, y0 + 11), (cx + 5, y0 + 11), (cx + 5, y1 - 1), (cx + 4, y1 + 1), (cx - 4, y1 + 1), (cx - 5, y1 - 1)])
    solid(cv, sk, GOLDR, side=GSIDE, split=SPLIT)
    for s in (-1, 1):
        sock = ell(cx + s * 3.3, y0 + 8.5, 2.3, 2.6)
        cv.put(sock, '#0a0610'); cv.put(disk(cx + s * 3.3, y0 + 9, 0.8), '#ff5a1a')
    cv.put(poly([(cx - 1.2, y0 + 13.5), (cx + 1.2, y0 + 13.5), (cx, y0 + 11.2)]), '#0a0610')
    cv.put(rect(int(cx) - 4, y0 + 15, int(cx) + 3, y0 + 15), DARK)
    for tx in (-3, -1, 1):
        cv.put(rect(int(cx) + tx, y0 + 16, int(cx) + tx, y0 + 17), DARK)
    return cv


def v_treasure():
    cv = Cv(); logo(cv)
    ax0, ay0, ax1, ay1 = bb(M(8))
    gem = holes(LOGO & rect(ax0, ay0, ax1, ay1))
    if gem.any():
        gx0, gy0, gx1, gy1 = bb(gem)
        cv.put(gem, RED[2]); cv.put(gem & (YY < (gy0 + gy1) / 2), RED[3]); cv.put(gem & ~sh(gem, 0, -1), RED[1])
        cv.put(rect((gx0 + gx1) // 2, gy0 + 1, (gx0 + gx1) // 2, gy0 + 1) & gem, '#ffffff')
    base_y = bb(M(4))[3] + 6
    xa, xb = bb(M(1))[0] - 4, ax1 + 4
    items = []
    for _ in range(150):
        x = rng.uniform(xa, xb); u = (x - xa) / (xb - xa)
        hump = 4 + 9 * np.sin(np.pi * u) ** 0.6
        items.append((base_y + 3 - rng.uniform(0, hump), x, 'c' if rng.random() > 0.1 else 'g'))
    for y, x, k in sorted(items):
        if k == 'c':
            if rng.random() < 0.15: solid(cv, ell(x, y, 2.0, 3.2), GOLDR)
            else: solid(cv, ell(x, y, 3.4, 2.1), GOLDR)
            cv.put(rect(int(x) - 1, int(y), int(x) + 1, int(y)) & ell(x, y, 2.2, 1.2), GOLDR[1])
        else:
            R = [RED, BLUE, GREEN, CYAN][rng.integers(4)]
            solid(cv, poly([(x, y - 4), (x + 4, y), (x, y + 4), (x - 4, y)]), R)
    return cv


def v_gate():
    cv = Cv()
    gx0, gx1 = max(1, LX0 - 13), min(CW - 2, LX1 + 13)
    cxg, W2 = (gx0 + gx1 + 1) / 2, (gx1 - gx0 + 1) / 2
    ys, yt, yb = LY0 + 20, LY0 - 16, LY1 + 6
    outer = rect(gx0, ys, gx1, yb) | (ell(cxg, ys, W2, ys - yt) & (PY < ys))
    inner = rect(gx0 + 11, ys, gx1 - 11, yb) | (ell(cxg, ys, W2 - 11, ys - yt - 10) & (PY < ys))
    cv.put(inner, '#0c0a14')
    iy0 = bb(inner)[1]
    bars = np.zeros_like(inner)
    for bx in range(gx0 + 15, gx1 - 11, 8):
        bars |= rect(bx, iy0, bx + 1, LY1 - 12) | poly([(bx - 0.5, LY1 - 11), (bx + 2.5, LY1 - 11), (bx + 1, LY1 - 7)])
    for by in range(iy0 + 6, LY1 - 12, 8):
        bars |= rect(gx0, by, gx1, by + 1)
    solid(cv, bars & inner, ['#100c1c', '#2c2848', '#4a4670', '#6a6694', '#8a86b4'])
    stone = outer & ~inner
    solid(cv, stone, STONE)
    ang = np.arctan2(PY - ys, PX - cxg)
    b = np.floor(ang / (np.pi / 11)).astype(int)
    mort = stone & (PY < ys) & ((b != np.roll(b, 1, 1)) | (b != np.roll(b, 1, 0)))
    mort |= stone & (PY >= ys) & (((YY - ys) % 7 == 0) | (((YY - ys) // 7 % 2 == 0) & ((XX == gx0 + 5) | (XX == gx1 - 5))))
    cv.put(mort & ~ring(~stone), STONE[1])
    key = poly([(cxg - 6, yt - 1), (cxg + 6, yt - 1), (cxg + 4, yt + 12), (cxg - 4, yt + 12)])
    solid(cv, key, ['#1a1822', '#4a4658', '#6e6a80', '#928ea6', '#bcb8cc'])
    logo(cv)
    return cv


def v_banner():
    cv = Cv()
    dx0, dy0, dx1, dy1 = bb(np.isin(LID, range(9, 16)) & FACE)
    DRK = ['#14040a', '#3e0a16', '#6a1020', '#8a1a2a', '#a02634']
    for s, ex in ((-1, dx0), (1, dx1)):
        o = ex + s * 6; f = ex + s * 22
        tail = poly([(o, dy0 + 1), (f, dy0 + 1), (f - s * 5, (dy0 + dy1) / 2 + 4), (f, dy1 + 9), (o, dy1 + 9)])
        solid(cv, tail, DRK)
        cv.put(poly([(ex + s * 8.5, dy1 + 5), (ex + s * 3.5, dy1 + 5), (ex + s * 8.5, dy1 + 9.5)]), '#14040a')
    band = rect(dx0 - 8, dy0 - 5, dx1 + 8, dy1 + 4)
    solid(cv, band, RED)
    cv.put(band & ((YY == dy0 - 3) | (YY == dy1 + 2)) & (XX % 2 == 0), RED[1])
    logo(cv)
    return cv


def v_crossed():
    cv = Cv(); cx, cy, d = LCX, LCY, 56
    solid(cv, seg(cx + d - 6, cy + d - 6, cx - d + 9, cy - d + 9, 3.6), WOOD)
    solid(cv, disk(cx - d + 9.5, cy - d + 9.5, 2.6), GOLDR)
    solid(cv, disk(cx - d + 5.5, cy - d + 5.5, 4.2), CYAN)
    cv.put(disk(cx - d + 4.5, cy - d + 4.5, 1.1), '#ffffff')
    gx, gy = cx - d + 17, cy + d - 17
    solid(cv, seg(gx + 1, gy - 1, cx + d - 9, cy - d + 9, 5.2) | poly([(cx + d - 11, cy - d + 7), (cx + d - 7, cy - d + 11), (cx + d - 3, cy - d + 3)]), STEEL)
    solid(cv, seg(gx, gy, gx - 7, gy + 7, 3.2), WOOD)
    solid(cv, seg(gx - 6, gy - 6, gx + 6, gy + 6, 3.6), GOLDR)
    solid(cv, disk(gx - 9, gy + 9, 2.6), GOLDR)
    logo(cv)
    return cv


def v_slab():
    cv = Cv()
    sx0, sx1, sy0, sy1 = LX0 - 6, LX1 + 6, LY0 - 7, LY1 + 3
    slab = poly([(sx0 + 4, sy0), (sx1 + 1 - 4, sy0), (sx1 + 1, sy0 + 4), (sx1 + 1, sy1 + 1 - 4), (sx1 + 1 - 4, sy1 + 1), (sx0 + 4, sy1 + 1), (sx0, sy1 + 1 - 4), (sx0, sy0 + 4)])
    solid(cv, slab, STONE, side=(STONE[0], STONE[1]), depth=4)
    inner = slab & ~ring(~slab) & ~sh(~slab, 0, 1)
    mort = inner & ((((YY - sy0) % 9 == 0) & (YY > sy0)) | ((XX - sx0 + ((YY - sy0) // 9 % 2) * 9) % 18 == 0))
    cv.put(mort, STONE[1]); cv.put(sh(mort, 0, 1) & inner & ~mort, STONE[3])
    for sx_, sy_ in ((sx0 + 6, sy1 - 2), (sx1 - 20, sy0 + 2), (sx0 + 60, sy1 - 1)):
        x, y = sx_, sy_
        for _ in range(9):
            if slab[y, x]: cv.put(rect(x, y, x, y), '#120e18')
            if slab[y, x + 1]: cv.put(rect(x + 1, y, x + 1, y), STONE[3])
            x += int(rng.integers(-1, 2)); y += -1 if sy_ > sy0 + 5 else 1
    top = tops(slab)
    for x in range(sx0 + 3, sx1 - 2):
        if rng.random() < 0.7:
            dn = int(rng.integers(0, 4))
            cv.put(rect(x, top[x] - (1 if rng.random() < 0.4 else 0), x, top[x] + dn), GREEN[2])
            cv.put(rect(x, top[x] - 1, x, top[x]) & slab, GREEN[3])
    for tx in (sx0 - 7, sx1 + 7):
        ty = int(LCY) - 2
        solid(cv, rect(tx - 1, ty, tx + 1, ty + 10), WOOD)
        edge = sx0 if tx < sx0 else sx1
        solid(cv, rect(min(tx, edge), ty + 6, max(tx, edge), ty + 7), STEEL)
        solid(cv, rect(tx - 2, ty - 1, tx + 2, ty + 1), STEEL)
        outerf = ell(tx + 0.5, ty - 4, 3.4, 3.6) | poly([(tx - 2.6, ty - 5), (tx + 0.5, ty - 14), (tx + 3.6, ty - 5)])
        cv.put(outerf, '#e8461a')
        cv.put(ell(tx + 0.5, ty - 4, 2.4, 2.6) | poly([(tx - 1.6, ty - 5), (tx + 0.5, ty - 11), (tx + 2.6, ty - 5)]), '#ff9a22')
        cv.put(ell(tx + 0.5, ty - 3.5, 1.3, 1.8), '#ffe25a'); cv.put(rect(tx, ty - 4, tx, ty - 4), '#ffffff')
    logo(cv)
    return cv


def v_chains():
    cv = Cv()
    dx0, dy0, dx1, dy1 = bb(np.isin(LID, range(9, 16)) & FACE)
    anchors = [dx0 + 4, dx1 - 5]
    for ax in anchors:
        for k, y in enumerate(range(dy0 - 3, -6, -4)):
            if k % 2:
                solid(cv, rect(ax, y - 1, ax + 1, y + 4), STEEL)
            else:
                solid(cv, ell(ax + 1, y + 1.5, 2.6, 3.4) & ~ell(ax + 1, y + 1.5, 1.0, 1.8), STEEL)
    logo(cv)
    for ax in anchors:
        solid(cv, disk(ax + 1, dy0 + 0.5, 2.2) & ~disk(ax + 1, dy0 + 0.5, 0.8), STEEL)
    return cv


def v_vines():
    cv = Cv(); logo(cv)
    t = tops(BIG)
    vine = np.zeros((CH, CW), bool); leaf = np.zeros_like(vine); leaf2 = np.zeros_like(vine)
    for x in range(CW):
        if t[x] < 0: continue
        y = t[x] + (1 if np.sin(x * 0.8) > 0.4 else 0)
        vine[y, x] = True
        if x % 6 == 0: leaf[y - 1, x] = leaf[y - 1, x + 1] = True; leaf2[y - 2, x + 1] = True
        if x % 6 == 3: leaf[y + 1, x] = leaf[y + 1, x - 1] = True
    xs = [x for x in range(CW) if t[x] >= 0]
    for x0_ in xs[4::11]:
        x, y = x0_, t[x0_]
        n = int(rng.integers(5, 15))
        for k in range(n):
            vine[y + k, x] = True
            if k % 3 == 2: x += 1 if (k // 3) % 2 else -1; vine[y + k, x] = True
            if k % 4 == 1: leaf[y + k, x + (1 if k % 8 == 1 else -1)] = True
        leaf[y + n, x] = leaf[y + n + 1, x] = True
    allv = vine | leaf | leaf2
    cv.put(ring(allv) & ~BIG, '#0e2a14')
    cv.put(vine, GREEN[1]); cv.put(leaf, GREEN[3]); cv.put(leaf2, GREEN[4])
    return cv


def v_flames():
    cv = Cv()
    for m in (BIG, np.isin(LID, range(9, 16)) & FACE):
      t = tops(m)
      for x in range(CW):
        if t[x] < 0: continue
        hgt = 6 + 9 * (0.5 + 0.5 * np.sin(x * 0.55 + 1.3)) * (0.55 + 0.45 * np.sin(x * 0.19)) + rng.uniform(0, 2)
        for y in range(max(0, int(t[x] - hgt)), t[x] + 3):
            f = (t[x] - y) / hgt
            c = '#a81e14' if f > 0.78 else '#e8461a' if f > 0.5 else '#ff9a22' if f > 0.22 else '#ffe25a'
            cv.put(rect(x, y, x, y), c)
    for _ in range(18):
        x = int(rng.integers(LX0 + 30, LX1)); y = int(rng.integers(max(0, LY0 - 24), LY0 - 8))
        if not LOGO[y, x]: cv.put(rect(x, y, x, y), '#ffb030' if rng.random() < 0.5 else '#ff6a1a')
    logo(cv)
    return cv


def v_rays():
    cv = Cv()
    ang = np.arctan2(PY - LCY, PX - LCX); rr = np.sqrt(((PX - LCX) / 97) ** 2 + ((PY - LCY) / 68) ** 2)
    on = (np.floor((ang + np.pi) / (np.pi / 10)).astype(int) % 2 == 0)
    checker = (XX + YY) % 2 == 0
    m = on & ((rr < 0.7) | ((rr < 0.95) & checker))
    cv.put(m, '#3e3466'); cv.put(on & (rr < 0.45), '#4e4280')
    logo(cv)
    return cv


def v_wings():
    cv = Cv()
    MEM = ['#14060e', '#3a1430', '#5a1e40', '#7a2e52', '#9a4466']
    for s in (-1, 1):
        rx = LX0 + 12 if s < 0 else LX1 - 12
        ox_ = lambda d: rx + s * d
        tip = (ox_(rx - 2 if s < 0 else CW - 3 - rx), LY0 - 18)
        far = abs(tip[0] - rx)
        pts = [(rx, LCY - 6), (ox_(far * 0.45), LY0 - 12), tip]
        for k, (fx, fy) in enumerate(((1.0, 12), (0.75, 4), (0.5, 12), (0.25, 4))):
            pts.append((ox_(far * fx), LCY + fy - 2 * k))
        pts.append((rx, LCY + 10))
        wing = poly(pts)
        solid(cv, wing, MEM)
        for fx, fy in ((1.0, 12), (0.75, 4), (0.5, 12)):
            cv.put(seg(ox_(far * 0.45), LY0 - 11, ox_(far * fx), LCY + fy - 3, 1.4) & wing, MEM[4])
        cv.put(seg(rx, LCY - 6, ox_(far * 0.45), LY0 - 12, 2.2) | seg(ox_(far * 0.45), LY0 - 12, tip[0], tip[1], 1.8), '#c8b8a8')
        solid(cv, disk(ox_(far * 0.45), LY0 - 12, 1.6), ['#3a3040', '#8a7a78', '#c8b8a8', '#e8dccc', '#ffffff'])
    logo(cv)
    return cv


def v_mix():
    cv = Cv(); logo(cv, base((6, 7))); tower(cv); eyes(cv); return cv


def v_today():
    cv = Cv(); logo(cv); return cv


IDEAS = [
    ('A', 'Today', 'The logo as it is now, to compare.', v_today),
    ('B', 'Sword through the S', 'A knight\'s sword stabbed down through the S: gold hilt on top, the blade showing through the S\'s gaps, the tip under it.', v_sword),
    ('C', 'Tower i, moon dot', 'The i is the dark tower from the title screen (bricks, a lit window, battlements) and its dot is the moon.', v_tower),
    ('D', 'Eyes in the O', 'The O is hollow and dark, with two angry glowing eyes looking out. Could blink in the game.', v_eyes),
    ('E', 'Keyhole O', 'An iron lock plate with a keyhole sits in the O: the door into the dungeon.', v_keyhole),
    ('F', 'Skull O', 'The O becomes a gold skull with little red eyes. Dark and fun.', v_skull),
    ('G', 'Treasure', 'Gold coins and gems spill along the bottom of SOLDIA, a ruby fills the A.', v_treasure),
    ('H', 'Dungeon gate', 'A stone arch with a keystone and a half-raised iron gate behind the logo.', v_gate),
    ('I', 'Banner', 'DUNGEON on a big red cloth banner with folded swallow tails.', v_banner),
    ('J', 'Crossed weapons', 'A sword and a magic staff crossed behind the logo, like a crest.', v_crossed),
    ('K', 'Stone slab and torches', 'The logo set on a cracked mossy stone slab, a torch burning on each side.', v_slab),
    ('L', 'Hanging on chains', 'The logo hangs from two iron chains like a dungeon sign.', v_chains),
    ('M', 'Overgrown', 'Vines and leaves crawl over the letters and hang down: an old ruin in the forest.', v_vines),
    ('N', 'On fire', 'Flames lick up from behind the letters, embers floating up.', v_flames),
    ('O', 'Light burst', 'Soft rays fan out behind the logo, like an old arcade title.', v_rays),
    ('Q', 'Dragon wings', 'Dark bat-like dragon wings spread out behind the logo.', v_wings),
    ('P', 'Mix: tower + eyes', 'C and D together: the tower i with the moon dot, and the eyes in the O.', v_mix),
]

bg = Image.open(BG).convert('RGB')
CY = 440


def tile(cv):
    lg = Image.fromarray(cv.a, 'RGBA').resize((CW * 2, CH * 2), Image.NEAREST)
    im = bg.copy(); im.paste(lg, (0, CY - CH), lg)
    return im.crop((0, CY - CH, 390, CY + CH))


def data_url(im):
    im = im.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


opts = ''
for pick, name, desc, fn in IDEAS:
    im = tile(fn())
    if TILES: im.save(os.path.join(TILES, f'{pick}.png'))
    opts += f'''<div class="opt" data-group="style" data-id="{pick}"><div class="ttl"><span class="ltr">{pick}</span><span class="nm">{name}</span></div>
<p>{desc}</p><div class="shots"><img src="{data_url(im)}" alt="Logo idea {pick}: {name}" width="390"></div><button class="btn pk" type="button" aria-pressed="false">PICK {pick}</button></div>'''
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = open(os.path.join(HERE, 'logo-review.html')).read()
html = html.replace("collection('logo2')", "collection('logo3')").replace("'soldia-logo2'", "'soldia-logo3'")
html = re.sub(r'<p class="lede">.*?</p>', '<p class="lede">New IDEAS for the logo, not just colours: each picture adds one thing (a sword, a tower, eyes, a gate, a banner, fire...). <b>A</b> is today\'s logo. Each picture is the real title screen at phone size. Tap <b>PICK</b> on your favourite and use the note to mix ideas (e.g. "C + H + N").</p>', html, flags=re.S)
html = html.replace('<h1>Logo: which style?</h1>', '<h1>Logo: which idea?</h1>').replace('<h2>Logo style</h2>', '<h2>Logo ideas</h2>')
html = html.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('<!--STYLES-->', opts)
open(OUT, 'w').write(html)
print(len(html) // 1024, 'KB')
