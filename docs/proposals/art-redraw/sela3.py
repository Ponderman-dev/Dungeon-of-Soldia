# SELA, round 3 (user: 'make several different designs, hands should not be human hands'): three hand-drawn designs.
# a = the mask witch with glass CLAWS, b = a witch whose HEAD is a brass-framed mirror (eyes look out of the glass),
# c = a witch made of mirror SHARDS under a pointed hat, blade arms, floating. python3 sela3.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies5   # teal z / n / m
import sela2
from sela2 import SHARD, SMALL


def build(rows, pad, extras=(), crack=(), col=None):
    if col: rows = [''.join(col.get(c, c) for c in r) for r in rows]
    g = mirror('\n'.join(rows), pad=pad); w = len(g[0])
    for grid, x0, y0 in extras:
        for dy, r in enumerate(rows_of(grid)):
            for dx, c in enumerate(r):
                if c != '.': g[y0 + dy][x0 + dx] = c; g[y0 + dy][w - 1 - x0 - dx] = c
    for x, y in crack: g[y][pad + x] = 'd'
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'          # white / silver get a grey outline, not a dark one
    try: return finish(g)
    finally: pilot.EDGE[1] = old


def mask_witch():
    rows = rows_of(sela2.SELA)
    rows[27] = '..lwlwlm...mnnnznnno'; rows[28] = '..l.w.l...mnnnnznnno'; rows[29] = '..l.w.l...mnnnznnnno'; rows[30] = '..w...w..mnnnnznnnno'
    return build(rows, 7, ((SHARD, 0, 6), (SMALL, 3, 33)), ((18, 7), (18, 8), (17, 9), (17, 11), (18, 12), (18, 13), (17, 14)))


MIRROR_HEAD = '''
..................oo
.................oeo
...............ooooo
.............ooollll
............oollllll
...........oollwwlll
...........ollwwllll
...........ollwlllll
...........olllNNlll
...........ollllNNzl
...........ollllllll
...........olllllsll
...........oolllssll
............oollllll
.............ooollll
...............ooooo
................oOoo
..............mmoOoo
...........mmmnnnooo
.........mmnnnnnnnno
........mnnznnnnnnno
.......mnnzmnnnnznno
......mnnzm.mnnnznno
.....mnnzm..mnnnznno
....mnnzm...mnnnznno
...mnnzm....mnnnznno
..mnnnm.....mnnnznno
..mmmm.....mnnnnznno
.lwlwl.....mnnnznnno
.l.w.l....mnnnnznnno
.l.w.l....mnnnznnnno
.w...w...mnnnnznnnno
.........mnnnznnnnno
........mnnnnznnnnno
........mnnnznnnnnno
.......mnnnnznnnnnno
.......mnnnznnnnnnno
......mnnnnznnnnnnno
......mnnnznnnnnnnno
.....mzzzzzzzzzzzzzo
.....zzz.zzzz.zzz.zz
......z...zz...z...z
'''

SHARD_WITCH = '''
..............VV..
..............VvV.
...............VvV
...............Vvv
..............VVvv
..............Vvvv
.............VVvvv
.............Vvvvv
............VVvvvv
............oooooo
......VVVVVVVvvvvv
....VVvvvvvvvvvvvv
.....VVVVVVVVVVVVV
...........wwlkkkk
..........wwlkkzzk
..........wl.kkkkk
.........wwl..llll
.........wl.sllwll
.......sllsllwwlll
......sllwsslwwlll
.....sllws.slwllll
....sllws..slwllzl
...sllws...sllllzl
..sllws....sllllll
.sllws......slllwl
.slws.......sllwwl
slws........sllwll
sls..........sllll
ss...........slzll
s.............sllw
..............slww
..............sllw
...............sll
...............slz
................sl
................sl
.................s
'''

S = {'a  MASK WITCH': ('mirror mask, glass claws', mask_witch()),
     'b  MIRROR HEAD': ('her head is a mirror; eyes look out of the glass', build(rows_of(MIRROR_HEAD), 3, col=dict(n='v', m='V', z='x'))),
     'c  SHARD WITCH': ('made of mirror shards, pointed hat, blade arms', build(rows_of(SHARD_WITCH), 4, ((SMALL, 2, 30), (SMALL, 9, 33))))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'sela3.png', S, 'SELA: three different designs', 'sela3-parts.json', Z=6, per=3, CW=340, RH=340)
