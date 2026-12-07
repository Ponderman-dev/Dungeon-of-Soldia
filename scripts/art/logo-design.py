# Logo v4 "chiselled metal": angular letters (straight cuts, 45 degree chamfers), bevelled (light top-left,
# dark bottom-right). Layout after the user's sketch.
# Rows: . empty, k ink; gold G g h (light/face/dark); silver S s t.
import json, sys
import numpy as np
from PIL import Image

W, H = 196, 100
canvas = np.full((H, W), '.', dtype='<U1')
YY, XX = np.mgrid[0:H, 0:W]
CX, CY = XX + 0.5, YY + 0.5


def poly(pts):
    m = np.zeros((H, W), bool)
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        cond = ((y1 <= CY) & (CY < y2)) | ((y2 <= CY) & (CY < y1))
        xint = x1 + (CY - y1) * (x2 - x1) / ((y2 - y1) or 1e-9)
        m ^= cond & (CX < xint)
    return m


def box(x0, y0, x1, y1, c=0, tl=True, tr=True, bl=True, br=True):
    """Pixel box x0..x1, y0..y1 (inclusive) with 45 degree corner cuts of c px."""
    a, b, cc, d = x0, y0, x1 + 1, y1 + 1
    p = []
    p += [(a, b + c), (a + c, b)] if tl and c else [(a, b)]
    p += [(cc - c, b), (cc, b + c)] if tr and c else [(cc, b)]
    p += [(cc, d - c), (cc - c, d)] if br and c else [(cc, d)]
    p += [(a + c, d), (a, d - c)] if bl and c else [(a, d)]
    return poly(p)


def sh(m, dx, dy):
    out = np.zeros_like(m)
    ys = slice(max(dy, 0), H + min(dy, 0)); yd = slice(max(-dy, 0), H + min(-dy, 0))
    xs = slice(max(dx, 0), W + min(dx, 0)); xd = slice(max(-dx, 0), W + min(-dx, 0))
    out[ys, xs] = m[yd, xd]
    return out


def ring(f):
    d = f.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            d |= sh(f, dx, dy)
    return d & ~f


def stamp(m, pal, bev=2):
    """Ink ring, then the fill with a bevel: light where the top/left edge is near, dark where bottom/right is."""
    light, face, dark = pal
    canvas[ring(m)] = 'k'
    lt = np.zeros_like(m); dk = np.zeros_like(m)
    for d in range(1, bev + 1):
        lt |= ~sh(m, d, 0) | ~sh(m, 0, d) | ~sh(m, d, d)       # a gap up / left
        dk |= ~sh(m, -d, 0) | ~sh(m, 0, -d) | ~sh(m, -d, -d)   # a gap down / right
    up1 = ~sh(m, 0, 1)
    canvas[m] = face
    canvas[m & dk] = dark
    canvas[m & lt & ~(dk & ~up1)] = light


GOLD, SILV = ('G', 'g', 'h'), ('S', 's', 't')
CT, BL, ST = 28, 63, 9       # cap top, baseline, stroke of OLDIA

XH = CT + 11                 # top of the short letters (o, i): OF and the dot sit above them
GAP = 4                      # space between letters
# Clean sans letters: no serifs, no notches; only straight edges at 0, 45 degrees or a steady 1:4 slope.

# ---- S: a big angular S (drop cap) with a 45 degree spike up on the top right and one down on the bottom left
sx, st = 10, 9
top = CT - 11
S = box(sx, top, sx + 36, top + st - 1, 6, tr=False, bl=False, br=False)                # top bar
S |= box(sx, top, sx + st - 1, CT + 12, 6, tr=False, bl=False, br=False)                # upper left
S |= box(sx, CT + 8, sx + 36, CT + 8 + st - 1, 4, tl=False, br=False)                   # middle bar
S |= box(sx + 36 - st + 1, CT + 12, sx + 36, BL, 6, tl=False, tr=False, bl=False)       # lower right
S |= box(sx, BL - st + 1, sx + 36, BL, 6, tl=False, tr=False, bl=False)                 # bottom bar
S |= poly([(sx + 27, top), (sx + 37, top - 10), (sx + 37, top)])                        # spike up (sketch)
S |= poly([(sx + 10, BL + 1), (sx, BL + 11), (sx, BL + 1)])                             # spike down (the tail)
stamp(S, GOLD)
x = sx + 37 + GAP + 1

# ---- O: short (same height as the i), a slot counter; OF sits on top of it
O = box(x, XH, x + 19, BL, 5)
Oc = box(x + 8, XH + 7, x + 11, BL - 7, 0)
stamp(O & ~Oc, GOLD)
ox, oh = x + 1, 9
o = box(ox, CT, ox + 7, CT + oh - 1, 2)
oc = box(ox + 3, CT + 3, ox + 4, CT + oh - 4, 0)
stamp(o & ~oc, SILV, bev=1); canvas[oc] = 'k'
fx = ox + 10
f = box(fx, CT, fx + 2, CT + oh - 1, 0) | box(fx, CT, fx + 7, CT + 2, 0) | box(fx, CT + 4, fx + 5, CT + 5, 0)
stamp(f, SILV, bev=1)
x += 20 + GAP

