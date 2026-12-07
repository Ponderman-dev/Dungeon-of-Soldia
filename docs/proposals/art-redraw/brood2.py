# THE BROOD MOTHER: NEW designs (user: 'no, new stuff for brood mother'). 4 takes. Rules from the earlier rounds:
# a real spider shape (big back, small head, legs from the head), legs neat + separate + bare, no black outline,
# not cute, not messy: flat colour + ONE shadow tone, two or three accents. python3 brood2.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from spider import line
from bosses1 import big_sheet

pilot.PAL['Y'] = 0x5f3da0; pilot.PAL['J'] = 0x543391; pilot.FAM['Y'] = pilot.FAM['J'] = 3; pilot.DARK['Y'] = 'J'
S = {}


def mk(W, H, body, legs, deco, t=3):
    b = Cv(W, H); body(b); b.g = rim(b.g, dark=2, keep='kwerCcR'); deco(b)
    g = outline(b.g, coloured=True)
    lg = Cv(W + 2, H + 2)
    for pts in legs:
        for mm in (lambda x: x + 1, lambda x: W - t - x + 1): line(lg, [(mm(x), y + 1) for x, y in pts], 'V', t)
    g = [[bb if bb != '.' else ll for bb, ll in zip(br, lr)] for br, lr in zip(g, lg.g)]
    return dict(body=part(crop(g), bottom=0))


def eyes6(b, cx, y):
    for dx in (-4, 2): b.rect(cx + dx, y, cx + dx + 1, y + 2, 'R')
    for dx, dy in ((-1, -1), (0, -1), (-6, -1), (5, -1)): b.px(cx + dx, y + dy, 'R')
    b.rect(cx - 3, y + 6, cx - 3, y + 9, 'w'); b.rect(cx + 2, y + 6, cx + 2, y + 9, 'w')


# a. QUEEN: a huge raised back with pale egg clusters
W = 51
def body(b): b.ell(11, 0, 39, 22, 'Y'); b.ell(19, 19, 31, 31, 'Y')
def deco(b):
    for x, y in ((16, 4), (24, 2), (31, 5), (20, 10), (29, 11)): b.ell(x, y, x + 4, y + 3, 'C'); b.px(x + 3, y + 3, 'c')
    eyes6(b, 25, 23)
S['a  QUEEN'] = ('huge raised back, pale egg clusters', mk(W, 38, body, [
    [(20, 22), (6, 8), (1, 37)], [(20, 25), (11, 16), (7, 37)], [(20, 27), (15, 22), (13, 37)], [(21, 29), (19, 37)]], deco))

# b. STILT WIDOW: a small body hung low between very high knees
W = 47
def body(b): b.ell(15, 10, 31, 27, 'Y'); b.ell(19, 25, 27, 34, 'Y')
def deco(b):
    b.poly([(21, 13), (25, 13), (23, 17), (26, 22), (20, 22), (23, 17)], 'R'); eyes6(b, 23, 27)
S['b  STILT WIDOW'] = ('small body hung between high knees', mk(W, 42, body, [
    [(20, 27), (8, 1), (0, 41)], [(20, 29), (13, 9), (8, 41)], [(20, 31), (16, 19), (14, 41)], [(21, 33), (19, 41)]], deco, t=2))

# c. BROOD CARRIER: a wide low back packed with eggs, short thick legs
W = 49
def body(b): b.ell(7, 2, 41, 20, 'Y'); b.ell(19, 16, 29, 26, 'Y')
def deco(b):
    for i, (x, y) in enumerate(((11, 8), (15, 4), (20, 3), (25, 3), (30, 4), (34, 8), (17, 9), (23, 8), (29, 9), (20, 13), (26, 13))):
        b.ell(x, y, x + 3, y + 3, 'C'); b.px(x + 1, y + 1, 'V') if i % 2 else None
    eyes6(b, 24, 19)
S['c  BROOD CARRIER'] = ('wide low back packed with eggs', mk(W, 31, body, [
    [(20, 19), (8, 11), (1, 30)], [(20, 21), (12, 15), (7, 30)], [(20, 23), (15, 19), (13, 30)], [(21, 25), (19, 30)]], deco))

# d. BONE MASK: a pale skull-plate face, bone spines along the back
W = 51
def body(b):
    for x in (17, 22, 27, 32): b.poly([(x, 4), (x + 1, 0), (x + 2, 4)], 'C')
    b.ell(11, 2, 39, 22, 'Y'); b.ell(18, 18, 32, 31, 'C')
def deco(b):
    b.rect(21, 22, 23, 25, 'k'); b.rect(27, 22, 29, 25, 'k'); b.px(22, 23, 'R'); b.px(28, 23, 'R'); b.px(22, 24, 'R'); b.px(28, 24, 'R')
    b.rect(25, 27, 25, 28, 'c'); b.rect(22, 30, 22, 33, 'w'); b.rect(28, 30, 28, 33, 'w')
    for x in (20, 25, 30): b.rect(x, 8, x + 1, 9, 'J')
S['d  BONE MASK'] = ('a pale skull face, bone spines on the back', mk(W, 37, body, [
    [(20, 22), (6, 8), (1, 36)], [(20, 25), (11, 16), (7, 36)], [(20, 27), (15, 22), (13, 36)], [(21, 29), (19, 36)]], deco))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood2.png', S, 'THE BROOD MOTHER: 4 new designs', 'brood2-parts.json', Z=4, per=4, CW=212, RH=260)
