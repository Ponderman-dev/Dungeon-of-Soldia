# VHAROX, round 7 (user: 'that is just adding details, not making a normal dragon design'): two NEW normal dragons,
# each drawn from scratch pixel by pixel, beside the first one. b = HEAVY: broad chest, thick neck, bull horns,
# arched bat wings, arms with claws. c = SLENDER: small head on a long neck, long swept horns, wide thin wings,
# long legs. python3 vharox7.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1

HEAVY = '''
..........H...................
.........HEK..................
........HEDK.....C............
.......HEDDQK....CC...........
......HEDDQQQK...CC...........
.....HEDDQQqQQK..cCC.....KKKKK
....HEDDQQqqqQQK..CCC..KKDDDDD
....EDDQQqqqqqQQK..cCCKDDDEEEE
...EDDQQqqqqqqqQQK..cCKDDEEEHH
...EDKQqqqqqqqqqQQK..KDDDDDDDD
..EDKQQqqqQqqqqqqQQK.KDKKKDDDD
..EDKQqqqqQqqqqqqqQQKKDDeeKDDD
.EDKQQqqqqQqqqqqQqqQQKDDDDKKDD
.EDKQqqqqQQqqqqqQqqqQKDDDDDDDD
EDKQQqqqqQqqqqqqQqqqQQKDDDDDDD
EDKQqqqqqQqqqqqQQqqqqQKDDDDDND
EDKQqqqqqQqqqqqQqqqqqQQKDDDDDD
EKQQqqqqQQqqqqqQqqqqqqQKwDwDwD
EKQqqqQqQ.QqqqQQqqqqqqQQKKKKKK
KQQqqQ.Q..QqqqQ.QqqqqqqQKDDlll
KQqQQ.....QqqQ..QqqqqqQKDDDlll
KQQ.......QqQ...QqqqqQKDDDDlCl
KQ........QQ....QqqqQKDDDDDlll
K.........Q.....QqqQKDDDDDDllC
................QqQKDDDEDDDlll
................QQKDDDDEEDDlCl
...............KKDDKDDDDEDDlll
..............KDDDDKDDDDDDDllC
..............KDDDDKDDDDDDDlll
..............KDDDKKDDDDDDDlCl
..............KDDDK.KDDDDDDlll
.............KDDDDK.KDDDDDDllC
.............KCDCDK.KDDDDDDlll
.............C.C.C.KDDDDDDDlCl
..................KDDDDDDDDlll
.................KDDDEDDDDDDll
................KDDDEEDDDDDKKK
................KDDDEDDDDDK...
................KDDDDDDDDK....
................KDDDDDDDK.....
................KDDDDDDK......
...............KDDDDDDDK......
...............KDDDDDDDK......
...............KCDCDCDCK......
...............C.C.C.C........
'''

SLENDER = '''
......................C.......
......................CC......
.......................CC.....
H.......................Cc.KKK
EHH......................cKDDD
KDEHH....................KDDEE
.KDDEHH..................KDKKD
.KQDDDEHH................KDeeK
.KQQQDDDEHH...............KDDD
..KQqQQDDDEHH.............KDDD
..KQqqQQQDDDEHH...........KDND
..KQqqqqQQQDDDEHH.........KwDw
...KQqqqqQQQQDDDEHH.......KKKK
...KQqqqqqqQQQQDDDEHH......KDl
...KQqQqqqqqqQQQQDDDEH.....KDl
....KQQqqqqqqqqQQQQDDEH....KDl
....KQ.QqqqQqqqqqQQQDDEH..KDDl
....K..QqqqQqqqqqqqQQDDEH.KDDl
.......QqqQQqqqqQqqqQQDDEHKDll
.......QqQ.QqqqqQqqqqQQDDEKDll
.......QQ..QqqqQQqqqqqQQDDDDll
.......Q...QqqQ.QqqqqqqQQDDDll
...........QqQ..QqqqQqqqQKDDll
...........QQ...QqqQQqqqQKDDlC
...........Q....QqQ.QqqQKDDDll
................QQ..QqQKDDDDll
................Q...QQKDDDDDlC
....................QKDDEDDDll
.....................KDDEEDDll
.....................KDDEDDDlC
.....................KDDDDDDll
.....................KDDDDDDll
....................KDDDDDDDlC
...................KDDEDDDDDll
...................KDEEDDDKKKK
...................KDEDDDK....
...................KDDDDK.....
...................KDDDK......
...................KDDDK......
..................KDDDDK......
.................KDCDCDK......
.................C.C.C........
'''


def dragon(half, ty):
    g = mirror(half)
    for dy, r in enumerate(rows_of(v1.TAIL)):                 # one tail from behind his leg, ending in a bolt
        for dx, c in enumerate(r):
            if c != '.' and g[ty + dy][42 + dx] == '.': g[ty + dy][42 + dx] = c
    return finish(g)


S = {'a  THE FIRST ONE': ('for comparison', v1.vharox()),
     'b  HEAVY': ('broad and thick: bull horns, arched wings, clawed arms', dragon(HEAVY, 33)),
     'c  SLENDER': ('small head on a long neck, swept horns, long legs', dragon(SLENDER, 30))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox7.png', S, 'VHAROX: normal dragons, different builds', 'vharox7-parts.json', Z=5, per=3, CW=340, RH=300)
