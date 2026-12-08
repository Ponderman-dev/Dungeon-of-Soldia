# MINION REDRAW, GARGOYLE round 2: option C (the brute) with more detail: darker wings behind the shoulders, horns,
# a brow ridge over the eyes, a chest groove and a belly band. 3 versions of that. One part: body.
# python3 minions2b.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import mirror
from bosses1 import big_sheet


def stone(half, frm, extra=(), pad=0):
    g = mirror(half, pad=pad); w = len(g[0])
    for r in g:
        for x in range(w):
            if r[x] == 's' and x >= frm + pad: r[x] = 'd'                        # the shadow block
            elif r[x] == 's' and x < w // 2 - 2 and r[x - 1] in '.d' and (x == 0 or r[x - 1] == '.' or r[x - 2] in '.d'): r[x] = 'l'   # the light edge
    for x, y, c in extra: g[y][x + pad] = c
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


C1 = '''
..d..l...
.dd..s...
.ddd.ssss
.dddsssss
.dddspppp
..ddssRRs
..dd.ssss
..d..swsw
.sss..sss
sssssssss
ssssssssd
sss.ssssd
sss.spppp
sss.sssss
.ww.sss..
....sss..
....sss..
...ssss..
...www...
'''
C3 = '''
..d.ll...
.dd.l....
.dddlssss
.dddsssss
.dddspppp
..ddssRRs
..dd.ssss
..d..swsw
.sss..sss
sssssssss
ssssssssd
sss.ssssd
sss.spppp
sss.sssss
.ww.sss..
....sss..
....sss..
...ssss..
...www...
'''
CRACK = [(4, 9, 'p'), (5, 10, 'p'), (5, 11, 'p'), (1, 8, 'g'), (2, 8, 'g'), (3, 8, 'g'), (1, 9, 'g'), (2, 9, 'g')]
TAIL = [(15, 15, 'd'), (16, 15, 'd'), (17, 14, 'd'), (17, 13, 'd'), (18, 12, 'd'), (17, 12, 'd'), (19, 12, 'd'), (18, 11, 'd')]

S = {'C1  carved': ('wings, horns, brow ridge, belly band', stone(C1, 11)),
     'C2  old stone': ('C1 + a crack and moss on the shoulder', stone(C1, 11, CRACK)),
     'C3  horned': ('bigger curved horns + a tail', stone(C3, 11, TAIL, pad=3))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions2b.png', S, 'GARGOYLE round 2: C with more detail', 'minions2b-parts.json', Z=10, per=3, CW=270, RH=300)
