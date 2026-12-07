# MORTHUL, round 3 (user: 'b, but his head and inner robe need a fix, and what is the white round thing on his
# elbows?'): bigger meaner skull under a proper crown, the bone knobs on the shoulders are gone, the inner robe is a
# dark red lining with gold edges. python3 morthul3.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
from morthul import MORTHUL, ORB
from morthul2 import DARK

BASE = rows_of(MORTHUL)
HEAD = rows_of('''
...........e..e..e
...........oe.oe.o
...........oooooeo
...........ooohooo
...........OOOOOOO
......o...cCCCCCCC
......vo..cCCCCCCC
.....Vvvo.cCpppCCC
.....VvvvocCpphpCC
....VVvvvoccCpppCp
....VvvvvvocCCCCpp
...VVvvvvvoccCCCCC
...VvvvvvvvoCpCpCp
..VVvvvvvvvVoccccc
''')
FIX = {14: '..VVvvvvvvvVpCCCpc', 15: '.VVvvvvvvvvVppppCc', 16: '.VvvxvvvvvvVpCCCpc', 17: '.VvvxvvvvvvVppppCc', 18: '.VvvvvvvvvvVpCCppc',
       38: '....VvvVvvvoMMMMMM', 39: '....Vvv.VvvoMM.MMM', 40: '....Vv..Vv.oMM.MMM', 41: '....V...V...MM..M.', 42: '............M.....'}


def morthul():
    body = BASE[:]
    for k, v in FIX.items(): body[k] = v
    for k in range(21, 38):                                   # inner robe: dark red lining, gold edge
        n = 7 if k >= 34 else 6
        body[k] = body[k][:18 - n] + 'o' + 'M' * (n - 1)
    rows = HEAD + body[13:]
    rows = [''.join(DARK.get(c, c) for c in r) for r in rows]
    PAD = 2; g = mirror('\n'.join(rows), pad=PAD)
    sx = PAD + 32
    for y in range(8, 44):
        if not 25 <= y <= 27: g[y][sx] = 'u'; g[y][sx + 1] = 'U'
    for dy, r in enumerate(rows_of(ORB)):
        for dx, c in enumerate(r):
            if c != '.': g[1 + dy][sx - 3 + dx] = c
    return finish(g)


S = {'MORTHUL the Bone Archon': ('dark king: new head, no shoulder knobs, red inner robe', morthul())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'morthul3.png', S, 'MORTHUL: head and inner robe fixed', 'morthul3-parts.json', Z=7, per=1, CW=420, RH=400)
