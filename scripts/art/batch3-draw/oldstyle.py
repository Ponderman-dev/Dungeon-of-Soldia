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

def tri(L, a, b, c, mat): L.poly([a, b, c], mat)

def arrow(L, x0, x1, y, shaft=CYAN, tip=WHITE):
    # an arrow nocked and pointing right (ready to shoot)
    L.line([(x0, y), (x1 - 1, y)], shaft); L.dot(x1, y, tip); L.dot(x1 - 1, y - 1, tip); L.dot(x1 - 1, y + 1, tip)
    L.dot(x0, y - 1, '#5fa3b0'); L.dot(x0, y + 1, '#5fa3b0')

# ---------------------------------------------------------------- RIMEBONE ARCHER (old relatives: Skeleton Archer, Goblin Archer)
def rime_A():
    # GLACIER QUIVER: a hunched skeleton with a fan of big icicles sticking up from its back (the silhouette),
    # one eye blazing cyan, the other cracked; an icicle arrow already nocked and aimed.
    W, H = 20, 25
    back, head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H), Layer(W, H)
    for (bx, tip) in (((2, 13), (0, 3)), ((4, 12), (3, 1)), ((6, 12), (7, 4))):
        tri(back, (bx[0] - 1, bx[1]), (bx[0] + 2, bx[1]), tip, 'ice')
    ribs(body, 8, 14, 'bone')
    skull(head, 9, 5, 10, 8, 'bone', eyes=PUPIL)
    head.dot(10, 8, CYAN); head.dot(11, 8, WHITE); head.dot(10, 9, CYAN); head.dot(11, 9, CYAN)   # blazing eye
    head.line([(6, 6), (7, 8), (6, 10)], '#5a6078')                                                # crack
    head.ellipse(7, 5, 3, 1.6, 'ice')                                                              # frost cap
    bow(wpn, 14, 9, 13, 'ice', WHITE)
    arrow(wpn, 9, 19, 15)
    fist(wpn, 13, 14, 'bone')
    return finish(('back', part(back, W, H, [5, 14])), ('body', part(body, W, H, [8, 25])), ('head', part(head, W, H, [9, 13])), ('weapon', part(wpn, W, H, [14, 15])))

def rime_B():
    # YETI HUNTER: a skeleton wearing a shaggy white pelt and a horned beast skull as a hood, cyan eye in the
    # beast's eye hole, arrow nocked.
    W, H = 20, 25
    head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H)
    # shaggy pelt with a zigzag hem
    body.poly([(3, 11), (13, 11), (14, 20), (12, 22), (10, 20), (8, 22), (6, 20), (4, 22), (2, 20)], 'steel')
    for lx in (5, 9): body.poly([(lx, 21), (lx + 2, 21), (lx + 2, 25), (lx, 25)], 'bone')
    # beast skull hood: a long snout to the front, two curling horns
    head.ellipse(8, 7.5, 5.5, 4.8, 'bone')
    head.poly([(10, 6), (15, 7), (15, 10), (10, 11)], 'bone')
    head.poly([(4, 4), (2, 0), (1, 1), (3, 5)], 'wood'); head.poly([(9, 3), (11, 0), (13, 1), (11, 4)], 'wood')
    head.dot(10, 7, PUPIL); head.dot(11, 7, CYAN); head.dot(11, 8, PUPIL)
    for tx in (12, 14): head.dot(tx, 10, WHITE)
    head.dot(13, 10, PUPIL)
    bow(wpn, 15, 9, 13, 'wood', CYAN)
    arrow(wpn, 10, 19, 15)
    fist(wpn, 14, 14, 'bone')
    return finish(('body', part(body, W, H, [8, 25])), ('head', part(head, W, H, [8, 12])), ('weapon', part(wpn, W, H, [15, 15])))

def rime_C():
    # CRYSTAL-GROWN: ice crystals have grown THROUGH this skeleton: a big cluster bursting out of one shoulder,
    # a shard through the skull, both eyes glowing; its bow is a curved crystal.
    W, H = 20, 25
    xtal, head, body, wpn = Layer(W, H), Layer(W, H), Layer(W, H), Layer(W, H)
    ribs(body, 8, 14, 'bone')
    for a, b, c in (((2, 15), (5, 14), (1, 7)), ((4, 14), (7, 14), (5, 8)), ((1, 16), (3, 16), (0, 11))):
        tri(xtal, a, b, c, 'blue')
    skull(head, 9, 5, 10, 8, 'bone', eyes=PUPIL, glow=CYAN)
    tri(head, (10, 5), (12, 5), (13, 0), 'ice')                                                    # shard through the skull
    bow(wpn, 14, 9, 13, 'ice', WHITE)
    arrow(wpn, 9, 19, 15, shaft='#9ab8ea')
    fist(wpn, 13, 14, 'bone')
    return finish(('crystals', part(xtal, W, H, [4, 14])), ('body', part(body, W, H, [8, 25])), ('head', part(head, W, H, [9, 13])), ('weapon', part(wpn, W, H, [14, 15])))

