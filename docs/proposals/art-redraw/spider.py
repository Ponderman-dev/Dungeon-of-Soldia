# ENEMY REDRAW (style C): GIANT SPIDER, options sheet (the one-design tries were rejected). python3 spider.py <out.png>
import sys
from pilot import Cv, part, outline, rim
from knights2 import sheet
from slime import crop

S = {}


def line(cv, pts, c, t=2):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
            for k in range(t): cv.px(x + k, y, c)


def both(cv, W, pts, c, t=2):
    line(cv, pts, c, t); line(cv, [(W - t - x, y) for x, y in pts], c, t)


def done(cv):
    """Same outline rule as every other enemy: a darker shade of the fill (NOT ink). So the fill cannot be the darkest
    purple (its outline would be black: the user asked why the spider alone had one)."""
    # user: 'body darker, legs separate': DARK body (melts into its own dark outline), LIGHTER legs with gaps
    g = [[{'v': 'V', 'V': 'v', 'x': 'v'}.get(c, c) for c in r] for r in crop(cv.g)]
    return {'body': part(outline(g, coloured=True), bottom=0)}


def face(cv, x1, x2, y, fang_y=None):
    for x in (x1, x2): cv.rect(x, y, x + 1, y + 1, 'R')
    if fang_y is not None: cv.px(x1 + 1, fang_y, 'w'); cv.px(x2, fang_y, 'w')


# a. front, knees up
W = 28; cv = Cv(W, 13)
both(cv, W, [(9, 5), (4, 1), (0, 11)], 'V'); both(cv, W, [(9, 9), (7, 8), (6, 11)], 'V')
cv.ell(9, 2, 18, 11, 'v'); cv.rect(11, 3, 13, 3, 'x'); cv.px(11, 4, 'x'); face(cv, 11, 15, 6, 9)
S['a  KNEES UP'] = ('front view, legs bent high', done(cv))

# b. side view: big back, small head, facing right
cv = Cv(24, 13)
for x in (2, 6, 10, 14): line(cv, [(x + 2, 7), (x, 12)], 'V')
line(cv, [(17, 8), (19, 12)], 'V')
cv.ell(0, 0, 13, 10, 'v'); cv.ell(11, 3, 19, 10, 'v'); cv.rect(3, 2, 6, 2, 'x'); cv.px(3, 3, 'x')
cv.rect(16, 5, 17, 6, 'R'); cv.px(19, 9, 'w')
for y in range(3, 9): cv.px(12, y, 'V')
S['b  SIDE'] = ('side view, big back, walks right', done(cv))

# c. fuzzy ball on tiny feet
cv = Cv(18, 13)
cv.ell(1, 0, 16, 11, 'v')
for x in (1, 5, 11, 15): cv.rect(x, 10, x + 1, 12, 'V')
for x in (3, 7, 12): cv.px(x, 0, 'v'); cv.px(x + 1, 0, 'v')
cv.rect(4, 2, 6, 2, 'x'); cv.px(4, 3, 'x'); face(cv, 5, 11, 5, 8)
cv.px(4, 4, 'R'); cv.px(13, 4, 'R')
S['c  BALL'] = ('round and cute, stubby feet', done(cv))

# d. tarantula: low, wide, striped thick legs
W = 26; cv = Cv(W, 12)
both(cv, W, [(8, 6), (5, 3), (2, 3), (0, 10)], 'u', 3); both(cv, W, [(9, 9), (6, 8), (5, 10)], 'u', 3)
for x in (1, 22): cv.rect(x, 6, x + 2, 6, 'o')
cv.ell(7, 2, 18, 10, 'u'); cv.rect(9, 3, 11, 3, 't'); face(cv, 10, 14, 5, 8)
S['d  TARANTULA'] = ('brown, low, thick striped legs', done(cv))

# e. widow: ink-dark with a red mark on the back
cv = Cv(24, 14)
both(cv, 24, [(8, 8), (4, 4), (1, 12)], 'p'); both(cv, 24, [(9, 10), (6, 9), (5, 12)], 'p')
cv.ell(6, 0, 17, 9, 'p'); cv.ell(8, 6, 15, 12, 'p')
cv.rect(11, 2, 12, 2, 'R'); cv.rect(10, 3, 13, 3, 'R'); cv.rect(11, 4, 12, 4, 'R'); cv.rect(10, 5, 13, 5, 'R')
face(cv, 9, 13, 8, 11); cv.rect(8, 1, 9, 1, 'V')
S['e  WIDOW'] = ('near black, red mark on the back', done(cv))

# f. many eyes: big head in front, 3 short legs a side
W = 22; cv = Cv(W, 13)
for y0 in (3, 6, 9): both(cv, W, [(6, y0 + 1), (2, y0 - 1), (0, y0 + 2)], 'V')
cv.ell(5, 0, 16, 11, 'v'); cv.rect(7, 1, 9, 1, 'x'); cv.px(7, 2, 'x')
face(cv, 7, 13, 5, 9); cv.rect(10, 4, 11, 5, 'R'); cv.px(6, 3, 'R'); cv.px(15, 3, 'R')
S['f  MANY EYES'] = ('four eyes, 3 legs a side', done(cv))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'spider.png', S, 'GIANT SPIDER: 6 kinds (colours can be swapped)', 'spider-parts.json')
