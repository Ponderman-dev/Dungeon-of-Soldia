# BOSS REDRAW: GRUKK THE WAR DRUM, 4 takes. The first boss sheet was rejected ('too cute, too simple, too whacky,
# too close to the small enemies'), so: taller proportions (small head), 3 tones, real detail, a threat.
# Grukk = the goblins' warlord; his cleaver is its own `weapon` part. Run: python3 grukk.py <out.png>
import sys
from pilot import Cv, part, outline, rim
from bosses1 import big_sheet

S = {}
KEEP = 'kwerp'


def build(w, h, draw, face, **place):
    cv = Cv(w, h); draw(cv); cv.g = rim(cv.g, dark=1, light=1, keep=KEEP); face(cv)
    return part(outline(cv.g, coloured=True), **(place or dict(bottom=0, cx=0)))


def cleaver(blade='l', notch=True):
    def d(cv):
        cv.rect(4, 14, 5, 27, 'u'); cv.poly([(1, 0), (9, 0), (10, 3), (10, 13), (2, 15), (1, 12)], blade)
    def f(cv):
        cv.rect(1, 1, 1, 12, 'w'); cv.rect(3, 20, 6, 22, 'g'); cv.rect(4, 26, 5, 27, 'o'); cv.px(8, 2, 'p'); cv.px(8, 3, 'p')
        if notch: cv.px(1, 5, '.'); cv.px(1, 9, '.'); cv.px(2, 9, 'd')
        for y in (16, 18): cv.px(4, y, 'U'); cv.px(5, y, 'U')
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


# ---- a. WARLORD: skull helm, iron and bone, a torn banner on his back ----
def d(cv):
    cv.rect(5, 0, 6, 22, 'u'); cv.poly([(7, 1), (15, 2), (12, 5), (15, 8), (7, 10)], 'R')           # banner
    base(cv, torso='d'); cv.ell(2, 12, 12, 21, 'd'); cv.ell(23, 12, 33, 21, 'd')
    cv.poly([(4, 13), (2, 8), (7, 12)], 'C'); cv.poly([(31, 13), (33, 8), (28, 12)], 'C')
    cv.poly([(11, 30), (24, 30), (25, 37), (21, 35), (18, 38), (14, 35), (10, 37)], 'M')
    head(cv); cv.ell(11, 2, 24, 10, 'C'); cv.poly([(12, 5), (8, 0), (10, 0), (14, 4)], 'C'); cv.poly([(23, 5), (27, 0), (25, 0), (21, 4)], 'C')
def f(cv):
    jaw(cv); cv.rect(13, 7, 22, 7, 'c'); cv.px(17, 8, 'c'); cv.px(18, 8, 'c')
    for y in (19, 23): cv.rect(10, y, 25, y, 'p')
    cv.rect(16, 16, 19, 28, 's'); cv.rect(10, 29, 25, 30, 'u'); cv.ell(15, 27, 20, 32, 'C'); cv.px(16, 29, 'k'); cv.px(19, 29, 'k')
    cv.rect(4, 26, 9, 27, 'd'); cv.rect(26, 26, 31, 27, 'd'); cv.px(9, 4, 'M'); cv.px(10, 7, 'M')
S['a  WARLORD'] = ('skull helm, iron and bone, torn banner', dict(body=build(36, 43, d, f), weapon=cleaver()))

# ---- b. CHAINED BRUTE: hunched, bare and scarred, an iron jaw, broken chains ----
def d(cv):
    base(cv); cv.ell(1, 11, 13, 22, 'g'); cv.ell(22, 11, 34, 22, 'g'); cv.ell(7, 12, 28, 24, 'g')
    cv.poly([(11, 30), (24, 30), (24, 36), (11, 36)], 'u')
    cv.poly([(12, 11), (8, 9), (12, 14)], 'g'); cv.poly([(23, 11), (27, 9), (23, 14)], 'g'); cv.ell(12, 8, 23, 19, 'g')
def f(cv):
    cv.rect(13, 11, 22, 11, 'G'); cv.rect(14, 12, 15, 13, 'R'); cv.rect(20, 12, 21, 13, 'R')
    cv.rect(12, 15, 23, 19, 'd'); cv.rect(13, 16, 22, 16, 's')
    for x in (14, 17, 20): cv.rect(x, 17, x, 18, 'p')
    for x, y in ((9, 20), (10, 21), (11, 22), (24, 25), (25, 26), (20, 22), (21, 23)): cv.px(x, y, 'M')       # scars
    cv.rect(3, 27, 10, 29, 'd'); cv.rect(25, 27, 32, 29, 'd')
    for i in range(5): cv.px(3 - (i % 2), 30 + i, 's'); cv.px(32 + (i % 2), 30 + i, 's')                    # hanging chain
    cv.rect(11, 29, 24, 30, 'U'); cv.rect(16, 29, 19, 30, 'o'); cv.rect(13, 3, 22, 5, '.')
    for x in (14, 16, 18, 20): cv.poly([(x, 8), (x + 1, 4), (x + 2, 8)], 'p')                                # short black crest
