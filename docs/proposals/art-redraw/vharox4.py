# VHAROX, round 4 (user: 'a different DESIGN of the dragon'): two new dragons, drawn pixel by pixel.
# a = THUNDER TYRANT: a heavy dusk-grey dragon wrapped in his own wings like a cloak, a crown of horns, a maw and
#     veins that glow with lightning.  b = STORM HYDRA: three heads on three necks, small wings, bolt tail.
# python3 vharox4.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1   # colours (blues, dusky q / Q / j)

TYRANT = '''
..............C...........
......j.......Cc...C......
.....jqj......CC...Cc.....
....jqqQj.....cCC..CC..C..
....jqQQqj.....CCc.cC..Cc.
...jqqQQQqj.....CCqqqqqCCq
...jqQQQQQqj....qqjjjjqqqq
...jqQQQQQQqj..qqjjqqqqqqq
..jqqQQQQQQQqjqqqqqqqqqqqq
..jqQQQQQQQQQqqqQQQQqqqqqq
..jqQQQQQQQQQqqQeeeQQqqqqq
..jqQQQQQQQQQQqqQQeeQqqqqQ
.jqqQQQQQQQQQQqqqqQQqqqqQQ
.jqQQQQQQQQQQQQqqqqqqqqqqq
.jqQQQQQQQQQQQQqqqqqqQqqQq
.jqQQQQQQQQQQQQQqqqqqqqqqq
.jqQQQQQQQQQQQQQqwqwqwqwqw
.jqQQQQQQQQQQQQQQeoeoeoeoe
.jqQQQQQQQQQQQQQqwqwqwqwqw
jqqQQQQQQQQQQQQQQqqqqqqqqq
jqQQQQQQQQQQQQQqqQQQQQQQQQ
jqQQQQQQQQQQQqqqqqqqqeqqqq
jqQQQQQQQQQQqqjqqqqqeqqqqe
jqQQQQQQQQQqqjjqqqqeqqqqeq
jqQQQQQQQQQqqjqqqqqqeqqeqq
jqQQQQQQQQQqqqqQqqqqqeeqqq
jqQQQQQQQQQqqqqQqqqqqqeqqq
jqQQQQQQQQQqqqqQqqqqqeqqqe
jqQQQQQQQQQqqqqQqqqqqqqqeq
jqQQQQQQQQQQqqqQqqqqqqqqqe
jqQQQQQQQQQQqqqQQqqqqqqqqq
jqQQQQQQQQQQqqqqQqqqqqqqqq
.jqQQQQQQQQQqjqqQQqqqqqqqq
.jqQQQQQQQQQqqqqqQqqqqqqqq
.jqQQQQQQQQQqqqqqQqqqqqqqq
.jqQQQQQQQQqqqqqqQQQQQQQQQ
..jqQQQQQQQqqqqqqQqqqqqqqQ
..jqQQQQQQQCqCqCqQjqqqqqqQ
...jqQQQQQQC.C.C.Qqqqqqqq.
...jqQQQQQ.......Qqqqqqqq.
....jqQQQ.......QQqqqqqqq.
.....jQQ.......QCqCqCqCq..
......Q........C.C.C.C....
'''

HYDRA_WING = {16: (3, 'H'), 17: (2, 'KEH'), 18: (2, 'KDEH'), 19: (1, 'KQDDEH'), 20: (1, 'KQQDDEHH'), 21: (0, 'KQqQQDDEEH'),
              22: (0, 'KQqqQQQDDEEH'), 23: (0, 'KQqqqQQQQDDEE'), 24: (0, 'KQqQqqQQQQDDD'), 25: (0, 'KQqQqqqQQQQQD'),
              26: (0, 'KQ.QqqQqQQQQ'), 27: (0, 'K..QqQ.QqQQQ'), 28: (3, 'QQ..QqQQ'), 29: (3, 'Q...QQ')}
HYDRA = {
    0: [(24, 'C')], 1: [(24, 'CC')], 2: [(6, 'C'), (25, 'CKK')], 3: [(5, 'CC'), (23, 'KKDDD')],
    4: [(4, 'KCKKKK'), (23, 'KDDEE')], 5: [(2, 'KKDDDDDDKK'), (23, 'KDDDD')], 6: [(1, 'KDDDeeDDDDDK'), (23, 'KDKKD')],
    7: [(0, 'KDDDDKKDDDDDDK'), (23, 'KDeeK')], 8: [(0, 'KDNDDDDDDDDDDK'), (23, 'KDDDD')], 9: [(0, 'KwDwDwDDDDDDDK'), (24, 'KDDD')],
    10: [(1, 'KKKKKKDDDDDDK'), (24, 'KDND')], 11: [(2, 'KwKwlDDDDDK'), (24, 'KwDw')], 12: [(3, 'KlllDDDDK'), (24, 'KKKK')],
    13: [(4, 'KKKlDDDDK'), (24, 'KDll')], 14: [(8, 'KlDDDDK'), (24, 'KDll')], 15: [(9, 'KlDDDDK'), (24, 'KDlC')],
    16: [(10, 'KlDDDDK'), (24, 'KDll')], 17: [(11, 'KlDDDDK'), (24, 'KDll')], 18: [(12, 'KlDDDDK'), (24, 'KDlC')],
    19: [(13, 'KlDDDDK'), (24, 'KDll')], 20: [(14, 'KlDDDDK'), (24, 'KDll')], 21: [(14, 'KllDDDDK'), (23, 'KDDlC')],
    22: [(15, 'KlDDDDDKKDDll')], 23: [(15, 'KlDDDDDDKDlll')], 24: [(14, 'KDDDDDDDDDDlll')], 25: [(13, 'KDDDEDDDDDDDlCl')],
    26: [(13, 'KDDEEDDDDDDDlll')], 27: [(12, 'KDDDEDDDDDDDDllC')], 28: [(12, 'KDDDDDDDDDDDDlll')], 29: [(12, 'KDDDDDDDDDDDDlCl')],
    30: [(12, 'KDDDDDDDDDDDDlll')], 31: [(12, 'KDDDDDDDDDDDDllC')], 32: [(13, 'KDDDDDDDDDDDlll')], 33: [(13, 'KDDDDDDKKDDDKll')],
    34: [(13, 'KDDDDDDK.KDDDKK')], 35: [(13, 'KDDDDDK...KKK')], 36: [(13, 'KDDDDDK')], 37: [(12, 'KDDDDDDK')],
    38: [(11, 'KCDCDCDDK')], 39: [(11, 'C.C.C')],
}


def hydra():
    half = [['.'] * 28 for _ in range(40)]
    for y, (x, s) in HYDRA_WING.items():
        for i, c in enumerate(s):
            if c != '.': half[y][x + i] = c
    for y, segs in HYDRA.items():
        for x, s in segs:
            for i, c in enumerate(s):
                if c != '.': half[y][x + i] = c
    g = mirror('\n'.join(''.join(r) for r in half), pad=6)
    for dy, r in enumerate(rows_of(v1.TAIL)):                 # the bolt tail, from behind his leg
        for dx, c in enumerate(r):
            if c != '.' and g[27 + dy][46 + dx] == '.': g[27 + dy][46 + dx] = c
    return finish(g)


S = {'a  THUNDER TYRANT': ('wrapped in his wings, horn crown, glowing maw and veins', finish(mirror(TYRANT))),
     'b  STORM HYDRA': ('three heads, small wings, bolt tail', hydra())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox4.png', S, 'VHAROX: two new dragons', 'vharox4-parts.json', Z=6, per=2, CW=440, RH=340)
