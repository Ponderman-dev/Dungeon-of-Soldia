# MINION REDRAW, PHOENIX round 4 (user: the designs so far look 'like a totem or a small bird, see how the current
# phoenix is'). So: the CURRENT phoenix kept (side view in flight, yellow head, orange body, red tail, yellow wing
# above the back), only redrawn in style C. Parts as in the game: body + wingL.
# python3 minions8d.py <out.png>
import sys
from pilot import part, outline
from bosses1 import big_sheet


def grid(t):
    rows = t.strip('\n').split('\n'); w = max(len(r) for r in rows)
    return outline([list(r.ljust(w, '.')) for r in rows], coloured=True)


def bird(body, wing, cx, cy):
    b = grid(body); w = grid(wing)
    return dict(body=part(b, bottom=0), wingL=part(w, left=-len(b[0]) / 2 + cx, top=-len(b) + cy, anchor=[len(w[0]) - 1.5, len(w) - 1.5]))


I = '''
............oo
...........oooo
..........ooookee
....rrrrrrrooo
..rrrrrrrrrrr
RRRrrrrrrrrrr
..RRRrrrrrr
RRR
'''
I_WING = '''
r
rr....e
.rroo.ee
..rooooo
...oooo
'''
J = '''
...............r
...............roo
..............ooooo
.............oooookee
ee.....rrrrrrrooo
.eeRRrrrrrrrrrrr
...RRRRrrrrrreee
eeRRRRRrrrreee
..eeRRR
eeeRR
'''
J_WING = '''
r
rr...r
rrr..rr
.rrr.rro
.rrrrrroo
..rrroooo
...roooooo
....ooooo
'''
K = '''
..............r
.............rr.oo
............rroooo
.ee..........oooookee
eeRR...rrrrrrrooo
eRRRRrrrrrrrrrrr
eRRRRRRrrrrrreee
.eRRRRRrrrreee
..eeRRR
'''

S = {'I  as it is now': ('the same bird, same size, cleaned up', bird(I, I_WING, 0, -3)),
     'J  bigger': ('bigger wing, small crest, three tail flames', bird(J, J_WING, 1, -5)),
     'K  flame tail': ('like J, crest streaming back, one big flame tail', bird(K, J_WING, 1, -5))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions8d.png', S, 'PHOENIX round 4: the current phoenix, redrawn', 'minions8d-parts.json', Z=9, per=3, CW=270, RH=260)
