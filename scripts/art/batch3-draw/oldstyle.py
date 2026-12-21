# OLD-STYLE REDESIGN of the batch-3 enemies (session 77, user: "this looks worse, let's redesign wholly").
# Drawn FROM SCRATCH the way the old enemies are: small chibi shapes (a skeleton = 12x11 head on an 8x11 body,
# ~180-300 pixels of art), flat shading by rule (light edge top-left, 2-pixel shadow bottom-right), a COLOURED
# 1-pixel outline per material, ONLY the old colour ramps, near-black only for pupils, few hand details.
# Usage (repo root): python3 scripts/art/batch3-draw/oldstyle.py <out dir> [enemy ids...]
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import Layer, render, to_part

# Old ramps as [outline, shadow, base, light] (scripts/art/match-old-style.mjs RAMPS, docs/systems/art.md)
M = {
    'blue':   ['#24306e', '#3b5fc4', '#6f9bea', '#9ab8ea'],
    'ice':    ['#346878', '#5fa3b0', '#a4dfe4', '#bfe7e6'],
    'bone':   ['#5a6078', '#b8ac90', '#efe6cf', '#f4ecd7'],
    'wood':   ['#4a2e22', '#7a4e2e', '#a87a48', '#c2a079'],
    'purple': ['#4a2e80', '#5f3da0', '#7a4fc0', '#a884e0'],
    'gold':   ['#7a4e2e', '#b86a1e', '#f2b63c', '#ffe880'],
    'steel':  ['#3a2e4a', '#5a6078', '#8e96ac', '#c4cad8'],
    'robe':   ['#2c2238', '#44385f', '#5a4c78', '#8c809a'],
    'abyss':  ['#2c2238', '#372b4b', '#44385f', '#5a4c78'],
    'red':    ['#7a2030', '#c8403a', '#f07850', '#f49f7e'],
    'green':  ['#2c5a34', '#4f8f3a', '#8cc24a', '#c8e87a'],
    'pink':   ['#8a2f66', '#e0559a', '#e986b2', '#f4f2ea'],
    'teal':   ['#346878', '#5fa3b0', '#a4dfe4', '#bfe7e6'],
}
PUPIL, WHITE, CYAN, YEL = '#1a1020', '#f4f2ea', '#a4dfe4', '#ffe880'

def part(layer, W, H, anchor):
    # canvas (0,0) = top-left; feet on the bottom row, middle at W/2 -> game coords
    return to_part(render(layer, M), -W / 2, -H, anchor)

def finish(*named):
    return {n: p for n, p in named}

# ---------------------------------------------------------------- shared bits
def skull(L, cx, top, w=10, h=8, mat='bone', eyes=PUPIL, glow=None):
    # a chibi skull: round dome + narrow jaw, 2x2 eye holes, teeth row
    L.ellipse(cx, top + h * 0.45, w / 2, h * 0.45 + 0.3, mat)
    L.poly([(cx - w / 2 + 2, top + h * 0.6), (cx + w / 2 - 2, top + h * 0.6), (cx + w / 2 - 2, top + h + 1), (cx - w / 2 + 2, top + h + 1)], mat)
    ey = int(top + h * 0.45)
    for ex in (int(cx - 3), int(cx + 1)):
        for dx in (0, 1):
            for dy in (0, 1): L.dot(ex + dx, ey + dy, eyes)
        if glow: L.dot(ex + 1, ey, glow)
    for tx in range(int(cx - 2), int(cx + 2), 2): L.dot(tx, int(top + h), PUPIL)

def ribs(L, cx, top, mat='bone'):
    # spine + ribcage + pelvis + two leg bones (8 wide, 11 tall like the old skeleton)
    L.poly([(cx - 3, top), (cx + 3, top), (cx + 3, top + 4), (cx - 3, top + 4)], mat)
    L.poly([(cx - 1, top + 4), (cx + 1, top + 4), (cx + 1, top + 6), (cx - 1, top + 6)], mat)
    L.poly([(cx - 3, top + 6), (cx + 3, top + 6), (cx + 3, top + 8), (cx - 3, top + 8)], mat)
    for lx in (cx - 3, cx + 1):
        L.poly([(lx, top + 8), (lx + 2, top + 8), (lx + 2, top + 11), (lx, top + 11)], mat)
    L.dot(int(cx - 2), top + 2, '#b8ac90' if mat == 'bone' else None) if False else None

def fist(L, x, y, mat):
    # a small clear fist (2x2) gripping the weapon
    for dx in (0, 1):
        for dy in (0, 1): L.px(x + dx, y + dy, mat)

def bow(L, x, top, h, mat='wood', string=WHITE):
    # a bow held upright beside the body (the old archers hold it this way), curve to the right
    for i in range(h):
        t = i / (h - 1); bx = x + round(2 * (1 - (2 * t - 1) ** 2))
        L.px(bx, top + i, mat)
    for i in range(1, h - 1): L.dot(x - 1, top + i, string)

