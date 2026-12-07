# ART REDRAW: 11 VARIATIONS of the SUN KNIGHT (user's pick: knight design 13).
# I-K = SHIELD options (user: 'and make him a shield too'); B is the round one.
# Run:  python3 docs/proposals/art-redraw/sun-knight.py <out.png>   Writes the sheet + sun-knight-parts.json.
import sys
from pilot import PAL
from heroes import hero
from knights import SWORD
from knights2 import recolour, sheet, LANCE

HELM = ['llllllllsssd', 'llllllllsssd', 'lkklkklkksdd', 'lkklkklkksdd', 'llllllllsssd', 'lldldlsdsddd', '.llllssssdd.', '..ssssdddd..']
FEATHER = ['.......RR...', '..llllllRR..', '.lllllllsRs.']
TABARD = ['seeeeees', 'leeRReel', 'leRRRRel', '.eeRRee.', '.uuuouU.', '.eeeeeo.', '.ss..sd.', '.ss..sd.', '.UU..UU.']
GREAT = ['..l..'] + ['.lls.'] * 9 + ['ooooO', '..u..', '..u..', '..o..']
base = lambda: hero(FEATHER + HELM, TABARD, SWORD, (2, 8))

K = {}
K['A Original'] = ('the one you picked', base())
K['B Sun shield'] = ('round sun shield in front', hero(FEATHER + HELM,
    ['..seeeeees', '.oooeRReel', 'oeReoRRRel', 'oRRRoRRee.', 'oeReououU.', '.oooeeeeo.', '...ss..sd.', '...ss..sd.', '...UU..UU.'],
    SWORD, (2, 8), hand=(6.5, -8)))
K['C Sun crown'] = ('gold rays instead of the feather', hero(
    ['..o..oo..o..', '..oo.oo.oo..', '.oooooooooO.'] + HELM[1:], TABARD, SWORD, (2, 8)))
K['D Red cape'] = ('big plume + cape', hero(
    ['......RRRr..', '..lllRRRRRr.', '.lllllllRRR.'] + HELM,
    ['seeeeees', 'leeRReel', 'leRRRRel', 'MeeRReeM', 'MuuuouUM', 'MeeeeeoM', 'Mss..sdM', '.ss..sd.', '.UU..UU.'], SWORD, (2, 8)))
K['E Red tabard'] = ('yellow sun on red', recolour(base(), dict(e=PAL['R'], R=PAL['e'])))
K['F Golden'] = ('gold armour, sun mace', recolour(hero(FEATHER + HELM, TABARD,
    ['e.e.e', '.eoe.', 'eoooe', '.eoe.', 'e.e.e', '..u..', '..u..', '..u..', '..u..', '..u..', '..U..'], (2, 8)),
    dict(d=0x8a6a2a, s=0xd0a040, l=0xf4d470, e=0xf4f2ea, R=0xf07850)))
K['G Big eyes'] = ('open visor, big sun, lance', hero(
    FEATHER + ['llllllllsssd', 'lkkkkkkkkkkd', 'lkwwkkkkwwkd', 'lkwwkkkkwwkd'] + HELM[4:],
    ['sReRReRs', 'leRRRRel', 'lRRRRRRl', '.eRRRRe.', '.uuuouU.', '.eeeeeo.', '.ss..sd.', '.ss..sd.', '.UU..UU.'], LANCE, (2, 10)))
K['H Heavy'] = ('gold shoulders, greatsword', hero(FEATHER + HELM,
    ['oooeeeeooO', 'ooeeRReeoO', 'ls.RRRR.sd', 'll.eRRe.sd', '..uuuouU..', '..eeeeeo..', '..ss..sd..', '..ss..sd..', '.UUU..UUU.'],
    GREAT, (2, 11), hand=(6.5, -8)))

SH = lambda rows: hero(FEATHER + HELM, rows, SWORD, (2, 8), hand=(6.5, -8))
K['I Kite shield'] = ('steel rim, pointed', SH(
    ['..seeeeees', 'lllllRReel', 'leRelRRRel', 'lRRRlRRee.', 'leReluouU.', '.leleeeeo.', '..lss..sd.', '...ss..sd.', '...UU..UU.']))
K['J Tower shield'] = ('big, red with a gold sun', SH(
    ['..seeeeees', 'oooooRReel', 'oRRRoRRRel', 'oReRoRRee.', 'oeeeououU.', 'oReRoeeeo.', 'oRRRo..sd.', 'ooooo..sd.', '...UU..UU.']))
K['K Crest shield'] = ('white, gold rim', SH(
    ['..seeeeees', 'oooooRReel', 'owRwoRRRel', 'oRRRoRRee.', 'owRwououU.', '.owoeeeeo.', '..oss..sd.', '...ss..sd.', '...UU..UU.']))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sun-knight.png', K, 'SUN KNIGHT: 11 variations (shields: B, I, J, K)', 'sun-knight-parts.json')
