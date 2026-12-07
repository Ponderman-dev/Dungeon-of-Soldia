# VHAROX, round 3 (user: 'different style dragon'): a SIDE-VIEW dragon, drawn pixel by pixel, facing the heroes
# (left): long jaws with teeth, swept-back horns, an S neck with a pale plated throat, one big wing raised behind
# him, heavy body, clawed legs, a tail ending in a lightning bolt. python3 vharox3.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish
import vharox as v1   # colours

W, H = 56, 44
WING = {2: (32, 'KDEH'), 3: (32, 'KDEQQ'), 4: (32, 'KDEqqQQ'), 5: (31, 'KDEQqqqqQQ'), 6: (31, 'KDEqQqqqqqQQ'), 7: (31, 'KDEqqQqqqqqqQQ'),
        8: (30, 'KDEqqqQQqqqqqqqQQ'), 9: (30, 'KDEqqqqQqQqqqqqqqQQ'), 10: (30, 'KDEqqqqQqqQQqqqqqqqQe'), 11: (29, 'KDEqqqqqQqqqqQQqqqqqQ'),
        12: (29, 'KDEqqqqqQqqqqqqQQqqQ'), 13: (29, 'KDEqqqqqqQqqqqqqqQQ'), 14: (28, 'KDEqqqqqqqQqqqqqqqqQe'), 15: (28, 'KDEqqqqqqqQqqqqqqqqqQ'),
        16: (28, 'KDEqqqqqqqqQqqqqqqqQ'), 17: (27, 'KDEqqqqqqqqqQqqqqqqQ'), 18: (27, 'KDEqqqqqqqqqQqqqqqe'), 19: (27, 'KDEqqqqqqqqqqQqqqQ'),
        20: (27, 'KDDqqqqqqqqqqQqqQ'), 21: (26, 'KDDDqqqqqqqqqQqQ'), 22: (30, 'qqqqqqqqQQ')}
BODY = {
    3: [(15, 'C')], 4: [(14, 'CC')], 5: [(12, 'cCC')], 6: [(5, 'KKKKKK'), (11, 'cC')],
    7: [(3, 'KKDDDEEEDDK')], 8: [(2, 'KDDDDDeeKDDDK')], 9: [(1, 'KDDDDDDDKKDDDDK')], 10: [(1, 'KDDNDDDDDDDDDDDK')],
    11: [(1, 'KwDwDwDwDDDDDDDDK')], 12: [(2, 'KKKKKKKKKDDDDDDDK')], 13: [(4, 'KwKwKwllDDDDDDDK')], 14: [(5, 'KllllllKDDDDDDK')],
    15: [(6, 'KKKKKKK'), (13, 'lDDDDDDK')], 16: [(13, 'KllDDDDDDK')], 17: [(14, 'KllDDDDDDK')], 18: [(14, 'KlllDDDDDDK')],
    19: [(15, 'KlllDDDDDDDK')], 20: [(15, 'KllllDDDDDDDK')], 21: [(16, 'KllllDDDDDDDDK')], 22: [(16, 'KlllllDDDDDDDDDDDDDDK')],
    23: [(17, 'KlllllDDDEDDDDDDDDDDDK')], 24: [(17, 'KllllllDDEEDDDDDDDDDDDK')], 25: [(18, 'KlllllDDDEDDDDDDDDDDDDDK')],
    26: [(18, 'KllllllDDDDDDDDDDDDDDDDDDK')], 27: [(19, 'KllllllDDDDDDDDDDDDDDDDDDDDK')], 28: [(20, 'KllllllDDDDDDDDDDDDDK'), (41, 'KDDDDDK')],
    29: [(20, 'KlllllKDDDDDDKDDDDDDDK'), (43, 'KDDDDK')], 30: [(21, 'KDDDDK'), (30, 'KDDDDDDDK'), (44, 'KDDDDK')],
    31: [(21, 'KDDDDK'), (30, 'KDDEDDDDK'), (45, 'KDDDK')], 32: [(21, 'KDDDK'), (31, 'KDDDDDDK'), (46, 'KDDDK')],
    33: [(20, 'KDDDK'), (32, 'KDDDDDK'), (47, 'KDDK')], 34: [(20, 'KDDDK'), (33, 'KDDDDK'), (48, 'KDK')],
    35: [(20, 'KDDDK'), (33, 'KDDDK'), (48, 'KDK')], 36: [(20, 'KDDDK'), (33, 'KDDDK'), (49, 'KK')],
    37: [(19, 'KDDDDK'), (32, 'KDDDDK'), (51, 'ee')], 38: [(18, 'KDDDDDK'), (31, 'KDDDDDK'), (50, 'eeo')],
    39: [(17, 'KCDCDCDK'), (30, 'KCDCDCDK'), (49, 'ee')], 40: [(17, 'C.C.C'), (30, 'C.C.C'), (50, 'ee')], 41: [(51, 'e')],
}


def side():
    g = [['.'] * W for _ in range(H)]
    for y, (x, s) in WING.items():
        for i, c in enumerate(s): g[y][x + i] = c
    for y, segs in BODY.items():
        for x, s in segs:
            for i, c in enumerate(s):
                if c != '.': g[y][x + i] = c
    return finish(g)


S = {'a  FRONT VIEW': ('the dragon from before', v1.vharox()),
     'b  SIDE VIEW': ('faces the heroes: long jaws, S neck, one raised wing', side())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox3.png', S, 'VHAROX: a different style of dragon', 'vharox3-parts.json', Z=6, per=2, CW=420, RH=330)
