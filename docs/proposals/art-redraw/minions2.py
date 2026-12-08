# MINION REDRAW (style C), creature 2: the GARGOYLE (greater minion: stone tank that taunts). Pixel by pixel, left half
# mirrored, then one shadow block on the right + one light edge on the left. One part: body.
# python3 minions2.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import mirror
from bosses1 import big_sheet


def stone(half, frm):
    g = mirror(half); w = len(g[0])
    for r in g:
        for x in range(w):
            if r[x] == 's' and x >= frm: r[x] = 'd'                              # the shadow block
            elif r[x] == 's' and x < w // 2 - 2 and (x == 0 or r[x - 1] == '.'): r[x] = 'l'   # the light edge
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


A = '''
.s....d..
.ss...dd.
.sss..sss
.sss.ssss
.dssdsRRs
.dssdssss
..dsdsswd
..ds.ssss
...ssssss
..sssssss
.sss.ssss
.ss.sssss
.ss.sssdd
sss.ssss.
.ww.sss..
...ssss..
...www...
'''
B = '''
.......d..
.......ds.
s......sss
ss.....sss
sss....sRs
ssss...sss
sssss..sws
.ssssssss.
.sdsdsssss
..d.dsssss
....ssssss
....ss.sss
....ww.sss
.......ss.
......sss.
......ss..
.....www..
'''
C = '''
..d.....
..dd.sss
..dsssss
...sssss
...sRRss
...sssss
....swsw
.sss.sss
ssssssss
ssssssss
sss.ssss
sss.ssss
sss.ssss
.ww.sss.
....sss.
....sss.
...ssss.
...www..
'''

S = {'A  perched': ('crouching, wings folded up behind', stone(A, 13)),
     'B  wings spread': ('standing, wide bat wings', stone(B, 14)),
     'C  brute': ('big shoulders and fists, small wings', stone(C, 11))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions2.png', S, 'MINION 2: GARGOYLE (pick a letter)', 'minions2-parts.json', Z=10, per=3, CW=270, RH=300)
