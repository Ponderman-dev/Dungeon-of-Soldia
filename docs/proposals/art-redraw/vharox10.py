# VHAROX, round 10 (user: 'a [arched wings]; the head is too square'): the head is reshaped into a dragon wedge:
# a narrow crown, widest at the brow where the horns sit, then tapering to a narrower snout. python3 vharox10.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1
from vharox7 import HEAVY
from vharox9 import HAND

HEAD = {5: '......KKK', 6: '....KKDEE', 7: '...KDDEEH', 8: '.KDDDDEEE', 9: 'KNNDDDDDD', 10: 'KDDNNNDDD', 11: 'KDDDeeeNN', 12: 'QKDDDDeeD',
        13: 'QQKDDDDDE', 14: 'QQKDDDDEE', 15: 'QQQKDDDDE', 16: 'QQQKDNNDD', 17: 'QQQKDDDDD', 18: 'QQQKwNwNw', 19: 'qqQKNNNNN'}      # cols 21-29


def vharox():
    rows = rows_of(HEAVY)
    for k, v in HEAD.items(): rows[k] = rows[k][:21] + v
    for k, v in HAND.items(): rows[k] = rows[k][:12] + v + rows[k][12 + len(v):]
    g = mirror('\n'.join(rows)); w = len(g[0])
    for dy, r in enumerate(rows_of(v1.TAIL)):
        for dx, c in enumerate(r):
            x = w // 2 + 12 + dx
            if c != '.' and g[33 + dy][x] == '.': g[33 + dy][x] = c
    return finish(g)


S = {'VHAROX the Storm Wyrm': ('heavy dragon, arched wings, wedge head', vharox())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox10.png', S, 'VHAROX: head reshaped', 'vharox10-parts.json', Z=7, per=1, CW=520, RH=400)
