# ART REDRAW: ROGUE, 8 different designs in style C (hero 3 of the 'one by one' round).
# Run:  python3 docs/proposals/art-redraw/rogue.py <out.png>   Writes the sheet + rogue-parts.json.
import sys
from heroes import hero, HEROES
from knights2 import sheet

DAGGER = ['.l.', '.ls', '.ls', '.ls', '.ls', 'ooO', '.u.']
dag = lambda head, body: hero(head, body, DAGGER, (1, 6), hand=(5.5, -7.5))
DARK = ['pppppppk', 'ppppppkk', 'fpppppkf', '.pppppk.', '.RRRoRM.', '.pppppk.', '.pp..pk.', '.pp..pk.', '.kk..kk.']
K = {}
K['1 Purple hood'] = ('like today: hood, mask, dagger', HEROES['rogue'])
K['2 Ninja'] = ('black wrap, red headband', hero(
    ['...pppppp...', '..ppppppppk.', '.ppppppppppk', 'RRRRRRRRRRRM', 'ppffffffffkk', 'ppfwkffwkFkk', 'ppppppppppkk',
     '.ppppppppkk.', '..ppppppkk..'], DARK,
    ['.l.', '.ls', '.ls', '.ls', '.ls', '.ls', '.ls', 'kkk', '.p.', '.p.'], (1, 8), hand=(5.5, -7.5)))
K['3 Fox mask'] = ('white fox mask, red marks', dag(
    ['w..........w', 'wR........Rw', 'wwwwwwwwwwwl', 'wwwwwwwwwwwl', 'wRkwwwwwkRwl', 'wwkwwwwwkwwl', '.wwwwkkwwwl.',
     '..wwwwwwwl..', '...pppppk...'], DARK))
K['4 Bandit'] = ('red bandana, leather vest', hero(
    ['..u.uu.u....', '.uuuuuuuuU..', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uuffffffffUU', 'uuffkfffkFUU', 'uuffkfffkFUU',
     '.RRRRRRRRRM.', '.RRRRRRRRMM.', '..RRRRRRMM..', '....RRMM....'],
    ['CuuCCuuc', 'CuuCCuUc', 'fuuCCuUf', '.uuCCuU.', '.UUoUUU.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.UU..UU.'],
    ['..l', '.ll', '.ls', 'll.', 'ls.', 'oO.', 'u..'], (0, 6), hand=(5.5, -7.5)))
K['5 Crow'] = ('beak mask, feather cloak, sickle', hero(
    ['...pppppp...', '..ppppppppk.', '.ppppppppppk', 'ppppppppppkk', 'ppwkppppwkkk', 'ppppppppppkk', '.pppcccccccc',
     '.ppppccccc..', '..ppppppk...'],
    ['pppppppk', 'pppppppk', 'pppppppk', 'pppppppk', 'ppkppkpk', '.pp..pk.', '.kk..kk.'],
    ['.lll.', 'll..l', '....l', '....u', '....u', '....u', '....U'], (4, 5), hand=(5.5, -6)))
K['6 Cat'] = ('cat-ear hood, claws', hero(
    ['G..........G', 'GG........GG', 'GGGGGGGGGGGk', 'GGGGGGGGGGGk', 'GGGGGGGGGGkk', 'GeeGGGGGeeGk', 'GekGGGGGekGk',
     'GGGGGGGGGGkk', '.GGGGGGGGkk.', '..GGGGGGkk..'],
    ['GGGGGGGk', 'GGGGGGkk', 'GGGGGGkG', '.GGGGGk.', '.kkkokk.', '.GGGGGk.', '.GG..Gk.', '.GG..Gk.', '.kk..kk.'],
    ['l.l.l', 'l.l.l', 'lllll', '.ddd.'], (2, 3), hand=(5.5, -6)))
K['7 Jester'] = ('two-colour hat, grinning mask', dag(
    ['o..........o', 'RR........vv', 'RRR......vvv', '.RRRRRvvvvv.', '.RRRRRvvvvv.', '.wwwwwwwwwl.', '.wkkwwwkkwl.',
     '.wwwwwwwwwl.', '.wRwwwwwRwl.', '..wRRRRRwl..'],
    ['RRRRvvvv', 'RRRRvvvv', 'fRRRvvvf', '.RRRvvv.', '.oooooO.', '.vvvRRR.', '.vv..RR.', '.vv..RR.', '.oo..oO.']))
K['8 Corsair'] = ('red bandana, eyepatch, cutlass', hero(
    ['..RRRRRRRR..', '.RRRRRRRRRM.', 'RRRRRRRRRRMM', 'RRRRRRRRRRMM', '.fffffffffRM', '.fkkkfffkFRM', '.fkkkfffkF..',
     '.fffffffFF..', '..fuuuuuF...', '...ffffF....'],
    ['wwwwwwlw', 'wwwwwwlw', 'fwwwwwlf', '.wwwwwl.', '.RRRoRM.', '.NNNNNN.', '.NN..NN.', '.NN..NN.', '.UU..UU.'],
    ['...l', '..ll', '..ls', '..ls', '.ls.', '.ls.', 'ooO.', '.u..'], (1, 7), hand=(5.5, -7.5)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'rogue.png', K, 'ROGUE: 8 different designs', 'rogue-parts.json')
