# THE FROST WARDEN, new designs (user: every boss needs a redesign). Three different takes, all ice, all mean.
# Each is drawn as its LEFT half and mirrored. python3 frost.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from spider import line
from bosses1 import big_sheet
from brood4 import limb
import enemies5   # teal ice colours z / n / m

S = {}
W, H = 49, 48; C = 24   # centre column


def done(cv, dark=1):
    for y in range(H):
        for x in range(C): cv.g[y][W - 1 - x] = cv.g[y][x]
    g = rim(cv.g, dark=dark, keep='kwemzN')
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


def spike(cv, x, y, w, h, c='z', lean=0):          # an ice crystal standing on (x..x+w, y), h tall
    cv.poly([(x, y), (x + w // 2 + lean, y - h), (x + w, y)], c)
    cv.rect(x + w // 2 + lean, y - h, x + w // 2 + lean, y - h + 1, 'w')


def knight():   # a: a towering armoured giant: horned helm with one glowing slit, crystal shoulders, great fists
    cv = Cv(W, H)
    cv.rect(15, 36, 21, 45, 'n'); cv.rect(13, 43, 21, 46, 'm')                    # leg, boot
    cv.poly([(9, 15), (C, 15), (C, 37), (15, 37), (12, 28)], 'n')                 # chest
    cv.rect(14, 33, C, 35, 'm')                                                   # belt
    cv.rect(3, 20, 9, 34, 'n'); cv.ell(1, 31, 11, 41, 'n'); cv.rect(3, 36, 9, 36, 'm')   # arm, fist
    spike(cv, 2, 13, 5, 9, lean=-2); spike(cv, 7, 12, 5, 7)                       # shoulder crystals
    cv.ell(1, 10, 15, 22, 'm')                                                    # shoulder plate
    cv.rect(18, 4, C, 15, 'm'); cv.poly([(18, 7), (12, 0), (14, 6), (18, 11)], 'z')   # helm, horn
    cv.rect(19, 9, C, 10, 'w'); cv.rect(C, 11, C, 14, 'n')                        # eye slit, face guard
    cv.poly([(C, 19), (20, 23), (C, 29)], 'z'); cv.rect(C, 22, C, 25, 'w')        # heart crystal
    return done(cv)


def colossus():   # b: a hunched mountain of ice: tiny head sunk between crystal shoulders, arms to the floor, a glowing maw
    cv = Cv(W, H)
    cv.rect(15, 38, 21, 46, 'm')                                                  # short legs
    spike(cv, 3, 14, 6, 11, lean=-2); spike(cv, 9, 11, 6, 9); spike(cv, 15, 12, 4, 6)
    cv.poly([(2, 24), (4, 13), (20, 10), (C, 14), (C, 40), (13, 40), (10, 30)], 'n')   # the mass
    limb(cv, (1, 20), (0, 36), 9, 8, 'n'); cv.rect(0, 36, 9, 46, 'm'); cv.rect(2, 40, 2, 46, 'n'); cv.rect(5, 40, 5, 46, 'n'); cv.rect(8, 40, 8, 46, 'n')
    cv.rect(20, 14, C, 21, 'm'); cv.rect(21, 18, C, 18, 'w')                     # head, eye
    cv.poly([(16, 27), (C, 25), (C, 33), (18, 31)], 'N')                          # maw
    for x in (17, 20, 23): cv.poly([(x, 26), (x + 1, 29), (x + 2, 26)], 'w')
    cv.rect(21, 31, C, 32, 'z')
    return done(cv)


def king():   # c: a frozen dead king: crown of icicles, hollow skull face, icicle beard, a robe of ice that ends in spikes
    cv = Cv(W, H)
    cv.poly([(C, 16), (13, 18), (5, 46), (C, 46)], 'n')                           # robe
    for x in (5, 11, 17): cv.poly([(x, 46), (x + 3, 38), (x + 6, 46)], 'm')       # frozen hem
    cv.ell(7, 14, 21, 24, 'm'); spike(cv, 8, 16, 5, 8, lean=-2)                   # mantle, shoulder spike
    cv.rect(9, 24, 13, 33, 'n'); cv.ell(8, 32, 14, 37, 'z')                       # arm, hand
    cv.ell(17, 5, 31, 19, 'z')                                                    # skull
    cv.rect(19, 10, 22, 13, 'N'); cv.px(21, 12, 'w'); cv.rect(C, 14, C, 15, 'N')  # socket + glow, nose
    for x, h in ((17, 5), (20, 7), (23, 9)): spike(cv, x, 6, 2, h)                # crown
    cv.rect(17, 5, C, 6, 'o')
    for x, h in ((19, 6), (21, 9), (23, 12)): cv.poly([(x, 18), (x + 1, 18 + h), (x + 2, 18)], 'w')   # beard
    return done(cv)


S['a  GLACIER KNIGHT'] = ('armoured giant, horned helm, one glowing slit', knight())
S['b  COLOSSUS'] = ('hunched ice mountain, tiny head, glowing maw', colossus())
S['c  FROZEN KING'] = ('dead king: icicle crown, skull, icicle beard', king())

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'frost.png', S, 'THE FROST WARDEN: new designs', 'frost-parts.json', Z=5, per=3, CW=300, RH=300)
