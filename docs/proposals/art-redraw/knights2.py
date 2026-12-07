# ART REDRAW: 8 MORE knight designs (6-13), each with its OWN shape AND colours (user: 'need more variation').
# Run:  python3 docs/proposals/art-redraw/knights2.py <out.png>   Writes the sheet + knights2-parts.json (game format).
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
from pilot import render, floor, PAL
from heroes import hero
from knights import SWORD


def recolour(parts, swap):
    m = {'0x%06x' % PAL[ch]: '0x%06x' % v for ch, v in swap.items()}
    return {k: dict(p, art=dict(p['art'], palette=[m.get(c, c) for c in p['art']['palette']])) for k, p in parts.items()}


LANCE = ['..l', '..l', '..l', 'RRu', 'RRu', '.Ru', '..u', '..u', '..u', '..u', '..u', '..u', '..u', '..u', '..U']
K = {}
K['6 Shield bearer'] = ('teal, big cross shield', recolour(hero(
    ['...llllss...', '.lllllllsss.', 'llllllllsssd', 'llllllllsssd', 'lkkkkkkkkkkd', 'lkwwkkkkwwkd', 'lllllllssssd',
     'llllllllssdd', '..ffffffFF..', '...ffffFF...'],
    ['..sBBBBBBs', 'lllllBBBBl', 'lBBwBlBBNl', 'lBwwwlBBN.', 'lBBwBlouU.', '.lBwlBBBN.', '..lss..sd.', '...ss..sd.', '...UU..UU.'],
    SWORD, (2, 8), hand=(6.5, -8)), dict(N=0x1e5a60, B=0x2f9a98, b=0x7ae0d0)))
K['7 Valkyrie'] = ('winged helm, gold, spear', hero(
    ['w..........w', 'ww........ww', 'wwoooooooOww', '.ooooooooOO.', '.ooooooooOO.', '.offffffffO.', '.offkfffkFO.',
     '.offkfffkFO.', '..fffffffF..', '...fffffF...'],
    ['oooooooO', 'ooeeooOo', 'fooooOOf', '.oooooO.', '.uuuuuU.', '.wwwwwl.', '.ff..fF.', '.oo..oO.'],
    ['.l.', 'lll', 'lll', '.l.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.U.'], (1, 9)))
K['8 Legionary'] = ('red crest, gold, short sword', hero(
    ['...RRRRRR...', '..RRRRRRRM..', '.ooooooooOO.', 'ooooooooooOO', 'oooffffffoOO', 'ooffkfffkFOO', 'ooffkfffkFOO',
     'oOfffffffFOO', '.offfffffFO.', '...fffffF...'],
    ['MooooooM', 'MoeooeOM', 'foooooOf', '.RRRRRM.', '.uRuRuM.', '.RRRRRM.', '.ff..fF.', '.uu..uU.'],
    ['.l.', 'lls', 'lls', 'lls', 'lls', 'ooO', '.u.', '.o.'], (1, 6), hand=(5.5, -7)))
K['9 Hedge knight'] = ('kettle hat, green cloak, axe', hero(
    ['....ssss....', '...ssssssd..', '..sssssssd..', 'ssssssssssdd', '.uffffffffU.', '.uffkfffkFU.', '.uffkfffkFU.',
     '..fuuuuuuF..', '...uuuuuU...'],
    ['gguuuuGg', 'ggutuUGg', 'fgutuUGf', '.guuuUG.', '.UUoUUU.', '.sssssd.', '.ss..sd.', '.UU..UU.'],
    ['.ull.', '.ulls', '.ulls', '.ul..', '.u...', '.u...', '.u...', '.u...', '.U...'], (1, 6), hand=(5.5, -7)))
