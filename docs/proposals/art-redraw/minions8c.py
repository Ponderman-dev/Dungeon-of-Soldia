# MINION REDRAW, PHOENIX round 3 (rounds 1 + 2 rejected; user: 'gimme several designs'). Five different drawings.
# Pixel by pixel. Red / orange feathers, gold body, pale belly. One picture each for now (wings cut out on apply).
# python3 minions8c.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import rows_of, mirror
from bosses1 import big_sheet
from minions8b import HEAD


def pic(t): return dict(body=part(crop(outline([list(r.ljust(W, '.')) for r in t.strip('\n').split('\n')], coloured=True)), bottom=0))


def front(half, hx):
    g = mirror(half)
    for dy, r in enumerate(rows_of(HEAD)):
        for dx, c in enumerate(r):
            if c != '.': g[dy][hx + dx] = c
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


W = 26
D = '''
....r
...rR....r
...rRR..rR....rr
..rRRR.rRR...roo
..rRRRrRRR...okoOO
..rRRRRRRR...ooo
...rRRRRRRr.ooo
...rRRRRRRRooo
....rRRRRRoooo
.....rRRRoooee
......rRooooee
.......oooooe
......roooo
.....rRroo
....rRr
...rRr
..rRr
..rRr
..rRRr
...eeRr
'''
E = '''
...........
...........
R..........
RR...R.....
RrR..RR....
RrrR.RrR..o
RrrrRRrR.oo
.RrrrrrRooo
.RrrrrrrOoe
..RrrrrrOee
...RRrrrOee
.....RRroee
.......Rooe
.......Rroo
......RRr.r
......Rr..r
.....ee...e
'''
F = '''
.........rR
........rRR....r
.......rRRR...rR
.......rRRR..rRR
......rRRRR.rRRR....rr
......rRRRRrRRR....roo
......rRRRRRRRR....okoOO
ee....roooooooooooooo
.eerrrooooooooooeeeoo
...rRRRRrooooeeeee
ee..rrRRRr.oooo
.eerrrRRr
....rrr
'''
G = '''
..........rr.r
.........roor
.........ookoOO
.........oooo
........oooo
.......ooooe
......RRRooee
.....RRRRRoee
....rRRRRRoee
....rRRRRRooe
...rrRRRRooo
...rRrRRooo
..rRRr.ooo
..rRr
.rRRr
.rRr
rRRr
rRr
eer
'''
H = '''
...r....r
...Rr...Rr...r
r..RR...RR..rR
Rr.RRr.rRR.rRR
RRrRRR.RRRrRR.rr
.RRRRRRRRRRRRroo
..RRRRRRRRRRRokoOO
...RRRRRRRRRoooo
....RRRRRRoooo
.....rRRooooee
......oooooee
.....rooooo
....rRr
...rRr
..eer
'''

S = {'D  rising': ('upright, two flame wings up, long curling tail', pic(D)),
     'E  wings of flame': ('from the front, wings like flames', front(E, 8)),
     'F  in flight': ('side view, both wings up, two tail streamers', pic(F)),
     'G  proud': ('standing tall, folded wing, long drooping tail', pic(G)),
     'H  fan': ('side view, a fan of five flame feathers', pic(H))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions8c.png', S, 'PHOENIX round 3: five designs', 'minions8c-parts.json', Z=8, per=3, CW=270, RH=280)