# ---------------------------------------------------------------- COIL CRAWLER (old relatives: Cave Worm, Armored Beetle)
def segs(L, centres, r, mat):
    # round segments along a path, a dark line between neighbours
    for (x, y) in centres: L.ellipse(x, y, r, r * 0.9, mat)
    for (x1, y1), (x2, y2) in zip(centres, centres[1:]):
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        L.dot(int(mx), int(my), M[mat][0]); L.dot(int(mx), int(my) - 1, M[mat][0]); L.dot(int(mx), int(my) + 1, M[mat][0])

def legs(L, xs, y, mat):
    for x in xs:
        L.px(x, y, mat); L.px(x, y + 1, mat); L.px(x - 1, y + 2, mat)

def zap(L, pts):
    for (x, y) in pts: L.dot(x, y, YEL)

def coil_A():
    # REARING: the front half rears up in an arch like a striking snake, mandibles open wide,
    # antennae crackling; gold segments with a copper coil on each.
    W, H = 26, 20
    b = Layer(W, H)
    path = [(3, 16), (7, 16), (11, 15), (14, 12), (16, 9), (18, 6)]
    legs(b, [3, 7, 11], 18, 'wood')
    segs(b, path, 3.2, 'gold')
    b.ellipse(21, 5, 3.8, 3.4, 'steel')
    tri(b, (23, 6), (26, 5), (24, 8), 'steel'); tri(b, (23, 7), (26, 10), (23, 9), 'steel')     # open mandibles
    b.dot(24, 7, '#c8403a')                                                                         # mouth
    b.dot(21, 4, WHITE); b.dot(22, 4, PUPIL)
    b.line([(20, 2), (19, 0)], '#7a4e2e'); b.line([(22, 2), (24, 0)], '#7a4e2e')
    zap(b, [(18, 0), (25, 0), (20, 1)])
    for (x, y) in path[:4]: b.dot(x, int(y - 3), '#c8403a')
    return finish(('body', part(b, W, H, [13, 20])))

def coil_B():
    # SCRAP MILLIPEDE: a humped back of blue plates with a glowing coil spring showing between them,
    # one big round lens eye, sparks hopping between the plates.
    W, H = 27, 17
    b = Layer(W, H)
    path = [(3, 13), (7, 11), (11, 10), (15, 10), (19, 11)]
    legs(b, [3, 6, 9, 12, 15, 18], 14, 'steel')
    for (x, y), r in zip(path, (2.8, 3.6, 4.2, 4.2, 3.6)): b.ellipse(x, y, r, r * 0.9, 'blue')
    for (x1, y1), (x2, y2) in zip(path, path[1:]):
        mx = (x1 + x2) // 2; b.dot(mx, int((y1 + y2) / 2) - 3, YEL); b.dot(mx, int((y1 + y2) / 2) - 2, '#b86a1e')
    b.ellipse(23, 11, 3.6, 3.4, 'steel')
    for dx in (0, 1):
        for dy in (0, 1): b.dot(23 + dx, 10 + dy, CYAN)
    b.dot(23, 10, WHITE); b.dot(25, 13, PUPIL); b.dot(26, 13, PUPIL)
    zap(b, [(9, 4), (13, 3), (17, 4)])
    return finish(('body', part(b, W, H, [13, 17])))

def coil_C():
    # TESLA TAIL: a scorpion-like crawler whose tail curls up over its back and ends in a copper coil ball
    # crackling with lightning.
    W, H = 24, 22
    b = Layer(W, H)
    legs(b, [5, 9, 13, 17], 18, 'steel')
    segs(b, [(6, 16), (10, 16), (14, 16), (18, 16)], 3.2, 'steel')
    segs(b, [(4, 12), (4, 8), (7, 5)], 2.4, 'steel')
    b.ellipse(11, 4, 3, 3, 'gold')
    b.line([(9, 4), (13, 4)], '#7a4e2e'); b.line([(9, 2), (13, 2)], '#b86a1e')
    zap(b, [(15, 1), (16, 3), (14, 0), (8, 0), (16, 6)])
    b.ellipse(21, 15, 3, 2.8, 'steel')
    b.dot(21, 14, CYAN); b.dot(22, 14, PUPIL); tri(b, (23, 16), (24, 18), (22, 17), 'steel')
    return finish(('body', part(b, W, H, [12, 22])))

