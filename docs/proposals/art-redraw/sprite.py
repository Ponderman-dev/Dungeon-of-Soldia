# ENEMY REDRAW: STORM SPRITE options (flagged in batch 2). Flying, electric. python3 sprite.py <out.png>
import sys
from knights2 import sheet
from slime import make, eyes

S = {}

def d(cv):
    for p in ((9, 10), (10, 10), (8, 11), (9, 11), (9, 12), (10, 12), (11, 12), (9, 13), (10, 13), (8, 14), (9, 14), (8, 15)):
        cv.px(*p, 'o')
    cv.ell(1, 2, 9, 9, 'l'); cv.ell(5, 0, 14, 8, 'l'); cv.ell(10, 3, 18, 9, 'l'); cv.rect(3, 6, 16, 9, 'l')
def f(cv): eyes(cv, 7, 11, 5); cv.px(6, 4, 's'); cv.px(12, 4, 's'); cv.rect(7, 2, 9, 2, 'w'); cv.px(9, 12, 'e')
S['a  CLOUD'] = ('angry little cloud, bolt underneath', make(d, f, 20, 16))

def d(cv): cv.poly([(9, 0), (15, 0), (12, 5), (16, 5), (6, 15), (8, 8), (4, 8)], 'o')
def f(cv): eyes(cv, 8, 11, 3); cv.px(10, 1, 'e'); cv.px(11, 1, 'e'); cv.px(7, 6, 'e')
S['b  BOLT'] = ('a living lightning bolt', make(d, f, 20, 16, keep='kwr'))

def d(cv):
    for p in ((2, 3), (3, 4), (2, 5), (17, 9), (16, 10), (17, 11), (15, 1), (16, 2), (3, 12), (4, 13)): cv.px(*p, 'b')  # PICKED c; user: 'not yellow sparks' -> the ball's own blue
    cv.ell(4, 2, 15, 13, 'b')
def f(cv):
    cv.ell(6, 4, 13, 11, 'w'); eyes(cv, 8, 11, 6); cv.rect(9, 9, 10, 9, 'b')
    for p in ((3, 4), (16, 10), (16, 2), (3, 12)): cv.px(*p, 'w')
S['c  BALL'] = ('ball lightning: bright core, sparks', make(d, f, 20, 16))

def d(cv):
    cv.ell(1, 5, 7, 11, 'l'); cv.ell(12, 5, 18, 11, 'l')
    cv.rect(8, 9, 11, 12, 'B'); cv.px(8, 13, 'b'); cv.px(11, 13, 'b')
    cv.ell(5, 2, 14, 9, 'b'); cv.poly([(6, 4), (7, 0), (9, 2), (11, 0), (13, 4)], 'o')
def f(cv): eyes(cv, 8, 11, 5); cv.px(9, 10, 'o'); cv.px(10, 10, 'o'); cv.px(7, 1, 'e'); cv.px(11, 1, 'e')
S['d  PIXIE'] = ('tiny blue pixie, spark hair, wings', make(d, f, 20, 16))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sprite.png', S, 'STORM SPRITE: 4 kinds', 'sprite-parts.json')
