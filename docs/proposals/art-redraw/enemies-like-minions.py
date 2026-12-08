# ENEMIES FOLLOW THE MINIONS, gently (user on the cohesion sheet: 'the other way around', 'don't change too
# drastically'). TRIAL on 3 enemies before touching all 37. Same designs, only nudged towards the minions' build:
#   humanoids: head 2 px narrower, legs 1-2 px longer (less 'big head');  creatures: one light edge on the top-left.
# python3 enemies-like-minions.py <out.png>   Writes the sheet + enemies-like-minions-parts.json.
import copy, json, os, sys
from PIL import Image, ImageDraw, ImageFont
from pilot import PAL, render, floor
from heroes import hero
import enemies5  # noqa: extra colours

HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n)))
OLD = {}
for n in '12345': OLD.update(J('enemies%s-parts.json' % n))
NEW = {}

_r = hero(
    ['.CCCCCCCc.', 'CCCCCCCCcc', 'CCCCCCCCcc', 'CkhCCkhCcc', 'CkkCCkkCcc', '.CCCkCCcc.', '..CkCkCc..', '..cccccc..'],
    ['.CCCCCc.', 'CCkkkkcC', 'CcCCCCcC', 'C.kkkk.c', '..CCCc..', '.CCCCCc.', '.CC..Cc.', '.CC..Cc.', '.cc..cc.'],
    ['.s.', '.sd', '.sd', '.sd', '.sd', 'OOO', 'CCc', '.u.'], (1, 6), hand=(5.5, -7))
for _p in ('head', 'body'):
    _a = _r[_p]['art']; _a['palette'] = ['0x%06x' % PAL['d'] if c == '0x%06x' % PAL['u'] else c for c in _a['palette']]
NEW['risen_skeleton'] = _r

NEW['ice_knight'] = hero(
    ['w........w', 'ww.bbbb.ww', '.wbbbbbbB.', '.bbbbbbbBB', '.bNwNNwNBB', '.bNwNNwNBB', '.bbbNNbbBB', '..bbbbbBB.'],
    ['bbbbbbBb', 'bbwbbbBb', 'bbbbbbBb', '.bbbbBB.', '.NNwNNN.', '.bbbbBB.', '.bb..bB.', '.bb..bB.', '.bb..bB.', '.BB..BB.'],
    ['.w.', '.wb', '.wb', '.wb', '.wb', '.wb', '.wb', 'BBB', 'bbB', '.N.'], (1, 8), hand=(5.5, -8))


def light_edge(parts, fill, lit):
    """the stone colour turns one step lighter where the outline sits right above it or left of it"""
    out = copy.deepcopy(parts); D = '0123456789abcdefghijklmnopqrstuvwxyz'
    for p in out.values():
        a = p['art']; pal = a['palette']; rows = [list(r) for r in a['rows']]
        if fill not in pal: continue
        f = D[pal.index(fill)]; pal.append(lit); l = D[len(pal) - 1]
        edge = lambda x, y: not (0 <= y < len(rows) and 0 <= x < len(rows[0])) or rows[y][x] == '.'
        ring = lambda x, y: not edge(x, y) and any(edge(x + dx, y + dy) for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)))
        src = [r[:] for r in rows]
        for y in range(len(rows)):
            for x in range(len(rows[0])):
                if src[y][x] == f and (ring(x, y - 1) or ring(x - 1, y)): rows[y][x] = l
        a['rows'] = [''.join(r) for r in rows]
    return out
NEW['golem'] = light_edge(OLD['golem'], '0x%06x' % PAL['d'], '0x767e96')

ORDER = ['risen_skeleton', 'ice_knight', 'golem']


def sheet(out):
    json.dump(NEW, open(os.path.join(HERE, 'enemies-like-minions-parts.json'), 'w'), indent=1)
    m = J('minions-final-parts.json')
    rows = [('ENEMIES TODAY', [OLD[k] for k in ORDER]), ('ENEMIES NUDGED TOWARDS THE MINIONS', [NEW[k] for k in ORDER]),
            ('THE MINIONS (unchanged picks)', [m['skeleton'], m['spirit_knight'], m['gargoyle']])]
    Z = 6; CW = 190; RH = 190; im = Image.new('RGB', (28 + CW * 3, 44 + (RH + 26) * 3 + 6), (0x12, 0x10, 0x1c))
    d = ImageDraw.Draw(im); f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=13)
    d.text((14, 12), 'TRIAL: 3 enemies nudged towards the minions', font=f1, fill=(0xf0, 0x8a, 0x6a))
    for r, (lab, ps) in enumerate(rows):
        y = 44 + r * (RH + 26); d.text((14, y + 2), lab, font=f2, fill=(0xca, 0xc6, 0xdc))
        floor(d, 14, y + 22, im.width - 15, y + RH + 18)
        for i, p in enumerate(ps):
            spr, fx, fy = render(p, Z); im.paste(spr, (14 + i * CW + CW // 2 - fx + 20, y + RH - fy), spr)
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'enemies-like-minions.png'))
