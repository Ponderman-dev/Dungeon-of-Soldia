# MORTHUL, round 4 (user: inner robe DARK red, the spine continues down, the staff needs work, head too thick, an
# aura in a different colour?): gaunt narrow skull, dark red lining with the spine running down it, a staff with claw
# prongs round the crystal + a skull under it + gold bands, green soul wisps floating round him. python3 morthul4.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
from morthul import MORTHUL
from morthul2 import DARK
from morthul3 import FIX

pilot.PAL['T'] = 0x4e1628; pilot.FAM['T'] = 5      # dark red lining

BASE = rows_of(MORTHUL)
HEAD = rows_of('''
............e..e.e
............o..o.o
............oe.oeo
............ooohoo
............OOOOOO
......o....cCCCCCC
......vo...cCCCCCC
.....Vvvo..cpppCCC
.....Vvvvo.cpphpCC
....VVvvvo..cpppCp
....Vvvvvvo.cCCCpp
...VVvvvvvo..cCCCC
...Vvvvvvvvo.CpCpC
..VVvvvvvvvVo.cccc
''')
STAFF_TOP = rows_of('''
....y....
...yhy...
o.yhhhg.o
o.yhhgg.o
oo.hgg.oo
.oo.g.oo.
..ooooo..
...cCc...
..cCCCc..
..CpCpC..
..cCCCc..
...CpC...
''')
WISP = rows_of('''
.h.
hyh
hyh
.h.
''')


def morthul(aura=True):
    body = BASE[:]
    for k, v in FIX.items(): body[k] = v.replace('M', 'T')
    for k in range(20, 38):                                   # inner robe: dark red lining, gold edge
        n = 7 if k >= 34 else 6
        body[k] = body[k][:18 - n] + 'o' + 'T' * (n - 1)
    for k in range(20, 40):                                   # the spine runs on down the lining
        body[k] = body[k][:17] + ('c' if k % 3 == 2 else 'C')
    rows = HEAD + body[13:]
    rows = [''.join(DARK.get(c, c) for c in r) for r in rows]
    PAD = 5; g = mirror('\n'.join(rows), pad=PAD); w = len(g[0]); g.append(['.'] * w)
    sx = PAD + 32
    for y in range(12, 45):
        if not 25 <= y <= 27:
            band = y in (16, 17, 33, 34)
            g[y][sx] = 'o' if band else 'u'; g[y][sx + 1] = 'O' if band else 'U'
    g[44][sx] = 'C'; g[44][sx + 1] = 'c'
    for dy, r in enumerate(STAFF_TOP):
        for dx, c in enumerate(r):
            if c != '.': g[dy][sx - 4 + dx] = c
    if aura:
        for x, y in ((0, 14), (2, 33), (7, 41)):
            for dy, r in enumerate(WISP):
                for dx, c in enumerate(r):
                    if c != '.' and y + dy < len(g): g[y + dy][x + dx] = c; g[y + dy][w - 1 - x - dx] = c
    return finish(g)


S = {'a  WITH SOUL WISPS': ('green soul wisps float round him', morthul()),
     'b  NO WISPS': ('the same without them', morthul(False))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'morthul4.png', S, 'MORTHUL: gaunt skull, dark red lining + spine, new staff', 'morthul4-parts.json', Z=7, per=2, CW=400, RH=400)
