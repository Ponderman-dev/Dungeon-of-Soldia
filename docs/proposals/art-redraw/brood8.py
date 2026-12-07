# THE BROOD MOTHER, round 8: user picked 'f VENOM VEINS, but better veins'. python3 brood8.py <out.png>
import sys
from spider import line
from bosses1 import big_sheet
from brood7 import beast, eight, O, W

S = {}


def veins(style):
    def back(b):
        P = lambda pts: [(x, y + O) for x, y in pts]
        if style == 'branch':   # mirrored branches that fork, thick and bright at the core, thin and dark at the tips
            arms = ([(30, 9), (27, 6), (24, 6), (22, 8)], [(27, 6), (26, 3)], [(30, 11), (26, 12), (22, 11)], [(26, 12), (24, 15)],
                    [(31, 12), (29, 16), (26, 18)])
        else:                   # few, heavy cracks
            arms = ([(30, 9), (26, 5), (23, 5)], [(30, 12), (25, 14), (23, 17)])
        for m in (lambda x: x, lambda x: W - 1 - x):
            for pts in arms: line(b, [(m(x), y) for x, y in P(pts)], 'R', 1)
            if style == 'crack':
                for pts in arms: line(b, [(m(x), y + 1) for x, y in P(pts)], 'R', 1)
            for x, y in ((30, 9), (29, 8), (30, 11), (29, 11), (31, 12), (30, 13)): b.px(m(x), y + O, 'r')
        b.rect(32, 13 + O, 32, 19 + O, 'R'); b.rect(32, 13 + O, 32, 15 + O, 'r')
        b.ell(28, 6 + O, 36, 14 + O, 'R'); b.ell(29, 7 + O, 35, 13 + O, 'r'); b.ell(31, 9 + O, 33, 11 + O, 'e')
    return back


S['a  BRANCHING'] = ('veins that fork, bright at the core', beast(veins('branch'), eight, eye='e'))
S['b  HEAVY CRACKS'] = ('a few thick glowing cracks', beast(veins('crack'), eight, eye='e'))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood8.png', S, 'THE BROOD MOTHER: venom veins, redrawn', 'brood8-parts.json', Z=5, per=2, CW=360, RH=310)
