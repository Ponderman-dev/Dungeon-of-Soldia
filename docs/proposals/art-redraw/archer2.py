# ART REDRAW: ARCHER, 7 MORE designs (8-14) (user: 'do more').
# Run:  python3 docs/proposals/art-redraw/archer2.py <out.png>   Writes the sheet + archer2-parts.json.
import sys
from knights2 import sheet
from archer import archer

K = {}
K['8 Amazon'] = ('gold tiara, black hair, red + gold', archer(
    ['...pppppp...', '..ppppppppk.', '.ppooeooppkk', 'ppppppppppkk', 'ppffffffffkk', 'ppfwkffwkFkk', 'ppfffffffFkk',
     'ppkfffffFkkk', 'ppk......kkk'],
    ['oRRRRRMo', 'oRRooRMo', 'fRRRRRMf', '.oooooO.', '.RRRRRM.', '.ff..fF.', '.ff..fF.', '.oo..oO.'], limb='o', tip='e'))
K['9 Snow scout'] = ('white fur hood, blue scarf', archer(
    ['...wwwwww...', '..wwwwwwwwl.', '.wwwwwwwwwwl', 'wwwwwwwwwwll', 'wwbbbbbbbbll', 'wwffffffffll', 'wwfwkffwkFll',
     'wBBBBBBBBBNl', '.BBBBBBBBBN.', '..wwwwwwll..'],
    ['bbbbbbBb', 'bbbbbbBb', 'wbbbbbBw', '.buuuuU.', '.bbbbbB.', '.ww..wl.', '.ww..wl.', '.ww..wl.'], limb='C', tip='c'))
K['10 Desert'] = ('gold turban, purple veil', archer(
    ['...oooooo...', '..ooooooooO.', '.oooooooooOO', 'ooooooooooOO', 'ooFFFFFFFFOO', 'ooFwkFFwkuOO', 'vvvvvvvvvvVV',
     '.vvvvvvvvVV.', '..vvvvvvVV..', '....vvVV....'],
    ['vvvvvvVv', 'vvvvvvVv', 'FvvvvvVF', '.oooooO.', '.CCCCCc.', '.CC..Cc.', '.CC..Cc.', '.uu..uU.']))
K['11 Guard'] = ('steel helm, green plume', archer(
    ['.....gg.....', '....gggg....', '..llllllss..', '.lllllllsss.', 'llllllllsssd', 'llffflfffFsd', 'llfwklfwkFsd',
     'llfffffffFsd', '.lffffffFFd.', '...fffffF...'],
    ['sggggggs', 'lgggggGl', 'lgggggGl', '.guuuuU.', '.gggggG.', '.ss..sd.', '.ss..sd.', '.UU..UU.']))
K['12 Wood sprite'] = ('green hair, leaves, a flower', archer(
    ['.h..r...h...', 'hhhhrrhhhhg.', 'hhhhhhhhhhgg', 'hhhhhhhhhhgg', 'hhffffffffgg', 'hhfwkffwkFgg', 'hhfffffffFgg',
     'hhgfffffFggg', 'hhg......ggg'],
    ['ttttttut', 'ttttttut', 'fttttutf', '.hhhhhg.', '.tttttu.', '.ff..fF.', '.ff..fF.', '.gg..gG.']))
K['13 Musketeer'] = ('wide hat, big white feather', archer(
    ['..........w.', '...VVVVVwww.', '..VVVVVVVww.', 'VVVVVVVVVVVk', '.uffffffffU.', '.ufwkffwkFU.', '.ufffffffFU.',
     '.uufffffFUU.', '...fffffF...'],
    ['vvvvvvVv', 'vvvvvvVv', 'fvvvvvVf', '.vooooV.', '.vvvvvV.', '.pp..pk.', '.pp..pk.', '.uu..uU.']))
K['14 Farm girl'] = ('straw hat, orange braids', archer(
    ['....eeee....', '...eeeeeeo..', 'eeeeeeeeeeeo', '.rffffffffO.', '.rfwkffwkFO.', '.rfffffffFO.', '.rrfffffFOO.',
     '.rrOffffOOO.', '.rrO....OOO.'],
    ['wBBwwBBl', 'wBBBBBNl', 'fBBBBBNf', '.BBBBBN.', '.BBBBBN.', '.BB..BN.', '.BB..BN.', '.uu..uU.']))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'archer2.png', K, 'ARCHER: 7 more designs', 'archer2-parts.json')
