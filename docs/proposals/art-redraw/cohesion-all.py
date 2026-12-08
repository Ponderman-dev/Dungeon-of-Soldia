# COHESION SHEET: every picked design side by side at ONE zoom, on the floor tiles (heroes, minions, enemies, bosses).
# Reads the picked parts files only (draws nothing new). python3 cohesion-all.py <out.png> [zoom]
# Also prints a check table: height in px, outline colours, how much pure ink (0x1a1020) sits on the silhouette edge.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
from pilot import render, floor, REPO

HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
ENEMY_IDS = list(json.load(open(os.path.join(REPO, 'src/data/enemies.json'))))
BOSS_IDS = dict(GRUKK='grukk', RASK='rask', VESH='vesh', MORTHUL='morthul', IGNATIUS='ignatius', SELA='sela', VHAROX='vharox')
BOSS_IDS.update({'BROOD MOTHER': 'brood_mother', 'FROST WARDEN': 'frost_warden'})

heroes = J('cohesion-parts.json')
minions = J('minions-final-parts.json')
bosses = J('bosses-final-parts.json')
enemies = J('enemies-shaded-parts.json')   # the picked enemies with the minions' shading (enemies-shading.py)
enemies = {k: enemies[k] for k in ENEMY_IDS if k in enemies}          # the game's own order
MISSING = [k for k in ENEMY_IDS if k not in enemies and k not in BOSS_IDS.values()]
HERO_NAMES = dict(bard='warden', necromancer='necromage')

GROUPS = [('HEROES', {HERO_NAMES.get(k, k): v for k, v in heroes.items()}, 10),
          ('MINIONS (fight for the heroes)', minions, 10),
          ('ENEMIES', enemies, 10),
          ('BOSSES', bosses, 5)]


def stats(parts):
    """height (px above the feet), the outline colours, and the share of ink on the outer edge."""
    spr, fx, fy = render(parts, 1); px = spr.load(); W, H = spr.size
    edge = {}
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and any(not (0 <= xx < W and 0 <= yy < H) or not px[xx, yy][3]
                                   for xx, yy in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                c = '%02x%02x%02x' % px[x, y][:3]; edge[c] = edge.get(c, 0) + 1
    n = sum(edge.values()); top = sorted(edge.items(), key=lambda e: -e[1])[:3]
    return fy, W, ' '.join('%s:%d%%' % (c, 100 * v // n) for c, v in top), 100 * edge.get('1a1020', 0) // n


def sheet(out, Z):
    f1 = ImageFont.load_default(size=18); f2 = ImageFont.load_default(size=11)
    PAD = 14; rows = []
    for title, G, per in GROUPS:
        items = list(G.items())
        for i in range(0, len(items), per): rows.append((title if i == 0 else None, items[i:i + per], per))
    Wd = 0; rh = []
    for title, items, per in rows:
        sp = [render(p, Z) for _, p in items]
        cw = max(max(s[0].width for s in sp) + 14, 96)
        rh.append((max(s[2] for s in sp) + 14, cw, sp)); Wd = max(Wd, PAD * 2 + cw * per)
    Hd = 44 + sum(h + 34 + (26 if r[0] else 0) for (h, _, _), r in zip(rh, rows)) + 10
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    d.text((PAD, 12), 'COHESION SHEET: every picked design at the same zoom (x%d)' % Z, font=f1, fill=(0xf0, 0x8a, 0x6a))
    y = 44
    for (h, cw, sp), (title, items, per) in zip(rh, rows):
        if title: d.text((PAD, y + 4), title, font=f1, fill=(0xca, 0xc6, 0xdc)); y += 26
        floor(d, PAD, y, Wd - PAD - 1, y + h + 28)
        for i, ((nm, _), (spr, fx, fy)) in enumerate(zip(items, sp)):
            cx = PAD + (Wd - 2 * PAD) * (2 * i + 1) // (2 * per)
            im.paste(spr, (cx - fx, y + h - fy), spr)
            tw = d.textlength(nm, font=f2); d.text((cx - tw / 2, y + h + 8), nm, font=f2, fill=(0xf4, 0xf2, 0xea))
        y += h + 34
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'cohesion-all.png'), int(sys.argv[2]) if len(sys.argv) > 2 else 4)
    if MISSING: print('NO NEW DESIGN FOR:', MISSING)
    for title, G, _ in GROUPS:
        print('\n' + title)
        for k, p in G.items():
            h, w, top, ink = stats(p); print('  %-16s h %2d w %2d  ink edge %3d%%  %s' % (k, h, w, ink, top))
