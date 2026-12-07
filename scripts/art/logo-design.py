# Logo v3: one type system. Big letters: same cap height, stroke, wedge serifs, baseline, spacing.
# S = drop cap over both lines (OF in its upper curve), DUNGEON centred over OLDIA,
# balance: S top spike + tail (left) <-> A flag + bolt (right).
import json, sys
import numpy as np
from PIL import Image

W, H = 200, 110
canvas = np.full((H, W), '.', dtype='<U1')
YY, XX = np.mgrid[0:H, 0:W]
CX, CY = XX + 0.5, YY + 0.5


def rect(x0, y0, x1, y1):
    return (XX >= x0) & (XX <= x1) & (YY >= y0) & (YY <= y1)


def poly(pts):
    m = np.zeros((H, W), bool)
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        cond = ((y1 <= CY) & (CY < y2)) | ((y2 <= CY) & (CY < y1))
        xint = x1 + (CY - y1) * (x2 - x1) / ((y2 - y1) or 1e-9)
        m ^= cond & (CX < xint)
    return m


def ell(cx, cy, rx, ry):
    return ((CX - cx) / rx) ** 2 + ((CY - cy) / ry) ** 2 <= 1


def brush(path, step=0.2):
    m = np.zeros((H, W), bool)
    P = [path[0]] + path + [path[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = (np.array(P[j], float) for j in range(i - 1, i + 3))
        n = max(4, int(np.linalg.norm(p2[:2] - p1[:2]) / step))
        for k in range(n + 1):
            t = k / n
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            m |= ell(q[0], q[1], max(q[2], 0.6), max(q[2], 0.6))
    return m


def ring(f):
    d = f.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            d |= np.roll(np.roll(f, dy, 0), dx, 1)
    return d & ~f


def stamp(fill, cls, inner=None):
    canvas[ring(fill)] = 'k'
    canvas[fill] = cls
    if inner is not None:
        canvas[inner] = 'k'


def wedge(x0, x1, y, down, left=True, right=True, F=2, R=3):
    """Wedge serif on a stem x0..x1 at row y (top if down=True): flares F px out, tapering over R rows."""
    m = np.zeros((H, W), bool)
    for k in range(R):
        e = round(F * (R - k) / R + 0.49) if k < R - 1 else 1
        yy = y + k if down else y - k
        m |= rect(x0 - (e if left else 0), yy, x1 + (e if right else 0), yy)
    return m


# ---------- the system ----------
CT, BL = 40, 74          # cap top / baseline of OLDIA
SW = 8                   # stem width
HS = 7                   # horizontal stroke
GAP = 3                  # letter spacing (ink seam + air)

x = 50
# O: rounded box, slot counter
O = rect(x, CT, x + 21, BL) & ~(rect(x, CT, x + 2, CT + 2) & ~poly([(x, CT + 3), (x + 3, CT), (x + 22, CT), (x + 22, BL + 1), (x, BL + 1)]))
O = poly([(x + 4, CT), (x + 18, CT), (x + 22, CT + 4), (x + 22, BL - 3), (x + 18, BL + 1), (x + 4, BL + 1), (x, BL - 3), (x, CT + 4)])
Oc = poly([(x + 9, CT + HS), (x + 13, CT + HS), (x + 14, CT + HS + 1), (x + 14, BL - HS), (x + 13, BL - HS + 1), (x + 9, BL - HS + 1), (x + 8, BL - HS), (x + 8, CT + HS + 1)])
stamp(O & ~Oc, 'g')
xO = x + 22
# L
x = xO + GAP + 2
L = rect(x, CT, x + SW - 1, BL) | wedge(x, x + SW - 1, CT, True) | wedge(x, x + SW - 1, BL, False, right=False)
L |= rect(x, BL - HS + 1, x + 19, BL) | poly([(x + 16, BL - HS - 5), (x + 20, BL - HS - 7), (x + 20, BL + 1), (x + 16, BL + 1)])
L &= ~poly([(x + 2.5, CT - 1), (x + 5.5, CT - 1), (x + 4, CT + 2)])  # notch
stamp(L, 'g')
xL = x + 20
# D
x = xL + GAP + 1
cy, ry = (CT + BL + 1) / 2, (BL + 1 - CT) / 2
D = rect(x, CT, x + 11, BL) | (ell(x + 11, cy, 13, ry) & (XX >= x + 11)) | wedge(x, x + SW - 1, CT, True, right=False) | wedge(x, x + SW - 1, BL, False, right=False)
Dc = rect(x + SW, CT + HS, x + 11, BL - HS) | (ell(x + 11, cy, 13 - SW + 1, ry - HS) & (XX >= x + 11))
D &= ~poly([(x + 2.5, CT - 1), (x + 5.5, CT - 1), (x + 4, CT + 2)])
stamp(D & ~Dc, 'g')
xD = x + 24
# i
x = xD + GAP + 3
IT = CT + 11
I = rect(x, IT, x + SW - 1, BL) | wedge(x, x + SW - 1, IT, True) | wedge(x, x + SW - 1, BL, False)
I &= ~poly([(x + 2.5, IT - 1), (x + 5.5, IT - 1), (x + 4, IT + 2)])
stamp(I, 'g')
dot = ell(x + 4, CT + 3.5, 4.6, 4.6)
stamp(dot, 'g')
xI = x + SW + 2
# A (with flag behind it and bolt in front)
x = xI + GAP + 1
ax0, ax1 = x, x + 31
apL, apR = x + 12, x + 19
flag = brush([(apR - 1, CT + 5, 4.2), (apR + 7, CT - 2, 4.0), (apR + 15, CT - 12, 3.2), (apR + 20, CT - 22, 2.2), (apR + 24, CT - 30, 1.2), (apR + 28, CT - 33, 0.6)])
stamp(flag, 'f')
A = poly([(apL, CT), (apR, CT), (ax1, BL + 1), (ax1 - 11, BL + 1), (ax1 - 14, BL - 8), (ax0 + 14, BL - 8), (ax0 + 11, BL + 1), (ax0, BL + 1)])
A |= wedge(ax0 + 1, ax0 + 10, BL, False) | wedge(ax1 - 10, ax1 - 1, BL, False)
Ac = poly([(apL + 3.5, CT + 12), (apL + 7.5, CT + 23), (apL - 0.5, CT + 23)])
stamp(A & ~Ac, 'g')
bx = ax0 + 13
bolt = poly([(bx + 4, BL - 10), (bx + 11, BL - 10), (bx + 6, BL - 1), (bx + 11, BL - 1), (bx - 2, BL + 18), (bx + 1, BL + 4), (bx - 4, BL + 4)])
stamp(bolt, 'b')

# S drop cap (behind OF): uniform round brush, top spike, tapering tail that curls under
sx = 10
S = brush([(sx + 37, 17, 1.2), (sx + 34, 21, 4.0), (sx + 25, 23.5, 5.5), (sx + 14, 25, 5.5), (sx + 7, 32, 5.5),
           (sx + 10, 41, 5.5), (sx + 21, 47, 5.5), (sx + 32, 54, 5.5), (sx + 34, 62, 5.5), (sx + 27, 69, 5.5),
           (sx + 15, 69.5, 5.2), (sx + 6, 65, 4.4), (sx - 2, 66, 3.4), (sx - 6, 73, 2.4), (sx - 3, 79, 1.5), (sx + 3, 80, 0.7)])
# drawn under the letters that overlap it
under = canvas.copy()
canvas[:] = '.'
stamp(S, 'g')
canvas[under != '.'] = under[under != '.']
canvas[ring(S) & (canvas == '.')] = 'k'

# OF in the S's upper curve
ox, oy, oh = sx + 18, 31, 9
o = ell(ox + 3.5, oy + oh / 2, 3.6, oh / 2) & ~ell(ox + 3.5, oy + oh / 2, 1.2, 2.3)
stamp(o, 's', inner=ell(ox + 3.5, oy + oh / 2, 1.2, 2.3))
fx = ox + 9
f = rect(fx, oy, fx + 1, oy + oh - 1) | rect(fx, oy, fx + 6, oy + 1) | rect(fx, oy + 4, fx + 4, oy + 5)
stamp(f, 's')

# DUNGEON: small caps, same wedge style, centred over OLDIA
cw, cg, st = 13, 3, 3
t0, t1 = 20, 35
mid = (50 + ax1) / 2
x0 = round(mid - (7 * cw + 6 * cg) / 2)
def small(i):
    return x0 + i * (cw + cg)
for i, ch in enumerate('DUNGEON'):
    x = small(i)
    if ch == 'D':
        g = rect(x, t0, x + 6, t1) | (ell(x + 6, (t0 + t1 + 1) / 2, 6, (t1 + 1 - t0) / 2) & (XX >= x + 6))
        c = rect(x + st, t0 + st, x + 6, t1 - st) | (ell(x + 6, (t0 + t1 + 1) / 2, 3, (t1 + 1 - t0) / 2 - st) & (XX >= x + 6))
        stamp(g & ~c, 's', inner=c)
    elif ch == 'U':
        g = rect(x, t0, x + st - 1, t1 - 4) | rect(x + cw - st, t0, x + cw - 1, t1 - 4) | (ell(x + 6, t1 - 4, 6, 5) & ~ell(x + 6, t1 - 4, 3, 2) & (YY >= t1 - 4))
        stamp(g, 's')
    elif ch == 'N':
        g = rect(x, t0, x + st - 1, t1) | rect(x + cw - st, t0, x + cw - 1, t1) | poly([(x, t0), (x + 4, t0), (x + cw, t1 + 1), (x + cw - 4, t1 + 1)])
        stamp(g, 's')
    elif ch == 'G':
        e = ell(x + 6, (t0 + t1 + 1) / 2, 6, (t1 + 1 - t0) / 2)
        g = e & ~ell(x + 6, (t0 + t1 + 1) / 2, 3, (t1 + 1 - t0) / 2 - st) & ~rect(x + 7, t0 + 3, x + cw, t0 + 6)
        g |= rect(x + 6, t0 + 7, x + cw - 1, t0 + 9) & e | rect(x + cw - st, t0 + 7, x + cw - 1, t1 - 2) & e
        stamp(g, 's')
    elif ch == 'E':
        g = rect(x, t0, x + st - 1, t1) | rect(x, t0, x + cw - 1, t0 + st - 1) | rect(x, t0 + 5, x + cw - 3, t0 + 5 + st - 2) | rect(x, t1 - st + 1, x + cw - 1, t1)
        stamp(g, 's')
    elif ch == 'O':
        e = ell(x + 6, (t0 + t1 + 1) / 2, 6, (t1 + 1 - t0) / 2)
        c = ell(x + 6, (t0 + t1 + 1) / 2, 2.6, (t1 + 1 - t0) / 2 - st)
        stamp(e & ~c, 's', inner=c)

nz = np.nonzero(canvas != '.')
c = canvas[nz[0].min():nz[0].max() + 1, nz[1].min():nz[1].max() + 1]
rows = [''.join(r) for r in c]
json.dump(rows, open(sys.argv[1], 'w'))
pal = {'.': (40, 50, 70), 'k': (20, 12, 16), 'g': (240, 190, 60), 's': (225, 220, 235), 'b': (150, 220, 255), 'f': (190, 120, 40)}
img = np.array([[pal[ch] for ch in r] for r in rows], np.uint8)
Image.fromarray(img).resize((c.shape[1] * 4, c.shape[0] * 4), Image.NEAREST).save(sys.argv[2])
print(c.shape)
