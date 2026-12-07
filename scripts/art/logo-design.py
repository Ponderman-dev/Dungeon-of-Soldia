# Logo v4 "chiselled metal": angular letters (straight cuts, 45 degree chamfers), bevelled (light top-left,
# dark bottom-right). Layout after the user's sketch.
# Rows: . empty, k ink; gold G g h (light/face/dark); flag F f e; silver S s t; bolt B b c.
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


GOLD, FLAG, SILV, BOLT = ('G', 'g', 'h'), ('F', 'f', 'e'), ('S', 's', 't'), ('B', 'b', 'c')
CT, BL, ST = 28, 63, 9       # cap top, baseline, stroke of OLDIA

# ---- A's flag (behind the A), a straight blade up to the top right
ax = 137
flag = poly([(ax + 15, CT + 2), (W - 3, 3), (ax + 31, CT + 10), (ax + 24, CT + 18)])
stamp(flag, FLAG)

# ---- S: a big angular S (drop cap), barb on its top right, a blade tail to the bottom left
sx, st = 10, 9
top = CT - 11
S = box(sx, top, sx + 36, top + st - 1, 6, bl=False, br=False)                          # top bar
S |= box(sx + 36 - st + 1, top + 2, sx + 36, top + st + 3, 3, tl=False, tr=False, bl=False)  # top terminal hook
S |= poly([(sx + 30, top + 1), (sx + 41, top - 9), (sx + 37, top + 6)])                # top spike (sketch)
S |= box(sx, top + 4, sx + st - 1, CT + 12, 0)                                          # upper left
S |= box(sx, CT + 8, sx + 36, CT + 8 + st - 1, 5, tl=False, br=False)                   # middle bar
S |= box(sx + 36 - st + 1, CT + 12, sx + 36, BL - 4, 0)                                 # lower right
S |= box(sx, BL - st + 1, sx + 36, BL, 6, tl=False, tr=False)                           # bottom bar
S |= box(sx, BL - st - 3, sx + st - 1, BL - 4, 3, tr=False, br=False, bl=False)          # bottom terminal hook
S |= poly([(sx + 4, BL - 2), (sx + 6, BL + 1), (sx - 2, BL + 1), (sx - 9, BL + 11), (sx - 4, BL - 3)])  # tail blade
stamp(S, GOLD)

# ---- OF, in the S's upper opening
oy, oh = top + st + 1, 9
ox = sx + st + 3
o = box(ox, oy, ox + 7, oy + oh - 1, 2) & ~box(ox + 3, oy + 3, ox + 4, oy + oh - 4, 0)
stamp(o, SILV, bev=1); canvas[box(ox + 3, oy + 3, ox + 4, oy + oh - 4, 0)] = 'k'
fx = ox + 10
f = box(fx, oy, fx + 2, oy + oh - 1, 0) | box(fx, oy, fx + 7, oy + 2, 1, tl=False, bl=False, br=False) | box(fx, oy + 4, fx + 5, oy + 5, 0)
stamp(f, SILV, bev=1)

# ---- O: boxy, slot counter
x = sx + 40
O = box(x, CT, x + 21, BL, 5)
Oc = box(x + ST, CT + ST - 1, x + 21 - ST, BL - ST + 1, 1)
stamp(O & ~Oc, GOLD)
x += 22 + 4
# ---- L: notch on top, foot ending in an upward blade
L = box(x, CT, x + ST - 1, BL, 2, br=False, bl=False) | box(x, BL - ST + 1, x + 15, BL, 0) | poly([(x + 15, BL - ST + 1), (x + 21, BL - ST - 5), (x + 21, BL + 1), (x + 15, BL + 1)])
L &= ~poly([(x + 2.5, CT), (x + 6.5, CT), (x + 4.5, CT + 3)])
stamp(L, GOLD)
x += 22 + 3
# ---- D: chamfered bowl
D = box(x, CT, x + 21, BL, 0, ) & poly([(x, CT), (x + 14, CT), (x + 22, CT + 8), (x + 22, BL + 1 - 8), (x + 14, BL + 1), (x, BL + 1)])
Dc = poly([(x + ST, CT + ST - 1), (x + 11, CT + ST - 1), (x + 13, CT + ST + 1), (x + 13, BL - ST), (x + 11, BL - ST + 2), (x + ST, BL - ST + 2)])
D &= ~poly([(x + 2.5, CT), (x + 6.5, CT), (x + 4.5, CT + 3)])
stamp(D & ~Dc, GOLD)
x += 22 + 4
# ---- i: stem with a notched top, an octagon dot
I = box(x, CT + 11, x + ST - 1, BL, 2, bl=False, br=False) & ~poly([(x + 2.5, CT + 11), (x + 6.5, CT + 11), (x + 4.5, CT + 14)])
stamp(I, GOLD)
dot = box(x, CT, x + ST - 1, CT + 8, 3)
stamp(dot, GOLD)
# ---- A
x = ax
A = poly([(x + 10, CT), (x + 22, CT), (x + 32, BL + 1), (x + 22, BL + 1), (x + 20, BL - 8), (x + 12, BL - 8), (x + 10, BL + 1), (x, BL + 1)])
Ac = poly([(x + 15, CT + 10), (x + 17, CT + 10), (x + 19.5, CT + 21), (x + 12.5, CT + 21)])
stamp(A & ~Ac, GOLD)
# ---- the bolt, from the A's middle down through its left leg
bx = x + 12
bolt = poly([(bx + 5, CT + 17), (bx + 13, CT + 17), (bx + 8, CT + 26), (bx + 13, CT + 26), (bx - 6, BL + 14), (bx + 1, CT + 31), (bx - 3, CT + 31)])
stamp(bolt, BOLT, bev=1)

# ---- DUNGEON: angular small caps, centred over OLDIA
cw, cg, s4 = 15, 3, 4
t0, t1 = 4, 19
x0 = round((sx + 40 + ax + 32) / 2 - (7 * cw + 6 * cg) / 2)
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
