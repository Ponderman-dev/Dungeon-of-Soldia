# ART REDRAW: 5 DIFFERENT KNIGHT DESIGNS in style C (user asked: 'go one by one, start with the knight, 4-5 designs').
# Run:  python3 docs/proposals/art-redraw/knights.py <out.png>   Writes the sheet + knights-parts.json (game format).
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import pilot
from pilot import render, floor
from heroes import hero

SWORD = ['..l..', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', 'ooooO', '..u..', '..u..']
K = {}
K['1 Crusader'] = ('bucket helm, gold cross', hero(
    ['.lllllllsss.', 'lllllllssssd', 'llllloossssd', 'llllloossssd', 'lkkkkookkkkd', 'lkwwkookwwkd', 'llllloossssd',
     'llllloossssd', 'lldlloosdsdd', '.llllsssssd.', '..ssssdddd..'],
    ['sBBooBBs', 'lBooooNl', 'lBBooBNl', '.BBooBN.', '.uuuouU.', '.BBBBBN.', '.ss..sd.', '.ss..sd.', '.UU..UU.'],
    SWORD, (2, 8)))
K['2 Paladin'] = ('open face, blue plume, lance', hero(
    ['....BBb.....', '...BBBBb....', '..lllBBbss..', '.lllllBBsss.', 'lllllllBsssd', 'llffffffffsd', 'llffkfffkFsd',
     'llffkfffkFsd', 'lllfffffFssd', '.lllffFFssd.', '..llssssdd..'],
    ['NssssssN', 'NllssdsN', 'lssoosdl', '.ssssdd.', '.uuuouU.', '.BBBBBN.', '.ss..sd.', '.ss..sd.', '.UU..UU.'],
    ['..l', '..l', '..l', 'BBu', 'BBu', '.Bu', '..u', '..u', '..u', '..u', '..u', '..u', '..u', '..u', '..U'], (2, 10)))
K['3 Juggernaut'] = ('horns, big shoulders, mace', hero(
    ['C..........c', 'CC........cc', '.CCsssssdcc.', 'sssssssssddd', 'ssssssssdddd', 'skkkkkkkkkkd', 'skeekkkkeekd',
     'ssssskksdddd', 'ssdsskksdsdd', '.sssssssddd.', '..sssdddd...'],
    ['lllssssddd', 'lssBBBBsdd', 'ls.BooN.sd', 'll.BBBN.sd', '..uuuouU..', '..BBBBBN..', '..ss..sd..', '..ss..sd..', '.UUU..UUU.'],
    ['.sss.', 'sslsd', 'slssd', 'ssssd', '.ddd.', '..u..', '..u..', '..u..', '..u..', '..u..', '..U..'], (2, 8), hand=(6.5, -8)))
K['4 Squire'] = ('no helmet, red scarf', hero(
    ['...oooooo...', '..ooooooooO.', '.oooooooooOO', 'ooooooooooOO', 'oooffffffoOO', 'ooffkfffkFOO', 'ooffkfffkFOO',
     '.offfffffFO.', '.ssfffffFsd.', '..ssssssdd..'],
    ['RRRRRRRM', 'sBBooBNs', 'lBBooBNl', '.BBBBBN.', '.uuuouU.', '.BBBBBN.', '.ss..sd.', '.ss..sd.', '.UU..UU.'],
    SWORD, (2, 8)))
K['5 Black knight'] = ('dark iron, greatsword', hero(
    ['....dddd....', '..dddddddp..', '.dddddddddp.', 'ddddddddddpp', 'dkkkkkkkkkkp', 'dkbbkkkkbbkp', 'dddddddddppp',
     '.ddddddddddp', '..dddddddpp.', '...ddddpp...'],
    ['dNNNNNNd', 'dNNbbNNd', 'pNNbbNkp', '.NNNNNk.', '.ppbppk.', '.NNNNNk.', '.dd..dp.', '.dd..dp.', '.kk..kk.'],
    ['..l..', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', 'bbbbN', '..p..', '..p..', '..b..'], (2, 11)))


def sheet(out):
    json.dump({k: v[1] for k, v in K.items()}, open(os.path.join(os.path.dirname(__file__), 'knights-parts.json'), 'w'), indent=1)
    cur = pilot.current()['knight']['parts']
    cols = [('Today', 'in the game now', cur), ('0 Test round', 'the one you saw', pilot.knight('C'))] + [(k, v[0], v[1]) for k, v in K.items()]
    Z = 8; CW = 190; RH = 250; per = 4; nrow = (len(cols) + per - 1) // per
    Wd = 16 * 2 + CW * per; Hd = 50 + RH * nrow + 130
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12); f3 = ImageFont.load_default(size=14)
    d.text((16, 14), 'KNIGHT: 5 different designs (style C)', font=f1, fill=(0xf0, 0x8a, 0x6a))
    for i, (name, sub, parts) in enumerate(cols):
        x = 16 + (i % per) * CW; y = 50 + (i // per) * RH
        floor(d, x, y, x + CW - 6, y + RH - 6)
        spr, fx, fy = render(parts, Z); im.paste(spr, (x + CW // 2 - 12 - fx, y + RH - 50 - fy), spr)
        d.text((x + 6, y + RH - 42), name, font=f3, fill=(0xf0, 0x8a, 0x6a) if i else (0xca, 0xc6, 0xdc))
        d.text((x + 6, y + RH - 24), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    y = 50 + RH * nrow
    d.text((16, y + 4), 'GAME SIZE (as big as on the phone), same order', font=f2, fill=(0xca, 0xc6, 0xdc))
    floor(d, 16, y + 24, Wd - 17, y + 118); x = 40
    for name, sub, parts in cols:
        spr, fx, fy = render(parts, 3); im.paste(spr, (x, y + 108 - fy), spr); x += 90
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'knights.png')
