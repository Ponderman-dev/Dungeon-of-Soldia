# VHAROX, round 5 (user: 'more designs'): two more new dragons, drawn pixel by pixel (left half, mirrored).
# c = HOODED WYRM: a giant serpent rearing out of its own coils, a wide cobra hood with spines.
# d = CLOUD DRAGON: an eastern storm dragon: antlers, a white cloud mane, lightning whiskers, a long coiled body.
# python3 vharox5.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1   # colours

HOODED = '''
....................C...
...................CC...
...........K.......Cc.KK
......K...KQK.....KKKKDD
.....KQK..KQQK...KDDDDEE
.K..KQqQKKQqQQK.KDDDEEEE
KQKKQqqQQQqqQQQKKDDDDDDD
KQQQqqqQQqqqqQQQKDKKKDDD
KQqqqqQQqqqqqQQQKDDeeKDD
KQqqqqQqqqqqqqQQKDDDKKDD
KQqqqQQqqqqqqqQQQKDDDDDD
KQqqqQqqqqqqqqqQQKDDDDDD
.KQqqQqqqqqqqqqQQKDDDDND
.KQqqQqqqqqqqqqQQKDDDDDD
.KQqQQqqqqqqqqqQQKwDwDwD
..KQqQqqqqqqqqqQQKKKKKKK
..KQqQqqqqqqqqQQQKKwlwlw
...KQQqqqqqqqqQQQQKlllll
...KQQQqqqqqqQQQQQKKllll
....KQQQqqqqQQQQQKDDKlll
.....KQQQQQQQQQQKDDDDlll
......KKQQQQQQQKDDDDDllC
........KKQQQQKKDDDDDlll
..........KKKK.KDDDEDlCl
...............KDDDEDlll
...............KDDEEDllC
...............KDDDEDlll
...............KDDDDDlCl
...............KDDDDDlll
..............KDDDDDDllC
.............KDDDDDDDlll
............KDDDDDDDDlCl
.....KKKKKKKKDDDDDDDDlll
...KKDDDDDDDDDDDDDDDDDll
..KDDDEEEDDDDDDDDDDDDDDD
.KDDEEDDDDDDDDDDKKKKKKKK
.KDDDDDDDKKKKKKKDDDDDDDD
KDDDDDKKKlllllDDDDDDDDDD
KDDDDKlllllDDDDDDDDDEEDD
KDDDDDlllDDDDDDDDDDDDDDD
.KDDDDDDDDDDDDDDDDDDDDDD
..KKDDDDDDDDDDDDDDKKKKKK
....KKKKKKKKKKKKKK......
'''

CLOUD_DRAGON = '''
...............C..........
..............CC...C......
...........C..Cc..CC......
...........CC.CC.cC.......
............CCCCCC........
.............cCC.....KKKKK
..............CC...KKDDDDD
..............cCKKKDDDEEEE
...............KDDDDDEEEEE
.........ww....KDDDKKKDDDD
........wwww..wKDDDeeKKDDD
.......wwlwwwwwKDDDDDDDDDD
......wwllwwwwlKDDDDDDDDDD
.....wwlwwwwwllwKDDDDDDNDD
....wwl.wwwwllwwKKDDDDDDDD
....wl..wwwllww.eKwDwDwDwD
...ww...wwllww.e.KKKKKKKKK
........wwlww.e...KwKwKwKw
........wlww.e.....Kllllll
.........ww..e......KKllll
............e.......KDDlll
...........e.......KDDDlCl
..........ee......KDDDDlll
..........e......KDDDDDllC
.................KDDDDDlll
......KKKKKKK...KDDDDDDlCl
....KKDDDDDDDKKKDDDDDDDlll
...KDDEEEDDDDDDDDDDDDDDllC
..KDDEDDDDDDDDDDDDDDDDDlll
.KDDDDDKKKKKKKKKDDDDDDDlCl
.KDDDDK.........KKDDDDDlll
KDDDDK............KKKDDDll
KDDDDK...............KKKKK
KDDDDK....................
KDDDDDK...................
.KDDDDDKK.................
.KDDDDDDDKKKK.............
..KDDEEDDDDDDKKKKK........
...KKDDEEEDDDDDDDDKKKKKKKK
.....KKDDDDDDDDDDDDDDDDDDD
.......KKKKDDDDDDDDDDDDlll
...........KKKKKKKKKKKKKKK
'''


def soft(g):
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'          # white mane / dusky hood get a soft outline
    try: return finish(g)
    finally: pilot.EDGE[1] = old


S = {'c  HOODED WYRM': ('giant serpent rearing from its coils, cobra hood', finish(mirror(HOODED))),
     'd  CLOUD DRAGON': ('antlers, cloud mane, lightning whiskers, coiled body', soft(mirror(CLOUD_DRAGON)))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox5.png', S, 'VHAROX: two more dragons', 'vharox5-parts.json', Z=6, per=2, CW=440, RH=340)
