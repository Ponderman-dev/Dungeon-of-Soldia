# THE BROOD MOTHER, round 4. User: 'I don't want a brood mother that looks like ants, and looks very stickly'.
# So: a HEAVY spider (tarantula build): one big mass, THICK jointed legs (fat thigh, tapering shin, with an outline
# like any other limb), a low wide stance, big fangs. python3 brood4.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from bosses1 import big_sheet
import brood2  # colours Y / J

S = {}
W, H, MID = 57, 36, 28


def limb(cv, p0, p1, w0, w1, c):
    (x0, y0), (x1, y1) = p0, p1
    cv.poly([(x0, y0), (x0 + w0 - 1, y0), (x1 + w1 - 1, y1), (x1, y1)], c)


def beast(c='Y', band='v', spikes=False, eggs=False, mark='R', eye='R'):
    cv = Cv(W, H)
    # 4 thick legs on the left (mirrored below): shoulder -> knee (fat), knee -> foot (tapers to 2 px)
    for sh, kn, ft in (((19, 17), (6, 8), (0, 35)), ((19, 20), (10, 15), (7, 35)), ((19, 23), (14, 21), (14, 35)), ((21, 26), (19, 29), (20, 35))):
        limb(cv, sh, kn, 5, 4, c); limb(cv, kn, ft, 4, 2, c)
    if spikes:
        for x in (20, 24, 28): cv.poly([(x, 3), (x + 1, 0), (x + 2, 3)], 'C')
    cv.ell(15, 1, 28, 20, c); cv.ell(18, 13, 28, 31, c)                       # huge back, broad head (one heavy mass)
    cv.rect(22, 27, 26, 32, c)                                                # fang base
    for y in range(H):                                                        # mirror the left half
        for x in range(MID):
            cv.g[y][W - 1 - x] = cv.g[y][x]
    cv.g = rim(cv.g, dark=1, keep='kwerCc')
    for s in (1, -1):
        m = (lambda x: x) if s == 1 else (lambda x: W - 1 - x)
        for x, y, w in ((6, 8, 4), (10, 15, 4), (14, 21, 4)):                 # a lighter band on each knee = a joint
            for i in range(w): cv.px(m(x + i), y, band); cv.px(m(x + i), y + 1, band)
        cv.rect(min(m(22), m(23)), 19, max(m(22), m(23)), 21, eye); cv.px(m(20), 18, eye); cv.px(m(25), 17, eye); cv.px(m(26), 19, eye)
        cv.rect(min(m(23), m(24)), 31, max(m(23), m(24)), 34, 'w')            # fangs
    cv.poly([(26, 4), (30, 4), (28, 8), (31, 12), (25, 12), (28, 8)], mark)
    if eggs:
        for x, y in ((18, 5), (35, 5), (20, 11), (33, 11)): cv.ell(x, y, x + 3, y + 3, 'C')
    return dict(body=part(outline(crop(cv.g), coloured=True), bottom=0))


S['a  TARANTULA'] = ('heavy purple tarantula, thick jointed legs', beast())
S['b  BROWN TARANTULA'] = ('the same beast in brown, orange knees', beast('u', 'o', mark='o', eye='e'))
S['c  SPINED'] = ('bone spines on the back, egg clusters', beast(spikes=True, eggs=True))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood4.png', S, 'THE BROOD MOTHER: heavy, thick-legged (not ant-like, not sticks)', 'brood4-parts.json', Z=4, per=3, CW=260, RH=250)