K['10 Rune knight'] = ('purple plate, glowing blade', hero(
    ['.....vv.....', '...vvvvvV...', '..vvvvvvvV..', '.vvvvvvvvvV.', 'vvvvvvvvvvVV', 'vkkkkkkkkkkV', 'vkbbbkkbbbkV',
     'vvvvvkkvvVVV', '.vvvvkkvVVV.', '..vvvvvVVV..'],
    ['xvvvvvVx', 'vvvbbvVv', 'VvvbbvVV', '.vvvvVV.', '.VVoVVV.', '.vvvvVV.', '.vv..vV.', '.vv..vV.', '.kk..kk.'],
    ['..b..', '.bbB.', '.bwB.', '.bbB.', '.bwB.', '.bbB.', '.bbB.', 'xxxxv', '..V..', '..V..'], (2, 8)))
K['11 Jouster'] = ('wedge helm, red checks, lance', hero(
    ['..llllss....', '.llllllsss..', 'lllllllssss.', 'llllllllssss', 'lllllllkkkkk', 'lllllllsssss', 'llllllllsssd',
     '.lllllllssd.', '..lllllssd..', '...sssddd...'],
    ['sRRwwRRs', 'lRRwwRRl', 'lwwRRwwl', '.wwRRww.', '.uuuouU.', '.RRwwRM.', '.ss..sd.', '.ss..sd.', '.UU..UU.'],
    LANCE, (2, 10)))
K['12 Dwarf'] = ('short, big beard, hammer', hero(
    ['...ssssss...', '..ssssssssd.', '.sssssssssdd', 'ooooooooooOO', 'sfffffsfffFd', 'sffkffsfkfFd', 'rrrrfFFrrrrO',
     'rrrrrrrrrrrO', 'rrrrrrrrrrOO', '.rrrrrrrrrO.', '..rrrrrrOO..', '...rrrrOO...'],
    ['sssBBBBsss', 'lssBBBBsdl', 'll.BBBN.ll', '..uuuouU..', '..ss..sd..', '.UUU..UUU.'],
    ['sssss', 'slssd', 'sssdd', '..u..', '..u..', '..u..', '..u..', '..u..', '..U..'], (2, 6), hand=(6.5, -5)))
K['13 Sun knight'] = ('yellow tabard, red sun', hero(
    ['.......RR...', '..llllllRR..', '.lllllllsRs.', 'llllllllsssd', 'llllllllsssd', 'lkklkklkksdd', 'lkklkklkksdd',
     'llllllllsssd', 'lldldlsdsddd', '.llllssssdd.', '..ssssdddd..'],
    ['seeeeees', 'leeRReel', 'leRRRRel', '.eeRRee.', '.uuuouU.', '.eeeeeo.', '.ss..sd.', '.ss..sd.', '.UU..UU.'],
    SWORD, (2, 8)))


def sheet(out, K=K, title='KNIGHT: 8 more designs, each with its own colours', name='knights2-parts.json'):
    json.dump({k: v[1] for k, v in K.items()}, open(os.path.join(os.path.dirname(__file__), name), 'w'), indent=1)
    cols = [(k, v[0], v[1]) for k, v in K.items()]
    Z = 8; CW = 200; RH = 250; per = 4; nrow = (len(cols) + per - 1) // per
    Wd = 16 * 2 + CW * per; Hd = 50 + RH * nrow + 130
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12); f3 = ImageFont.load_default(size=14)
    d.text((16, 14), title, font=f1, fill=(0xf0, 0x8a, 0x6a))
    for i, (name, sub, parts) in enumerate(cols):
        x = 16 + (i % per) * CW; y = 50 + (i // per) * RH
        floor(d, x, y, x + CW - 6, y + RH - 6)
        spr, fx, fy = render(parts, Z); im.paste(spr, (x + CW // 2 - 12 - fx, y + RH - 50 - fy), spr)
        d.text((x + 6, y + RH - 42), name, font=f3, fill=(0xf0, 0x8a, 0x6a))
        d.text((x + 6, y + RH - 24), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    y = 50 + RH * nrow
    d.text((16, y + 4), 'GAME SIZE (as big as on the phone), same order', font=f2, fill=(0xca, 0xc6, 0xdc))
    floor(d, 16, y + 24, Wd - 17, y + 118); x = 40
    for name, sub, parts in cols:
        spr, fx, fy = render(parts, 3); im.paste(spr, (x, y + 108 - fy), spr); x += min(92, (Wd - 80) // len(cols))
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'knights2.png')
