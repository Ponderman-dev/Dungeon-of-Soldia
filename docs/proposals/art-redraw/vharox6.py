# VHAROX, round 6 (user: 'the first one is better; stick to how a general dragon looks'): the first front-view
# dragon kept as it is, with small hand-drawn changes only: a fiercer head (heavy brow, long fangs, open mouth),
# a frilled head, and darker storm colours. python3 vharox6.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import vharox as v1

FIERCE = ['...C........', '...CC.......', '....CC......', '....cCC..KKK', '.....cCCKDDD', '......KKDEEE', '.....KDDEEHH', '.....KKDDDDD',
          '.....KDKKKDD', '.....KDDeeKK', 'H....KDDDDDD', 'EH....KDDDDD', 'DEH...KDDNDK', 'QDDEH..KDDDD', 'QQQDDE.KwDDw', 'QQQQQDDKwMMw', 'QQQQQQDDKKKK']
FRILL = {5: '...K..KKDEEE', 6: '..KQQKDDEEHH', 7: '.KQqQKDDDDDD', 8: '..KQQKDKKDDD', 9: '...KQKDeeKDD', 10: 'H...KKDDKKDD'}
DARK = dict(D='K', K='N', E='D', H='E')


def dragon(head=None, frill=False, dark=False):
    rows = rows_of(v1.VHAROX)
    if head:
        for i, h in enumerate(head): rows[i] = rows[i][:18] + h
    if frill:
        for k, v in FRILL.items(): rows[k] = rows[k][:18] + v[:5] + rows[k][23:]
    col = DARK if dark else {}
    g = [[col.get(c, c) for c in r] for r in mirror('\n'.join(rows))]
    for dy, r in enumerate(rows_of(v1.TAIL)):
        for dx, c in enumerate(r):
            if c != '.' and g[30 + dy][42 + dx] == '.': g[30 + dy][42 + dx] = c if c in 'eo' else col.get(c, c)
    for x, y in ((3, 1), (3, 2)): g[y][x] = 'e'; g[y][59 - x] = 'e'
    return finish(g)


S = {'a  THE FIRST ONE': ('unchanged', dragon()),
     'b  FIERCE HEAD': ('heavy brow, long fangs, open mouth', dragon(FIERCE)),
     'c  FRILLED': ('fierce head + frills beside it', dragon(FIERCE, frill=True)),
     'd  DARK STORM': ('fierce head, darker blue', dragon(FIERCE, dark=True)),
     'e  DARK + FRILLED': ('c in the darker blue', dragon(FIERCE, True, True))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vharox6.png', S, 'VHAROX: the first dragon, small changes', 'vharox6-parts.json', Z=5, per=3, CW=340, RH=290)
