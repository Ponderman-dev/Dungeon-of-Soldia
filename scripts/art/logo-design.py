# Logo v5 "chiselled metal, serif": straight cuts + 45 degree chamfers, bracketed slab serifs, smooth bevels
# (each edge shaded by the way it faces: light top-left, dark bottom-right). Layout after the user's sketch.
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



def blur(m, r=2):
    """Box-blur a mask a few times (a cheap soft version of the shape, for edge directions)."""
    a = m.astype(float)
    for _ in range(3):
        b = np.zeros_like(a)
        for d in range(-r, r + 1):
            b += np.roll(a, d, 1)
        a = b / (2 * r + 1)
        b = np.zeros_like(a)
        for d in range(-r, r + 1):
            b += np.roll(a, d, 0)
        a = b / (2 * r + 1)
    return a


def erode(m, n):
    for _ in range(n):
        e = m.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                e &= sh(m, dx, dy)
        m = e
    return m


def stamp(m, pal, bev=2):
    """Ink ring, then the fill. The edge band (bev px) is shaded by the way its edge faces (from a soft copy of the
    shape): facing up/left = light, down/right = dark, so slanted edges get clean even bands, no flicker."""
    light, face, dark = pal
    canvas[ring(m)] = 'k'
    soft = blur(m)
    gy, gx = np.gradient(soft)
    nx, ny = -gx, -gy                       # points out of the shape
    n = np.hypot(nx, ny) + 1e-9
    lit = (-nx - ny) / (n * 1.414)          # light from the top left
    band = m & ~erode(m, bev)
    canvas[m] = face
    canvas[band & (lit > 0.3)] = light
    canvas[band & (lit < -0.3)] = dark


GOLD, SILV = ('G', 'g', 'h'), ('S', 's', 't')
CT, BL, ST = 28, 63, 9       # cap top, baseline, stem of OLDIA
SF, SH = 3, 3                # serif reach past the stem, serif height
XH = CT + 11                 # top of the short letters (o, i): OF and the dot sit above them
GAP = 4                      # air between letters (serif tip to serif tip)


def serif(x0, x1, y, top, left=True, right=True, reach=SF, tall=SH, br=2):
    """A slab serif on a stem x0..x1: a slab `tall` rows at the top (top=True, from y down) or bottom (up to y),
    reaching `reach` px out on each chosen side, joined to the stem by a 45 degree bracket of `br` px."""
    l, r = x0 - (reach if left else 0), x1 + (reach if right else 0)
    if top:
        m = box(l, y, r, y + tall - 1, 1, bl=False, br=False)
        if left and br: m |= poly([(x0 - br, y + tall), (x0, y + tall), (x0, y + tall + br)])
        if right and br: m |= poly([(x1 + 1, y + tall), (x1 + 1 + br, y + tall), (x1 + 1, y + tall + br)])
    else:
        m = box(l, y - tall + 1, r, y, 1, tl=False, tr=False)
        if left and br: m |= poly([(x0, y - tall + 1 - br), (x0, y - tall + 1), (x0 - br, y - tall + 1)])
        if right and br: m |= poly([(x1 + 1, y - tall + 1 - br), (x1 + 1 + br, y - tall + 1), (x1 + 1, y - tall + 1)])
    return m


# ---- S: a big angular S (drop cap): a spike up on the top right, a spike down on the bottom left (sketch)
sx, st = 10, 9
top = CT - 11
S = box(sx, top, sx + 36, top + st - 1, 6, tr=False, bl=False, br=False)                # top bar
S |= box(sx, top, sx + st - 1, CT + 12, 6, tr=False, bl=False, br=False)                # upper left
S |= box(sx, CT + 8, sx + 36, CT + 8 + st - 1, 4, tl=False, br=False)                   # middle bar
S |= box(sx + 36 - st + 1, CT + 12, sx + 36, BL, 6, tl=False, tr=False, bl=False)       # lower right
S |= box(sx, BL - st + 1, sx + 36, BL, 6, tl=False, tr=False, bl=False)                 # bottom bar
S |= poly([(sx + 27, top), (sx + 37, top - 10), (sx + 37, top)])                        # spike up
S |= box(sx + 34, top, sx + 36, top + st + 3, 0)                                        # serif beak down
S |= poly([(sx + 10, BL + 1), (sx, BL + 11), (sx, BL + 1)])                             # spike down (the tail)
S |= box(sx, BL - st - 3, sx + 2, BL, 0)                                                # serif beak up
stamp(S, GOLD)
x = sx + 37 + GAP + 1

