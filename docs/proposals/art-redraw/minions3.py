# MINION REDRAW (style C), creature 3: the RAT (weak minion, tiny and fast). Side view facing right, pixel by pixel.
# Brown (the enemy rat is grey), pink tail / ears / nose, light back. One part: body.
# python3 minions3.py <out.png>
import sys
from pilot import part, outline
from twins import rows_of
from bosses1 import big_sheet   # (also loads the pink i / I)


def rat(t): return dict(body=part(outline([list(r) for r in rows_of(t)], coloured=True), bottom=0))


A = '''
....rr...
...tttt..
...ttktt.
...tttttr
..ttttt..
..tttttt.
.ttttt...
.ttttt...
rtttttt..
.rrtt.tt.
'''
B = '''
..........rr..
....tttttttrt.
r..tttttttttkt
r.tttttttttttr
.rruuuuuuuuuu.
...tt.....tt..
'''
C = '''
......rrr..
.....rrrtt.
..ttttrttkt
.tttttttttr
rttttttttt.
rtttttttt..
.ruuuuuuu..
...tt..tt..
'''

S = {'A  standing up': ('on its hind legs, paws up', rat(A)),
     'B  runner': ('long and low, long tail', rat(B)),
     'C  round': ('fat body, one big ear', rat(C))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions3.png', S, 'MINION 3: RAT (pick a letter)', 'minions3-parts.json', Z=12, per=3, CW=270, RH=260)
