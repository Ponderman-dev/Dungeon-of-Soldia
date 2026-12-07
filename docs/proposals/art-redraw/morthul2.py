# MORTHUL, round 2 (user: 'more variants'): the same hand-drawn lich with other heads (bone horns, a tall mitre, a
# hood) and a dark robe. python3 morthul2.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
from morthul import MORTHUL, ORB

BASE = rows_of(MORTHUL)
HORNS = '''
.........C........
.........CC.......
..........CC......
..........cCC.cCCC
...........cCCCCCC
.......o...cCCCCCC
.......vo..cCCCCCC
......Vvvo.cCpppCC
......Vvvvo.CphpCC
'''
MITRE = '''
................ov
...............ovv
..............ovvv
.............ovvvh
............ovvvvv
.......o....oooooo
.......vo..cCCCCCC
......Vvvo.cCpppCC
......Vvvvo.CphpCC
'''
HOOD = '''
.............VVVVV
...........VVvvvvv
..........VVvvvvvv
..........VvvVVVVV
..........VvVCCCCC
.......o..VvVCCCCC
.......vo.VvVCCCCC
......VvvoVvVpppCC
......VvvvoVVphpCC
'''
import brood5   # colour L (deep purple, purple family: keeps the outline purple, not black)
DARK = dict(v='V', V='L', x='v')                 # dark robe
GREEN = dict(o='g', e='h', O='G')                # green trim instead of gold


def morthul(head=None, col=None, eye='h'):
    rows = (rows_of(head) if head else BASE[:9]) + BASE[9:]
    if col: rows = [''.join(col.get(c, c) for c in r) for r in rows]
    rows[8] = rows[8].replace('php', 'p' + eye + 'p')
    PAD = 2; g = mirror('\n'.join(rows), pad=PAD)
    sx = PAD + 32
    for y in range(7, 43):
        if not 24 <= y <= 26: g[y][sx] = 'u'; g[y][sx + 1] = 'U'
    for dy, r in enumerate(rows_of(ORB)):
        for dx, c in enumerate(r):
            if c != '.': g[dy][sx - 3 + dx] = ({'h': 'R', 'y': 'r', 'g': 'M'}.get(c, c) if eye == 'r' else c)
    return finish(g)


S = {
    'a  AS BEFORE': ('gold crown, purple robe', morthul()),
    'b  DARK KING': ('same crown, dark robe', morthul(col=DARK)),
    'c  BONE HORNS': ('horned skull, no crown, dark robe', morthul(HORNS, DARK)),
    'd  ARCHON MITRE': ('tall priest hat with a green gem', morthul(MITRE)),
    'e  HOODED': ('hood over the skull, dark robe', morthul(HOOD, DARK)),
    'f  BLOOD HORNS': ('c with red eyes and a red crystal', morthul(HORNS, DARK, eye='r')),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'morthul2.png', S, 'MORTHUL: variants', 'morthul2-parts.json', Z=5, per=3, CW=290, RH=300)
