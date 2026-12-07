# ENEMY REDRAW (style C), BATCH 3: objects and small ones, ONE design each. Run: python3 enemies3.py <out.png>
# Rules so far (user): no ink outlines, a clear creature shape, legs neat and separate, nothing fat.
import sys
from pilot import Cv, PAL, part, styled, outline
from heroes import hero
from knights2 import sheet
from slime import make, eyes, crop
from spider import line
import spider3

E = {}
one = lambda rows: dict(body=part(styled('C', rows), bottom=0))
GREY = lambda p: p['art'].__setitem__('palette', ['0x%06x' % PAL['d'] if c == '0x%06x' % PAL['u'] else c for c in p['art']['palette']])

# war drum: red shell, gold bands, bone lacing, a stick resting on the skin
def d(cv):
    for i in range(5): cv.px(10 + i, 4 - i, 't')
    cv.rect(13, 0, 14, 1, 't')
    cv.rect(1, 5, 14, 14, 'R'); cv.ell(1, 11, 14, 17, 'R', clip=lambda x, y: y < 16)
    cv.px(2, 16, 'u'); cv.px(3, 16, 'u'); cv.px(12, 16, 'u'); cv.px(13, 16, 'u')
def f(cv):
    cv.ell(1, 2, 14, 7, 'C'); cv.ell(4, 3, 9, 5, 'c')
    cv.rect(1, 8, 14, 8, 'o'); cv.rect(1, 14, 14, 14, 'o'); cv.px(14, 8, 'O'); cv.px(14, 14, 'O')
    for x in range(2, 14): cv.px(x, 9 + abs((x % 4) - 2) * 2, 'C')
E['war_drum'] = ('red drum, gold bands, bone lacing', make(d, f, 16, 17))

# egg sac: a pale cluster of eggs in web, dark shapes inside
def d(cv):
    for p in ((0, 1), (1, 2), (14, 1), (13, 2), (0, 13), (1, 12), (14, 13), (13, 12)): cv.px(*p, 'l')
    cv.ell(1, 4, 8, 12, 'w'); cv.ell(6, 1, 13, 10, 'w'); cv.ell(4, 6, 12, 14, 'w')
def f(cv):
    for p in ((4, 7), (9, 4), (8, 10)): cv.px(*p, 'v'); cv.px(p[0] + 1, p[1], 'v'); cv.px(p[0], p[1] + 1, 'V')
    cv.px(8, 2, 'l'); cv.px(3, 5, 'l')
E['egg_sac'] = ('pale eggs in web, something inside', make(d, f, 15, 15, keep='ker'))

# spiderling: the Giant Spider's child (same shape and colours, small, thin legs)
def _spiderling():
    PAL['Z'] = PAL['V']; PAL['Y'] = 0x5f3da0
    W, H = 17, 12
    body = Cv(W, H); body.ell(5, 0, 11, 5, 'Y'); body.ell(6, 5, 10, 9, 'Y'); body.px(7, 1, 'v')
    body.px(7, 7, 'R'); body.px(9, 7, 'R')
    g = [['Z' if c == 'k' else c for c in r] for r in outline(body.g)]
    legs = Cv(W + 2, H + 2)
    for pts in ([(7, 6), (4, 3), (0, 7)], [(7, 7), (5, 6), (1, 10)], [(7, 8), (4, 11)]):
        for m in (lambda x: x + 1, lambda x: W - 1 - x + 1): line(legs, [(m(x), y + 1) for x, y in pts], 'V', 1)
    g = [[b if b != '.' else l for b, l in zip(br, lr)] for br, lr in zip(g, legs.g)]
    return {'body': part(crop(g), bottom=0)}
E['spiderling'] = ('a small Giant Spider', _spiderling())

# phylactery: a glowing green soul crystal on a stone foot
def d(cv):
    cv.poly([(6, 0), (11, 5), (8, 14), (4, 14), (1, 5)], 'h'); cv.rect(3, 15, 9, 16, 's'); cv.rect(1, 17, 11, 18, 's')
def f(cv):
    for y in range(2, 13): cv.px(5 if y < 6 else 4 + (y > 9), y, 'y')
    cv.px(6, 6, 'w'); cv.px(6, 7, 'w'); cv.px(7, 7, 'w'); cv.px(4, 4, 'y'); cv.px(3, 5, 'y')
    cv.rect(1, 18, 11, 18, 'd')
E['phylactery'] = ('green soul crystal on a stone foot', make(d, f, 13, 19))

# risen skeleton: the archer's cousin, smaller, green lights in the sockets, rusty sword
_r = hero(
    ['..CCCCCCCC..', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCCCCCCCCCcc', 'CCkhCCCkhCcc', 'CCkkCCCkkCcc', '.CCCCkCCCcc.',
     '..CCCCCCcc..', '..CkCkCkCc..', '..cccccccc..'],
    ['.CCCCCc.', 'CCkkkkcC', 'CcCCCCcC', '..CCCc..', '.CCCCCc.', '.CC..Cc.', '.cc..cc.'],
    ['.s.', '.sd', '.sd', '.sd', '.sd', 'OOO', 'CCc', '.u.'], (1, 6), hand=(5.5, -5.5))
GREY(_r['head']); GREY(_r['body'])
E['risen_skeleton'] = ('small skeleton, green eye lights, rusty sword', _r)

# mimic: a chest with teeth (lid = the `head` part, so it can still snap)
E['mimic'] = ('toothy chest, eyes on the lid, tongue', dict(
    body=part(styled('C', ['..w.w.wRRRw.w.w.w.', 'ooooooooooooooooOO', 'tttttttoottttttttu', 'tttttttoottttttttu',
                           'tttttttttttttttttu', 'oooooooooooooooooO', '.UU............UU.']), bottom=0),
    head=part(styled('C', ['..tttttttttttttt..', '.tttttttttttttttu.', 'ooooooooooooooooOO', 'tttktttoottktttttu',
                           'tttktttoottktttttu', 'oooooooooooooooooO', '.w.w.w.w.w.w.w.w..']), bottom=-8)))

E['swarmling'] = ('a tiny Fire Imp', one([
    'M.......M', 'MM.....MM', '.RRRRRRR.', 'RRkRRRkRM', 'RRkRRRkRM', 'RRRwRwRRM', '.RRRRRRM.', '..RR.RM..', '..M...M..']))

_b = one(['............C.C..', '...CCCCCCC.CCCCC.', 'C.CkCkCkCkCCRCCCC', '.CCkCkCkCkC.CCCCw', '...CCCCCCC...cc..',
          '...c.c..c.c......'])
GREY(_b['body'])
E['boneRat'] = ('a rat skeleton, red eye', _b)

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies3.png', E,
          'ENEMIES 3: objects and small ones, one design each (say which to change)', 'enemies3-parts.json')
