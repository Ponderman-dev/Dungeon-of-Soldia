# Logo v5 "chiselled metal, serif": straight cuts + 45 degree chamfers, bracketed slab serifs, smooth bevels
# (each edge shaded by the way it faces: light top-left, dark bottom-right). Layout after the user's sketch.
# Rows: . empty, k ink; gold: G highlight, a b c d bands, h shade, x X 3D side; silver: S, p q r u, t, y Y.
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


kind = np.full((H, W), '.', dtype='<U1')   # which metal each drawn px belongs to (for the 3D side)
tmap = np.zeros((H, W))                   # how far down its colour bands each px is (0 top .. 1 bottom), for restyling


def runs(m, n=3):
    """Keep only pixels that are part of a horizontal run of at least n (so highlight lines stay clean on slants)."""
    out = np.zeros_like(m)
    for y in range(H):
        x = 0
        row = m[y]
        while x < W:
            if row[x]:
                e = x
                while e < W and row[e]: e += 1
                if e - x >= n: out[y, x:e] = True
                x = e
            else:
                x += 1
    return out


def stamp(m, pal, span=None):
    """Ink ring, then the fill lit like a sheet of metal: colour bands from top to bottom (the same both sides, so
    every stroke looks even; `span` = the rows the bands run over, shared by a whole word so they line up), a 1 px
    highlight on top edges, a 1 px shade on bottom edges."""
    hi, bands, lo, k = pal
    r = ring(m)
    canvas[r] = 'k'; kind[r] = k
    if span is None:
        ys = np.nonzero(m.any(1))[0]
        span = (ys.min(), ys.max())
    y0, y1 = span
    t = np.clip((YY - y0) / max(1, y1 - y0), 0, 1)
    idx = np.zeros((H, W), int)
    for i, edge in enumerate(BANDS):
        idx[t >= edge] = i
    for i, ch in enumerate(bands):
        canvas[m & (idx == i)] = ch
    kind[m] = k
    tmap[m] = t[m]
    canvas[runs(m & ~sh(m, 0, 1))] = hi       # top edges
    canvas[runs(m & ~sh(m, 0, -1))] = lo      # bottom edges


BANDS = [0, 0.18, 0.5, 0.78]            # where each colour band starts, top (0) to bottom (1) of a letter
GOLD = ('G', ('a', 'b', 'c', 'd'), 'h', 'g')
SILV = ('S', ('p', 'q', 'r', 'u'), 't', 's')
CT, BL, ST = 28, 63, 9       # cap top, baseline, stem of OLDIA
SF, SH = 3, 3                # serif reach past the stem, serif height
WORD = (CT, BL)              # the gold bands run over the cap height of OLDIA (the S drop cap and short letters share them)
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
stamp(S, GOLD, WORD)
x = sx + 37 + GAP + 1

# ---- O: short (the height of the i), slot counter; OF sits on top of it
O = box(x, XH, x + 19, BL, 5)
Oc = box(x + 8, XH + 7, x + 11, BL - 7, 0)
stamp(O & ~Oc, GOLD, WORD)
ox, oh = x + 1, 9
o = box(ox, CT, ox + 7, CT + oh - 1, 2)
oc = box(ox + 3, CT + 3, ox + 4, CT + oh - 4, 0)
stamp(o & ~oc, SILV); canvas[oc] = 'k'
fx = ox + 10
f = box(fx, CT, fx + 2, CT + oh - 1, 0) | box(fx, CT, fx + 7, CT + 2, 0) | box(fx + 6, CT, fx + 7, CT + 3, 0) \
    | box(fx, CT + 4, fx + 5, CT + 5, 0) | box(fx - 1, CT + oh - 2, fx + 3, CT + oh - 1, 0)
stamp(f, SILV)
x += 20 + GAP + SF

# ---- L: serifs top (both sides) and bottom left; the foot ends in a beak serif going up
L = box(x, CT, x + ST - 1, BL, 0) | box(x, BL - ST + 1, x + 19, BL, 0)
L |= serif(x, x + ST - 1, CT, True) | serif(x, x + ST - 1, BL, False, right=False)
L |= box(x + 17, BL - ST - 5, x + 19, BL, 1, bl=False, br=False, tr=False) | poly([(x + 15, BL - ST + 1), (x + 17, BL - ST - 1), (x + 17, BL - ST + 1)])
stamp(L, GOLD, WORD)
x += 20 + GAP + SF

# ---- D: 45 degree corners on the bowl, serifs on the stem's left
D = poly([(x, CT), (x + 14, CT), (x + 22, CT + 8), (x + 22, BL + 1 - 8), (x + 14, BL + 1), (x, BL + 1)])
D |= serif(x, x + ST - 1, CT, True, right=False) | serif(x, x + ST - 1, BL, False, right=False)
Dc = poly([(x + ST, CT + ST), (x + 11, CT + ST), (x + 13, CT + ST + 2), (x + 13, BL + 1 - ST - 2), (x + 11, BL + 1 - ST), (x + ST, BL + 1 - ST)])
stamp(D & ~Dc, GOLD, WORD)
x += 23 + GAP + SF

# ---- i: a flag serif on the top left, feet both sides, a round dot
I = box(x, XH, x + ST - 1, BL, 0) | serif(x, x + ST - 1, XH, True, right=False) | serif(x, x + ST - 1, BL, False)
stamp(I, GOLD, WORD)
dot = box(x, CT - 1, x + ST - 1, CT + 7, 3) | box(x + 1, CT, x + ST - 2, CT + 6, 0)
stamp(dot, GOLD, WORD)
x += ST + SF + GAP + SF

