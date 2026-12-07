# ART REDRAW: Sun Knight with the RED KITE shield (user's pick, shield 3) and 8 different SHIRTS / body armour
# (user: 'I don't like his shirt').
# Run:  python3 docs/proposals/art-redraw/sun-shirts.py <out.png>   Writes the sheet + sun-shirts-parts.json.
import sys
from pilot import part, styled
from heroes import hero
from knights import SWORD
from knights2 import sheet
sk = __import__('sun-knight')

KITE = ['oooooO', 'oRRRRO', 'oReeRO', 'oReeRO', 'oRRRMO', '.oRMO.', '..oO..']
LEGS = ['.ss..sd.', '.ss..sd.', '.UU..UU.']
B = {
    '1 Full plate': ('all steel, no cloth', ['sllllsss', 'lsllssdl', 'lsllssdl', '.sssssd.', '.uuuouU.', '.sssssd.']),
    '2 Red tabard': ('red, gold hem', ['sRRRRRRs', 'lRRRRRMl', 'lRRRRRMl', '.RRRRRM.', '.uuuouU.', '.oooooO.']),
    '3 White tabard': ('white, red skirt', ['swwwwwws', 'lwwwwwll', 'lwwwwwll', '.wwwwwl.', '.uuuouU.', '.RRRRRM.']),
    '4 Chainmail': ('mail, red sash', ['sdsdsdss', 'lsdsdsdl', 'ldsdsdsl', '.sdsdsd.', '.RRRoRM.', '.dsdsds.']),
    '5 Plain yellow': ('yellow, nothing on it', ['seeeeees', 'leeeeeol', 'leeeeeol', '.eeeeeo.', '.uuuouU.', '.eeeeeo.']),
    '6 Blue tabard': ('royal blue', ['sBBBBBBs', 'lBBBBBNl', 'lBBBBBNl', '.BBBBBN.', '.uuuouU.', '.BBBBBN.']),
    '7 Plate + skirt': ('steel chest, red skirt', ['sllllsss', 'lsllssdl', 'lsllssdl', '.sssssd.', '.uuuouU.', '.RRRRRM.']),
    '8 Leather': ('brown leather coat', ['suuuuuUs', 'luutuuUl', 'luutuuUl', '.uuuuuU.', '.UUoUUU.', '.uuuuuU.']),
}
K = {}
for name, (note, rows) in B.items():
    h = hero(sk.FEATHER + sk.HELM, rows + LEGS, SWORD, (2, 8))
    h['shield'] = part(styled('C', KITE), bottom=-1, cx=-5)
    K[name] = (note, h)

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sun-shirts.png', K, 'SUN KNIGHT + red kite shield: 8 shirts', 'sun-shirts-parts.json')
