# THE BROOD MOTHER, round 9: user picked 'a BRANCHING, but dimmer'. python3 brood9.py <out.png>
import sys
import pilot
from spider import line
from bosses1 import big_sheet
from brood7 import beast, eight, O, W

pilot.PAL['1'] = 0x9a3350; pilot.PAL['2'] = 0xc8504a; pilot.PAL['3'] = 0x7c2e58   # dim vein reds (no outline: drawn inside the body)
S = {}


def veins(lo, hi, core):
    def back(b):
        P = lambda pts: [(x, y + O) for x, y in pts]
        arms = ([(30, 9), (27, 6), (24, 6), (22, 8)], [(27, 6), (26, 3)], [(30, 11), (26, 12), (22, 11)], [(26, 12), (24, 15)],
                [(31, 12), (29, 16), (26, 18)])
        for m in (lambda x: x, lambda x: W - 1 - x):
            for pts in arms: line(b, [(m(x), y) for x, y in P(pts)], lo, 1)
            if hi != lo:
                for x, y in ((30, 9), (29, 8), (30, 11), (29, 11), (31, 12), (30, 13)): b.px(m(x), y + O, hi)
        b.rect(32, 13 + O, 32, 19 + O, lo); b.rect(32, 13 + O, 32, 15 + O, hi)
        b.ell(28, 6 + O, 36, 14 + O, lo); b.ell(29, 7 + O, 35, 13 + O, hi); b.ell(31, 9 + O, 33, 11 + O, core)
    return back


S['a  DIM'] = ('darker red veins, soft core', beast(veins('1', '2', 'r'), eight, eye='e'))
S['b  DIMMER'] = ('veins barely glow, small core', beast(veins('3', '1', '2'), eight, eye='e'))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood9.png', S, 'THE BROOD MOTHER: branching veins, dimmer', 'brood9-parts.json', Z=5, per=2, CW=360, RH=310)
