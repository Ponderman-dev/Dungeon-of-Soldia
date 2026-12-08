# MINION REDRAW, SHIELD TOTEM round 2: C (the standard) is picked; user: 'make variation on flag'. Same pole, crystal
# and shield, four different flags. One part: body.
# python3 minions9b.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import mirror
from bosses1 import big_sheet

DOWN = dict(s='d', t='u', b='B', B='N', l='s', R='M', v='V')
TOP = '''
......b
.....bb
.....bw
.....bb
......b
.....oo
'''


def totem(half, extra=(), pad=0):
    g = mirror(TOP + half.strip('\n'), pad=pad); frm = 10 + pad
    for x, y, c in extra: g[y][x + pad] = c
    g = [[(DOWN.get(c, c) if x >= frm else c) for x, c in enumerate(r)] for r in g]
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


BANNER = '''
......u
ooooooo
RRlllll
RRlBBBB
RRlBBoo
RRlBBoo
RRlBBBB
RRRlBBB
RRRRlll
RRRRRRu
RRR...u
RR....u
......u
....sss
...ssss
'''
PENNANT = '''
......u
......u
......u
......u
......u
.oooooo
..lllll
..lBBBB
..lBBoo
..lBBoo
..lBBBB
...lBBB
....lll
......u
......u
....sss
...ssss
'''
FLAG = [(x, 6, 'R') for x in range(-3, 6)] + [(x, 7, 'R') for x in range(-4, 6)] + [(x, 8, 'R') for x in range(-2, 6)] + [(x, 9, 'R') for x in range(1, 6)]
RIBBONS = '''
......u
.oooooo
R.lllll
R.lBBBB
R.lBBoo
R.lBBoo
R.lBBBB
R..lBBB
R...lll
R.....u
o.....u
....sss
...ssss
'''

S = {'C1  war banner': ('red banner behind the shield, forked end', totem(BANNER)),
     'C2  pennant': ('taller pole, a red flag flying from the top', totem(PENNANT, FLAG, pad=4)),
     'C3  long ribbons': ('two long red ribbons with gold tips', totem(RIBBONS)),
     'C4  purple banner': ('like C1, in purple', totem(BANNER.replace('R', 'v')))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions9b.png', S, 'SHIELD TOTEM C: four flags', 'minions9b-parts.json', Z=9, per=4, CW=250, RH=320)