# ---- A: legs on a steady 1:4 slope, slab feet, a serif on the apex's left
A = poly([(x + 9, CT), (x + 22, CT), (x + 31, BL + 1), (x + 22, BL + 1), (x + 20.25, CT + 29), (x + 10.75, CT + 29), (x + 9, BL + 1), (x, BL + 1)])
A |= box(x + 5, CT, x + 12, CT + SH - 1, 1, bl=False, br=False)
A |= box(x - SF, BL - SH + 1, x + 9 + SF - 1, BL, 1, tl=False, tr=False) | box(x + 22 - SF + 1, BL - SH + 1, x + 31 + SF, BL, 1, tl=False, tr=False)
Ac = poly([(x + 15.5, CT + 10), (x + 18.5, CT + 22), (x + 12.5, CT + 22)])
stamp(A & ~Ac, GOLD, WORD)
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
        stamp(g & ~c, SILV, (t0, t1)); canvas[c] = 'k'
    elif ch == 'U':
        g = box(x, t0, R - 1, t1, 4, tl=False, tr=False) & ~box(x + s4, t0, R - 1 - s4, t1 - s4, 0)
        g |= sm(x, x + s4 - 1, t0, True) | sm(R - s4, R - 1, t0, True)
        stamp(g, SILV, (t0, t1))
    elif ch == 'N':
        g = box(x, t0, x + s4 - 1, t1, 0) | box(R - s4, t0, R - 1, t1, 0) | poly([(x, t0), (x + 5, t0), (R, t1 + 1), (R - 5, t1 + 1)])
        g |= sm(x, x + s4 - 1, t1, False) | sm(R - s4, R - 1, t0, True) | sm(x, x + s4 - 1, t0, True, right=False)
        stamp(g, SILV, (t0, t1))
    elif ch == 'G':
        outer = box(x, t0, R - 1, t1, 4)
        g = outer & ~box(x + s4, t0 + s4, R - 1, t1 - s4, 1, tr=False, br=False)
        g |= box(R - 6, t0 + 7, R, t0 + 9, 0) | box(R - 4, t0 + 7, R - 1, t1 - 2, 0)
        g &= box(x, t0, R, t1, 4)
        g &= ~box(R - 4, t0 + s4, R - 1, t0 + 6, 0)
        g |= box(R - 3, t0, R - 1, t0 + 5, 0) & outer
        stamp(g, SILV, (t0, t1))
    elif ch == 'E':
        g = box(x, t0, x + s4 - 1, t1, 0) | box(x, t0, R - 1, t0 + 3, 0) | box(x, t0 + 6, R - 4, t0 + 9, 0) | box(x, t1 - 3, R - 1, t1, 0)
        g |= box(R - 2, t0, R - 1, t0 + 5, 0) | box(R - 2, t1 - 5, R - 1, t1, 0) | sm(x, x + s4 - 1, t0, True, right=False) | sm(x, x + s4 - 1, t1, False, right=False)
        stamp(g, SILV, (t0, t1))
    elif ch == 'O':
        g = box(x, t0, R - 1, t1, 4)
        c = box(x + s4 + 1, t0 + s4, R - 2 - s4, t1 - s4, 1)
        stamp(g & ~c, SILV, (t0, t1)); canvas[c] = 'k'
    x = R + cg + (1 if i < extra else 0)

# ---- the 3D side: every letter (with its ink line) pushed straight down DEPTH px in a darker tone of its metal;
# the lowest row darker still. Gold side x / X, silver side y / Y.
DEPTH = 4
shape = canvas != '.'
side = {'g': ('x', 'X'), 's': ('y', 'Y')}
for d in range(1, DEPTH + 1):
    src_k = sh(kind, 0, d) if False else np.vstack([np.full((d, W), '.'), kind[:-d]])
    src = np.vstack([np.zeros((d, W), bool), shape[:-d]])
    put = src & (canvas == '.')
    for k, (mid, low) in side.items():
        canvas[put & (src_k == k)] = mid
    canvas[put & (src_k == '.')] = 'x'
last = (canvas == 'x') | (canvas == 'y')
below = np.vstack([canvas[1:], np.full((1, W), '.')]) == '.'
canvas[(canvas == 'x') & below] = 'X'
canvas[(canvas == 'y') & below] = 'Y'

nz = np.nonzero(canvas != '.')
c = canvas[nz[0].min():nz[0].max() + 1, nz[1].min():nz[1].max() + 1]
rows = [''.join(r) for r in c]
if len(sys.argv) > 3:   # also save the shapes for the style review (docs/proposals/skill-fx/make-logo-review.py)
    sl = (slice(nz[0].min(), nz[0].max() + 1), slice(nz[1].min(), nz[1].max() + 1))
    np.savez(sys.argv[3], chars=c, kind=kind[sl], t=tmap[sl])
json.dump(rows, open(sys.argv[1], 'w'))
pal = {'.': (34, 44, 62), 'k': (22, 12, 18),
       'G': (255, 252, 222), 'a': (255, 240, 158), 'b': (255, 214, 72), 'c': (246, 172, 40), 'd': (222, 128, 30), 'h': (150, 74, 20),
       'x': (128, 58, 22), 'X': (82, 34, 18),
       'S': (255, 255, 255), 'p': (240, 238, 250), 'q': (206, 202, 228), 'r': (168, 160, 200), 'u': (132, 122, 170), 't': (84, 74, 118),
       'y': (70, 58, 100), 'Y': (44, 34, 66)}
img = np.array([[pal[ch] for ch in r] for r in rows], np.uint8)
Image.fromarray(img).resize((c.shape[1] * 4, c.shape[0] * 4), Image.NEAREST).save(sys.argv[2])
print(c.shape)
