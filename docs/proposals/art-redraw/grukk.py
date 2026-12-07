# BOSS REDRAW: GRUKK THE WAR DRUM, 4 takes. The first boss sheet was rejected ('too cute, too simple, too whacky,
# too close to the small enemies'), so: taller proportions (small head), 3 tones, real detail, a threat.
# Grukk = the goblins' warlord; his cleaver is its own `weapon` part. Run: python3 grukk.py <out.png>
import sys
from pilot import Cv, part, outline, rim
from bosses1 import big_sheet

S = {}
KEEP = 'kwerp'


def build(w, h, draw, face, **place):
    cv = Cv(w, h); draw(cv); cv.g = rim(cv.g, dark=1, keep=KEEP); face(cv)
    return part(outline(cv.g, coloured=True), **(place or dict(bottom=0, cx=0)))


def cleaver(blade='l', notch=True):
    def d(cv):
        cv.rect(4, 14, 5, 27, 'u'); cv.poly([(1, 0), (9, 0), (10, 3), (10, 13), (2, 15), (1, 12)], blade)
    def f(cv): cv.rect(3, 20, 6, 22, 'g')
    return build(11, 28, d, f, left=11, top=-34)


def base(cv, torso='g', legs='U', boots='d'):
    cv.rect(10, 32, 15, 41, legs); cv.rect(20, 32, 25, 41, legs); cv.rect(9, 39, 15, 42, boots); cv.rect(20, 39, 26, 42, boots)
    cv.rect(4, 19, 9, 31, 'g'); cv.rect(26, 19, 31, 31, 'g'); cv.ell(3, 28, 10, 35, 'g'); cv.ell(25, 28, 32, 35, 'g')
    cv.poly([(8, 15), (27, 15), (26, 33), (9, 33)], torso)


def head(cv):
    cv.poly([(12, 8), (8, 6), (12, 11)], 'g'); cv.poly([(23, 8), (27, 6), (23, 11)], 'g')      # ears
    cv.ell(12, 4, 23, 15, 'g'); cv.rect(13, 11, 22, 17, 'g')


def jaw(cv, eye='R'):
    cv.rect(13, 8, 22, 8, 'G'); cv.rect(14, 9, 15, 10, eye); cv.rect(20, 9, 21, 10, eye)   # heavy brow, small hard eyes
    cv.rect(15, 14, 20, 14, 'p'); cv.rect(13, 12, 14, 15, 'w'); cv.rect(21, 12, 22, 15, 'w'); cv.px(13, 12, '.') if False else None
    cv.rect(16, 11, 19, 11, 'G')


# ROUND 2 (user: 'too messy now'): the same four bodies, CLEANED: flat colour + ONE shadow tone (no light rim), big
# plain shapes, at most two or three accents each. No scattered pixels.

# ---- a. WARLORD: a horned skull helm, a plain iron chest, bone spikes ----
def d(cv):
    base(cv, torso='d'); cv.ell(2, 12, 12, 21, 'd'); cv.ell(23, 12, 33, 21, 'd')
    cv.poly([(4, 13), (2, 8), (7, 12)], 'C'); cv.poly([(31, 13), (33, 8), (28, 12)], 'C')
    cv.poly([(11, 30), (24, 30), (25, 37), (18, 35), (10, 37)], 'M')
    head(cv); cv.ell(11, 2, 24, 10, 'C'); cv.poly([(12, 5), (8, 0), (10, 0), (14, 4)], 'C'); cv.poly([(23, 5), (27, 0), (25, 0), (21, 4)], 'C')
def f(cv):
    jaw(cv); cv.rect(10, 29, 25, 30, 'u'); cv.rect(16, 29, 19, 30, 'o'); cv.rect(10, 22, 25, 22, 'p')
S['a  WARLORD'] = ('horned skull helm, iron chest, bone spikes', dict(body=build(36, 43, d, f), weapon=cleaver()))

