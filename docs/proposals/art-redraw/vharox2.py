# VHAROX, round 2 (user: 'make several different designs'): a = the front-view dragon, b = a limbless SERPENT wyrm
# seen from the side (coiled, spine of lightning fins, small wing, bolt tail), c = THUNDERHEAD (the dragon rising out
# of a storm cloud that throws bolts), d = STORM-CHARGED (darker dragon, lightning-yellow horns and claws).
# python3 vharox2.py <out.png>
import math, sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1

# ---------- b: serpent (side view, faces left) ----------
HEAD = '''
..........CC.....
.........cC......
....KKKKKDDDK....
..KKDDDDDDDEEDK..
.KDDDDDeeDDDEEDDK
KDDDDDDDDDDDDDDDD
KDwDwDwDDDDDDDDDD
.KKKKKKKKDDDDDDDD
...KwKwKlllDDDDD.
....KlllllllDDD..
.....KKKKKKK.....
'''
WING = '''
........KK.....
......KKQQK....
....KKQQqQQK...
..KKQQqqqQQQK..
KKQQqqqqQqQQQK.
.KQqqqqQqqQQQK.
..KQqqQ.QqQQK..
...KQQ...QQK...
'''
BOLT = '''
..ee
.eeo
ee..
.ee.
..e.
'''


def serpent():
    W, H = 58, 44; g = [['.'] * W for _ in range(H)]
    pts = [(8, 20), (10, 30), (22, 37), (38, 36), (49, 28), (47, 17), (37, 12), (26, 14), (17, 13)]   # tail -> neck
    def cr(p0, p1, p2, p3, t):
        return tuple(0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t ** 3) for i in (0, 1))
    path = []
    ext = [pts[0]] + pts + [pts[-1]]
    for i in range(len(pts) - 1):
        for k in range(24): path.append(cr(ext[i], ext[i + 1], ext[i + 2], ext[i + 3], k / 24))
    n = len(path)
    def disc(cx, cy, r, c, only=None):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                if 0 <= y < H and 0 <= x < W and (x - cx) ** 2 + (y - cy) ** 2 <= r * r and (only is None or g[y][x] in only): g[y][x] = c
    info = []
    for i, (x, y) in enumerate(path):
        x2, y2 = path[min(i + 1, n - 1)]; x1, y1 = path[max(i - 1, 0)]
        dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy) or 1
        info.append((x, y, -dy / L, dx / L, 1.2 + 2.6 * min(1, i / (n * 0.35))))            # normal points to his back
    for i, (x, y, nx, ny, r) in enumerate(info):                                          # lightning fins on the back, drawn first
        if i % 9 == 4 and i > 20:
            for k in range(3): disc(x + nx * (r + k), y + ny * (r + k), 0.8, 'e' if k else 'o')
    for x, y, nx, ny, r in info: disc(x, y, r, 'D')
    for x, y, nx, ny, r in info: disc(x - nx * r * 0.55, y - ny * r * 0.55, r * 0.45, 'l', only='D')    # pale belly
    for x, y, nx, ny, r in info: disc(x + nx * r * 0.5, y + ny * r * 0.5, 0.5, 'E', only='D')            # light on the back
    for grid, x0, y0, over in ((WING, 30, 1, False), (HEAD, 3, 6, True), (BOLT, 5, 15, True)):
        for dy_, row in enumerate(rows_of(grid)):
            for dx_, c in enumerate(row):
                if c != '.' and (over or g[y0 + dy_][x0 + dx_] == '.'): g[y0 + dy_][x0 + dx_] = c
    return finish(g)


# ---------- c: thunderhead ----------
CLOUD = '''
........ssss......sssKDEDDllll
......sslllss..sssllllssDDllll
....ssllllllsssllllllllllsslll
...sllllsslllllllsslllllllllll
..sslllsssslllllssssllllllllll
..ssssssssssslssssssssslllllss
..sdssssssssssssssssssssssssss
...ddsssdddsssssdddssssssdddss
....ddddd.ddddddd.dddddddd.ddd
......e.....e.........e.......
.....ee....ee........ee.......
.....e......e.........ee......
....e......e...........e......
'''


def thunderhead():
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'
    try: return finish(mirror('\n'.join(rows_of(v1.VHAROX)[:30] + rows_of(CLOUD))))
    finally: pilot.EDGE[1] = old


# ---------- d: storm-charged ----------
def charged():
    col = dict(D='K', K='N', E='D', H='E', C='e', c='o')
    g = [[col.get(c, c) for c in r] for r in mirror(v1.VHAROX)]
    for dy, r in enumerate(rows_of(v1.TAIL)):
        for dx, c in enumerate(r):
            if c != '.' and g[30 + dy][42 + dx] == '.': g[30 + dy][42 + dx] = col.get(c, c) if c not in 'eo' else c
    for x, y in ((3, 1), (3, 2)): g[y][x] = 'e'; g[y][59 - x] = 'e'
    for x, y in ((27, 19), (26, 21), (27, 23), (26, 25), (27, 27), (26, 29)): g[y][x] = 'e'; g[y][59 - x] = 'e'    # charge running up his belly plates
    return finish(g)


# the serpent (b in the first run) came out as a plain ring and is left off the sheet
S = {'a  DRAGON': ('the front-view dragon from before', v1.vharox()),
     'b  THUNDERHEAD': ('rises out of a storm cloud that throws bolts', thunderhead()),
     'c  STORM-CHARGED': ('darker, lightning-yellow horns and claws', charged())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox2.png', S, 'VHAROX: three designs', 'vharox2-parts.json', Z=5, per=3, CW=340, RH=300)
