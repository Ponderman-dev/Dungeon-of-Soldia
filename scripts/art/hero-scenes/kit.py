# HERO SCENES kit: the picture behind each hero on their page. 130 x 200 art pixels, shown at 3x (390 x 600).
# Every pixel is a MATERIAL (a ramp of 7 colours, dark to light) and a level; lamps, fire and windows raise the level round
# them (ordered dither, so only ramp colours ever appear) and tint it. No outlines: edges are the next darker ramp step.
import math, random
import numpy as np
from PIL import Image
W, H = 130, 200
B = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
              [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]) / 64.0
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
ramp = lambda s: [hx(c) for c in s.split()]
def h2(*k):   # a steady random number 0..1 for these whole numbers
    n = 2166136261
    for v in k: n = ((n ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
    n ^= n >> 13; n = (n * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0
def noise(x, y, s, seed=0):   # smooth noise 0..1
    x /= s; y /= s; i, j = math.floor(x), math.floor(y); u, v = x - i, y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    a = h2(i, j, seed) * (1 - u) + h2(i + 1, j, seed) * u; b = h2(i, j + 1, seed) * (1 - u) + h2(i + 1, j + 1, seed) * u
    return a * (1 - v) + b * v

class Scene:
    def __init__(s, ramps, seed=1):
        s.r = {k: ramp(v) for k, v in ramps.items()}; s.names = list(s.r); s.R = random.Random(seed)
        s.mat = np.zeros((H, W), int); s.lev = np.zeros((H, W)); s.fix = {}; s.lamps = []; s.glow = np.zeros((H, W), bool)
    def put(s, x, y, m, l, lit=True):   # lit False = shines by itself (fire, sky): lamps leave it alone
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H: s.mat[y, x] = s.names.index(m); s.lev[y, x] = l; s.glow[y, x] = not lit
    def add(s, x, y, d):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H: s.lev[y, x] += d
    def poly(s, pts, m, l, lit=True):   # l = a level or a function (x, y) -> level
        ys = [p[1] for p in pts]
        for y in range(max(0, math.floor(min(ys))), min(H, math.ceil(max(ys)) + 1)):
            xs = []
            for i in range(len(pts)):
                (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
                if (y0 <= y + .5 < y1) or (y1 <= y + .5 < y0): xs.append(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(round(a), max(round(a) + 1, round(b))): s.put(x, y, m, l(x, y) if callable(l) else l, lit)
    def line(s, x0, y0, x1, y1, m, l, lit=True):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1): s.put(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), m, l, lit)
    def rows(s, x, y, art, key, lit=True, flip=False):   # a small thing typed as rows; key: letter -> (material, level)
        for j, r in enumerate(art):
            for i, c in enumerate(r[::-1] if flip else r):
                if c in key: s.put(x + i, y + j, *key[c], lit)
    def lamp(s, x, y, r, power, tint, k=0.35, squash=1.0): s.lamps.append((x, y, r, power, hx(tint), k, squash))
    def flame(s, x, y, h, w, m='fire', seed=0, lean=0):   # a tongue of fire: base centre (x, y), pale heart to red edge
        for j in range(h):
            t = j / h; sway = math.sin(t * 5 + seed) * 1.4 * t + lean * t * t; half = w * (0.62 + 0.55 * t - 1.17 * t * t * (1.15 - .15 * t)) * (.95 + .12 * math.sin(j * .9 + seed * 2))
            for i in range(-math.ceil(half), math.ceil(half) + 1):
                d = abs(i) / max(.6, half)
                if d <= 1: s.put(round(x + sway + i), y - j, m, max(1, min(6, 6.4 - d * 3.2 - t * 3.4)), False)
    def crystal(s, x, y, h, w, lean=0, m='ice', lit=False):   # an ice / stone shard: a light face, a dark face, a bright ridge
        tip = (x + lean, y - h); mid = (x + lean * .72, y - h * .74)
        s.poly([(x - w, y), (mid[0] - w, mid[1]), tip, (mid[0] + .2, mid[1] + 2), (x, y)], m, 4.2, lit)
        s.poly([(x, y), (mid[0] + .2, mid[1] + 2), tip, (mid[0] + w, mid[1] + 1), (x + w, y)], m, 2.6, lit)
        s.line(x - 1, y - 1, mid[0] - 1, mid[1] + 1, m, 5.4, lit); s.put(tip[0], tip[1] + 1, m, 6, lit)
    def render(s, path=None):
        im = np.zeros((H, W, 3), np.uint8)
        for y in range(H):
            for x in range(W):
                l = s.lev[y, x]; tint = [0, 0, 0]; k = 0.0
                if not s.glow[y, x]:
                    for (cx, cy, r, p, c, kk, sq) in s.lamps:
                        d = math.hypot(x - cx, (y - cy) * sq) / r
                        if d < 1:
                            f = (1 - d) ** 1.4; l += p * f; w = kk * min(1, f * 1.5); k += w; tint = [tint[i] + c[i] * w for i in range(3)]
                R = s.r[s.names[s.mat[y, x]]]; q = max(0, min(6, l)); i = int(q); c = R[min(6, i + ((q - i - .5) * 2.6 + .5 > B[y % 8, x % 8]))]   # flat steps, a narrow dither between them
                if k > 0:
                    t = [v / k for v in tint]; k = min(.5, k); k = k * 6; k = (int(k) + ((k % 1 - .5) * 2.6 + .5 > B[y % 8, x % 8])) / 6   # the tint in steps
                    c = tuple(round(c[i] * (1 - k) + (c[i] * .35 + t[i] * .65 * (.25 + sum(c) / 500)) * k) for i in range(3))
                im[y, x] = [max(0, min(255, v)) for v in c]
        out = Image.fromarray(im)
        if path: out.save(path)
        return out

# ONE-POINT ROOM: a back wall (x0..x1, down to `base`) and side walls / floor running to the eye point (vx, vy).
class Room:
    def __init__(r, x0, x1, base, vx, vy): r.x0, r.x1, r.base, r.vx, r.vy = x0, x1, base, vx, vy
    def at(r, x, y):   # -> ('back', X, Y) | ('left'/'right', depth 1 = back wall .. 0, Y) | ('floor', X, depth); X, Y as on the back wall
        sx = (x - r.vx) / ((r.x1 if x > r.vx else r.x0) - r.vx); sy = (y - r.vy) / (r.base - r.vy) if y > r.vy else 0
        s = max(1, sx, sy)
        if s == 1: return ('back', x, y, 1)
        if sy >= sx: return ('floor', (x - r.vx) / sy + r.vx, 1 / sy, sy)
        return ('left' if x < r.vx else 'right', 1 / sx, (y - r.vy) / sx + r.vy, sx)
