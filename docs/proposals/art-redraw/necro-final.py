# ART REDRAW: NECROMAGE = Green Flame skull, ASH GREY robe with a SOFTER shadow (user: 'ash gray but the shadow is
# too contrast'). The robe shadow was near-black; here it is a darker grey (drawn as N, then recoloured).
# Run:  python3 docs/proposals/art-redraw/necro-final.py <out.png>
import sys
from knights2 import sheet, recolour
from cleric import cl
import necro as n
nf = __import__('necro-flame')

SOFT = [r.replace('k', 'N') for r in n.ROBE]
grey = lambda shade: recolour(cl(nf.HEAD, SOFT, n.GFLAME), dict(p=0x6a7088, N=shade))
K = {
    'Before': ('black shadow', nf.K['H Ash grey'][1]),
    'A Soft': ('dark grey shadow', grey(0x4a4e64)),
    'B Softer': ('shadow only a step darker', grey(0x596078)),
    'C None': ('one flat grey', grey(0x6a7088)),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'necro-final.png', K, 'ASH GREY necromage: softer robe shadow', 'necro-final-parts.json')
