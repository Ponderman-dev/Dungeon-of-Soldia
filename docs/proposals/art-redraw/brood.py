# THE BROOD MOTHER: the current design in the new style (same method as grukk2.py). python3 brood.py <out.png>
# Colours = the picked Giant Spider's: body purple, darker purple outline and legs, red eyes.
import sys
import pilot
from grukk2 import boss
from bosses1 import big_sheet

pilot.PAL['Y'] = 0x5f3da0; pilot.FAM['Y'] = 3; pilot.DARK['Y'] = 'V'
MAP = {'0x3a2450': 'Y', '0x2a1a3a': 'V', '0x56357a': 'v', '0xe04a4a': 'R', '0xff9a9a': 'r', '0xefe6cf': 'C'}
old, _ = boss('brood_mother', MAP, keep_ink_in='')
# Like the picked Giant Spider: the BODY gets the outline, the LEGS stay bare (2 px, dark purple), or they melt into
# fat blobs (first try).
from pilot import part, outline
from grukk2 import restyle_grid
p = old['body']; g = restyle_grid(p, '', MAP); h, w = len(g), len(g[0])
g = [['V' if c == 'k' else c for c in r] for r in g]   # leftover black dots where two old leg outlines met
bodyg = [['.' if c == 'V' else c for c in r] for r in g]
og = outline(bodyg, coloured=True)
for y in range(h):
    for x in range(w):
        if g[y][x] == 'V':
            for dx in (0, 1):
                if og[y + 1][x + 1 + dx] == '.' or bodyg[y][min(x + dx, w - 1)] == '.': og[y + 1][x + 1 + dx] = 'V'
NEW = dict(body=part(og, left=p['x'] - w / 2 - 1, top=p['y'] - h / 2 - 1))
S = {'IN THE GAME NOW': ('black outline, old colours', old), 'NEW STYLE': ('same design, the Giant Spider\'s colours', NEW)}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'brood.png', S, 'THE BROOD MOTHER: the current design in the new style', 'brood-parts.json', Z=6, per=2, CW=330, RH=300)
