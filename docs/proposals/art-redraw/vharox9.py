# VHAROX, round 9 (user: 'his hand and head need a fix'): the heavy dragon with a redrawn HEAD (wedge skull, heavy
# slanted brow over slit eyes, a longer snout with nostrils, a jaw line under the teeth) and redrawn HANDS (a wrist
# and three long claws). Shown on all three wing versions. python3 vharox9.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1
from vharox7 import HEAVY
from vharox8 import RAISED, WIDE

HEAD = {5: '...KKKKK', 6: '.KKDDEEE', 7: 'KDDDEEHH', 8: 'KDDDDEEE', 9: 'KNNDDDDD', 10: 'KDDNNNDD', 11: 'KDDeeeNN', 12: 'KDDDDeeD',
        13: 'KDDDDDDE', 14: 'QKDDDDEE', 15: 'QKDDDDDE', 16: 'QQKDNNDD', 17: 'QKDDDDDD', 18: 'QQKwNwNw', 19: 'qQKNNNNN'}      # cols 22-29
HAND = {26: '...KKDDK', 27: '..KDDDDK', 28: '.KDDEDDK', 29: '.KDDDDKK', 30: 'KDDDDK.', 31: 'KKDDKK.', 32: 'CDCDCD.', 33: 'C.C.C..', 34: 'C.C.C'}   # from col 12


def fixed_rows():
    rows = rows_of(HEAVY)
    for k, v in HEAD.items(): rows[k] = rows[k][:22] + v
    for k, v in HAND.items(): rows[k] = rows[k][:12] + v + rows[k][12 + len(v):]
    return rows


def heavy(wing=None, up=0, wide=0, shoulder=False):
    rows = fixed_rows()
    right = ['.' * 13] * up + [r[17:] for r in rows]
    left = (wing if wing else [r[:17] for r in rows[:26]]) + ['.' * wide + r[:17] for r in rows[26:]]
    if shoulder:
        for k in (9, 10, 11): right[k] = right[k][:5].replace('Q', 'D') + right[k][5:]
    g = mirror('\n'.join(l + r for l, r in zip(left, right)))
    w = len(g[0])
    for dy, r in enumerate(rows_of(v1.TAIL)):
        for dx, c in enumerate(r):
            x = w // 2 + 12 + dx
            if c != '.' and g[33 + up + dy][x] == '.': g[33 + up + dy][x] = c
    return finish(g)


S = {'a  ARCHED WINGS': ('new head and hands', heavy()),
     'b  WINGS RAISED': ('new head and hands', heavy(RAISED, up=6)),
     'c  WINGS WIDE': ('new head and hands', heavy(WIDE, wide=8, shoulder=True))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox9.png', S, 'VHAROX: head and hands redrawn', 'vharox9-parts.json', Z=5, per=3, CW=420, RH=320)
