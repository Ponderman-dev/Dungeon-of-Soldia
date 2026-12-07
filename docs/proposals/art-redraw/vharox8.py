# VHAROX, round 8 (user: 'b is better, but I want variations of b'): the HEAVY dragon with the same body and head and
# newly drawn wings: raised high above his head, or spread wide and flat. python3 vharox8.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1
from vharox7 import HEAVY

RAISED = rows_of('''
..........H......
.........HEK.....
.........HEDK....
........HEDQK....
........EDQQK....
.......HEDQqQK...
.......EDQQqQK...
......HEDQqqQQK..
......EDKQqqqQK..
.....HEDKQqqqQQK.
.....EDKQQqqqqQK.
....HEDKQqqqqqQK.
....EDKQQqqqqqQQK
...HEDKQqqQqqqqQQ
...EDKQQqqQqqqqqQ
...EDKQqqqQqqqqqQ
..EDKQQqqqQqqqqqq
..EDKQqqqQQqqqqqq
..EDKQqqqQqqqqqqQ
..EDKQqqqQqqqqqqQ
.EDKQQqqqQqqqqqqQ
.EDKQqqqQQqqqqqQQ
.EDKQqqqQqqqqqqQq
.EKQQqqqQqqqqqqQq
.EKQqqQqQ.QqqqQQq
.KQQqQ.Q..QqqqQ.Q
.KQqQ.....QqqQ..Q
.KQQ......QqQ...Q
.KQ.......QQ....Q
.K........Q.....Q
................Q
................Q
''')
WIDE = rows_of('''
.........................
.........................
.........................
.........................
.........................
..HH.....................
.HEEHHH..................
HEDDEEEHHH...............
KDDDDDDEEEHHH............
KQQDDDDDDDEEEHHH.........
KQqQQQDDDDDDDEEEHHH......
.KQqqqQQQDDDDDDDEEEHHH...
.KQqqqqqQQQQDDDDDDDEEEHHH
.KQqqqqqqqqQQQQDDDDDDDEEE
..KQqqqQqqqqqqQQQQDDDDDDD
..KQqqqQqqqqqqqqqQQQQDDDD
..KQqqQQqqqqqqQqqqqqQQQQQ
...KQqQqqqqqqqQqqqqqqqqqQ
...KQQ.QqqqqqQQqqqqqqQqqq
...KQ..QqqqqqQqqqqqqqQqqq
....K..QqqqqQQqqqqqqQQqqq
.......QqqqQ.QqqqqqqQqqqq
.......QqqQ..QqqqqqQQqqqq
.......QQ....QqqqqQ.Qqqqq
.......Q.....QqqqQ..QqqqQ
.............QQQ....QqqQ.
''')


def heavy(wing=None, up=0, wide=0, shoulder=False):
    rows = rows_of(HEAVY)
    right = ['.' * 13] * up + [r[17:] for r in rows]
    left = (wing if wing else [r[:17] for r in rows[:26]]) + ['.' * wide + r[:17] for r in rows[26:]]
    if shoulder:
        for k in (9, 10, 11): right[k] = right[k].replace('Q', 'D')
    g = mirror('\n'.join(l + r for l, r in zip(left, right)))
    w = len(g[0])
    for dy, r in enumerate(rows_of(v1.TAIL)):
        for dx, c in enumerate(r):
            x = w // 2 + 12 + dx
            if c != '.' and g[33 + up + dy][x] == '.': g[33 + up + dy][x] = c
    return finish(g)


S = {'a  AS BEFORE': ('arched wings', heavy()),
     'b  WINGS RAISED': ('wings lifted high above his head', heavy(RAISED, up=6)),
     'c  WINGS WIDE': ('wings spread wide and flat', heavy(WIDE, wide=8, shoulder=True))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox8.png', S, 'VHAROX the heavy dragon: wing variations', 'vharox8-parts.json', Z=5, per=3, CW=420, RH=320)
