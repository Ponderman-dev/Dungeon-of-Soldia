# GIANT SPIDER round 3: user picked 'c HEAD + BACK, legs without an outline'. python3 spider3.py <out>
import sys
from pilot import Cv, part, outline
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

if __name__ == '__main__':
    wide_sheet(sys.argv[1] if len(sys.argv) > 1 else 'spider3.png', S, 'GIANT SPIDER: head + back, legs with no outline', 'spider3-parts.json')
