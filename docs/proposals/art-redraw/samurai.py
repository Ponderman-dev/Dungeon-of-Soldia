# ART REDRAW: SAMURAI, 8 designs in style C (hero 5). RED stays his main colour and he keeps the katana (lesson from
# the archer: keep the hero's main colour); each design has its own outline.
# Run:  python3 docs/proposals/art-redraw/samurai.py <out.png>   Writes the sheet + samurai-parts.json.
import sys
from heroes import hero, HEROES
from knights2 import sheet

KATANA = ['..w', '..w', '.wl', '.w.', '.w.', '.w.', 'wl.', 'w..', 'w..', 'oo.', 'p..', 'p..']
sam = lambda head, body, x=5.5: hero(head, body, KATANA, (0, 10), hand=(x, -8))
ARMOUR = ['RRRRRRMR', 'RRRRRRMR', 'fRRRRRMf', '.RRRRRM.', '.ppoppk.', '.pppppk.', '.pp..pk.', '.kk..kk.']
ROBE = ['RRRRRRMR', 'RRRRRRMR', 'fRRRRRMf', '.ppoppk.', '.RRRRRM.', '.RRRRRM.', 'RRRRRRMM', '.tt..tu.']
K = {}
K['A Topknot'] = ('the closest to today', HEROES['samurai'])
K['B Helmet'] = ('red helmet, gold crest', sam(
    ['.o........o.', '.oo..oo..oo.', '..RRRooRRM..', '.RRRRRRRRRM.', 'RRRRRRRRRRMM', 'RRffffffffMM', 'RRfwkffwkFMM',
     'RRfffffffFMM', 'RMMfffffFMMM', '...fffffF...'], ARMOUR))
K['C War mask'] = ('black helmet, red face mask', sam(
    ['.o........o.', '.oo..oo..oo.', '..pppooppk..', '.pppppppppk.', 'ppppppppppkk', 'ppkkkkkkkkkk', 'ppkwwkkwwkkk',
     'ppRRRRRRRMkk', 'pRRwRwRwRMMk', '..RRRRRRMM..'], ARMOUR))
K['D Straw hat'] = ('wanderer, red kimono', sam(
    ['.....tt.....', '...tttttt...', '..ttttttttu.', '.ttttttttttu', 'tttttttttttu', '.kkkkkkkkkk.', '.pfwkffwkFk.',
     '.pfffffffFk.', '..fffffffF..', '...fffffF...'],
    ['RRwwwRMR', 'RRRwRRMR', 'fRRRRRMf', '.ppoppk.', '.RRRRRM.', '.RRRRRM.', '.RR..RM.', '.tt..tu.']))
K['E High ponytail'] = ('long hair, white sash', sam(
    ['....pp...pp.', '...pppp.ppk.', '..ppppppppk.', '.pppppppppkk', 'ppppppppppkk', 'ppffffffffkk', 'ppfwkffwkFkk',
     '.pfffffffFk.', '..fffffffF..', '...fffffF...'],
    ['RRRRRRMR', 'RRRRRRMR', 'fRRRRRMf', '.wwwwwl.', '.RRRRRM.', '.RRRRRM.', '.RR..RM.', '.pp..pk.']))
K['F Old master'] = ('white beard, red robe', sam(
    ['.....ll.....', '....llll....', '..lllllllls.', '.llllllllls.', 'llffffffffss', 'llfkkffkkFss', 'llfffffffFss',
     '.llwwwwwwls.', '..wwwwwwll..', '...wwwwll...', '....wwll....'], ROBE))
K['G Warlord'] = ('gold crest, big shoulders', sam(
    ['o..........o', 'oo........oo', '.oooooooooo.', '..RRRRRRRM..', '.RRRRRRRRRM.', 'RRRRRRRRRRMM', 'RRffffffffMM',
     'RRfwkffwkFMM', 'RMMfffffFMMM', '...fffffF...'],
    ['RRRRRRRMMM', 'RRRRRRRRMM', 'RR.RRRM.MM', 'ff.RRRM.ff', '..ppoppk..', '..pppppk..', '..pp..pk..', '..kk..kk..'], 6.5))
K['H Young blade'] = ('spiky hair, red headband', sam(
    ['..p.pp.pp...', '.pppppppppk.', 'ppppppppppkk', 'RRRRRRRRRRRM', 'ppffffffffkR', 'ppfwkffwkFkR', '.pfffffffFkR',
     '..fffffffFRM', '...fffffF...'],
    ['RRRRRRMR', 'RRRRRRMR', 'fRRRRRMf', '.kkkkkk.', '.RRRRRM.', '.RR..RM.', '.ff..fF.', '.tt..tu.']))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'samurai.png', K, 'SAMURAI: red stays the main colour, 8 designs', 'samurai-parts.json')
