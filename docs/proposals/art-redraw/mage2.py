# ART REDRAW: MAGE round 2: 8 BOLDER designs (user: 'try change more'): new colours, new outlines, new staffs.
# Still a mage every time (robe + something magic in his hand, held with a fist).
# Run:  python3 docs/proposals/art-redraw/mage2.py <out.png>   Writes the sheet + mage2-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour
from mage import staff, FIRE, ICE, BEARD

mg = lambda head, body, st: hero(head, body, st, (2, 7), hand=(5.5, -5.5))
BOLT = staff(['...e.', '..ee.', '.ee..', '..e..'])
MOON = staff(['.oo..', 'o....', 'o..o.', '.oo..'])
ORB = staff(['.xxx.', 'xxwxv', 'xxxxv', '.vvv.'])
TRI = staff(['r.e.b', 'r.e.b', '.uuu.', '..u..'])
K = {}
K['1 Storm caller'] = ('dark hood, bolt staff', mg(
    ['......NN....', '.....NNNk...', '....NNNNNk..', '...NNNNNNNk.', '..NNNNNNNNkk', '.NNkkkkkkkkk', '.NNkeekkeekk',
     '.NNllllllskk', '..NlllllsNk.', '...llllss...'],
    ['.NNNNNk.', 'NNNNNNkN', 'fNNNNNkN', '.eeeeeo.', '.NNNNNk.', '.NNNNNk.', 'NNNNNNkk', 'eeeeeeoo'], BOLT))
K['2 Frost sage'] = ('ice crown, white hair + robe', mg(
    ['.b..b..b..b.', '.bbbbbbbbbbB', 'wwwwwwwwwwll', 'wwffffffffll', 'wwfbkffbkFll', 'wwfffffffFll', 'wwlfffffFlll',
     'wwl......lll', 'wwl......lll'],
    ['.wwwwwl.', 'wwwwwwlw', 'fwwwwwlw', '.bbbbbB.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'bbbbbbBB'], ICE))
K['3 Fire sorcerer'] = ('bald, black beard, red robe', mg(
    ['...ffffff...', '..ffffffffF.', '.fffffffffFF', 'ffkkfffkkfFF', 'ffwkfffwkfFF', 'fffffffffFFF', '.fppppppkFF.',
     '..ppppppkk..', '...ppppkk...', '....ppkk....'],
    ['rRRRRRMr', 'RRRRRRMR', 'fRRRRRMR', '.oooooO.', '.RRRRRM.', '.RRRRRM.', 'RRRRRRMM', 'rrrrrrRR'], FIRE))
K['4 Star sage'] = ('navy star hat, moon staff', mg(
    ['.....NN.....', '....NNNN....', '...NeNNNk...', '..NNNNNeNk..', 'NNNNNNNNNNNk', 'NNNNNNNNNNkk', '..ffkfffkF..',
     '..wwwwwwwc..', '..wwwwwwwc..', '...wwwwwc...'],
    ['.NNNNNk.', 'NNNNNNkN', 'fNNNNNkN', '.NNNNNk.', '.NNNNNk.', '.NNNNNk.', 'NNNNNNkk', 'ooooooOO'], MOON))
K['5 Three elements'] = ('fire, lightning, ice', mg(
    ['.......RR...', '......RRRM..', '.....eeeoo..', '....eeeeoo..', '...BBBBBNNN.', '...BBBBBBBN.', 'BBBBBBBBBNNN'] + BEARD,
    ['.RRRRRM.', 'RRRRRRMR', 'fRRRRRMR', '.eeeeeo.', '.eeeeeo.', '.BBBBBN.', 'BBBBBBNN', 'BBBBBBNN'], TRI))
K['6 Masked arcanist'] = ('purple hood, white mask', mg(
    ['...vvvvvv...', '..vvvvvvvvV.', '.vvvvvvvvvvV', 'vvvvvvvvvvVV', 'vvwwwwwwwwVV', 'vvwkkwwkkwVV', 'vvwwwwwwwwVV',
     '.vwwwwwwwlV.', '..vwwwwwlV..', '...VVVVVV...'],
    ['.vvvvvV.', 'vvvvvvVv', 'fvvvvvVv', '.vvvvvV.', '.ooooOO.', '.vvvvvV.', 'vvvvvvVV', 'vvvvvvVV'], ORB))
K['7 Bookworm'] = ('glasses, big spell book', hero(
    ['.....vv.....', '....vvvvV...', '..uuuvvVuuU.', '.uuuuuuuuuUU', 'uuffffffffUU', 'ulwklfflwklU', 'uuffffffFFUU',
     '.uufffffFUU.', '...fffffF...'],
    ['bbbbbbBb', 'BBBBBBNB', 'fBBBBBNB', '.BBBBBN.', '.BBBBBN.', '.BBBBBN.', 'BBBBBBNN', 'ooooooOO'],
    ['RRRRRM', 'RoRRRM', 'RRRRRM', 'ffRRRM', 'RRRRRM', 'wwwwwl'], (0, 3), hand=(4.5, -5.5)))
K['8 Orb seer'] = ('teal turban, moustache', recolour(mg(
    ['...gggggg...', '..ggggggggG.', '.gggggoggggG', 'ggggggggggGG', 'ggFFFFFFFFGG', 'ggFkkFFkkuGG', '.gFFFFFFFuG.',
     '.wwwFFFFwwc.', '.wwuFFFuwwc.'],
    ['.gggggG.', 'ggggggGg', 'FgggggGg', '.ooooOO.', '.gggggG.', '.gggggG.', 'ggggggGG', 'ooooooOO'], ORB), dict(g=0x2f9a98, G=0x1e5a60)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'mage2.png', K, 'MAGE: 8 bolder designs', 'mage2-parts.json')
