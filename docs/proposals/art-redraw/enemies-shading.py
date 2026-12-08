# ENEMIES GET THE MINIONS' SHADING (user on the cohesion sheet: 'the other way around', 'don't change too
# drastically', 'just change shading'). NO shape changes: every outline and every pixel position stays. Only tones:
#   1. one solid SHADOW BLOCK on the right side of each part (the fill drops one tone there);
#   2. one LIGHT EDGE where the fill touches the outline on the left / top of the left side.
# Eyes, whites and glows are never touched. python3 enemies-shading.py <out.png> [ids...]
# Writes the before / after sheet + enemies-shaded-parts.json (ALL regular enemies, keys = ids in enemies.json).
import copy, json, os, sys
from PIL import Image, ImageDraw, ImageFont
import pilot
from pilot import render, floor, REPO
import enemies2b, enemies5, bosses1  # noqa: they add the extra colours to pilot.PAL

HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
OLD = {}
for n in '12345': OLD.update(J('enemies%s-parts.json' % n))
OLD = {k: OLD[k] for k in json.load(open(os.path.join(REPO, 'src/data/enemies.json'))) if k in OLD}
D = '0123456789abcdefghijklmnopqrstuvwxyz'
HEX = {'0x%06x' % v: k for k, v in pilot.PAL.items()}
KEEP = {'0x%06x' % pilot.PAL[c] for c in 'kwe'}
SHADOW_FROM = 0.64; LIGHT_TO = 0.45
# HAND CLEAN-UP (user: 'clean the rough ones by hand'), per enemy:
#   block=False  side-view creatures whose HEAD is on the right: no shadow block (it hid the face); the light runs along the back
#   top=0        goblins: no light on top of the ears (it made bright stair steps); light on the left edge only
#   light=False  tiny sprites: a light column + a shadow block was too busy on ~10 px
OPT = dict(rat=dict(block=False, top=0.8), hound=dict(block=False, top=0.8), worm=dict(block=False, top=0.8),
           boneRat=dict(block=False, light=False), goblin=dict(top=0), goblinArcher=dict(top=0), shaman=dict(top=0),
           swarmling=dict(light=False), mushling=dict(light=False), spiderling=dict(light=False))


def _mix(h, to, t):
    v = int(h, 16); c = [(v >> s) & 255 for s in (16, 8, 0)]
    return '0x%02x%02x%02x' % tuple(round(a + (b - a) * t) for a, b in zip(c, to))


def darker(h):
    l = pilot.DARK.get(HEX.get(h))
    return '0x%06x' % pilot.PAL[l] if l and l not in 'kp' else _mix(h, (0x1a, 0x10, 0x20), 0.32)


def lighter(h):
    l = pilot.LIGHT.get(HEX.get(h))
    return '0x%06x' % pilot.PAL[l] if l and l != 'w' else _mix(h, (255, 250, 235), 0.3)


def shade_part(p, light=True, block=True, top=0.3):
    a = p['art']; pal = list(a['palette']); g = [[None if c == '.' else pal[D.index(c)] for c in r] for r in a['rows']]
    H = len(g); W = len(g[0])
    xs = [x for r in g for x, c in enumerate(r) if c]; x0, x1 = min(xs), max(xs) + 1
    out_ = lambda x, y: not (0 <= y < H and 0 <= x < W) or g[y][x] is None
    ring = lambda x, y: not out_(x, y) and any(out_(x + dx, y + dy) for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)))
    shadows = {darker(c) for c in pal}             # tones that already ARE a shadow of something here
    new = [r[:] for r in g]
    for y in range(H):
        for x in range(W):
            c = g[y][x]
            if not c or c in KEEP or ring(x, y) or c in shadows: continue
            f = (x - x0 + 0.5) / (x1 - x0)
            if f >= SHADOW_FROM:
                if block: new[y][x] = darker(c)
            elif light and ((f <= LIGHT_TO and ring(x - 1, y)) or (f <= top and ring(x, y - 1))):
                new[y][x] = lighter(c)
    pal2 = []
    for r in new:
        for c in r:
            if c and c not in pal2: pal2.append(c)
    return dict(p, art=dict(a, palette=pal2, rows=[''.join('.' if c is None else D[pal2.index(c)] for c in r) for r in new]))


def shade(parts, **o): return {k: (shade_part(p, **o) if k in ('body', 'head') else copy.deepcopy(p)) for k, p in parts.items()}


NEW = {k: shade(v, **OPT.get(k, {})) for k, v in OLD.items()}


def sheet(out, ids):
    json.dump(NEW, open(os.path.join(HERE, 'enemies-shaded-parts.json'), 'w'), indent=1)
    Z = 6; per = 6; CW = 190; RH = 150; nrow = (len(ids) + per - 1) // per
    im = Image.new('RGB', (28 + CW * per, 44 + (RH * 2 + 30) * nrow + 6), (0x12, 0x10, 0x1c))
    d = ImageDraw.Draw(im); f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12)
    d.text((14, 12), 'ENEMY SHADING ONLY: today (top of each pair) and with the minions\' shading (bottom)', font=f1, fill=(0xf0, 0x8a, 0x6a))
    for i, k in enumerate(ids):
        x = 14 + (i % per) * CW; y = 44 + (i // per) * (RH * 2 + 30)
        for r, src in enumerate((OLD, NEW)):
            yy = y + r * RH; floor(d, x, yy, x + CW - 4, yy + RH - 3)
            spr, fx, fy = render(src[k], Z); im.paste(spr, (x + CW // 2 - fx, yy + RH - 12 - fy), spr)
        d.text((x + 4, y + RH * 2 + 2), k, font=f2, fill=(0xca, 0xc6, 0xdc))
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'enemies-shading.png')
    sheet(out, sys.argv[2:] or list(OLD))