# ---- O: short (the height of the i), slot counter; OF sits on top of it
O = box(x, XH, x + 19, BL, 5)
Oc = box(x + 8, XH + 7, x + 11, BL - 7, 0)
stamp(O & ~Oc, GOLD)
ox, oh = x + 1, 9
o = box(ox, CT, ox + 7, CT + oh - 1, 2)
oc = box(ox + 3, CT + 3, ox + 4, CT + oh - 4, 0)
stamp(o & ~oc, SILV, bev=1); canvas[oc] = 'k'
fx = ox + 10
f = box(fx, CT, fx + 2, CT + oh - 1, 0) | box(fx, CT, fx + 7, CT + 2, 0) | box(fx + 6, CT, fx + 7, CT + 3, 0) \
    | box(fx, CT + 4, fx + 5, CT + 5, 0) | box(fx - 1, CT + oh - 2, fx + 3, CT + oh - 1, 0)
stamp(f, SILV, bev=1)
x += 20 + GAP + SF

# ---- L: serifs top (both sides) and bottom left; the foot ends in a beak serif going up
L = box(x, CT, x + ST - 1, BL, 0) | box(x, BL - ST + 1, x + 19, BL, 0)
L |= serif(x, x + ST - 1, CT, True) | serif(x, x + ST - 1, BL, False, right=False)
L |= box(x + 17, BL - ST - 5, x + 19, BL, 1, bl=False, br=False, tr=False) | poly([(x + 15, BL - ST + 1), (x + 17, BL - ST - 1), (x + 17, BL - ST + 1)])
stamp(L, GOLD)
x += 20 + GAP + SF

# ---- D: 45 degree corners on the bowl, serifs on the stem's left
D = poly([(x, CT), (x + 14, CT), (x + 22, CT + 8), (x + 22, BL + 1 - 8), (x + 14, BL + 1), (x, BL + 1)])
D |= serif(x, x + ST - 1, CT, True, right=False) | serif(x, x + ST - 1, BL, False, right=False)
Dc = poly([(x + ST, CT + ST), (x + 11, CT + ST), (x + 13, CT + ST + 2), (x + 13, BL + 1 - ST - 2), (x + 11, BL + 1 - ST), (x + ST, BL + 1 - ST)])
stamp(D & ~Dc, GOLD)
x += 23 + GAP + SF

# ---- i: a flag serif on the top left, feet both sides, a round dot
I = box(x, XH, x + ST - 1, BL, 0) | serif(x, x + ST - 1, XH, True, right=False) | serif(x, x + ST - 1, BL, False)
stamp(I, GOLD)
dot = box(x, CT - 1, x + ST - 1, CT + 7, 3) | box(x + 1, CT, x + ST - 2, CT + 6, 0)
stamp(dot, GOLD)
x += ST + SF + GAP + SF

# ---- A: legs on a steady 1:4 slope, slab feet, a serif on the apex's left
A = poly([(x + 9, CT), (x + 22, CT), (x + 31, BL + 1), (x + 22, BL + 1), (x + 20.25, CT + 29), (x + 10.75, CT + 29), (x + 9, BL + 1), (x, BL + 1)])
A |= box(x + 5, CT, x + 12, CT + SH - 1, 1, bl=False, br=False)
A |= box(x - SF, BL - SH + 1, x + 9 + SF - 1, BL, 1, tl=False, tr=False) | box(x + 22 - SF + 1, BL - SH + 1, x + 31 + SF, BL, 1, tl=False, tr=False)
Ac = poly([(x + 15.5, CT + 10), (x + 18.5, CT + 22), (x + 12.5, CT + 22)])
stamp(A & ~Ac, GOLD)
right = x + 31 + SF

