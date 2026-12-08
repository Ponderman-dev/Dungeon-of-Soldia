# MINION REDRAW (style C), creature 5: the IMP (weak minion, fire, sets enemies burning). Pixel by pixel, left half
# mirrored; tail laid on after. Red (the enemy blink imp is pink), yellow eyes. Parts: body + weapon (trident).
# python3 minions5.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import rows_of, mirror
from bosses1 import big_sheet

FORK = '''
o.o
o.o
ooo
.u.
.u.
.u.
.u.
.u.
.u.
'''


def imp(half, hand, tail=(), pad=0):
    g = mirror(half, pad=pad)
    for x, y, c in tail: g[y][x + pad] = c
    w = outline([list(r) for r in rows_of(FORK)], coloured=True)
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0),
                weapon=part(w, left=hand[0], top=hand[1] - len(w), anchor=[len(w[0]) / 2, len(w) - 3]))


A = '''
...R....
...RR...
....RRRR
...RRRRR
...RReeR
...RRRRR
....RRww
v...RRRR
vv..RRRR
vvvRRRRR
vv.R.RRR
v....RRR
.....RR.
.....RR.
....RRR.
'''
B = '''
.....
.....
..o..
.oo.o
.ooeo
.oeee
RRRRR
RRRRR
ReeRR
RRRRR
.RRww
..RRR
.RRRR
R.RRR
R.RRR
..RR.
..RR.
.RRR.
'''
C = '''
R......
RR..R..
RRR.RRR
.RRRRRR
..RReeR
..RRRRR
...RwRw
....RRR
..RRRRR
.RRRrrr
.R.Rrrr
.R.Rrrr
...RRRR
...RR..
..RRR..
'''
TAIL_A = [(11, 12, 'R'), (12, 12, 'R'), (13, 11, 'R'), (13, 10, 'R'), (14, 9, 'R'), (13, 9, 'R'), (14, 8, 'R')]
TAIL_C = [(1, 12, 'R'), (0, 12, 'R'), (-1, 11, 'R'), (-1, 10, 'R'), (-2, 9, 'R'), (-1, 9, 'R'), (-2, 8, 'R')]
LICK = [(4, 0, 'o'), (4, 1, 'o'), (5, 1, 'o'), (4, 2, 'o'), (5, 2, 'e'), (6, 3, 'e')]

S = {'A  little devil': ('horns, purple bat wings', imp(A, (8, -3))),
     'B  flame head': ('a fire for hair, no wings', imp(B, (5, -3), LICK)),
     'C  big ears': ('long ears, pale belly, tail', imp(C, (7, -3), TAIL_C, pad=2))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions5.png', S, 'MINION 5: IMP (pick a letter)', 'minions5-parts.json', Z=10, per=3, CW=270, RH=300)
