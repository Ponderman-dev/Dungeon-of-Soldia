# THE BROOD MOTHER, round 3 (user: 'give me something different'): 4 takes that are NOT 'a purple spider seen from
# the front'. python3 brood3.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from spider import line
from bosses1 import big_sheet
import brood2  # colours Y / J

S = {}


def mk(W, H, body, deco, legs, leg='V', t=2, mirror=True, keep='kwerCcR'):
    b = Cv(W, H); body(b); b.g = rim(b.g, dark=2, keep=keep); deco(b)
    g = outline(b.g, coloured=True)
    lg = Cv(W + 2, H + 2)
    for pts in legs:
        line(lg, [(x + 1, y + 1) for x, y in pts], leg, t)
        if mirror: line(lg, [(W - t - x + 1, y + 1) for x, y in pts], leg, t)
    g = [[bb if bb != '.' else ll for bb, ll in zip(br, lr)] for br, lr in zip(g, lg.g)]
    return dict(body=part(crop(g), bottom=0))


# a. SPIDER QUEEN: a woman's upper body on the spider's (half woman, half spider)
W = 45
def body(b):
    b.ell(11, 22, 33, 39, 'Y'); b.rect(19, 12, 25, 25, 'V'); b.rect(15, 13, 18, 22, 'x'); b.rect(26, 13, 29, 22, 'x')
    b.poly([(15, 4), (29, 4), (31, 18), (27, 14), (17, 14), (13, 18)], 'V')                     # long dark hair
    b.ell(18, 3, 26, 12, 'x')
    for x in (18, 21, 24): b.poly([(x, 3), (x + 1, 0), (x + 2, 3)], 'C')                         # bone crown
def deco(b):
    b.rect(19, 7, 20, 8, 'R'); b.rect(24, 7, 25, 8, 'R'); b.px(21, 5, 'R'); b.px(23, 5, 'R'); b.rect(21, 10, 23, 10, 'V')
    b.rect(15, 22, 16, 24, 'w'); b.rect(28, 22, 29, 24, 'w'); b.rect(19, 22, 25, 23, 'o')
    b.poly([(20, 27), (24, 27), (22, 30), (25, 34), (19, 34), (22, 30)], 'R')
S['a  SPIDER QUEEN'] = ('half woman, half spider, bone crown', mk(W, 42, body, deco, [
    [(18, 26), (7, 13), (1, 41)], [(18, 28), (11, 20), (7, 41)], [(19, 30), (15, 26), (13, 41)]], keep='kwerCcRxVo'))

# b. PALE HUNTRESS: a white cave spider, thorny legs, red eyes
W = 47
def body(b): b.ell(14, 6, 32, 24, 'l'); b.ell(18, 21, 28, 32, 'l')
def deco(b):
    for dx in (-4, 2): b.rect(23 + dx, 24, 24 + dx, 26, 'R')
    for p in ((22, 23), (24, 23), (19, 22), (27, 22)): b.px(*p, 'R')
    b.rect(20, 30, 20, 33, 'w'); b.rect(26, 30, 26, 33, 'w')
    for x, y in ((19, 10), (23, 8), (27, 10), (21, 14), (25, 14)): b.rect(x, y, x + 1, y + 1, 'r')
S['b  PALE HUNTRESS'] = ('white cave spider, long legs, red eyes', mk(W, 42, body, deco, [
    [(20, 24), (8, 2), (0, 41)], [(20, 26), (13, 10), (8, 41)], [(20, 28), (16, 19), (14, 41)], [(21, 30), (19, 41)]],
    leg='s', keep='kwerR'))

# c. REARING: seen from the side, reared up with the front legs raised to strike (crimson)
W = 48
def body(b): b.ell(1, 17, 25, 36, 'R'); b.ell(21, 9, 34, 24, 'R')
def deco(b):
    b.rect(30, 13, 31, 15, 'e'); b.px(28, 12, 'e'); b.px(32, 17, 'e'); b.rect(31, 21, 31, 25, 'w'); b.rect(34, 19, 34, 23, 'w')
    b.poly([(9, 21), (15, 21), (12, 25), (16, 30), (8, 30), (12, 25)], 'k')
S['c  REARING'] = ('side view, reared up to strike, crimson', mk(W, 41, body, deco, [
    [(30, 12), (37, 1), (44, 9)], [(32, 15), (41, 7), (46, 17)], [(27, 22), (33, 29), (34, 40)], [(24, 24), (26, 33), (27, 40)],
    [(20, 26), (19, 34), (20, 40)], [(15, 30), (11, 36), (10, 40)]], leg='M', mirror=False, keep='kwerMe'))

# d. EGG QUEEN: a small dark body dragging a giant pale egg sac
W = 50
def body(b): b.ell(16, 0, 49, 31, 'C'); b.ell(3, 12, 20, 28, 'Y')
def deco(b):
    for x, y in ((24, 6), (33, 4), (40, 9), (27, 15), (36, 16), (43, 19), (30, 23), (38, 25)):
        b.ell(x, y, x + 4, y + 4, 'c'); b.px(x + 2, y + 2, 'V')
    b.rect(6, 18, 7, 20, 'R'); b.rect(11, 17, 12, 19, 'R'); b.px(9, 16, 'R'); b.rect(5, 26, 5, 29, 'w'); b.rect(9, 27, 9, 30, 'w')
S['d  EGG QUEEN'] = ('small dark body, giant pale egg sac', mk(W, 34, body, deco, [
    [(8, 14), (2, 4), (0, 33)], [(12, 13), (8, 2), (5, 14)], [(14, 24), (11, 33)], [(17, 25), (17, 33)], [(18, 16), (20, 6), (24, 2)]],
    mirror=False, keep='kwerCcRV'))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood3.png', S, 'THE BROOD MOTHER: 4 different takes', 'brood3-parts.json', Z=4, per=4, CW=212, RH=270)
