# ART REDRAW: ALCHEMIST, 8 designs in style C (hero 10, the last one). The mad bomber: every design holds a flask
# (fist on the neck). Colours picked to stay apart from the 9 heroes already chosen.
# Run:  python3 docs/proposals/art-redraw/alchemist.py <out.png>   Writes the sheet + alchemist-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour


def flask(a='y', b='h', c='g', fist='f'):   # a = shine, b = liquid, c = shade
    return ['...l..', '.' + fist * 2 + 'l..', '..' + b + a + b + '.', '.' + b + a + b + b + c, '.' + b * 4 + c, '..' + c * 3 + '.']


al = lambda head, body, fl=None: hero(head, body, fl or flask(), (2, 1), hand=(5.5, -5.5))
COAT = ['wwwwwwlw', 'wwwwwwlw', 'fwwwwwlw', '.wwwwwl.', '.uuuuuU.', '.wwwwwl.', '.ww..wl.', '.uu..uU.']
K = {}
K['1 Goggles'] = ('the closest to today, white coat', al(
    ['..u.uu.uu...', '.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uoooooooooOU', 'uowbooowboOU', 'uobbooobboOU',
     '.ufffffffFU.', '..ffwwwwfF..', '...fffffF...'], COAT))
K['2 Gas mask'] = ('yellow hood, leather mask', al(
    ['...eeeeee...', '..eeeeeeeeo.', '.eeeeeeeeeeo', 'eeuuuuuuuuoo', 'eeubbuubbuoo', 'eeubwuubwuoo', 'eeuuuuuuuuoo',
     '.euuddduuuo.', '..uudddUU...'],
    ['eeeeeeoe', 'eeeeeeoe', 'ueeeeeoe', '.kkkkkk.', '.eeeeeo.', '.eeeeeo.', '.ee..eo.', '.kk..kk.'], flask(fist='u')))
K['3 Mad professor'] = ('wild white hair, big grin', al(
    ['l..l.ll.l..l', 'll.llllll.ll', 'llllllllllls', 'llffffffffls', 'llfwkffwkFss', 'llfffffffFss', 'lsfwwwwwfFss',
     '...fffffF...'], COAT, flask('x', 'v', 'V')))
K['4 Bomber'] = ('orange hair, soot, leather', al(
    ['..r.rr.rr.r.', '.rrrrrrrrrR.', 'rrrrrrrrrrRR', 'rrffffffffRR', 'rrfwkffwkFRR', 'rrpfffffpFRR', '.rfwwwwwfFR.',
     '...fffffF...'],
    ['uuuuuuUu', 'uuuuuuUu', 'fuuuuuUu', '.kkkokk.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.kk..kk.'], flask('e', 'r', 'R')))
K['5 Teal brewer'] = ('teal hood, purple brew', recolour(al(
    ['...gggggg...', '..ggggggggG.', '.ggggggggggG', 'ggggggggggGG', 'ggffffffffGG', 'ggfwkffwkFGG', 'ggfffffffFGG',
     '.ggfffffFGG.', '..ggggggGG..'],
    ['gggggggG', 'ggggggGg', 'fgggggGg', '.uuuouU.', '.gggggG.', '.gggggG.', 'ggggggGG', '.uu..uU.'], flask('x', 'v', 'V')),
    dict(g=0x2f9a98, G=0x1e5a60)))
K['6 Pink buns'] = ('pink hair, goggles, apron', recolour(al(
    ['.rr......rr.', 'rrrrrrrrrrrR', 'rooooooooooR', 'robbooobboOR', 'rrffffffffRR', 'rrfwkffwkFRR', '.rfffffffFR.',
     '..fffffffF..', '...fffffF...'],
    ['wwwwwwlw', 'wuuuuulw', 'fuuuuuUw', '.uuuuuU.', '.uuuuuU.', '.ww..wl.', '.ww..wl.', '.uu..uU.']), dict(r=0xf4a0b8, R=0xc06a90)))
K['7 Bubble helm'] = ('glass dome helmet, orange suit', al(
    ['...bbbbbb...', '..bwwbbbbbB.', '.bwuuuuuubbB', 'bbuuuuuuuubB', 'bbffffffffbB', 'bbfwkffwkFbB', 'bbfffffffFbB',
     '.bbfffffFbB.', '..ddddddddp.'],
    ['rrrrrrRr', 'rrrrrrRr', 'drrrrrRr', '.dddddp.', '.rrrrrR.', '.rr..rR.', '.rr..rR.', '.dd..dp.'], flask(fist='d')))
K['8 Top hat'] = ('top hat, moustache, yellow vest', al(
    ['...pppppp...', '...pppppp...', '...oooooo...', '...pppppp...', '.pppppppppk.', '.uffffffffU.', '.ufwkffwkFU.',
     '.uuuufuuuuU.', '..fffffffF..', '...fffffF...'],
    ['weeeeeol', 'weeeeeol', 'feeeeeol', '.uuuouU.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.kk..kk.']))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'alchemist.png', K, 'ALCHEMIST: 8 designs', 'alchemist-parts.json')
