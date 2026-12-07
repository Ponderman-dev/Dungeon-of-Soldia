# ENEMY REDRAW (style C), BATCH 2: 8 enemies, ONE design each. Run: python3 enemies2.py <out.png>
import sys
import pilot
from pilot import part, styled
from heroes import hero
from knights2 import sheet
from slime import make, eyes

E = {}
one = lambda rows: dict(body=part(styled('C', rows), bottom=0))

E['fireImp'] = ('horns, fangs, a flame in the hand', one([
    'M.........M...', 'MM.......MM...', '.RRRRRRRRR....', 'RRRRRRRRRRM...', 'RRkRRRRkRRM...', 'RRkRRRRkRRM...',
    'RRRRRRRRRRM...', '.RRwRRwRRM....', '..MMMMMMM...e.', '..RRRRRM...eoe', '.RRRRRRRRRRoro', '..RRRRRM....o.',
    '..RR..RM......', '..MM..MM......']))

E['orcBrute'] = ('big, tusks, steel shoulders, heavy club', hero(
    ['...gggggggg...', '..ggggggggggG.', '.ggggggggggggG', '.ggggggggggggG', '.GGGGgggGGGGgG', '.ggkggggkgggGG',
     '.ggkggggkgggGG', '.ggggggggggGGG', '.gwggggggwgGGG', '.gwGGGGGGwGGG.', '..GGGGGGGGGG..'],
    ['ssdgggggGssd', 'ssdgggggGssd', 'gggggggggGgg', 'gg.gggggG.gg', 'gg.gggggG.gg', 'gg.uuuouU.gg', 'GG.uuuuuU.GG',
     '...uuuuuU...', '...gg..gG...', '...gg..gG...', '...UU..UU...'],
    ['.ttttu.', 'tttttuu', 'tttttuu', 'tttttuu', '.tttuu.', '..tuu..', '..tu...', '..tu...', '.ggG...', '..tu...'],
    (2, 8), hand=(6.5, -5)))

def d(cv): cv.ell(2, 5, 11, 14, 'b'); cv.poly([(3, 8), (6, 0), (8, 4), (10, 2), (11, 9)], 'b')
def f(cv): cv.ell(4, 8, 9, 13, 'w'); eyes(cv, 5, 8, 9); cv.px(6, 2, 'w'); cv.px(6, 3, 'w')
E['frostWisp'] = ('a cold blue flame with a white core', make(d, f, 14, 16))

def d(cv):
    cv.ell(0, 0, 19, 15, 'R', clip=lambda x, y: y < 8); cv.rect(6, 8, 13, 13, 'C'); cv.rect(5, 13, 14, 13, 'C')
def f(cv):
    cv.rect(3, 3, 5, 4, 'w'); cv.rect(9, 1, 11, 2, 'w'); cv.rect(14, 4, 15, 5, 'w'); cv.px(7, 5, 'w')
    eyes(cv, 8, 11, 9); cv.rect(9, 12, 10, 12, 'c')
E['puffshroom'] = ('red spotted cap, face on the stalk', make(d, f, 20, 14))

def d(cv):
    cv.ell(0, 1, 15, 16, 'B', clip=lambda x, y: y < 10)
    cv.ell(13, 3, 20, 13, 's', clip=lambda x, y: y < 10); cv.poly([(18, 4), (21, 0), (21, 1), (20, 5)], 'w')
    for x in (2, 3, 7, 8, 12, 13, 17, 18): cv.px(x, 10, 'p')
def f(cv):
    eyes(cv, 17, 17, 6); cv.rect(3, 3, 5, 3, 'b'); cv.px(3, 4, 'b')
    for y in range(2, 10): cv.px(9, y, 'N')
E['beetle'] = ('blue shell, steel head and horn', make(d, f, 22, 12))

def d(cv):
    cv.ell(0, 4, 6, 9, 'l'); cv.ell(13, 4, 19, 9, 'l'); cv.ell(5, 2, 14, 11, 'o')
    cv.poly([(8, 3), (9, 0), (10, 0), (11, 3)], 'o')
    for p in ((9, 12), (10, 12), (10, 13), (11, 13), (11, 14)): cv.px(*p, 'o')
def f(cv): eyes(cv, 8, 11, 5); cv.px(7, 4, 'e'); cv.px(6, 5, 'e'); cv.rect(9, 9, 10, 9, 'O')
E['stormSprite'] = ('a yellow spark with cloud wings', make(d, f, 20, 16, keep='kwr'))

# lesson from the spider: NO ink outline. The robe is a dusky purple-grey ('q'), so its outline is the same soft dark
# the ghost has, not black.
pilot.PAL['q'] = 0x5a4c78; pilot.FAM['q'] = 1
E['cultist'] = ('dusky hood, glowing eyes, floating orb', one([
    '.....qq.......', '....qqqq......', '...qqqqqq.....', '..qqqqqqqq....', '.qqqqqqqqqq...', '.qqkkkkkkqq...',
    '.qqkxkkxkqq...', '.qqkxkkxkqq...', '.qqkkkkkkqq...', '..qqqqqqqq....', '.vvvvvvvvvv...', '.qqqqqqqqqq.x.',
    'qqqqqqqqqqqxwx', 'qqqqqqqqqq..x.', '.qqqqvqqqq....', '.qqqqvqqqq....', '.qqqqvqqqq....', 'qqqqqvqqqqq...',
    'qqqqqvqqqqq...', 'qqqqqqqqqqq...']))

def d(cv):
    cv.ell(1, 0, 14, 14, 'w'); cv.rect(1, 7, 14, 13, 'w'); cv.rect(0, 7, 0, 8, 'w'); cv.rect(15, 7, 15, 8, 'w')
    for x in (3, 4, 8, 9, 13): cv.px(x, 13, '.')
    cv.px(14, 13, '.')
def f(cv): eyes(cv, 5, 9, 4); cv.px(5, 6, 'k'); cv.px(9, 6, 'k'); cv.rect(7, 8, 8, 9, 'k')
E['ghost'] = ('white sheet ghost, wavy hem', make(d, f, 16, 14, keep='ker'))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies2.png', E,
          'ENEMIES 2: one design each (say which to change)', 'enemies2-parts.json')
