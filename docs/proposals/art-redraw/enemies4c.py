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
# user: 'why is the outline thick?' -> the shadow tone was almost the outline colour and read as part of it;
# it is now only a little darker than the stone, so the line is 1 px again.
S['golem 2  DARK SLATE'] = ('dark slate, orange crystal', recolour(_g, dict(t=PAL['d'], u=0x4f556e, U=PAL['p'], b=PAL['o'], N=PAL['O'])))
S['golem 3  SAND'] = ('sandstone, purple crystal', recolour(_g, dict(t=PAL['c'], u=0x8c8068, U=PAL['u'], b=PAL['x'], N=PAL['V'])))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies4c.png', S, 'SAPPER (shorter legs) + colour choices for SHIELDBEARER and GOLEM', 'enemies4c-parts.json')
