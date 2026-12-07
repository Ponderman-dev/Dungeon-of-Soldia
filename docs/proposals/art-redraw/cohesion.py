# ART REDRAW: COHESION PASS on the 10 picked heroes (user: 'tweak all at the same time so everybody is more cohesive,
# and take care of the worries'). Shapes stay as picked; this only evens things out:
#   1. EYES: every hero with a visible face gets the same eyes (2 px tall, black): berserker, rogue, cleric changed.
#   2. MAGE was too dark on the floor: robe one step lighter (dusky purple instead of near-black).
#   3. WARDEN vs KNIGHT (both grey helmets): the warden's cage + armour become rusty bronze iron.
#   4. ARCHER vs CLERIC (both green tops): the cleric's dress is white with a green sash + hem.
#   (samurai thin ribbon was tried and rejected: user 'ronin keep long ribbon'.)
# Run:  python3 docs/proposals/art-redraw/cohesion.py <out.png>   Writes the before / after sheet + cohesion-parts.json.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
from pilot import render, floor, part, styled
from heroes import hero
from knights2 import recolour
import fists
from final import FINAL

ORDER = ['knight', 'berserker', 'rogue', 'archer', 'samurai', 'mage', 'cleric', 'necromancer', 'bard', 'alchemist']
NAMES = dict(bard='warden', necromancer='necromage')
NEW = {k: FINAL[k][1] for k in ORDER}
CHANGED = {}

# berserker: same eyes
bb = __import__('berserker-bear')
_h = list(bb.BEAR); _h[6] = 'uwffkfffkFwU'
_mace = fists.wpn(['.l.s.', 'llssd', '.lsd.', 'ssddd', '.d.d.', '..d..', '..d..', '..u..', 'ffu..', '..U..'], (2, 8), (6.5, -7))  # shaded ball (user: 'mace needs shading as well')
_b = bb.fla(_h); NEW['berserker'] = dict(_b, weapon=_mace); CHANGED['berserker'] = 'eyes, mace'

# rogue: same eyes
r2 = __import__('rogue2')
_r = hero(r2.HOOD[:6] + ['vVffkfffkFVV', 'vVffkfffkFVV'] + r2.MASK, ['vvvvvvVV', 'VvppppVV', 'fvppppVf', 'VvppppVV', 'VuuuoUUV',
          'VvvvvVVV', 'Vpp..ppV', '.pp..pp.', '.kk..kk.'], r2.DAGGER, (1, 6))
NEW['rogue'] = dict(_r, weapon=fists.ROGUE['weapon'], offhand=fists.ROGUE['offhand']); CHANGED['rogue'] = 'eyes'

# mage: lighter robe
ms = __import__('mage-storm')
NEW['mage'] = ms.storm(ms.ORB, dict(N=0x54427a, e=0xf8a040)); CHANGED['mage'] = 'lighter robe'

# cleric: white dress, same eyes
cf = __import__('cleric-forest'); ch = __import__('cleric-hair'); cc = __import__('cleric')
_rows = cf.hair(ch.LONG, 'l', 's'); _rows[4] = _rows[3]
NEW['cleric'] = cc.cl(ch.TOP + _rows, cf.WHITE, cc.staff(cc.LEAF)); CHANGED['cleric'] = 'white dress, eyes'

# warden: rusty bronze iron (not the hook)
wc = __import__('warden-cage')
_w = recolour(wc.WARDEN, dict(d=0xb08458, p=0x70543a)); _w['weapon'] = wc.WARDEN['weapon']
def _no_black_rim(pt, keep_last=0):  # the grey shadow's outline was black: on bronze it read as a black edge (user)
    a = pt['art']; pal = a['palette']; rows = [list(r) for r in a['rows']]
    k = '0123456789abcdefghijklmnopqrstuvwxyz'[pal.index('0x1a1020')]; o = '0123456789abcdefghijklmnopqrstuvwxyz'[pal.index('0x%06x' % 0x70543a)]
    H = len(rows) - keep_last; W = len(rows[0])
    for y in range(H):
        for x in range(W):
            if rows[y][x] == k and any(not (0 <= yy < len(rows) and 0 <= xx < W) or rows[yy][xx] == '.'
                                       for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))):
                rows[y][x] = o
    return dict(pt, art=dict(a, rows=[''.join(r) for r in rows]))
_w['head'] = _no_black_rim(_w['head']); _w['body'] = _no_black_rim(_w['body'], keep_last=2)  # boots stay black
NEW['bard'] = _w; CHANGED['bard'] = 'bronze iron'


def sheet(out):
    json.dump(NEW, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cohesion-parts.json'), 'w'), indent=1)
    Z = 5; CW = 86; LW = 70; RH = 160
    Wd = LW + CW * 10 + 12; Hd = 46 + RH * 2 + 26 + 150
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=16); f2 = ImageFont.load_default(size=11)
    d.text((12, 12), 'COHESION PASS: before (top) and after (bottom)', font=f1, fill=(0xf0, 0x8a, 0x6a))
    for r, (lab, src) in enumerate((('BEFORE', {k: FINAL[k][1] for k in ORDER}), ('AFTER', NEW))):
        y = 46 + r * RH; floor(d, LW, y, Wd - 13, y + RH - 5); d.text((10, y + 60), lab, font=f2, fill=(0xca, 0xc6, 0xdc))
        for i, k in enumerate(ORDER):
            spr, fx, fy = render(src[k], Z); im.paste(spr, (LW + i * CW + CW // 2 - 6 - fx, y + RH - 38 - fy), spr)
            d.text((LW + i * CW + 4, y + RH - 32), NAMES.get(k, k), font=f2, fill=(0xca, 0xc6, 0xdc))
            if r: d.text((LW + i * CW + 4, y + RH - 19), CHANGED.get(k, 'same'), font=f2, fill=(0xf0, 0x8a, 0x6a) if k in CHANGED else (0x6c, 0x68, 0x86))
    y = 46 + RH * 2
    d.text((12, y + 4), 'GAME SIZE (as big as on the phone): before, then after', font=f2, fill=(0xca, 0xc6, 0xdc))
    floor(d, LW, y + 24, Wd - 13, y + 168)
    for r, src in enumerate(({k: FINAL[k][1] for k in ORDER}, NEW)):
        for i, k in enumerate(ORDER):
            spr, fx, fy = render(src[k], 3); im.paste(spr, (LW + 10 + i * CW, y + 92 + r * 72 - fy), spr)
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'cohesion.png')
