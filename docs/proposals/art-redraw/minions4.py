# MINION REDRAW (style C), creature 4: the WISP (weak minion, flies, electric). Pixel by pixel. Blue glow, white
# core, yellow for the lightning. One part: body.
# python3 minions4.py <out.png>
import sys
from pilot import part, outline
from twins import rows_of
from bosses1 import big_sheet


def wisp(t): return dict(body=part(outline([list(r) for r in rows_of(t)], coloured=True), bottom=0))


A = '''
...b....
..bb....
..bbb...
.bbwbb..
.bwwwb..
bbwwwbb.
bbwwwbb.
.bbwbb..
..bbb...
'''
B = '''
..bbbb..
.bbbbbb.
bbwwwwbb
bbwwwwbb
bbwwwwbb
.bbbbbb.
..bbbb..
...ee...
..ee....
...ee...
....ee..
...ee...
'''
C = '''
.....bbbb.
....bbbbbb
...bbbwbwb
..bbbbwbwb
.bbbbbbbb.
bbb..bbb..
bb........
'''

S = {'A  flame': ('a small blue flame, white heart', wisp(A)),
     'B  storm orb': ('round orb, one lightning tail', wisp(B)),
     'C  spirit': ('little ghost with white eyes and a tail', wisp(C))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions4.png', S, 'MINION 4: WISP (pick a letter)', 'minions4-parts.json', Z=12, per=3, CW=270, RH=260)
