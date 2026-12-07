# ENEMY REDRAW, batch 4 round 3: user: 'sapper c but smaller legs, shield a but different colour, golem b but
# different colour'. Colour variants to pick from. Run: python3 enemies4c.py <out.png>
import sys
from pilot import PAL
from heroes import hero
from knights2 import sheet, recolour
from enemies4b import S as P, KH, KB

S = {}
S['sapper  SHORT LEGS'] = ('barrel kobold, shorter legs', hero(
    KH, KB[:-2] + ['..R..R..'],  # user: shorter, then THINNER legs (1 px)
    ['......oe', '.....t..', '.uuuuuu.', 'dddddddd', 'tttttttu', 'tttttttu', 'dddddddd', '.uuuuuU.'],
    (3, 7), hand=(-0.5, -15)))

_k = P['shield a  RED KNIGHT'][1]
S['shield 1  BLUE'] = ('blue tabard and shield', recolour(_k, dict(R=PAL['B'], M=PAL['N'])))
S['shield 2  PURPLE'] = ('purple tabard and shield', recolour(_k, dict(R=PAL['v'], M=PAL['V'])))
S['shield 3  GREEN'] = ('green tabard and shield', recolour(_k, dict(R=PAL['g'], M=PAL['G'])))

_g = P['golem b  CRYSTAL HEART'][1]
S['golem 1  GREY'] = ('grey stone, blue crystal', recolour(_g, dict(t=PAL['s'], u=PAL['d'], U=PAL['p'])))
# user: 'why is the outline thick?' then 'fix golem': the arms / legs were drawn in the SHADOW tone, so with the
# outline they made a fat dark band all round. Redrawn: every limb in the stone colour, shadow = thin lines only.
from slime import make, eyes
def _d(cv):
    cv.rect(5, 13, 7, 17, 't'); cv.rect(10, 13, 12, 17, 't'); cv.rect(0, 8, 3, 14, 't'); cv.rect(14, 8, 17, 14, 't')
    cv.ell(0, 4, 5, 9, 't'); cv.ell(12, 4, 17, 9, 't'); cv.poly([(3, 5), (14, 5), (12, 13), (5, 13)], 't'); cv.rect(6, 1, 11, 5, 't')
def _f(cv):
    eyes(cv, 7, 10, 2, 'b'); cv.poly([(8, 7), (9, 7), (11, 9), (9, 12), (8, 12), (6, 9)], 'b'); cv.px(8, 8, 'w'); cv.px(8, 9, 'w')
    for y in range(9, 13): cv.px(4, y, 'u'); cv.px(13, y, 'u')        # where the arms part from the body
    cv.rect(6, 5, 11, 5, 'u')                                          # under the head
_g2 = make(_d, _f, 18, 18)
S['golem 2  DARK SLATE'] = ('dark slate, orange crystal', recolour(_g2, dict(t=PAL['d'], u=0x4a5068, U=PAL['p'], b=PAL['o'], N=PAL['O'])))
S['golem 3  SAND'] = ('sandstone, purple crystal', recolour(_g, dict(t=PAL['c'], u=0x8c8068, U=PAL['u'], b=PAL['x'], N=PAL['V'])))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies4c.png', S, 'SAPPER (shorter legs) + colour choices for SHIELDBEARER and GOLEM', 'enemies4c-parts.json')
