# THE BROOD MOTHER, round 6. User picked round 5's 'a' (dark legs), then: 'her face is too cute, the body too plain'.
# Face: a dark head, slanted glowing eyes + a crown of small ones, heavy jaws with long curved fangs.
# Body: spines along the back, two dark bands, pale spots beside the mark. python3 brood6.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from bosses1 import big_sheet
from brood4 import limb
import brood2, brood5  # colours Y / J / L

S = {}
W, H, O = 65, 44, 4          # O = head room for the spines


def beast(spots=True, bands=True, spines=True):
    b = Cv(W, H)
    if spines:
        for x, y in ((22, 4), (26, 1), (32, 0), (38, 1), (42, 4)): b.poly([(x - 1, y + O + 1), (x, y + O - 4), (x + 1, y + O + 1)], 'L')
    b.ell(19, O, 45, 24 + O, 'Y')
    b.g = rim(b.g, dark=2, keep='kwerL')
    b.ell(23, 3 + O, 31, 9 + O, 'v')
    if bands:
        for x in range(21, 44):
            for y0 in (17, 21):
                y = y0 + O - round(((x - 32) / 6.5) ** 2 * 0.9)
                if b.g[y][x] in 'YJ': b.px(x, y, 'L')
    b.poly([(29, 6 + O), (35, 6 + O), (32, 11 + O), (36, 16 + O), (28, 16 + O), (32, 11 + O)], 'R')
    if spots:
        for x, y in ((24, 12), (39, 12), (26, 7), (37, 7)): b.rect(x, y + O, x + 1, y + O + 1, 'x')
    b.ell(25, 20 + O, 39, 33 + O, 'J')                                          # the head: darker than the back
    b.rect(27, 30 + O, 31, 35 + O, 'L'); b.rect(33, 30 + O, 37, 35 + O, 'L')    # heavy jaws
    for s in (0, 1):
        m = (lambda x: x) if s == 0 else (lambda x: W - 1 - x)
        for x, y in ((26, 24), (27, 24), (27, 25), (28, 25), (28, 26), (29, 26)): b.px(m(x), y + O, 'R')   # slanted eye
        b.px(m(27), 25 + O, 'e'); b.px(m(28), 25 + O, 'e')
        for x, y in ((30, 23), (29, 21), (31, 26)): b.px(m(x), y + O, 'R')                                  # small eyes
        for x, y in ((29, 36), (29, 37), (30, 38), (30, 39), (31, 39)): b.px(m(x), y, 'w')                  # curved fang
        b.px(m(28), 31 + O, 'J'); b.px(m(28), 32 + O, 'J')
    g = outline(b.g, coloured=True)
    lg = Cv(W, H)
    for sh, kn, ft in (((25, 22), (7, 7), (0, 39)), ((25, 25), (13, 14), (8, 39)), ((25, 28), (18, 21), (15, 39)), ((26, 30), (22, 28), (22, 39))):
        sh, kn, ft = [(x, y + O) for x, y in (sh, kn, ft)]
        limb(lg, sh, kn, 6, 5, 'L'); limb(lg, kn, ft, 5, 3, 'L'); lg.rect(kn[0], kn[1], kn[0] + 4, kn[1] + 1, 'Y')
    for y in range(H):
        for x in range(W // 2): lg.g[y][W - 1 - x] = lg.g[y][x]
    g = [[bb if bb != '.' else (lg.g[y - 1][x - 1] if 0 < y <= H and 0 < x <= W else '.') for x, bb in enumerate(br)] for y, br in enumerate(g)]
    return dict(body=part(crop(g), bottom=0))


S['a  FULL'] = ('mean face, spines, bands, pale spots', beast())
S['b  NO SPOTS'] = ('mean face, spines and bands only', beast(spots=False))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood6.png', S, 'THE BROOD MOTHER: meaner face, more on the body', 'brood6-parts.json', Z=5, per=2, CW=360, RH=300)
