# ART REDRAW: CLERIC, 8 designs in style C (hero 7). She is the holy healer: every design reads 'healer' (light, gold,
# gentle), each with its own outline and colours. No crosses (user rule). Staffs are held with a fist.
# Run:  python3 docs/proposals/art-redraw/cleric.py <out.png>   Writes the sheet + cleric-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour
from mage2 import MOON


def staff(top, fist='f'):
    return ['.' + r for r in top] + ['...u..'] * 3 + ['.' + fist * 2 + 'u..'] + ['...u..'] * 5


cl = lambda head, body, st: hero(head, body, st, (2, 7), hand=(5.5, -5.5))
SUN = ['..o..', '.oeo.', 'ooeoo', '.oeo.']
BELL = ['.ooo.', 'ooooO', 'ooooO', '..e..']
LANTERN = ['.ooo.', 'oeweo', 'oeeeo', '.ooo.']
LEAF = ['..h..', '.hhg.', 'hhhg.', '.hg..']
MACE = ['.sss.', 'sslsd', 'ssssd', '.ddd.']
HOOD = ['..wwwwwwww..', '.wwwwwwwwwl.', 'wwwwwwwwwwll', 'wwwffffffwll', 'wwffkfffkFll', 'wwffkfffkFll', 'wwwfffffFwll',
        '.wwwwwwwwll.', '..wwwwwwll..']
HALO = ['...eeeeee...', '............']
ROBE = ['.wwwowl.', 'wwwwowlw', 'fwwwowlw', '.wwwowl.', '.wwwowl.', '.wwwowl.', 'wwwwowll', 'ooooooOO']
K = {}
K['1 White hood'] = ('closest to today, halo', cl(HALO + HOOD, ROBE, staff(SUN)))
K['2 Priestess'] = ('blond hair, bell staff', cl(
    ['...eeeeee...', '..eeeeeeeeo.', '.eeeeeeeeeoo', 'wwwwwbbwwwwl', 'eeffffffffoo', 'eeffkfffkFoo', 'eefffffffFoo',
     'eeofffffFooo', 'eeo......ooo', 'eeo......ooo'], ROBE, staff(BELL)))
K['3 Little wings'] = ('pink hair, head wings', recolour(cl(
    ['w..........w', 'ww........ww', 'wwwrrrrrrwww', '.wrrrrrrrrw.', 'rrrrrrrrrrRR', 'rrffffffffRR', 'rrffkfffkFRR',
     'rrfffffffFRR', 'rrRfffffFRRR', 'rrR......RRR'], ROBE, staff(SUN)), dict(r=0xf4a0b8, R=0xc06a90)))
K['4 Sun priestess'] = ('gold sun headdress', cl(
    ['.o...oo...o.', '..o..oo..o..', '..oooeeooo..', '.ooeeeeeeoO.', 'uuFFFFFFFFUU', 'uuFwkFFwkuUU', 'uuFFFFFFFuUU',
     '.uuFFFFFuUU.', '...FFFFFu...'],
    ['.wwwwwl.', 'wwwwwwlw', 'Fwwwwwlw', '.oooooO.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'rrrrrrRR'], staff(SUN, 'F')))
K['5 Moon healer'] = ('navy hood, moon staff', cl(
    ['...NNNNNN...', '..NNNNNNNNk.', '.NNNNeeNNNNk', 'NNNNNNNNNNkk', 'NNllllllllkk', 'NNffffffffkk', 'NNffkfffkFkk',
     '.NfffffffFk.', '..NfffffFk..', '...NNNNNk...'],
    ['.NNNNNk.', 'NNNNNNkN', 'fNNNNNkN', '.llllls.', '.NNNNNk.', '.NNNNNk.', 'NNNNNNkk', 'llllllss'], MOON))
K['6 Forest healer'] = ('flower crown, leaf staff', cl(
    ['..rherhehr..', '.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuffffffffUU', 'uuffkfffkFUU', 'uufffffffFUU', 'uuUfffffFUUU',
     'uuU......UUU', 'uuU......UUU'],
    ['.hhhhhg.', 'hhhhhhgh', 'fhhhhhgh', '.wwwwwl.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'hhhhhhgg'], staff(LEAF)))
K['7 Battle cleric'] = ('steel armour, mace', cl(HOOD,
    ['swwwwwls', 'lwwwwwll', 'lwwwwwll', '.oooooO.', '.wwwwwl.', '.ss..sd.', '.ss..sd.', '.UU..UU.'], staff(MACE, 'l')))
K['8 Red hood'] = ('red hood, halo, bell', cl(
    HALO + [r.translate(str.maketrans('wl', 'RM')) for r in HOOD],
    ['.wwwwwl.', 'wwwwwwlw', 'fwwwwwlw', '.RRRRRM.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'RRRRRRMM'], staff(BELL)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'cleric.png', K, 'CLERIC: 8 designs', 'cleric-parts.json')