# ---------------------------------------------------------------- RIMEBONE ARCHER (old relatives: Skeleton Archer, Goblin Archer)
def rime_A():
    # ice skeleton: pale-ice bones, a three-spike ice crown, cyan glowing eyes, an ice bow
    W, H = 16, 24
    head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H)
    ribs(body, 7, 13, 'ice')
    skull(head, 7, 3, 10, 8, 'bone', eyes=PUPIL, glow=CYAN)
    for sx, sh in ((3, 2), (7, 3), (11, 2)):
        head.poly([(sx - 1, 3), (sx + 1, 3), (sx, 3 - sh)], 'ice')
    bow(wpn, 12, 8, 14, 'ice', WHITE)
    fist(wpn, 12, 14, 'bone')
    return finish(('body', part(body, W, H, [7, 24])), ('head', part(head, W, H, [7, 12])), ('weapon', part(wpn, W, H, [12, 15])))

def rime_B():
    # frost ranger: a blue hood over a bone skull face, ice-blue cloak, a wooden bow with a frost string
    W, H = 16, 24
    head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H)
    body.poly([(3, 12), (11, 12), (12, 22), (2, 22)], 'blue')
    for lx in (4, 8): body.poly([(lx, 22), (lx + 2, 22), (lx + 2, 24), (lx, 24)], 'bone')
    head.ellipse(7, 7.5, 6, 6, 'blue')
    head.poly([(6, 0), (8, 0), (9, 3), (5, 3)], 'blue')
    for x in range(4, 10):
        for y in range(6, 12): head.px(x, y, 'bone')
    for ex in (4, 8):
        head.dot(ex, 8, PUPIL); head.dot(ex + 1, 8, CYAN)
    head.dot(6, 10, PUPIL); head.dot(8, 10, PUPIL)
    bow(wpn, 12, 8, 14, 'wood', CYAN)
    fist(wpn, 12, 14, 'bone')
    return finish(('body', part(body, W, H, [7, 24])), ('head', part(head, W, H, [7, 13])), ('weapon', part(wpn, W, H, [12, 15])))

def rime_C():
    # frost-helmed skeleton: a steel helm with two little horns, a teal scarf, bone body, bone bow
    W, H = 16, 24
    head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H)
    ribs(body, 7, 13, 'bone')
    body.poly([(3, 12), (11, 12), (11, 14), (3, 14)], 'teal')
    body.poly([(9, 13), (11, 13), (12, 17), (10, 17)], 'teal')
    skull(head, 7, 4, 10, 8, 'bone', eyes=PUPIL, glow=CYAN)
    head.poly([(2, 7), (12, 7), (12, 4), (10, 2), (4, 2), (2, 4)], 'steel')
    head.poly([(2, 4), (3, 4), (1, 0)], 'bone'); head.poly([(11, 4), (12, 4), (13, 0)], 'bone')
    bow(wpn, 12, 8, 14, 'bone', CYAN)
    fist(wpn, 12, 14, 'bone')
    return finish(('body', part(body, W, H, [7, 24])), ('head', part(head, W, H, [7, 12])), ('weapon', part(wpn, W, H, [12, 15])))

# ---------------------------------------------------------------- COIL CRAWLER (old relatives: Cave Worm, Armored Beetle)
def segs(L, n, x0, y, r, mat, step):
    # round segments with a dark line between them (in the material's outline colour), so they read as segments
    for i in range(n): L.ellipse(x0 + i * step, y, r, r * 0.9, mat)
    for i in range(1, n):
        x = int(x0 + i * step - step / 2)
        L.line([(x, int(y - r * 0.9) + 1), (x, int(y + r * 0.9) - 1)], M[mat][0])

def legs(L, xs, y, mat):
    # little 2-pixel bent legs under each segment
    for x in xs:
        L.px(x, y, mat); L.px(x, y + 1, mat); L.px(x - 1, y + 2, mat)

def face(L, x, y, glow, mouth=True):
    # one clear eye (white + pupil + glow pixel) and a mouth line, the old Cave Worm way
    L.dot(x, y, WHITE); L.dot(x + 1, y, PUPIL); L.dot(x, y - 1, glow)
    if mouth: L.line([(x + 1, y + 3), (x + 3, y + 3)], PUPIL)

def coil_A():
    # brass centipede: 4 round gold segments, a steel head with cyan eyes, one copper coil sparking on its back
    W, H = 27, 16
    b = Layer(W, H)
    legs(b, [4, 8, 12, 16], 12, 'wood')
    segs(b, 4, 4, 8.5, 3.6, 'gold', 4.2)
    b.ellipse(21.5, 8, 4.4, 4.2, 'steel')
    b.poly([(25, 10), (27, 11), (25, 13)], 'steel')
    b.poly([(9, 5), (12, 5), (12, 2), (9, 2)], 'red')
    b.dot(10, 1, CYAN); b.dot(11, 0, WHITE); b.dot(12, 1, CYAN)
    face(b, 22, 7, CYAN)
    return finish(('body', part(b, W, H, [13, 14])))

