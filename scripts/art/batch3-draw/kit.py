# Pixel drawing kit for big sprites: shapes per LAYER (one layer = one game part), then outline + top-left light by
# rule, then hand details. Materials = ramps [outline, shadow, base, light].
import json, math

class Layer:
    def __init__(self, W, H):
        self.W, self.H = W, H
        self.m = {}      # (x, y) -> material name (shape pixels)
        self.d = {}      # (x, y) -> '#rrggbb' hand details (drawn last, over everything)
    def inside(self, x, y): return 0 <= x < self.W and 0 <= y < self.H
    def px(self, x, y, mat):
        if self.inside(x, y): self.m[(x, y)] = mat
    def poly(self, pts, mat):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            cy = y + 0.5; xs = []
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
                if (y1 <= cy < y2) or (y2 <= cy < y1): xs.append(x1 + (cy - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(math.floor(a + 0.5)), int(math.floor(b + 0.5))): self.px(x, y, mat)
    def ellipse(self, cx, cy, rx, ry, mat):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1: self.px(x, y, mat)
    def stroke(self, pts, r0, r1, mat):
        # a thick line along pts, radius going from r0 to r1 (tails, necks, legs, bones)
        n = len(pts) - 1; total = sum(math.dist(pts[i], pts[i + 1]) for i in range(n)); run = 0
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[i + 1]; L = math.dist(pts[i], pts[i + 1]); steps = max(1, int(L * 3))
            for s in range(steps + 1):
                t = s / steps; x, y = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
                r = r0 + (r1 - r0) * ((run + L * t) / total if total else 0)
                if r < 0.75: self.px(int(x), int(y), mat)
                else: self.ellipse(x, y, r, r, mat)
            run += L
    def line(self, pts, color):
        # a 1-pixel hand line in a fixed colour (bones, lightning)
        for i in range(len(pts) - 1):
            (x1, y1), (x2, y2) = pts[i], pts[i + 1]; n = int(max(abs(x2 - x1), abs(y2 - y1))) or 1
            for s in range(n + 1): self.dot(round(x1 + (x2 - x1) * s / n), round(y1 + (y2 - y1) * s / n), color)
    def dot(self, x, y, color):
        if self.inside(x, y): self.d[(x, y)] = color
    def erase(self, pts):
        for p in pts: self.m.pop(p, None); self.d.pop(p, None)

def render(layer, mats):
    # -> {(x, y): '#rrggbb'}: outline around the shape, light on top-left edges, shadow on bottom-right, details on top.
    out = {}
    m = layer.m
    for (x, y), mat in m.items():
        o, sh, base, li = mats[mat]
        c = base
        up, left = (x, y - 1) in m, (x - 1, y) in m
        down, right = (x, y + 1) in m, (x + 1, y) in m
        down2, right2 = (x, y + 2) in m, (x + 2, y) in m
        if not up or not left: c = li
        if not down or not right or not down2 or not right2: c = sh
        if (not up or not left) and (not down or not right): c = base
        out[(x, y)] = c
    for (x, y), mat in m.items():
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in m and layer.inside(*q): out.setdefault(q, mats[mat][0])
    for k, c in layer.d.items(): out[k] = c
    return out

def to_part(pix, ox, oy, anchor):
    # pixels -> a game part (trimmed), palette indexed; anchor in canvas pixels.
    xs = [p[0] for p in pix]; ys = [p[1] for p in pix]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); w, h = x1 - x0 + 1, y1 - y0 + 1
    cols = sorted(set(pix.values())); assert len(cols) <= 36, len(cols)
    key = '0123456789abcdefghijklmnopqrstuvwxyz'
    rows = [''.join(key[cols.index(pix[(x, y)])] if (x, y) in pix else '.' for x in range(x0, x1 + 1)) for y in range(y0, y1 + 1)]
    return {'x': ox + x0 + w / 2, 'y': oy + y0 + h / 2, 'w': w, 'h': h, 'anchor': [anchor[0] - x0, anchor[1] - y0],
            'art': {'palette': ['0x' + c[1:] for c in cols], 'rows': rows}}

def ramp(base, k=1.0):
    # [outline, shadow, base, light] from one base colour
    r, g, b = (int(base[i:i + 2], 16) for i in (1, 3, 5))
    f = lambda s: '#%02x%02x%02x' % tuple(max(0, min(255, int(v * s))) for v in (r, g, b))
    lift = lambda a: '#%02x%02x%02x' % tuple(min(255, int(v + (255 - v) * a)) for v in (r, g, b))
    return [f(0.32), f(0.68), base, lift(0.35)]