# ---------------------------------------------------------------- ABYSS SPAWN (fodder; old relatives: Slime, Mushling)
def abyss_A():
    # GRINNING SPLIT: a void blob whose huge toothy grin runs right across it: the split line IS the mouth.
    W, H = 16, 13
    b = Layer(W, H)
    b.ellipse(8, 7, 7.5, 5.6, 'abyss')
    b.poly([(1, 11), (3, 13), (4, 11)], 'abyss'); b.poly([(11, 11), (13, 13), (14, 11)], 'abyss')  # drips
    b.line([(2, 8), (14, 8)], '#1a1020')
    for x in range(3, 14, 2): b.dot(x, 7, WHITE)
    for x in range(4, 14, 2): b.dot(x, 9, WHITE)
    b.dot(5, 4, '#e986b2'); b.dot(10, 4, '#e986b2'); b.dot(6, 4, PUPIL); b.dot(11, 4, PUPIL)
    return finish(('body', part(b, W, H, [8, 13])))

def abyss_B():
    # MANY EYES: a goo pinched at the waist (already splitting), five eyes of different sizes, two little tentacles.
    W, H = 17, 14
    b = Layer(W, H)
    b.ellipse(5, 8, 4.6, 5, 'purple'); b.ellipse(12, 8.5, 4.6, 4.6, 'purple')
    b.stroke([(2, 4), (1, 1)], 0.9, 0.6, 'purple'); b.stroke([(14, 5), (16, 2)], 0.9, 0.6, 'purple')
    for (x, y, big) in ((4, 6, True), (12, 7, True), (7, 10, False), (10, 4, False), (14, 10, False)):
        b.dot(x, y, WHITE); b.dot(x + 1, y, PUPIL) if big else None
        if big: b.dot(x, y + 1, WHITE); b.dot(x + 1, y + 1, PUPIL)
        else: b.dot(x, y, '#ffe880')
    return finish(('body', part(b, W, H, [8, 14])))

def abyss_C():
    # VOID EGG: a cracked bone shell on the bottom, void goo bulging out of the top with one big eye and tendrils.
    W, H = 15, 15
    b = Layer(W, H)
    b.ellipse(7.5, 6, 5, 4.6, 'abyss')
    b.stroke([(3, 4), (1, 1)], 0.8, 0.5, 'abyss'); b.stroke([(12, 4), (14, 1)], 0.8, 0.5, 'abyss')
    b.poly([(2, 8), (4, 10), (6, 8), (8, 10), (10, 8), (12, 10), (13, 8), (13, 13), (11, 15), (4, 15), (2, 13)], 'bone')
    for dx in (0, 1, 2):
        for dy in (0, 1): b.dot(6 + dx, 5 + dy, '#e0559a')
    b.dot(7, 5, PUPIL); b.dot(7, 6, PUPIL); b.dot(6, 5, WHITE)
    b.line([(9, 11), (8, 13)], '#5a6078')
    return finish(('body', part(b, W, H, [7, 15])))

ZOOM = {'abyssSpawn': 2}  # fodder are drawn at 2x in the game
DESIGNS = {
    'rimeArcher': [('A', 'Glacier quiver: a hunched skeleton with a fan of big icicles sticking up from its back, one eye blazing cyan, the other cracked, an icicle arrow nocked and aimed.', rime_A),
                   ('B', 'Yeti hunter: a skeleton in a shaggy white pelt with a horned beast skull as a hood, arrow nocked.', rime_B),
                   ('C', 'Crystal-grown: ice crystals have grown THROUGH it, a cluster bursting out of one shoulder and a shard through the skull.', rime_C)],
    'coilCrawler': [('A', 'Rearing: the front half rears up like a striking snake, mandibles wide open, antennae crackling.', coil_A),
                    ('B', 'Scrap millipede: a humped back of blue plates with a glowing coil spring between them and one big lens eye.', coil_B),
                    ('C', 'Tesla tail: a scorpion-like crawler whose tail curls over its back into a crackling copper coil ball.', coil_C)],
    'abyssSpawn': [('A', 'Grinning split: a huge toothy grin runs right across it; the split line IS its mouth.', abyss_A),
                   ('B', 'Many eyes: a goo pinched at the waist (already splitting), five eyes, two little tentacles.', abyss_B),
                   ('C', 'Void egg: goo with one big eye bulging out of a cracked bone shell.', abyss_C)],
}

if __name__ == '__main__':
    out = sys.argv[1]; ids = sys.argv[2:] or list(DESIGNS)
    os.makedirs(out, exist_ok=True)
    for id in ids:
        opts = [{'label': l, 'idea': idea, 'parts': fn()} for l, idea, fn in DESIGNS[id]]
        json.dump({'id': id, 'zoom': ZOOM.get(id, 3), 'style': 'old-style redesign (oldstyle.py)', 'options': opts}, open(f'{out}/{id}.json', 'w'), indent=1)
        print('wrote', id)
