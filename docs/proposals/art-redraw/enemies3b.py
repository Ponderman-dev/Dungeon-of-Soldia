# ENEMY REDRAW, batch 3 round 2: the user flagged WAR DRUM, EGG SAC and BONE RAT -> options that differ in KIND.
# Run: python3 enemies3b.py <out.png>
import sys
from pilot import PAL, part, styled
from knights2 import sheet
from slime import make, eyes
from spider import line

S = {}
one = lambda rows: dict(body=part(styled('C', rows), bottom=0))
def grey(parts):  # bone's brown outline -> the cool grey the skeletons got
    a = parts['body']['art']; a['palette'] = ['0x%06x' % PAL['d'] if c == '0x%06x' % PAL['u'] else c for c in a['palette']]
    return parts

# ---------------- WAR DRUM ----------------
def d(cv):
    cv.poly([(1, 2), (12, 2), (10, 10), (3, 10)], 'u'); cv.rect(4, 10, 9, 14, 'u'); cv.poly([(4, 14), (9, 14), (11, 17), (2, 17)], 'u')
def f(cv):
    cv.ell(1, 0, 12, 4, 'C'); cv.rect(2, 5, 11, 5, 'R'); cv.rect(4, 12, 9, 12, 'R')
    for x in range(3, 11): cv.px(x, 7 + (x % 2), 'C')
E = None
S['drum a  TALL'] = ('tall tribal drum, hide top', make(d, f, 14, 18))

def d(cv):
    cv.rect(1, 3, 2, 17, 'u'); cv.rect(15, 3, 16, 17, 'u'); cv.rect(0, 17, 3, 17, 'u'); cv.rect(14, 17, 17, 17, 'u')
    cv.ell(2, 1, 15, 14, 'R')
def f(cv):
    cv.ell(4, 3, 13, 12, 'C'); cv.ell(7, 6, 10, 9, 'R')  # a plain red spot (user taste: no cross emblems)
    for p in ((8, 1), (3, 4), (14, 4), (2, 8), (15, 8), (4, 12), (13, 12), (9, 14)): cv.px(*p, 'o')
S['drum b  ON A FRAME'] = ('big drum hung in a frame, faces you', make(d, f, 18, 18))

def d(cv):
    line(cv, [(4, 11), (2, 15)], 'u', 2); line(cv, [(12, 11), (14, 15)], 'u', 2); cv.rect(8, 12, 9, 15, 'u')
    cv.ell(1, -4, 16, 13, 'o', clip=lambda x, y: y >= 4)
def f(cv): cv.ell(1, 1, 16, 7, 'C'); cv.ell(5, 3, 11, 5, 'c'); cv.rect(4, 9, 6, 9, 'e'); cv.px(4, 10, 'e')
S['drum c  KETTLE'] = ('bronze kettle drum on three legs', make(d, f, 18, 16, keep='kwr'))

def d(cv): cv.ell(1, 3, 14, 13, 'C'); cv.rect(4, 12, 11, 15, 'C')
def f(cv):
    cv.ell(1, 0, 14, 5, 't'); cv.ell(4, 1, 10, 3, 'u'); cv.rect(2, 5, 13, 5, 'R')
    cv.rect(4, 8, 6, 10, 'k'); cv.rect(9, 8, 11, 10, 'k'); cv.px(7, 11, 'c'); cv.px(8, 11, 'c')
    for x in (5, 7, 9): cv.px(x, 14, 'c'); cv.px(x, 15, 'c')
S['drum d  SKULL'] = ('a giant skull with a hide on top', grey(make(d, f, 16, 16)))

# ---------------- EGG SAC ----------------
def d(cv): cv.rect(5, 0, 6, 3, 'l'); cv.ell(2, 3, 9, 16, 'w')
def f(cv):
    for y0 in (6, 9, 12):
        for x in range(3, 9): cv.px(x, y0 + (x - 3) // 3, 'l')
    cv.px(5, 5, 'v'); cv.px(6, 14, 'v')
S['egg a  COCOON'] = ('a wrapped cocoon on a thread', make(d, f, 12, 17, keep='ker'))

def d(cv): cv.ell(3, 0, 11, 9, 'C'); cv.ell(0, 6, 7, 14, 'w'); cv.ell(8, 6, 15, 14, 'w')
def f(cv):
    for p in ((6, 3), (3, 9), (11, 10)): cv.px(*p, 'v'); cv.px(p[0] + 1, p[1], 'v'); cv.px(p[0], p[1] + 1, 'v')
S['egg b  THREE EGGS'] = ('three round eggs in a pile', make(d, f, 16, 15, keep='ker'))

def d(cv):
    for x in (0, 3, 12, 15): line(cv, [(x, 15), (7 if x < 8 else 8, 11)], 'l', 1)
    cv.ell(2, 0, 13, 14, 'w')
def f(cv):
    cv.ell(6, 5, 9, 9, 'x')
    for dx in (-1, 1):
        for y in (5, 7, 9): cv.px(7 + (dx > 0) + dx * 2, y, 'x'); cv.px(7 + (dx > 0) + dx * 3, y + 1, 'x')
    cv.px(7, 7, 'R'); cv.px(8, 7, 'R'); cv.px(4, 2, 'l')
S['egg c  SEE-THROUGH'] = ('one big egg, a baby spider inside', make(d, f, 16, 16, keep='ker'))

def d(cv):
    cv.ell(0, 3, 15, 22, 'l', clip=lambda x, y: y < 13)
    cv.ell(2, 1, 7, 6, 'w'); cv.ell(9, 2, 14, 7, 'w')
def f(cv):
    cv.ell(3, 8, 7, 11, 'p'); cv.ell(10, 9, 13, 11, 'p'); cv.px(4, 9, 'R'); cv.px(6, 9, 'R'); cv.px(11, 10, 'R'); cv.px(12, 10, 'R')
S['egg d  NEST'] = ('a web mound, eyes peeking out', make(d, f, 16, 13, keep='ker'))

# ---------------- BONE RAT ----------------
S['rat a  SKELETON'] = ('a real rat skeleton: ribs, tail, snout', grey(one([
    '..............CC.....', '.....CCCCCCCC.CCCC...', '...CC.C.C.C.CCCRCCCC.', '..C...C.C.C.CCCCCCCCw', '.C....C.C.C..C.CCcc..',
    'C.....CCCCC..C.......', 'C....C....C..C.......', '.....c....c..c.......'])))

S['rat b  HALF ROTTEN'] = ('grey body, bare ribs, skull head', one([
    '..........CC.CC...', '..........CCCCCC..', '.....dddddCCCCCC..', '...ddCdCdCdCCRCCC.', 'C.dddCdCdCddCCCCCC',
    '.CCddddddddddCCCw.', '...dpppppppp.cc...', '...dd.dd...dd.dd..']))

S['rat c  BONE CAVE RAT'] = ('the Cave Rat shape, in bone', grey(one([
    '..........CC.CC...', '..........CcCCcC..', '.....CCCCCCCCCCC..', '...CCcCcCcCCCRCCC.', 'c.CCCcCcCcCCCRCCCc',
    '.ccCCCCCCCCCCCCCw.', '...Ccccccccccccc..', '...cc.cc...cc.cc..'])))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies3b.png', S,
          'WAR DRUM / EGG SAC / BONE RAT: pick one of each (or mix)', 'enemies3b-parts.json')
