# GIANT SPIDER round 3: user picked 'c HEAD + BACK, legs without an outline'. python3 spider3.py <out>
import sys
from pilot import Cv, PAL, part, outline
from slime import crop
from spider import line, face
from spider2 import wide_sheet

S = {}


def spider(t, leg='v'):
    W, H = 25, 13
    body = Cv(W, H)
    body.ell(8, 0, 16, 7, 'V'); body.ell(9, 5, 15, 11, 'V'); body.px(10, 1, 'v'); body.px(11, 1, 'v')
    for x in range(10, 15, 2): body.px(x, 5, 'v')
    face(body, 10, 13, 7, 10)
    g = outline(body.g, coloured=True)                      # the body keeps its outline (grows 1 px a side)
    legs = Cv(W + 2, H + 2)                                  # the legs get NONE: drawn behind the body
    for pts in ([(9, 6), (4, 1), (0, 12)], [(9, 9), (7, 7), (5, 12)]):
        for m in (lambda x: x + 1, lambda x: W - t - x + 1):
            line(legs, [(m(x), y + 1) for x, y in pts], leg, t)
    g = [[b if b != '.' else l for b, l in zip(br, lr)] for br, lr in zip(g, legs.g)]
    return {'body': part(crop(g), bottom=0)}


S['a  THIN'] = ('legs 1 px, no outline', spider(1))
S['b  THICK'] = ('legs 2 px, no outline', spider(2))
S['c  THIN DARK'] = ('legs 1 px, darker purple', spider(1, 'V'))
S['d  THICK DARK'] = ('legs 2 px, darker purple', spider(2, 'V'))

def final():
    """Round 5 (user: 'a round thing with legs, not a spider'): the SPIDER SHAPE = a big oval back, a narrow waist, a
    small head with the eyes, and 4 bent legs a side that ALL start at the head. Body: darker-purple outline (never
    ink); legs: bare (user), body colour."""
    PAL['Z'] = PAL['V']   # outline = the SAME dark purple the bat's outline uses (user: 'only it has a dark outline')
    PAL['Y'] = 0x5f3da0   # body: between the two purples, so that outline shows
    W, H = 27, 16
    body = Cv(W, H)
    body.ell(8, 0, 18, 8, 'Y'); body.ell(11, 8, 15, 13, 'Y')
    body.rect(10, 2, 12, 2, 'v'); body.px(10, 3, 'v')
    face(body, 11, 14, 10); body.px(12, 13, 'w'); body.px(14, 13, 'w')
    g = [['Z' if c == 'k' else c for c in r] for r in outline(body.g)]
    legs = Cv(W + 2, H + 2)
    # NEAT legs (user): every piece is an exact 45 degree line, the 4 shins are parallel and evenly spaced
    for pts in ([(11, 9), (5, 3), (0, 8)], [(11, 10), (7, 6), (1, 12)], [(11, 11), (9, 9), (3, 15)],
                [(11, 12), (8, 15)]):
        for m in (lambda x: x + 1, lambda x: W - 2 - x + 1):
            line(legs, [(m(x), y + 1) for x, y in pts], 'V', 2)
    g = [[b if b != '.' else l for b, l in zip(br, lr)] for br, lr in zip(g, legs.g)]
    return {'body': part(crop(g), bottom=0)}


if __name__ == '__main__':
    wide_sheet(sys.argv[1] if len(sys.argv) > 1 else 'spider3.png', S, 'GIANT SPIDER: head + back, legs with no outline', 'spider3-parts.json')
