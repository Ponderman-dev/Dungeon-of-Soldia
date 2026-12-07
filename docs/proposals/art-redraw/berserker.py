# ART REDRAW: BERSERKER, 8 different designs in style C (hero 2 of the 'one by one' round).
# Run:  python3 docs/proposals/art-redraw/berserker.py <out.png>   Writes the sheet + berserker-parts.json.
import sys
from heroes import hero
from knights2 import sheet
sk = __import__('sun-knight')

AXE2 = ['ll.u.ll', 'lllulls', 'lllulls', 'll.u.ls', '...u...', '...u...', '...u...', '...u...', '...U...']
AXE1 = ['.ulll', '.ulls', '.ulls', '.ull.', '.u...', '.u...', '.u...', '.u...', '.U...']
HAMMER = ['sssss', 'slssd', 'sssdd', '..u..', '..u..', '..u..', '..u..', '..u..', '..U..']
BARE = ['ffffffFf', 'ffffffFf', '.ffffFF.', '.uuuoUU.', '.uuuuuU.', '.ff..fF.', '.ff..fF.', '.UU..UU.']
K = {}
K['1 Wild red'] = ('like today: red hair, double axe', hero(
    ['..R.RR.RR.R.', '.RRRRRRRRRR.', 'RRRRRRRRRRRM', 'RRRRRRRRRRMM', 'RRffffffffMM', 'RRffkfffkFMM', 'RRffkfffkFMM',
     '.RMfffffFMM.', '.RMMMMMMMMM.', '..MMMMMMMM..', '....MMMM....'],
    ['ffffffff'] + BARE, AXE2, (3, 5), hand=(6.5, -7)))
K['2 Wolf pelt'] = ('wolf-head hood, one big axe', hero(
    ['.s........s.', 'sss......sss', 'ssssssssssdd', 'sssssssssddd', 'sskssssksddd', 'swswswswswdd', 'ssffffffffdd',
     'ssffkfffkFdd', 'ssffkfffkFdd', '.sfffffffFd.', '...fffffF...'],
    ['ssffffds'] + BARE, AXE1, (1, 6), hand=(5.5, -7)))
K['3 Viking'] = ('horned helm, blond beard', hero(
    ['C..........C', 'CC........Cc', '.CssssssssC.', '.ssssssssdd.', 'ssssssssssdd', 'eeffffffffoo', 'eeffkfffkFoo',
     'eeffkfffkFoo', 'eeeeeeeeeeoo', '.eeeeeeeeoo.', '..eeeeeeoo..', '...ee..oo...'],
    ['uuffffUu', 'uufffFUu', 'ffffffFf', '.ffffFF.', '.uuuoUU.', '.BBBBBN.', '.BB..BN.', '.BB..BN.', '.UU..UU.'],
    AXE2, (3, 5), hand=(6.5, -7)))
K['4 War paint'] = ('red mohawk, blue paint, cleaver', hero(
    ['.....RR.....', '.....RR.....', '....RRRR....', '..fffRRfff..', '.ffffRRfffF.', 'ffffffffffFF', 'BBBBBBBBBBBN',
     'BBwkBBBwkBBN', 'ffffffffffFF', '.fffwwwwfFF.', '..ffffffFF..'],
    ['ffffBfFf', 'fffBffFf', 'ffBfffFf', '.ffffFF.', '.uuuoUU.', '.uuuuuU.', '.ff..fF.', '.ff..fF.', '.UU..UU.'],
    ['.lll.', '.llls', '.llls', '.llls', '.lls.', '..u..', '..u..', '..U..'], (2, 6), hand=(5.5, -7)))
K['5 Bull skull'] = ('skull mask, spiked club', hero(
    ['c..........c', 'cc........cc', '.cCCCCCCCCc.', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCkkCCCCkkcc', 'CCkrCCCCkrcc',
     '.CCCCCCCCcc.', '..CCkCkCcc..', '...CCCCcc...', '...FFFFFu...'],
    ['FFFFFFuF', 'FFFFFFuF', 'FFFFFFuF', '.FFFFuu.', '.MMMoMM.', '.MMMMMM.', '.FF..Fu.', '.FF..Fu.', '.UU..UU.'],
    ['.uuu.', 'CuuuC', '.uuu.', 'CuuuC', '.uuu.', '..u..', '..u..', '..u..', '..U..'], (2, 7), hand=(5.5, -7)))
K['6 Black mane'] = ('huge black hair, greatsword', hero(
    ['..pppppppp..', '.ppppppppppk', 'ppppppppppkk', 'ppppppppppkk', 'pppffffffpkk', 'ppfwkffwkFkk', 'ppfffffffFkk',
     'pppfwwwwfpkk', 'ppppffffppkk', 'pppppppppkkk', '.pppppppkkk.'],
    ['RfffffFR', 'ffffffFf', 'ffffffFf', '.ffffFF.', '.kkkokk.', '.pppppk.', '.ff..fF.', '.ff..fF.', '.kk..kk.'],
    sk.GREAT, (2, 11), hand=(6.5, -8)))
K['7 Bear'] = ('bear hood, wide body, hammer', hero(
    ['.uu......uU.', 'uuuu....uuUU', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uukuuuuuukUU', 'uuuutkktuuUU', 'uwffffffffwU',
     'uuffkfffkFUU', 'uuffkfffkFUU', '.ufffffffFU.', '...fffffF...'],
    ['uuuffffuUU', 'uuffffffUU', 'fffffffFff', 'ff.ffFF.ff', '..uuuoUU..', '..uuuuuU..', '..ff..fF..', '..ff..fF..', '.UUU..UUU.'],
    HAMMER, (2, 7), hand=(6.5, -7)))
K['8 Pit fighter'] = ('bald, iron muzzle, flail', hero(
    ['...ffffff...', '..ffffffffF.', '.fffffffffFF', 'ffffffffffFF', 'ffkkfffkkfFF', 'ffwkfffwkfFF', 'dddddddddddp',
     'dkdkdkdkdkdp', '.ddddddddpp.', '..dddddppp..'],
    ['ddffffFf', 'dsffffFf', 'ffffffFf', '.ffffFF.', '.dddodd.', '.RRRRRM.', '.ff..fF.', '.ff..fF.', '.dd..dp.'],
    ['.s.s.', 'sssss', '.sss.', 'sssss', '.s.s.', '..d..', '..d..', '..u..', '..u..', '..U..'], (2, 8), hand=(5.5, -7)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'berserker.png', K, 'BERSERKER: 8 different designs', 'berserker-parts.json')
