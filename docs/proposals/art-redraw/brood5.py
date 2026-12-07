# THE BROOD MOTHER, round 5. Round 4 was 'even harder to read': body and legs were ONE colour, so it was a lump.
# Now: body and legs in clearly DIFFERENT tones, wide gaps between the legs, a big simple face (2 large eyes, 2 fangs),
# one bold mark. Still heavy (thick tapering legs), not sticks, not an ant. python3 brood5.py <out.png>
import sys
import pilot
from pilot import Cv, part, outline, rim
from slime import crop
from bosses1 import big_sheet
from brood4 import limb
import brood2  # colours Y / J

pilot.PAL['L'] = 0x35205e; pilot.FAM['L'] = 3
S = {}
W, H = 65, 40


def beast(leg='L', knee='Y'):
    b = Cv(W, H); b.ell(19, 0, 45, 24, 'Y'); b.ell(25, 20, 39, 34, 'Y')
    b.g = rim(b.g, dark=2, keep='kwer')
    b.ell(23, 3, 31, 9, 'v')                                                           # one big highlight = volume
    b.poly([(29, 6), (35, 6), (32, 11), (36, 17), (28, 17), (32, 11)], 'R')            # the mark
    for x in range(26, 39): b.px(x, 21 if 28 < x < 36 else 22, 'J')                    # where the head meets the back
    for x in (27, 35): b.rect(x, 25, x + 2, 27, 'R'); b.px(x, 25, 'r')                 # two large eyes
    for p in ((31, 24), (33, 24)): b.px(*p, 'R')
    b.rect(29, 32, 30, 36, 'w'); b.rect(34, 32, 35, 36, 'w')                           # fangs
    g = outline(b.g, coloured=True)
    lg = Cv(W, H)
    for sh, kn, ft in (((25, 22), (7, 7), (0, 39)), ((25, 25), (13, 14), (8, 39)), ((25, 28), (18, 21), (15, 39)), ((26, 30), (22, 28), (22, 39))):
        limb(lg, sh, kn, 6, 5, leg); limb(lg, kn, ft, 5, 3, leg)
        lg.rect(kn[0], kn[1], kn[0] + 4, kn[1] + 1, knee)                              # a lighter knee = a joint
    for y in range(H):
        for x in range(W // 2): lg.g[y][W - 1 - x] = lg.g[y][x]
    g = [[bb if bb != '.' else (lg.g[y - 1][x - 1] if 0 < y <= H and 0 < x <= W else '.') for x, bb in enumerate(br)] for y, br in enumerate(g)]
    return dict(body=part(crop(g), bottom=0))


S['a  DARK LEGS'] = ('purple body, dark legs, light knees', beast())
S['b  LIGHT LEGS'] = ('purple body, lighter legs, dark knees', beast('v', 'V'))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood5.png', S, 'THE BROOD MOTHER: heavy, but clear to read', 'brood5-parts.json', Z=5, per=2, CW=360, RH=280)
