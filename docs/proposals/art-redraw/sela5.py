# SELA, round 5 (user: 'e, but bigger mirror, tad shorter body'): big mask + shard halo + glass hem, the two floating
# mirror shards are much bigger, the gown is 4 rows shorter. python3 sela5.py <out.png>
import math, sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies5
import sela2
from sela2 import SMALL
from sela4 import CLAWS, BIG_MASK, SHARD_HEM, HEM_MORE, CRACK_BIG

BIG_SHARD = '''
...w...
..lwl..
..lwl..
.llwll.
.lwzll.
llwzlll
lwzllll
lwzllls
lzlllls
llllls.
.lllls.
.llls..
..lls..
..ls...
...s...
'''


MIRROR_MASK = {6: '............wwwwssss', 7: '...........wwws11111', 8: '...........wws111111', 9: '..........wwwsNN1111', 10: '..........wwls11NNN1',
               11: '..........wwls111111', 12: '..........wwwls11111', 13: '..........wwl.s11111', 14: '.........wwwl.ls1111', 15: '.........wwl....ls11',
               16: '........wwwl.oonnnls'}   # 1 = the glass: turned into silver with slanted reflections below


def witch():
    rows = rows_of(sela2.SELA)
    for d in (CLAWS, MIRROR_MASK, SHARD_HEM):
        for k, v in d.items(): rows[k] = v
    rows = [r for i, r in enumerate(rows) if i not in (31, 33, 35, 37)] + HEM_MORE       # shorter gown
    PAD = 10; TOP = 7
    g = [['.'] * (40 + 2 * PAD) for _ in range(TOP)] + mirror('\n'.join(rows), pad=PAD); w = len(g[0])
    cx, cy = PAD + 19.5, TOP + 9
    for a in (0, 26, 52, 78):
        for r10 in range(115, 175, 5):
            r = r10 / 10; x = round(cx - 0.5 + math.sin(math.radians(a)) * r); y = round(cy - math.cos(math.radians(a)) * r)
            for xx in (x, x + 1):
                for X in (xx, w - 1 - xx):
                    if g[y][X] == '.': g[y][X] = 'w' if r > 16 else 'l'
    for grid, x0, y0 in ((BIG_SHARD, 0, TOP + 9), (SMALL, 5, TOP + 30)):
        for dy, r in enumerate(rows_of(grid)):
            for dx, c in enumerate(r):
                if c != '.': g[y0 + dy][x0 + dx] = c; g[y0 + dy][w - 1 - x0 - dx] = c
    for y, r in enumerate(g):                               # a mirror: bright slanted reflections across the glass
        for x, c in enumerate(r):
            if c == '1': r[x] = {0: 'w', 1: 'w', 5: 'n'}.get((x + y) % 9, 'z')   # blue glass, so the face stands apart from the white hair
    for x, y in CRACK_BIG: g[TOP + y][PAD + x] = 'd'
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'
    try: return finish(g)
    finally: pilot.EDGE[1] = old


S = {'SELA the Mirror Witch': ('her face is a pane of mirror glass with slanted reflections', witch())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'sela5.png', S, 'SELA: mirror face', 'sela5-parts.json', Z=7, per=1, CW=480, RH=420)