def coil_B():
    # blue armoured crawler: 3 blue plates, a lightning rod on its back, yellow sparks, steel mandibles
    W, H = 27, 18
    b = Layer(W, H)
    legs(b, [5, 10, 15], 13, 'steel')
    segs(b, 3, 5, 10.5, 4, 'blue', 5)
    b.ellipse(20.5, 10, 4.2, 3.8, 'blue')
    b.poly([(24, 12), (27, 11), (27, 13), (24, 14)], 'steel')
    b.poly([(10, 7), (11, 7), (11, 1), (10, 1)], 'steel')
    b.dot(9, 0, YEL); b.dot(12, 0, YEL); b.dot(10, 0, WHITE); b.dot(11, 0, YEL)
    face(b, 21, 9, YEL)
    return finish(('body', part(b, W, H, [13, 16])))

def coil_C():
    # battery bug: a dark steel body carrying 3 glowing green cells, cyan sparks between them
    W, H = 27, 16
    b = Layer(W, H)
    legs(b, [4, 9, 14, 18], 12, 'steel')
    segs(b, 3, 5, 9.5, 3.8, 'steel', 5)
    b.ellipse(21.5, 9, 4, 3.6, 'steel')
    for cx in (4, 9, 14):
        b.poly([(cx, 7), (cx + 3, 7), (cx + 3, 2), (cx, 2)], 'green')
    b.dot(8, 3, CYAN); b.dot(13, 3, CYAN)
    face(b, 22, 8, YEL)
    return finish(('body', part(b, W, H, [13, 14])))

# ---------------------------------------------------------------- ABYSS SPAWN (fodder; old relatives: Slime, Mushling)
def abyss_A():
    # two dark lobes stuck together along a glowing purple seam, one pink eye each: you see where it splits
    W, H = 16, 12
    b = Layer(W, H)
    b.ellipse(5, 7, 4.5, 4.6, 'abyss'); b.ellipse(11, 7, 4.5, 4.6, 'abyss')
    b.line([(8, 3), (8, 11)], '#a884e0')
    b.dot(4, 6, '#e986b2'); b.dot(5, 6, WHITE); b.dot(11, 6, '#e986b2'); b.dot(12, 6, WHITE)
    return finish(('body', part(b, W, H, [8, 12])))

def abyss_B():
    # round void slime with two cyan cores inside, like a cell about to divide
    W, H = 16, 12
    b = Layer(W, H)
    b.ellipse(8, 7, 7, 5.2, 'purple')
    b.poly([(1, 11), (15, 11), (15, 12), (1, 12)], 'purple')
    for cx in (5, 10):
        b.dot(cx, 7, CYAN); b.dot(cx + 1, 7, CYAN); b.dot(cx, 8, CYAN); b.dot(cx + 1, 8, '#5fa3b0')
    b.dot(5, 4, PUPIL); b.dot(10, 4, PUPIL)
    return finish(('body', part(b, W, H, [8, 12])))

def abyss_C():
    # squat sack budding two little heads, a red crack down the middle where it will tear
    W, H = 16, 13
    b = Layer(W, H)
    b.ellipse(8, 8.5, 6.5, 4.5, 'robe')
    b.ellipse(4.5, 4, 2.6, 2.4, 'robe'); b.ellipse(11.5, 4, 2.6, 2.4, 'robe')
    b.line([(8, 5), (8, 12)], '#c8403a')
    b.dot(4, 4, '#f07850'); b.dot(11, 4, '#f07850')
    b.dot(3, 6, WHITE); b.dot(12, 6, WHITE)
    return finish(('body', part(b, W, H, [8, 13])))

ZOOM = {'abyssSpawn': 2}  # fodder are drawn at 2x in the game
DESIGNS = {
    'rimeArcher': [('A', 'Ice skeleton: pale ice bones, a three-spike ice crown, cyan glowing eyes, an ice bow.', rime_A),
                   ('B', 'Frost ranger: blue hood over a bone face with cyan eyes, wooden bow with a frost string.', rime_B),
                   ('C', 'Skeleton in a horned steel helm and a teal scarf, bone bow.', rime_C)],
    'coilCrawler': [('A', 'Brass centipede: gold segments, a steel head with cyan eyes, a copper coil sparking on its back.', coil_A),
                    ('B', 'Blue armoured crawler with a lightning rod on its back and yellow sparks.', coil_B),
                    ('C', 'Battery bug: a steel body carrying 3 glowing green cells.', coil_C)],
    'abyssSpawn': [('A', 'Two dark lobes stuck together along a purple seam, a pink eye each: you see where it splits.', abyss_A),
                   ('B', 'Round void slime with two cyan cores inside, a cell about to divide.', abyss_B),
                   ('C', 'Squat sack budding two little heads, a red crack where it will tear.', abyss_C)],
}

if __name__ == '__main__':
    out = sys.argv[1]; ids = sys.argv[2:] or list(DESIGNS)
    os.makedirs(out, exist_ok=True)
    for id in ids:
        opts = [{'label': l, 'idea': idea, 'parts': fn()} for l, idea, fn in DESIGNS[id]]
        json.dump({'id': id, 'zoom': ZOOM.get(id, 3), 'style': 'old-style redesign (oldstyle.py)', 'options': opts}, open(f'{out}/{id}.json', 'w'), indent=1)
        print('wrote', id)
