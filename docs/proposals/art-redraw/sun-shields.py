# ART REDRAW: Sun Knight SHIELDS that read apart from his body (user: 'visually confusing his shield and body').
# The shield is its OWN part now (own outline, held at his side, a colour the tabard does not have).
# Run:  python3 docs/proposals/art-redraw/sun-shields.py <out.png>   Writes the sheet + sun-shields-parts.json.
import sys
from pilot import part, styled
from heroes import hero
from knights import SWORD
from knights2 import sheet
sk = __import__('sun-knight')

TABARD = ['seeeeees', 'leeRReel', 'leeRReel', '.eeeeee.', '.uuuouU.', '.eeeeeo.', '.ss..sd.', '.ss..sd.', '.UU..UU.']
S = {
    '1 Steel round': ('grey, gold boss', ['.llll.', 'llllss', 'lloosd', 'lloosd', 'lsssdd', '.sddd.'], -2),
    '2 Red round': ('red, gold rim', ['.oooo.', 'oRRRRO', 'oRRRRO', 'oRRRMO', 'oRRMMO', '.OOOO.'], -2),
    '3 Red kite': ('pointed, yellow dot', ['oooooO', 'oRRRRO', 'oReeRO', 'oReeRO', 'oRRRMO', '.oRMO.', '..oO..'], -1),
    '4 Blue round': ('blue, yellow dot', ['.oooo.', 'oBBBBO', 'oBeeBO', 'oBeeBO', 'oBBBNO', '.OOOO.'], -2),
    '5 Steel tower': ('tall, gold boss', ['llllld', 'lssssd', 'lsoosd', 'lsoosd', 'lssssd', 'lssssd', 'lssssd', 'sddddd'], 0),
    '6 Wooden': ('wood, steel boss', ['.uuuu.', 'utttuU', 'utsstU', 'utsstU', 'uuuuUU', '.UUUU.'], -2),
}
K = {}
for name, (note, rows, bottom) in S.items():
    h = hero(sk.FEATHER + sk.HELM, TABARD, SWORD, (2, 8))
    h['shield'] = part(styled('C', rows), bottom=bottom, cx=-5)
    K[name] = (note, h)

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sun-shields.png', K, 'SUN KNIGHT: shields that stand apart from his body', 'sun-shields-parts.json')