# ---- DUNGEON: serif small caps (stem 4, slab serifs 1 px out), starting just right of the S's spike
# (user: close to the S; same letter width and normal spacing, no stretching)
t0, t1, s4, cw = 4, 19, 4, 13
start = sx + 37 + GAP + 1
cg, extra = 4, 0
def sm(x0_, x1_, y, top, left=True, right=True):
    return serif(x0_, x1_, y, top, left, right, reach=1, tall=2, br=1)
x = start
for i, ch in enumerate('DUNGEON'):
    R = x + cw                       # right edge (poly coordinate); last pixel column is x + cw - 1
    if ch == 'D':
        g = poly([(x, t0), (R - 5, t0), (R, t0 + 5), (R, t1 + 1 - 5), (R - 5, t1 + 1), (x, t1 + 1)])
        g |= sm(x, x + s4 - 1, t0, True, right=False) | sm(x, x + s4 - 1, t1, False, right=False)
        c = poly([(x + s4, t0 + s4), (R - 6, t0 + s4), (R - 4, t0 + s4 + 2), (R - 4, t1 + 1 - s4 - 2), (R - 6, t1 + 1 - s4), (x + s4, t1 + 1 - s4)])
        stamp(g & ~c, SILV, 1); canvas[c] = 'k'
    elif ch == 'U':
        g = box(x, t0, R - 1, t1, 4, tl=False, tr=False) & ~box(x + s4, t0, R - 1 - s4, t1 - s4, 0)
        g |= sm(x, x + s4 - 1, t0, True) | sm(R - s4, R - 1, t0, True)
        stamp(g, SILV, 1)
    elif ch == 'N':
        g = box(x, t0, x + 2, t1, 0) | box(R - 3, t0, R - 1, t1, 0) | poly([(x, t0), (x + 4, t0), (R, t1 + 1), (R - 4, t1 + 1)])
        g |= sm(x, x + 2, t1, False) | sm(R - 3, R - 1, t0, True) | sm(x, x + 3, t0, True, right=False)
        stamp(g, SILV, 1)
    elif ch == 'G':
        outer = box(x, t0, R - 1, t1, 4)
        g = outer & ~box(x + s4, t0 + s4, R - 1, t1 - s4, 1, tr=False, br=False)
        g |= box(R - 6, t0 + 7, R, t0 + 9, 0) | box(R - 4, t0 + 7, R - 1, t1 - 2, 0)
        g &= box(x, t0, R, t1, 4)
        g &= ~box(R - 4, t0 + s4, R - 1, t0 + 6, 0)
        g |= box(R - 3, t0, R - 1, t0 + 5, 0) & outer
        stamp(g, SILV, 1)
    elif ch == 'E':
        g = box(x, t0, x + s4 - 1, t1, 0) | box(x, t0, R - 1, t0 + 3, 0) | box(x, t0 + 6, R - 4, t0 + 9, 0) | box(x, t1 - 3, R - 1, t1, 0)
        g |= box(R - 2, t0, R - 1, t0 + 5, 0) | box(R - 2, t1 - 5, R - 1, t1, 0) | sm(x, x + s4 - 1, t0, True, right=False) | sm(x, x + s4 - 1, t1, False, right=False)
        stamp(g, SILV, 1)
    elif ch == 'O':
        g = box(x, t0, R - 1, t1, 4)
        c = box(x + s4 + 1, t0 + s4, R - 2 - s4, t1 - s4, 1)
        stamp(g & ~c, SILV, 1); canvas[c] = 'k'
    x = R + cg + (1 if i < extra else 0)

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
