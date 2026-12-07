# ART REDRAW: MAGE, 8 designs in style C (hero 6). Blue robe + purple stay his colours and he keeps the fire staff;
# each design has its own outline. Staffs are HELD: a fist is drawn on the staff (lesson from the samurai).
# Run:  python3 docs/proposals/art-redraw/mage.py <out.png>   Writes the sheet + mage-parts.json.
import sys
from heroes import hero
from knights2 import sheet

def staff(top):  # top = the 4 rows of the staff's head (5 wide); the fist sits on the shaft
    return ['.' + r for r in top] + ['...u..'] * 3 + ['.ffu..'] + ['...u..'] * 5

FIRE = staff(['..o..', '.oeo.', 'roeor', '.rrr.'])
ICE = staff(['..b..', '.bwb.', '.bbB.', '..B..'])
ROBE = ['.BBBBBN.', 'BBBBBBNB', 'fBBBBBNB', '.BBBBBN.', '.BBBBBN.', '.BBBBBN.', 'BBBBBBNN', 'ooooooOO']
mg = lambda head, body=ROBE, st=FIRE: hero(head, body, st, (2, 7), hand=(5.5, -5.5))
HAT = ['.......vv...', '......vvvV..', '.....vvvVV..', '....vvvvVV..', '...vvvvvVVV.', '...oooooooO.', 'vvvvvvvvvVVV']
BEARD = ['..ffkfffkF..', '..ffkfffkF..', '..wwwwwwwc..', '..wwwwwwwc..', '...wwwwwc...']
swap = lambda rows: [r.translate(str.maketrans('vVBN', 'BNvV')) for r in rows]

K = {}
K['A Classic'] = ('the closest to today', mg(HAT + BEARD))
_b = mg(['..........vv', '.......vvvvV', '.....vvvvvV.', '...vvvvvvVV.', '..vvvvvvvVV.', 'vvvvvvvvvvVV', '..ffffFfff..',
         '..wwwwwwwc..', '..wwwwwwwc..', '..wwwwwwwc..', '...wwwwwc...', '...wwwwwc...', '....wwwc....'])
_b['head']['y'] += 3   # the long beard hangs down over the robe
K['B Long beard'] = ('floppy hat over the eyes', _b)
K['C Hooded'] = ('blue hood, glowing eyes', mg(
    ['...BBBBBB...', '..BBBBBBBBN.', '.BBBBBBBBBBN', 'BBBBBBBBBBNN', 'BBkkkkkkkkNN', 'BBkbbkkbbkNN', 'BBkkkkkkkkNN',
     '.BwwwwwwwcN.', '..wwwwwwwc..', '...wwwwwc...']))
K['D Apprentice'] = ('young, no beard, big hat', mg(
    ['......vv....', '.....vvvV...', '....vvvvVV..', '..vvvvvvvVV.', 'vvvvvvvvvvVV', '.uffffffffU.', '.ufwkffwkFU.',
     '.ufffffffFU.', '..fffffffF..', '...fffffF...'],
    ['.BBBBBN.', 'BBBBBBNB', 'fBBBBBNB', '.uuuouU.', '.BBBBBN.', '.BB..BN.', '.uu..uU.']))
K['E Stargazer'] = ('star on the hat, big eyes', mg(
    ['.......vv...', '......vvvV..', '.....vvvVV..', '....vevvVV..', '...vvvvvVVV.', '...vvvvvvvV.', 'vvvvvvvvvVVV',
     '..wwkfwwkF..', '..wwkfwwkF..', '..wwwwwwwc..', '..wwwwwwwc..', '...wwwwwc...']))
K['F Flame hair'] = ('hair of fire, ice staff', mg(
    ['....r..e....', '...rr.er.r..', '..rrreerrr..', '.rrreeeerrR.', 'rrreeeeeerrR', 'rrffffffffRR', 'rrfwkffwkFRR',
     '.rfffffffFR.', '..fffffffF..', '...fffffF...'], ROBE, ICE))
K['G Archmage'] = ('gold circlet, white hair', mg(
    ['...wwwwww...', '..wwwwwwwwc.', '.oooobbooooO', 'wwwwwwwwwwcc', 'wwffffffffcc', 'wwffkfffkFcc', 'wwfffffffFcc',
     'wwwwwwwwwccc', '.wwwwwwwwcc.', '..wwwwwwcc..', '...wwwwcc...'],
    ['vBBBBBNV', 'vBBBBBNV', 'fBBBBBNB', 'vBBBBBNV', 'vBBBBBNV', 'vBBBBBNV', 'BBBBBBNN', 'ooooooOO']))
K['H Swapped'] = ('blue hat, purple robe', mg(swap(HAT) + BEARD, swap(ROBE)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'mage.png', K, 'MAGE: 8 designs', 'mage-parts.json')
