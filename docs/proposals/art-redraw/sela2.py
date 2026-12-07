# SELA the Mirror Witch, round 2 (my own first try was small and plain): bigger, drawn pixel by pixel: a cold mirror
# MASK for a face (slit eyes, a crack), a crown of mirror shards, long white hair, bell sleeves, long fingers, a gown
# whose hem is broken glass, two big mirror shards floating beside her. python3 sela2.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies5   # teal z / n / m

SELA = '''
...................w
................w..l
................l.wl
.............w..lwll
.............lw.llls
..............llwwww
.............wwwwlll
............wwwlssss
............wwlsssss
...........wwwlNssss
...........wwlssNNss
...........wwlssssss
..........wwwlssssss
..........wwl.lsssss
.........wwwl..llsss
.........wwl....mmmm
........wwwl.oonnnnn
......mmwwlmnnnnnnno
.....mnnmwwmnnnznnno
....mnnznmwlmnnznnno
....mnznnmwwmnnznnno
...mnnznnmmwlmnnnnno
...mnznnnm.wlmnnnnno
..mnnznnnm.wwmnnznno
..mnznnnnm..wmnnznno
..mnnnnnnm..mnnnznno
..mmmmmmmm.mnnnnznno
...ffffm...mnnnznnno
...f.ff...mnnnnznnno
...f..f...mnnnznnnno
.........mnnnnznnnno
.........mnnnznnnnno
........mnnnnznnnnno
........mnnnznnnnnno
.......mnnnnznnnnnno
.......mnnnznnnnnnno
......mnnnnznnnnnnno
......mnnnznnnnnnnno
.....mnnnnznnnnnnnno
.....mnnnznnnnnnnnno
....mzzzzzzzzzzzzzzo
....zzz.zzzz.zzzz.zz
.....z...zz...zz...z
'''
SHARD = '''
..w..
.lwl.
.lwl.
lwzll
lwzll
lzlll
lllls
.lls.
.lls.
..s..
'''
SMALL = '''
.w.
lwl
lzl
.s.
'''


def sela():
    PAD = 7; g = mirror(SELA, pad=PAD); w = len(g[0])
    for grid, x0, y0 in ((SHARD, 0, 6), (SMALL, 3, 31)):
        for dy, r in enumerate(rows_of(grid)):
            for dx, c in enumerate(r):
                if c != '.': g[y0 + dy][x0 + dx] = c; g[y0 + dy][w - 1 - x0 - dx] = c
    for x, y in ((18, 7), (18, 8), (17, 9), (17, 11), (18, 12), (18, 13), (17, 14)): g[y][PAD + x] = 'd'   # the crack, one side only
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'          # white / silver get a grey outline, not a dark one
    try: return finish(g)
    finally: pilot.EDGE[1] = old


S = {'SELA the Mirror Witch': ('mirror mask, shard crown, glass hem, floating mirror shards', sela())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'sela2.png', S, 'SELA: new design', 'sela2-parts.json', Z=7, per=1, CW=460, RH=400)
