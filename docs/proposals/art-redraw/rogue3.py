# ART REDRAW: ROGUE round 3. Round 1 was 'too different' (costumes), round 2 'too samey' (one hood, small changes).
# So: every design is clearly a ROGUE (hood / mask, light clothes, a blade), but each has its own outline and colours.
# Run:  python3 docs/proposals/art-redraw/rogue3.py <out.png>   Writes the sheet + rogue3-parts.json.
import sys
from pilot import part, styled
from heroes import hero, HEROES
from knights2 import sheet, recolour
from rogue import DAGGER, DARK
r2 = __import__('rogue2')

tr = lambda rows, a, b: [r.translate(str.maketrans('vV', a + b)) for r in rows]
CURVED = ['..l', '.ll', '.ls', 'll.', 'ls.', 'oO.', 'u..']
dag = lambda head, body: hero(head, body, DAGGER, (1, 6), hand=(5.5, -7.5))
cur = lambda head, body: hero(head, body, CURVED, (0, 6), hand=(5.5, -7.5))
off = lambda h: dict(h, offhand=part(styled('C', DAGGER), bottom=-3, cx=-5.5))

K = {}
K['1 Purple twin'] = ("today's colours, cloak, 2 daggers", r2.twin)
K['2 Teal thief'] = ('teal cowl, brown leather', recolour(cur(
    ['...gggggg...', '..ggggggggG.', '.ggggggggggG', 'ggggggggggGG', 'ggGGGGGGGGGG', 'gGffffffffGG', 'gGfwkffwkFGG',
     'gGuuuuuuuUGG', '.GuuuuuuuUG.', '..GGGGGGGG..'],
    ['gguuuuUg', 'gguuuuUu', 'fguuuuUf', '.guuuuU.', '.UUoUUU.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.UU..UU.']),
    dict(g=0x2f8a80, G=0x1e5a58)))
K['3 Black assassin'] = ('black hood, red scarf, red eyes', dag(
    tr(r2.HOOD[:6], 'p', 'k') + ['pkkkkkkkkkkk', 'pkkRrkkRrkkk', 'pkRRRRRRRMkk', '.RRRRRRRRRM.', 'RRMkkkkkkk..'], DARK))
K['4 Desert blade'] = ('white hood, tan skin, red sash', cur(
    tr(r2.HOOD[:6], 'w', 'l') + ['wlFFFFFFFFll', 'wlFwkFFwkFll', 'wlwwwwwwwwll', '.lwwwwwwwwl.', '..llllllll..'],
    ['wwwwwwlw', 'wwwwwwlw', 'FwwwwwlF', '.wwwwwl.', '.RRRoRM.', '.wwwwwl.', '.CC..Cc.', '.CC..Cc.', '.uu..uU.']))
K['5 Night stalker'] = ('wide hat, long coat', dag(
    ['....NNNN....', '...NNNNNNk..', '...NNNNNNk..', 'NNNNNNNNNNNk', '.kffffffffk.', '.kfwkffwkFk.', '.NNNNNNNNNk.',
     '.NNNNNNNNNk.', '..NNNNNNNk..'],
    ['NNNNNNNk', 'NNNNNNNk', 'fNNNNNkf', '.NNNNNk.', '.kkkokk.', 'NNNNNNNk', 'NNN..NNk', '.kk..kk.']))
K['6 Silver hair'] = ('no hood, purple scarf', off(dag(
    ['..l.ll.ll...', '.llllllllls.', 'llllllllllss', 'llllllllllss', 'llffffffffss', 'llfwkffwkFss', '.lvvvvvvvvV.',
     '.vvvvvvvvvV.', 'vvvvvvvvvVV.', 'vVVVVVVVV...'], r2.BODY)))
K['7 Crimson hood'] = ('red hood, gold trim, cape, rapier', hero(
    tr(HEROES_HEAD := ['...vvvvvV...', '..vvvvvvvV..', '.vvvvvvvvvV.', 'vvvvvvvvvvVV', 'vvooooooooVV', 'vVffkfffkFVV', 'vVffkfffkFVV',
                       'vVppppppppVV', '.VppppppppV.', '..VppppppV..', '...VVVVVV...'], 'R', 'M'),
    ['RRRRRRMM', 'MRppppMM', 'fRppppMf', 'MRppppMM', 'MuuuoUUM', 'MRRRRMMM', 'Mpp..ppM', '.pp..pp.', '.kk..kk.'],
    ['.l.'] * 8 + ['ooO', '.u.'], (1, 9), hand=(5.5, -7.5)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'rogue3.png', K, 'ROGUE: 7 rogues, each with its own outline and colours', 'rogue3-parts.json')
