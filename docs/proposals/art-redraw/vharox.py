# VHAROX the Storm Wyrm, new design drawn pixel by pixel (left half, mirrored): a storm dragon seen from the front:
# horned head, wide SOLID wings (blue arm bones, dusky membranes with ribs), pale plated belly, clawed legs, one tail
# that ends in a lightning bolt. python3 vharox.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies2b, frost5   # dusky q / Q, storm blues E / D / H / K

VHAROX = '''
......................C.......
...H..................CC......
...EH..................Cc.....
..KDEH.................cCc.KKK
..KDDEHH................cCKDDD
..KQDDEEHH..............KKDEEE
..KQQDDDEEHH...........KDDEEHH
..KQQQQDDDEEHH.........KDDDDDD
..KQqQQQQDDDEEHH.......KDKKDDD
..KQqqQQQQQDDDEEH......KDeeKDD
.KQQqqqQQQQQQDDDEEH....KDDKKDD
.KQqqqqqQQQQQQQDDDEH....KDDDDD
.KQqqqqqqQQQQQQQQDDEH...KDDDDK
.KQqqQqqqqQQQQQQQQQDDEH..KDDKD
.KQqqQqqqqqQQQQQQQQQQDDE.KDDDD
.KQqQQqqqqqqQQQQQQQQQQQDDKwDwD
.KQqQ.QqqqqQqqQQQQQQQQQQDDKKKK
.KQQ..QqqqqQqqqQQQQQQQQQDDDlll
.KQ...QqqqQQqqqqQQQQQQQQKDDlll
.K....QqqqQ.QqqqqQqQQQQQKDDlCl
......QqqQ..QqqqqQqqQQQKDDDlll
......QqQ...QqqqQ.QqqQQKDDlllC
......QQ....QqqQ..QqqQKDDDllll
......Q.....QqQ...QqQQKDDDlClC
............QQ....QqQ.KDDDllll
............Q.....QQ..KDDDllCl
..................Q...KDDDllll
......................KDDDlClC
.....................KDDDDllll
....................KDDEDDlllC
...................KDDEEDDllll
...................KDEEDDDlClC
...................KDEDDDDllll
...................KDDDDDKKlll
...................KDDDDK.KDDD
....................KDDDK..KDD
....................KDDDK...KK
....................KDDK......
...................KDDDK......
.................KDDDDDK......
................KDDDDDDK......
................KKDCDCDK......
.................KCKCKC.......
'''


TAIL = '''
............ee.
...........eeo.
..........Kee..
.........KDKe..
........KDDK...
.......KDDK....
KK....KDDDK....
DDKKKKDDDK.....
DDDEEDDDK......
KDDDDDKK.......
.KKKKK.........
'''


def vharox():
    g = mirror(VHAROX)
    for dy, r in enumerate(rows_of(TAIL)):                 # one tail, from behind his leg, ending in a lightning bolt
        for dx, c in enumerate(r):
            if c != '.' and g[30 + dy][42 + dx] == '.': g[30 + dy][42 + dx] = c
    for x, y in ((3, 1), (3, 2)): g[y][x] = 'e'; g[y][59 - x] = 'e'      # sparks on the wing claws
    return finish(g)


S = {'VHAROX the Storm Wyrm': ('front view: horns, solid wings, plated belly, lightning tail', vharox())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox.png', S, 'VHAROX: new design', 'vharox-parts.json', Z=7, per=1, CW=520, RH=400)
