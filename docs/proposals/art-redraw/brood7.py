# THE BROOD MOTHER, round 7 (user: 'gimme more variation'): the SAME picked build (heavy body, dark thick legs) with
# six different backs and faces. python3 brood7.py <out.png>
import math, sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from spider import line
from bosses1 import big_sheet
from brood4 import limb
import brood2, brood5  # colours Y / J / L

S = {}
W, H, O = 65, 46, 6


def top(x): return O + 12 - 12 * math.sqrt(max(0, 1 - ((x - 32) / 13) ** 2))     # the back's top edge at column x


def beast(back, face, spines=(22, 26, 32, 38, 42), spine_len=4, eye='R'):
    b = Cv(W, H)
    for x in spines:
        y = round(top(x)); b.poly([(x - 1, y + 1), (x, y - spine_len), (x + 1, y + 1)], 'L')
    b.ell(19, O, 45, 24 + O, 'Y'); b.g = rim(b.g, dark=2, keep='kwerL'); b.ell(23, 3 + O, 31, 9 + O, 'v')
    back(b)
    b.ell(25, 20 + O, 39, 33 + O, 'J'); b.rect(27, 30 + O, 31, 35 + O, 'L'); b.rect(33, 30 + O, 37, 35 + O, 'L')
    for m in (lambda x: x, lambda x: W - 1 - x): face(b, m, eye)
    g = outline(b.g, coloured=True)
    lg = Cv(W, H)
    for sh, kn, ft in (((25, 22), (7, 7), (0, 39)), ((25, 25), (13, 14), (8, 39)), ((25, 28), (18, 21), (15, 39)), ((26, 30), (22, 28), (22, 39))):
        sh, kn, ft = [(x, y + O) for x, y in (sh, kn, ft)]
        limb(lg, sh, kn, 6, 5, 'L'); limb(lg, kn, ft, 5, 3, 'L'); lg.rect(kn[0], kn[1], kn[0] + 4, kn[1] + 1, 'Y')
    for y in range(H):
        for x in range(W // 2): lg.g[y][W - 1 - x] = lg.g[y][x]
    g = [[bb if bb != '.' else (lg.g[y - 1][x - 1] if 0 < y <= H and 0 < x <= W else '.') for x, bb in enumerate(br)] for y, br in enumerate(g)]
    return dict(body=part(crop(g), bottom=0))


# ---- faces (drawn once per side through m) ----
def fangs(b, m):
    for x, y in ((29, 36), (29, 37), (30, 38), (30, 39), (31, 39)): b.px(m(x), y + O, 'w')
def slits(b, m, e):
    for x, y in ((26, 24), (27, 24), (27, 25), (28, 25), (28, 26), (29, 26)): b.px(m(x), y + O, e)
    b.px(m(27), 25 + O, 'e'); b.px(m(30), 23 + O, e); b.px(m(29), 21 + O, e); fangs(b, m)
def eight(b, m, e):
    for x, y in ((27, 23), (30, 23)): b.rect(min(m(x), m(x + 1)), y + O, max(m(x), m(x + 1)), y + O + 1, e)
    b.px(m(28), 26 + O, e); b.px(m(31), 26 + O, e); fangs(b, m)
def wedges(b, m, e):
    for i in range(5): b.rect(min(m(26 + i), m(26 + i)), 23 + O + (i + 1) // 2, m(26 + i), 26 + O, e)
    b.px(m(28), 26 + O, 'e'); b.px(m(29), 26 + O, 'e')
    for y in range(36, 41): b.px(m(29), y + O, 'w')
    b.px(m(30), 36 + O, 'w')
def visor(b, m, e):
    for x in (27, 29, 31): b.rect(m(x), 24 + O, m(x), 25 + O, e)
    line(b, [(m(27), 33 + O), (m(23), 36 + O), (m(25), 40 + O)], 'L', 1); b.px(m(26), 40 + O, 'w'); b.px(m(25), 39 + O, 'w')   # side pincers
    b.px(m(31), 36 + O, 'w'); b.px(m(31), 37 + O, 'w')

# ---- backs ----
def hourglass(b): b.poly([(29, 6 + O), (35, 6 + O), (32, 11 + O), (36, 16 + O), (28, 16 + O), (32, 11 + O)], 'R')
def bands(b):
    for x in range(21, 44):
        for y0 in (15, 19):
            y = y0 + O - round(((x - 32) / 6.5) ** 2 * 0.9)
            if b.g[y][x] in 'YJ': b.px(x, y, 'L')
def a_back(b): bands(b); hourglass(b)
def skull(b):
    b.ell(27, 5 + O, 37, 14 + O, 'C'); b.rect(29, 14 + O, 35, 17 + O, 'C')
    b.rect(29, 9 + O, 30, 11 + O, 'L'); b.rect(34, 9 + O, 35, 11 + O, 'L'); b.px(32, 13 + O, 'c')
    for x in (30, 32, 34): b.px(x, 17 + O, 'c')
def stripes(b):
    for x in (23, 27, 37, 41):
        for y in range(round(top(x)) + 2, 20 + O):
            if b.g[y][x] in 'YJv': b.px(x, y, 'L'); b.px(x + 1, y, 'L') if b.g[y][x + 1] in 'YJv' else None
    b.rect(31, 2 + O, 33, 19 + O, 'R')
def diamond(b): b.poly([(32, 5 + O), (37, 11 + O), (32, 17 + O), (27, 11 + O)], 'R'); b.poly([(32, 8 + O), (34, 11 + O), (32, 14 + O), (30, 11 + O)], 'r')
def eggs(b):
    for x, y in ((23, 9), (29, 4), (36, 5), (40, 11), (27, 13), (34, 13)): b.ell(x, y + O, x + 4, y + O + 4, 'C'); b.px(x + 3, y + O + 3, 'c'); b.px(x + 3, y + O + 4, 'c')
def veins(b):
    for pts in ([(32, 10), (28, 6), (24, 8)], [(32, 10), (37, 5), (41, 7)], [(32, 10), (27, 14), (22, 13)], [(32, 10), (38, 15), (43, 14)], [(32, 10), (32, 18)]):
        line(b, [(x, y + O) for x, y in pts], 'R', 1)
    b.ell(30, 8 + O, 34, 12 + O, 'r'); b.px(32, 10 + O, 'e')

S['a  BANDS'] = ('hourglass, bands, slit eyes (last round)', beast(a_back, slits))
S['b  DEATH MARK'] = ('a pale skull on the back, eight eyes', beast(skull, eight))
S['c  STRIPED'] = ('dark stripes, a red spine line, wedge eyes', beast(stripes, wedges, spines=()))
S['d  THORN BACK'] = ('long thorns all round, red diamond, pincers', beast(diamond, visor, spines=(20, 23, 26, 29, 32, 35, 38, 41, 44), spine_len=5, eye='e'))
S['e  EGG BACK'] = ('carries her eggs on her back', beast(eggs, slits, spines=()))
S['f  VENOM VEINS'] = ('glowing veins from a bright core', beast(veins, eight, eye='e'))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood7.png', S, 'THE BROOD MOTHER: six backs and faces on the picked body', 'brood7-parts.json', Z=4, per=3, CW=290, RH=260)
