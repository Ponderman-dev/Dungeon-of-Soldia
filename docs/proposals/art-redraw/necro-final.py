# ART REDRAW: NECROMAGE = Green Flame skull, ASH GREY robe with a SOFTER shadow (user: 'ash gray but the shadow is
# too contrast'). The robe shadow was near-black; here it is a darker grey (drawn as N, then recoloured).
# Run:  python3 docs/proposals/art-redraw/necro-final.py <out.png>
import sys
from knights2 import sheet, recolour
from cleric import cl
import necro as n
nf = __import__('necro-flame')

# Round 2 (user: 'how about his left side?'): the robe's OUTLINE and ragged hem were still black on the left. Now the
# whole robe is drawn in its own letters (B = robe, d = shadow, outline N / p), so shadow AND outline can be greys.
SOFT = [r.replace('p', 'B').replace('k', 'd') for r in n.ROBE]
grey = lambda shade, edge: recolour(cl(nf.HEAD, SOFT, n.GFLAME), dict(B=0x6a7088, d=shade, N=edge, p=edge))
K = {
    'Before': ('black shadow + black edge', nf.K['H Ash grey'][1]),
    'A Soft': ('dark grey shadow, grey edge', grey(0x4a4e64, 0x34364a)),
    'B Softer': ('lighter shadow, grey edge', grey(0x596078, 0x3c4056)),
    'C None': ('flat grey, grey edge', grey(0x6a7088, 0x3c4056)),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'necro-final.png', K, 'ASH GREY necromage: softer robe shadow', 'necro-final-parts.json')
