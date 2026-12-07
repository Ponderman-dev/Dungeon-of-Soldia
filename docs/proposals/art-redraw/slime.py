# ENEMY REDRAW (style C), enemy 1: SLIME. 8 options that differ in KIND. Run: python3 slime.py <out.png>
import sys
from pilot import Cv, rim, outline, part
from knights2 import sheet


def crop(g):
    ys = [y for y, r in enumerate(g) if any(c != '.' for c in r)]
    xs = [x for x in range(len(g[0])) if any(r[x] != '.' for r in g)]
    return [r[xs[0]:xs[-1] + 1] for r in g[ys[0]:ys[-1] + 1]]


def make(draw, face, w=22, h=18, dark=1, keep='kwerGV'):
    """draw(cv) = flat shapes; then a hard dark edge on the right / bottom; face(cv) = eyes, shine (never shaded)."""
    cv = Cv(w, h); draw(cv)
    cv.g = rim(cv.g, dark=dark, keep=keep)
    face(cv)
    return {'body': part(outline(crop(cv.g), coloured=True), bottom=0)}


def eyes(cv, x1, x2, y, c='k'):
    for x in (x1, x2):
        cv.px(x, y, c); cv.px(x, y + 1, c)


def shine(cv, x, y, c='y'):
    cv.px(x, y, c); cv.px(x + 1, y, c); cv.px(x, y + 1, c)


S = {}

# a. classic dome
def d(cv): cv.ell(2, 4, 17, 24, 'g', clip=lambda x, y: y < 15); cv.rect(3, 14, 16, 14, 'G')
def f(cv): eyes(cv, 7, 12, 9); cv.px(8, 9, 'k'); cv.px(8, 10, 'k'); cv.px(13, 9, 'k'); cv.px(13, 10, 'k'); shine(cv, 5, 6)
S['a  DOME'] = ('the classic round blob', make(d, f))

# b. teardrop with a curled tip
def d(cv):
    cv.ell(3, 6, 16, 24, 'g', clip=lambda x, y: y < 15)
    cv.poly([(7, 7), (12, 7), (12, 3), (14, 1), (11, 1), (9, 3)], 'g'); cv.rect(4, 14, 15, 14, 'G')
def f(cv): eyes(cv, 8, 12, 10); shine(cv, 6, 8)
S['b  DROP'] = ('teardrop with a curled tip', make(d, f))

# c. puddle: low and wide, two eye bumps
def d(cv):
    cv.ell(0, 10, 21, 20, 'g', clip=lambda x, y: y < 15)
    cv.ell(4, 6, 10, 14, 'g'); cv.ell(11, 6, 17, 14, 'g'); cv.rect(1, 14, 20, 14, 'G')
def f(cv): eyes(cv, 7, 14, 8); cv.px(5, 8, 'y'); cv.px(12, 8, 'y'); cv.rect(9, 12, 12, 12, 'G')
S['c  PUDDLE'] = ('flat and wide, eyes on bumps', make(d, f))

# d. jelly cube
def d(cv):
    cv.rect(4, 3, 15, 14, 'b'); cv.px(4, 3, '.'); cv.px(15, 3, '.')
    cv.rect(5, 15, 6, 15, 'b'); cv.rect(10, 15, 10, 15, 'b'); cv.rect(13, 15, 14, 15, 'b')
def f(cv):
    eyes(cv, 7, 12, 7); cv.rect(5, 4, 8, 4, 'w'); cv.px(5, 5, 'w')
    cv.rect(11, 11, 12, 12, 'C'); cv.px(13, 12, 'C'); cv.px(7, 12, 'C'); cv.px(8, 11, 'C')
S['d  CUBE'] = ('square jelly, bits of bone inside', make(d, f))

# e. skull slime: see-through belly with a skull in it
def d(cv): cv.ell(2, 2, 17, 24, 'g', clip=lambda x, y: y < 15); cv.rect(3, 14, 16, 14, 'G')
def f(cv):
    cv.ell(5, 6, 14, 13, 'G'); cv.ell(7, 7, 12, 11, 'C'); cv.rect(8, 12, 11, 12, 'C')
    eyes(cv, 8, 11, 9); cv.px(9, 12, 'G'); shine(cv, 5, 4)
S['e  SKULL'] = ('what it ate last: a skull inside', make(d, f))

# f. tall melting slime with an open mouth
def d(cv):
    cv.ell(5, 1, 14, 12, 'v'); cv.rect(5, 6, 14, 14, 'v'); cv.ell(2, 11, 17, 18, 'v', clip=lambda x, y: y < 15)
    cv.rect(3, 14, 16, 14, 'V'); cv.rect(4, 6, 4, 9, 'v'); cv.rect(15, 5, 15, 8, 'v')
def f(cv):
    eyes(cv, 8, 11, 4); cv.rect(8, 8, 11, 11, 'k'); cv.rect(8, 8, 11, 8, 'w'); cv.px(9, 11, 'R'); cv.px(10, 11, 'R')
    shine(cv, 6, 3, 'x'); cv.px(4, 10, 'V'); cv.px(15, 9, 'V')
S['f  MELT'] = ('tall, dripping, big mouth', make(d, f))

# g. eye stalks (snail-like)
def d(cv):
    cv.ell(2, 7, 17, 24, 'g', clip=lambda x, y: y < 15); cv.rect(3, 14, 16, 14, 'G')
    cv.rect(6, 3, 6, 8, 'g'); cv.rect(13, 3, 13, 8, 'g'); cv.ell(4, 0, 8, 4, 'h'); cv.ell(11, 0, 15, 4, 'h')
def f(cv): eyes(cv, 6, 13, 1); shine(cv, 5, 9); cv.rect(8, 11, 11, 11, 'G')
S['g  STALKS'] = ('eyes on stalks', make(d, f))

# h. spiky one-eye
def d(cv):
    cv.ell(2, 5, 17, 24, 'h', clip=lambda x, y: y < 15); cv.rect(3, 14, 16, 14, 'g')
    for x in (5, 9, 13): cv.poly([(x - 1, 6), (x + 2, 6), (x + 1, 2), (x, 2)], 'h')
def f(cv):
    cv.ell(7, 7, 12, 12, 'w'); cv.rect(9, 9, 10, 10, 'k')
    for x in (5, 9, 13): cv.px(x, 2, 'y')
S['h  SPIKY'] = ('one eye, spikes on top', make(d, f))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'slime.png', S, 'SLIME: 8 kinds (colours can be swapped)', 'slime-parts.json')