# ---- b. BRUTE: hunched, bare, an iron jaw and a black crest ----
def d(cv):
    base(cv); cv.ell(1, 11, 13, 22, 'g'); cv.ell(22, 11, 34, 22, 'g'); cv.ell(7, 12, 28, 24, 'g')
    cv.poly([(11, 30), (24, 30), (24, 36), (11, 36)], 'u')
    cv.poly([(12, 11), (8, 9), (12, 14)], 'g'); cv.poly([(23, 11), (27, 9), (23, 14)], 'g'); cv.ell(12, 8, 23, 19, 'g')
    cv.rect(15, 4, 20, 8, 'p')
def f(cv):
    cv.rect(13, 11, 22, 11, 'G'); cv.rect(14, 12, 15, 13, 'R'); cv.rect(20, 12, 21, 13, 'R')
    cv.rect(12, 15, 23, 19, 'd'); cv.rect(13, 17, 22, 17, 'p')
    cv.rect(4, 27, 9, 29, 'd'); cv.rect(26, 27, 31, 29, 'd'); cv.rect(11, 29, 24, 30, 'U'); cv.rect(16, 29, 19, 30, 'o')
S['b  BRUTE'] = ('hunched, bare, iron jaw, black crest', dict(body=build(36, 43, d, f), weapon=cleaver('s')))

# ---- c. IRON TYRANT: iron plate, a red cape, only the tusked jaw shows ----
def d(cv):
    cv.poly([(6, 14), (29, 14), (33, 40), (2, 40)], 'M')
    base(cv, torso='d', legs='d', boots='d')
    for r in ((4, 19, 9, 31), (26, 19, 31, 31)): cv.rect(*r, 'd')
    cv.ell(3, 28, 10, 35, 'd'); cv.ell(25, 28, 32, 35, 'd'); cv.ell(1, 11, 13, 21, 'd'); cv.ell(22, 11, 34, 21, 'd')
    head(cv); cv.ell(11, 2, 24, 12, 'd'); cv.poly([(16, 3), (17, 0), (18, 0), (19, 3)], 'R')
def f(cv):
    cv.rect(12, 8, 23, 10, 'p'); cv.rect(14, 9, 15, 9, 'R'); cv.rect(20, 9, 21, 9, 'R')
    cv.rect(15, 14, 20, 14, 'p'); cv.rect(13, 12, 14, 15, 'w'); cv.rect(21, 12, 22, 15, 'w')
    cv.rect(10, 29, 25, 30, 'p'); cv.rect(16, 29, 19, 30, 'o'); cv.rect(17, 17, 18, 27, 'R')
S['c  IRON TYRANT'] = ('iron plate, red cape, only the jaw shows', dict(body=build(36, 43, d, f), weapon=cleaver('s', False)))

# ---- d. HEAD TAKER: a fur mantle, a band of red war paint, one skull on the belt ----
def d(cv):
    base(cv); cv.ell(0, 10, 14, 22, 'u'); cv.ell(21, 10, 35, 22, 'u'); cv.poly([(9, 15), (26, 15), (22, 24), (13, 24)], 'u')
    cv.poly([(10, 31), (25, 31), (26, 38), (18, 36), (9, 38)], 'U')
    head(cv); cv.poly([(15, 6), (16, 0), (19, 0), (20, 6)], 'R')
def f(cv):
    jaw(cv, 'k'); cv.rect(13, 9, 22, 10, 'R'); cv.rect(14, 9, 15, 10, 'k'); cv.rect(20, 9, 21, 10, 'k')
    cv.ell(15, 27, 20, 32, 'C'); cv.px(16, 29, 'k'); cv.px(19, 29, 'k')
S['d  HEAD TAKER'] = ('fur mantle, red war paint, a skull on the belt', dict(body=build(36, 43, d, f), weapon=cleaver()))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk.png', S, 'GRUKK THE WAR DRUM: 4 takes (finding the boss look)',
              'grukk-parts.json', Z=5, per=4, CW=205, RH=300)
