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

from enemies3b import S as P  # the user's picks for drum / egg sac / bone rat
E['war_drum'] = ('PICKED a: tall tribal drum, hide top', P['drum a  TALL'][1])
E['egg_sac'] = ('PICKED c: one big egg, a baby spider inside', P['egg c  SEE-THROUGH'][1])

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

E['boneRat'] = ('PICKED a: a real rat skeleton', P['rat a  SKELETON'][1])

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies3.png', E,
          'ENEMIES 3: objects and small ones, one design each (say which to change)', 'enemies3-parts.json')