S['b  CHAINED BRUTE'] = ('hunched and scarred, iron jaw, chains', dict(body=build(36, 43, d, f), weapon=cleaver('s')))

# ---- c. IRON TYRANT: black-iron plate, spikes, a red cape, only the tusked jaw shows ----
def d(cv):
    cv.poly([(6, 14), (29, 14), (33, 40), (27, 37), (24, 41), (11, 41), (8, 37), (2, 40)], 'M')              # cape
    base(cv, torso='d', legs='d', boots='p')
    for r in ((4, 19, 9, 31), (26, 19, 31, 31)): cv.rect(*r, 'd')
    cv.ell(3, 28, 10, 35, 'd'); cv.ell(25, 28, 32, 35, 'd'); cv.ell(1, 11, 13, 21, 'd'); cv.ell(22, 11, 34, 21, 'd')
    for sx, s in ((3, -1), (32, 1)): cv.poly([(sx, 14), (sx + s * 2, 8), (sx - s * 3, 12)], 's'); cv.poly([(sx - s * 3, 12), (sx - s * 2, 6), (sx - s * 6, 11)], 's')
    head(cv); cv.ell(11, 2, 24, 12, 'd'); cv.poly([(16, 3), (17, 0), (18, 0), (19, 3)], 'R')
def f(cv):
    cv.rect(12, 8, 23, 10, 'p'); cv.rect(14, 9, 15, 9, 'R'); cv.rect(20, 9, 21, 9, 'R'); cv.rect(17, 5, 18, 12, 's')
    cv.rect(15, 14, 20, 14, 'p'); cv.rect(13, 12, 14, 15, 'w'); cv.rect(21, 12, 22, 15, 'w')
    cv.poly([(13, 18), (22, 18), (20, 26), (15, 26)], 's'); cv.rect(17, 19, 18, 25, 'R')
    for y in (28, 31): cv.rect(10, y, 25, y, 'p')
    cv.rect(16, 29, 19, 30, 'o'); cv.rect(10, 36, 15, 36, 's'); cv.rect(20, 36, 25, 36, 's')
S['c  IRON TYRANT'] = ('black iron plate, spikes, red cape', dict(body=build(36, 43, d, f), weapon=cleaver('s', False)))

# ---- d. HEAD TAKER: fur mantle, war paint, a belt of skulls ----
def d(cv):
    base(cv); cv.ell(0, 10, 14, 22, 'u'); cv.ell(21, 10, 35, 22, 'u'); cv.poly([(9, 15), (26, 15), (22, 24), (13, 24)], 'u')
    cv.poly([(10, 31), (25, 31), (26, 38), (22, 36), (18, 39), (13, 36), (9, 38)], 'U')
    head(cv); cv.poly([(15, 6), (16, 0), (19, 0), (20, 6)], 'R')
def f(cv):
    jaw(cv, 'e'); cv.rect(13, 9, 22, 10, 'R'); cv.rect(14, 9, 15, 10, 'e'); cv.rect(20, 9, 21, 10, 'e')         # red band of paint
    for x in (2, 6, 10, 24, 28, 32): cv.px(x, 21, 't'); cv.px(x + 1, 22, 't'); cv.px(x, 12, 't')
    for x in (10, 15, 21): cv.ell(x, 28, x + 4, 32, 'C'); cv.px(x + 1, 30, 'k'); cv.px(x + 3, 30, 'k')        # skulls
    cv.rect(14, 18, 21, 18, 'C'); cv.px(17, 19, 'C'); cv.px(18, 20, 'w')                                       # tooth necklace
    cv.rect(4, 25, 9, 26, 'M'); cv.rect(26, 25, 31, 26, 'M'); cv.rect(10, 38, 15, 38, 'U')
S['d  HEAD TAKER'] = ('fur mantle, war paint, a belt of skulls', dict(body=build(36, 43, d, f), weapon=cleaver()))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk.png', S, 'GRUKK THE WAR DRUM: 4 takes (finding the boss look)',
              'grukk-parts.json', Z=5, per=4, CW=205, RH=300)