# ---- L
L = box(x, CT, x + ST - 1, BL, 0) | box(x, BL - ST + 1, x + 19, BL, 0)
stamp(L, GOLD)
x += 20 + GAP

# ---- D: 45 degree corners on the bowl
D = poly([(x, CT), (x + 14, CT), (x + 22, CT + 8), (x + 22, BL + 1 - 8), (x + 14, BL + 1), (x, BL + 1)])
Dc = poly([(x + ST, CT + ST), (x + 11, CT + ST), (x + 13, CT + ST + 2), (x + 13, BL + 1 - ST - 2), (x + 11, BL + 1 - ST), (x + ST, BL + 1 - ST)])
stamp(D & ~Dc, GOLD)
x += 22 + GAP

# ---- i: short stem, octagon dot on top
I = box(x, XH, x + ST - 1, BL, 0)
stamp(I, GOLD)
dot = box(x, CT, x + ST - 1, CT + 8, 3)
stamp(dot, GOLD)
x += ST + GAP

# ---- A: legs on a steady 1:4 slope
ax = x
A = poly([(x + 9, CT), (x + 22, CT), (x + 31, BL + 1), (x + 22, BL + 1), (x + 20.25, CT + 29), (x + 10.75, CT + 29), (x + 9, BL + 1), (x, BL + 1)])
Ac = poly([(x + 15.5, CT + 10), (x + 18.5, CT + 22), (x + 12.5, CT + 22)])
stamp(A & ~Ac, GOLD)
right = x + 31

# ---- DUNGEON: angular small caps over OLDIA, right edge lined up with the A
cw, cg, s4 = 15, 2, 4
t0, t1 = 4, 19
x0 = right - (7 * cw + 6 * cg) + 1
for i, ch in enumerate('DUNGEON'):
    x = x0 + i * (cw + cg)
    if ch == 'D':
        g = poly([(x, t0), (x + 10, t0), (x + 15, t0 + 5), (x + 15, t1 + 1 - 5), (x + 10, t1 + 1), (x, t1 + 1)])
        c = poly([(x + s4, t0 + s4), (x + 9, t0 + s4), (x + 11, t0 + s4 + 2), (x + 11, t1 + 1 - s4 - 2), (x + 9, t1 + 1 - s4), (x + s4, t1 + 1 - s4)])
        stamp(g & ~c, SILV, 1); canvas[c] = 'k'
    elif ch == 'U':
        g = box(x, t0, x + 14, t1, 4, tl=False, tr=False) & ~box(x + s4, t0, x + 14 - s4, t1 - s4, 0)
        stamp(g, SILV, 1)
    elif ch == 'N':
        g = box(x, t0, x + s4 - 1, t1, 0) | box(x + 15 - s4, t0, x + 14, t1, 0) | poly([(x, t0), (x + 5, t0), (x + 15, t1 + 1), (x + 10, t1 + 1)])
        stamp(g, SILV, 1)
    elif ch == 'G':
        g = box(x, t0, x + 14, t1, 4) & ~box(x + s4, t0 + s4, x + 14, t1 - s4, 1, tr=False, br=False)
        g |= box(x + 8, t0 + 7, x + 14, t0 + 10, 0) | box(x + 11, t0 + 7, x + 14, t1 - 2, 0)
        g &= box(x, t0, x + 14, t1, 4)
        g &= ~box(x + 11, t0 + s4, x + 14, t0 + 6, 0)
        stamp(g, SILV, 1)
    elif ch == 'E':
        g = box(x, t0, x + s4 - 1, t1, 0) | box(x, t0, x + 14, t0 + s4 - 1, 0) | box(x, t0 + 6, x + 11, t0 + 9, 0) | box(x, t1 - s4 + 1, x + 14, t1, 0)
        stamp(g, SILV, 1)
    elif ch == 'O':
        g = box(x, t0, x + 14, t1, 4)
        c = box(x + s4 + 1, t0 + s4, x + 14 - s4 - 1, t1 - s4, 1)
        stamp(g & ~c, SILV, 1); canvas[c] = 'k'

nz = np.nonzero(canvas != '.')
c = canvas[nz[0].min():nz[0].max() + 1, nz[1].min():nz[1].max() + 1]
rows = [''.join(r) for r in c]
json.dump(rows, open(sys.argv[1], 'w'))
pal = {'.': (34, 44, 62), 'k': (18, 10, 14),
       'G': (255, 244, 176), 'g': (246, 196, 66), 'h': (184, 112, 30),
       'F': (232, 160, 70), 'f': (176, 98, 34), 'e': (110, 52, 26),
       'S': (255, 255, 255), 's': (204, 200, 222), 't': (122, 116, 152),
       'B': (255, 255, 255), 'b': (140, 220, 255), 'c': (60, 130, 220)}
img = np.array([[pal[ch] for ch in r] for r in rows], np.uint8)
Image.fromarray(img).resize((c.shape[1] * 4, c.shape[0] * 4), Image.NEAREST).save(sys.argv[2])
print(c.shape)
