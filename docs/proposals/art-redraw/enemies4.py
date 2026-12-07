# ENEMY REDRAW (style C), BATCH 4: 8 enemies, ONE design each. Run: python3 enemies4.py <out.png>
import sys
from pilot import part, styled
from heroes import hero
from knights2 import sheet
from slime import make, eyes
from enemies2b import robe

E = {}
one = lambda rows: dict(body=part(styled('C', rows), bottom=0))

def d(cv): cv.ell(0, 0, 9, 9, 'R', clip=lambda x, y: y < 5); cv.rect(3, 5, 6, 8, 'C')
def f(cv): cv.rect(2, 2, 3, 2, 'w'); cv.px(6, 1, 'w'); cv.px(7, 3, 'w'); eyes(cv, 3, 6, 5)
E['mushling'] = ('a tiny Puffshroom', make(d, f, 10, 9))

E['sapper'] = ('orange kobold with a lit bomb', hero(
    ['O......O...', 'OO....OO...', '.OOOOOOOO..', 'OOOOOOOOOO.', 'OOkOOOkOOOO', 'OOkOOOkOOOO', 'OOOOOOOOwO.', '.OOOOOOOO..'],
    ['uuuuuuUu', 'OuuuuuUO', '.uuuuuU.', '.uuouuU.', '.OO..OO.', '.UU..UU.'],
    ['...oe', '..t..', '.ddd.', 'ddsdd', 'ddddd', '.ddd.'], (1, 4), hand=(5.5, -4)))

E['shaman'] = ('goblin, bone crown, purple robe, glow staff', hero(
    ['.....C..C..C....', '....CCCCCCCC....', '...gggggggggG...', 'gg.gggggggggG.gg', 'ggggggggggggGggG', '.gggkgggkgggGgG.',
     '..ggkgggkgggGG..', '...ggggggggGG...', '...gwgggwggGG...', '....GGGGGGGG....'],
    ['vvvvvvVv', 'vvvvvvVv', 'gvvvvvVg', '.vvovvV.', '.vvvvvV.', '.vvvvvV.', 'vvvvvvVV', 'VVVVVVVV'],
    ['.h.', 'hyh', '.h.', '.u.', '.u.', '.u.', 'ggG', '.u.', '.u.', '.u.', '.u.'], (1, 6), hand=(5.5, -5)))

E['shieldbearer'] = ('steel soldier behind a tower shield', hero(
    ['.....RR.....', '..ssssssss..', '.ssssssssssd', 'sssssssssssd', 'sssssssssssd', 'sffffffffssd', 'sfkfffkffssd',
     'sfkfffkffssd', '.ssssssssdd.'],
    ['ssssssds', 'ssssssds', 'fsssssdf', '.sssssd.', '.ooooOO.', '.sssssd.', '.ss..sd.', '.ss..sd.', '.dd..dd.'],
    ['lllllls', 'lsssssd', 'lsssssd', 'lssoosd', 'lssoosd', 'lsssssd', 'lsssssd', 'lsssssd', '.lsssd.', '..ldd..'],
    (3, 4), hand=(6.5, -6)))

E['golem'] = ('grey stone, blue eye glow, moss', one([
    '.....ssssssss.....', '....ssssssssssd...', '....sbbssssbbsd...', '....sbbssssbbsd...', '....ssssssssssd...',
    '.ssggsssssssssssd.', 'sssssgsssssssssssd', 'ssss.ssssssssd.ssd', 'ssss.ssssssssd.ssd', 'ssss.ssssssssd.ssd',
    'sssd.ssssssssd.ssd', 'sssd.ssssssssd.sdd', '.dd..sssddsssd.dd.', '.....sss..sssd....', '.....sss..sssd....',
    '....ssss..ssssd...', '....dddd..ddddd...']))

E['hound'] = ('rock dog, glowing cracks, flame tail', one([
    '..............u.u..', '.o...........uuuuu.', 'oro..........uuuuuu', '.ou.uuuuuuuuuueuuuu', '..uuuuuouuuouueuuuw',
    '..uuuuouuuouuuuuuu.', '..uuuuuuuuuuuuuUU..', '..uuUuuUUUUuuUu....', '..uu.uu....uu.uu...', '..UU.UU....UU.UU...']))

def d(cv): cv.rect(4, 3, 10, 14, 'f'); cv.ell(3, 0, 11, 8, 'f'); cv.ell(0, 12, 13, 20, 'u', clip=lambda x, y: y < 17)
def f(cv):
    cv.ell(5, 2, 9, 6, 'M')
    for p in ((5, 4), (9, 4), (7, 2), (7, 6), (6, 3), (8, 5)): cv.px(*p, 'w')
    cv.rect(4, 9, 9, 9, 'F'); cv.rect(4, 11, 9, 11, 'F')
E['worm'] = ('rising from a dirt mound, ring of teeth', make(d, f, 14, 17))

def d(cv): robe('x')(cv); cv.rect(14, 3, 14, 19, 'c'); cv.ell(13, 0, 15, 2, 'h')
def f(cv):
    cv.ell(5, 3, 10, 8, 'C'); cv.rect(6, 8, 9, 9, 'C'); eyes(cv, 6, 9, 5); cv.px(7, 9, 'c')
    cv.rect(4, 12, 11, 12, 'v'); cv.px(14, 1, 'y')
E['acolyte'] = ('lavender robe, skull face, green staff', make(d, f, 16, 20, keep='kwerh'))

# ---- the user's picks (rounds 2-3) replace the first tries above ----
from enemies4b import S as P
from enemies4c import S as P2
import hound
E['sapper'] = ('PICKED c: barrel kobold, short legs', P2['sapper  SHORT LEGS'][1])
E['hound'] = ('PICKED c: hellhound, flame mane, longer legs', hound.S['c  HELLHOUND'][1])
E['worm'] = ('PICKED a: arcs out of the ground', P['worm a  ARC'][1])
E['acolyte'] = ('PICKED c: floating bones, two orbs', P['aco c  FLOATING BONES'][1])
E['shieldbearer'] = ('PICKED a (knight); COLOUR STILL OPEN', P['shield a  RED KNIGHT'][1])
E['golem'] = ('PICKED b (crystal heart); COLOUR STILL OPEN', P['golem b  CRYSTAL HEART'][1])

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies4.png', E,
          'ENEMIES 4: one design each (say which to change)', 'enemies4-parts.json')
