# ART REDRAW: WARDEN (hero id 'bard'), 8 designs in style C (hero 9). The dungeon jailer / tank who chains enemies:
# keys, chains, hooks, iron. Colours picked to stay apart from the 8 heroes already chosen. Tools are held with a fist.
# Run:  python3 docs/proposals/art-redraw/warden.py <out.png>   Writes the sheet + warden-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour
from cleric import cl, staff

HOOK = staff(['..lll', '..l.l', '..l.l', '..l..'])
BALL = staff(['.sss.', 'sslss', 'sssss', '.sss.'], 'd')
LAMP = staff(['.ddd.', 'deoed', 'deeed', '.ddd.'])
KEY = ['..ooo.', '..o.o.', '..ooo.', '...o..', '...o..', '...o..', '...o..', '.ffo..', '...o..', '...oo.', '...o..', '...oo.']
K = {}
K['1 Jailer'] = ('the closest to today, hook', cl(
    ['...pppppp...', '..pppppppp..', '.ppppppppppk', 'ppppppppppkk', 'ppsssssssskk', 'ppffffffffkk', 'ppffkfffkFkk',
     'ppffkfffkFkk', 'ppuuuuuuuUkk', '.puuuuuuUUk.', '...uuuuUU...'],
    ['ssuuuuds', 'ssuuuuUs', 'fuuuuuUu', '.uuuuuU.', '.UUUUoU.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.kk..kk.'], HOOK))
K['2 Hooded'] = ('rust-orange pointed hood', cl(
    ['.....OO.....', '....OOOO....', '...OOOOOOU..', '..OOOOOOOOU.', '.OOOOOOOOOUU', '.OOkkOOOkkUU', '.OOkwOOOkwUU',
     '.OOOOOOOOOUU', '.OOOOOOOOUU.', 'OOOOOOOOOOUU'],
    ['OOOOOOUO', 'ffuuuuUf', 'ffuuuuUf', '.uuuuuU.', '.kkkokk.', '.dddddp.', '.dd..dp.', '.kk..kk.'], HOOK))
K['3 Chain warden'] = ('bald, eye patch, yellow', cl(
    ['...ffffff...', '..ffffffffF.', '.fffffffffFF', 'kkkkkkkkkkkk', 'ffkkkfffffFF', 'ffkkkffwkfFF', 'fffffffffFFF',
     '.fuuuuuuuFF.', '..fffffFFF..', '...ffffFF...'],
    ['dsdsdsds', 'eeeeeeoe', 'feeeeeoe', '.eeeeeo.', '.uuuouU.', '.dddddp.', '.dd..dp.', '.kk..kk.'], BALL))
K['4 Cage helm'] = ('iron cage helm, giant key', hero(
    ['..dddddddd..', '.dddddddddp.', 'dfdfdfdfdfdp', 'dfdkdfdkdfdp', 'dfdfdfdfdfdp', 'dfdfdfdfdfdp', 'ddddddddddpp',
     '.dddddddddp.', '...fffffF...'],
    ['ddduuuuddp', 'dduuuuuudp', 'ff.uuuU.ff', 'ff.uuuU.ff', '..UUUoUU..', '..dddddp..', '..dd..dp..', '.kkk..kkk.'],
    KEY, (2, 7), hand=(6.5, -5.5)))
K['5 Lantern guard'] = ('teal coat, lantern', recolour(cl(
    ['....ssss....', '...ssssssd..', '..sssssssd..', 'ssssssssssdd', '.uffffffffU.', '.ufwkffwkFU.', '.ufffffffFU.',
     '..fuuuuuuF..', '...uuuuuU...'],
    ['gggggggG', 'ggggggGg', 'fgggggGg', '.uuuouU.', '.gggggG.', '.gggggG.', '.dd..dp.', '.kk..kk.'], LAMP), dict(g=0x2f9a98, G=0x1e5a60)))
K['6 Old turnkey'] = ('flat cap, giant key', hero(
    ['..NNNNNNNN..', '.NNNNNNNNNk.', 'NNNNNNNNNNNk', '.lffffffffs.', '.lfkkffkkFs.', '.lfffffffFs.', '.wwwwffwwwc.',
     '.wwfffffFwc.', '...fffffF...'],
    ['NNNNNNkN', 'NNNNNNkN', 'fNNNNNkN', '.uuuouU.', '.NNNNNk.', '.dd..dp.', '.dd..dp.', '.kk..kk.'], KEY, (2, 7), hand=(5.5, -5.5)))
K['7 Iron warden'] = ('dark iron, gold padlock', cl(
    ['...dddddd...', '..ddddddddp.', '.ddddddddddp', 'ddddddddddpp', 'dkkkkkkkkkkp', 'dkeekkkkeekp', 'ddddddddddpp',
     'ddddddddpppp', '.ddddddddpp.', '..dddddppp..'],
    ['ddddddpd', 'ddooodpd', 'ddooodpd', '.dddddp.', '.kkkkkk.', '.dddddp.', '.dd..dp.', '.kk..kk.'], BALL))
K['8 Captain'] = ('tall white hat, gold trim', cl(
    ['...wwwwww...', '...wwwwwwl..', '...woowwwl..', '...wwwwwwl..', '.kkkkkkkkkk.', '.pffffffffk.', '.pfwkffwkFk.',
     '.pfffffffFk.', '..fuuuuuuF..', '...fffffF...'],
    ['owwwwwlo', 'wwwwwwlw', 'fwwwwwlw', '.oooooO.', '.wwwwwl.', '.NN..Nk.', '.NN..Nk.', '.kk..kk.'], HOOK))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'warden.png', K, 'WARDEN: 8 designs', 'warden-parts.json')
