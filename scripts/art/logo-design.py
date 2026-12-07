# Designed pixel logo (built from clean shapes, laid out after the user's sketch).
# Output rows: . empty, k ink, g gold (SOLDIA), s pale (DUNGEON, of), b bolt.
import json, math, sys
import numpy as np
from PIL import Image

W, H = 190, 114
canvas = np.full((H, W), '.', dtype='<U1')
YY, XX = np.mgrid[0:H, 0:W]
CX, CY = XX + 0.5, YY + 0.5


def rect(x0, y0, x1, y1):  # inclusive pixel box
    return (XX >= x0) & (XX <= x1) & (YY >= y0) & (YY <= y1)


def poly(pts):
    m = np.zeros((H, W), bool)
    n = len(pts)
    for i in range(n):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
        cond = ((y1 <= CY) & (CY < y2)) | ((y2 <= CY) & (CY < y1))
        xint = x1 + (CY - y1) * (x2 - x1) / ((y2 - y1) or 1e-9)
        m ^= cond & (CX < xint)
    return m


def ell(cx, cy, rx, ry):
    return ((CX - cx) / rx) ** 2 + ((CY - cy) / ry) ** 2 <= 1


def brush(path, step=0.25):
    """A round brush along a smooth path of (x, y, r) points (Catmull-Rom)."""
    m = np.zeros((H, W), bool)
    P = [path[0]] + path + [path[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = (np.array(P[j], float) for j in range(i - 1, i + 3))
        seg = max(4, int(np.linalg.norm(p2[:2] - p1[:2]) / step))
        for k in range(seg + 1):
            t = k / seg
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            m |= ell(q[0], q[1], max(q[2], 0.6), max(q[2], 0.6))
    return m


def holes(fill):
    """Empty pixels inside a shape that cannot reach the outside."""
    from collections import deque
    out = np.zeros_like(fill)
    q = deque()
    for y in range(H):
        for x in (0, W - 1):
            if not fill[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    for x in range(W):
        for y in (0, H - 1):
            if not fill[y, x] and not out[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < H and 0 <= xx < W and not fill[yy, xx] and not out[yy, xx]:
                out[yy, xx] = True; q.append((yy, xx))
    return ~fill & ~out


def ring(fill):
    d = fill.copy()
    d[1:] |= fill[:-1]; d[:-1] |= fill[1:]; d[:, 1:] |= fill[:, :-1]; d[:, :-1] |= fill[:, 1:]
    d[1:, 1:] |= fill[:-1, :-1]; d[1:, :-1] |= fill[:-1, 1:]; d[:-1, 1:] |= fill[1:, :-1]; d[:-1, :-1] |= fill[1:, 1:]
    return d & ~fill


def stamp(fill, cls, ink_holes=False, inner=None):
    """Draw a glyph: its ink ring, then its fill; ink_holes paints enclosed holes ink; inner = extra ink details."""
    if ink_holes:
        h = holes(fill)
        canvas[ring(fill | h)] = 'k'
        canvas[h] = 'k'
    else:
        canvas[ring(fill)] = 'k'
    canvas[fill] = cls
    if inner is not None:
        canvas[inner & fill] = 'k'


# ---------------- SOLDIA (gold) ----------------
# S: a thick round-brush S with a top spike (by the 'of') and a long wavy tail to the left.
S = brush([(44, 15, 1.0), (42, 21, 3.5), (36, 21, 5.5), (25, 19, 6.5), (14, 24, 6.5), (10, 34, 6.5), (17, 43, 6.5),
           (29, 50, 6.5), (37, 60, 6.5), (34, 71, 6.5), (24, 77, 6.0), (14, 76, 5.0), (8, 70, 3.6),
           (3, 71, 2.6), (1, 78, 1.2)])
stamp(S, 'g')

# of (pale), tucked in the S's top curve
of_o = ell(49.5, 35.5, 5, 5.5) & ~ell(49.5, 35.5, 1.6, 2.4)
stamp(of_o, 's', ink_holes=True)
of_f = rect(56, 30, 58, 41) | rect(56, 30, 63, 32) | rect(56, 35, 61, 37) | rect(55, 40, 59, 41)
stamp(of_f, 's')

# O: a boxy O with a slot counter (sketch: a box with a narrow slit), sits a little low
O = poly([(46, 44), (62, 44), (65, 47), (65, 79), (62, 82), (46, 82), (43, 79), (43, 47)])
slot = rect(52, 51, 55, 74) | rect(51, 55, 51, 56) | rect(56, 66, 56, 67)
stamp(O & ~slot, 'g', ink_holes=True)

# L: tall stem with a notch on top, a foot to the right that ends in a down blade
L = poly([(66, 31), (78, 31), (78, 66), (95, 66), (97, 84), (91, 77), (66, 77)])
L &= ~poly([(70, 30), (74, 30), (72, 35)])
stamp(L, 'g')

# D: stem + round bowl, open counter, small flick at the bottom left
D = rect(89, 38, 98, 77) | (ell(98, 57.5, 13, 20) & (XX >= 98)) | poly([(85, 77), (89, 71), (89, 77)])
Dc = rect(95, 45, 98, 70) | (ell(98, 57.5, 6, 13) & (XX >= 98))
stamp(D & ~Dc, 'g')

# i: stem with a top serif and a wide flared foot; the round dot
I = rect(115, 46, 124, 77) | rect(112, 46, 124, 48) | poly([(110, 78), (128, 78), (125, 71), (114, 71)])
stamp(I, 'g')
dot = ell(120, 35.5, 6, 6)
stamp(dot, 'g')

# A: the flag behind it (a long blade to the top right), then the A, then the bolt
flag = poly([(149, 33), (158, 35), (188, 3), (177, 28), (168, 54), (161, 61)])
stamp(flag, 'f')
A = poly([(140, 30), (150, 30), (171, 79), (175, 84), (155, 84), (156, 79), (153, 71), (137, 71), (134, 79), (136, 84), (121, 84), (125, 79)])
Ac = poly([(145, 44), (149, 61), (140, 61)])
stamp(A & ~Ac, 'g')
bolt = poly([(146, 63), (154, 63), (145, 79), (151, 79), (130, 112), (136, 88), (130, 88)])
stamp(bolt, 'b')

# ---------------- DUNGEON (pale) ----------------
y0, y1, sw = 3, 22, 4
def letter(i):
    return 32 + i * 19
cx = lambda i: letter(i) + 8
# D
x = letter(0)
g = rect(x, y0, x + 8, y1) | (ell(x + 8, 12.5, 8, 10) & (XX >= x + 8)) | rect(x - 1, y0, x + sw, y0 + 1) | rect(x - 1, y1 - 1, x + sw, y1)
stamp(g, 's', ink_holes=True, inner=rect(x + sw, y0 + sw, x + 8, y1 - sw) | (ell(x + 8, 12.5, 4, 6) & (XX >= x + 8)))
# U
x = letter(1)
g = rect(x, y0, x + 3, 14) | rect(x + 12, y0, x + 15, 14) | ((ell(x + 8, 13, 8, 9.5) & ~ell(x + 8, 13, 4, 5.5)) & (YY >= 13)) \
    | rect(x - 1, y0, x + 4, y0 + 1) | rect(x + 11, y0, x + 16, y0 + 1)
stamp(g, 's')
# N
x = letter(2)
g = rect(x, y0, x + 3, y1) | rect(x + 12, y0, x + 15, y1) | poly([(x, y0), (x + 5, y0), (x + 16, y1 + 1), (x + 11, y1 + 1)]) \
    | rect(x - 1, y1 - 1, x + 4, y1) | rect(x + 11, y0, x + 16, y0 + 1)
stamp(g, 's')
# G
x = letter(3)
g = (ell(x + 8, 12.5, 8.5, 10) & ~ell(x + 8, 12.5, 4.5, 6)) & ~rect(x + 10, 8, x + 17, 11)
g |= rect(x + 8, 12, x + 16, 15) | rect(x + 12, 12, x + 16, y1 - 2)
stamp(g, 's')
# E
x = letter(4)
g = rect(x, y0, x + 3, y1) | rect(x, y0, x + 15, y0 + 3) | rect(x, 11, x + 12, 14) | rect(x, y1 - 3, x + 15, y1) | rect(x - 1, y0, x, y1)
g |= rect(x + 14, y0, x + 15, y0 + 5) | rect(x + 14, y1 - 5, x + 15, y1)
stamp(g, 's')
# O
x = letter(5)
g = ell(x + 8, 12.5, 8.5, 10)
stamp(g & ~ell(x + 8, 12.5, 3, 5.5), 's', ink_holes=True)
# N
x = letter(6)
g = rect(x, y0, x + 3, y1) | rect(x + 12, y0, x + 15, y1) | poly([(x, y0), (x + 5, y0), (x + 16, y1 + 1), (x + 11, y1 + 1)]) \
    | rect(x - 1, y1 - 1, x + 4, y1) | rect(x + 11, y0, x + 16, y0 + 1)
stamp(g, 's')

# trim
nz = np.nonzero(canvas != '.')
c = canvas[nz[0].min():nz[0].max() + 1, nz[1].min():nz[1].max() + 1]
rows = [''.join(r) for r in c]
json.dump(rows, open(sys.argv[1], 'w'))
pal = {'.': (40, 50, 70), 'k': (20, 12, 16), 'g': (240, 190, 60), 's': (225, 220, 235), 'b': (150, 220, 255), 'f': (190, 120, 40)}
img = np.array([[pal[ch] for ch in r] for r in rows], np.uint8)
Image.fromarray(img).resize((c.shape[1] * 4, c.shape[0] * 4), Image.NEAREST).save(sys.argv[2])
print(c.shape)
