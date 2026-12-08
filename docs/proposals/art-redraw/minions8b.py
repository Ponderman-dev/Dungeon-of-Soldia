# MINION REDRAW, PHOENIX round 2 (round 1, a side view with a wing on the back, 'looks like a flying snail').
# New idea: seen from the FRONT with both wings spread, the head turned to the side, a flame tail below. Bigger.
# Wings / body / tail = left half mirrored; the head (profile, facing right) is laid on after.
# One picture for now; the wings get cut into their own parts (to flap) when it is applied.
# python3 minions8b.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import rows_of, mirror
from bosses1 import big_sheet

HEAD = '''
.rr....
.ooo...
ookoOO.
oooo...
.ooo...
.oo....
'''


def bird(half, hx):
    g = mirror(half)
    for dy, r in enumerate(rows_of(HEAD)):
        for dx, c in enumerate(r):
            if c != '.': g[dy][hx + dx] = c
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


A = '''
............
............
.r..........
rrr.........
rRrr........
rRRrr.......
rRRRrr....oo
rRRRRrr..ooo
.RRRRRrroooo
.RRRRRRooooe
..RRRRRoooee
..R.RRRoooee
....R.Roooee
......Rooooe
.......ooooo
.......Rrooo
......RRr.rR
.....RRr..rR
....eer...re
'''
B = '''
............
............
............
............
...rrr....oo
..rRRRrr.ooo
.rRRRRRRoooo
rRRRRRRRoooe
rRRRRRRRooee
rRRR.RRRooee
rRR..RR.ooee
rR...R..oooe
r........ooo
.........Rro
........RRrr
........Rr.r
.......ee..e
'''
C = '''
.............
.............
.............
.............
...........oo
rrrrrrrr..ooo
rRRRRRRRrrooo
.rRRRRRRRoooe
..rRRRRRRooee
...RR.RR.ooee
.........oooe
..........ooo
..........Rro
..........RRr
...........Rr
...........Rr
...........ee
'''

S = {'A  wings up': ('wings raised high, three tail plumes', bird(A, 9)),
     'B  wings down': ('wings curved down around the body', bird(B, 9)),
     'C  glider': ('wings straight out, one long tail', bird(C, 10))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions8b.png', S, 'PHOENIX round 2: from the front, wings spread', 'minions8b-parts.json', Z=8, per=3, CW=270, RH=280)
