# MINION REDRAW (style C), creature 9: the SHIELD TOTEM (greater minion: an object, never moves or attacks, takes
# a set number of hits). Pixel by pixel, left half mirrored, then one shadow block on the right. One part: body.
# python3 minions9.py <out.png>
import sys
from pilot import part, outline
from slime import crop
from twins import mirror
from bosses1 import big_sheet

DOWN = dict(s='d', t='u', b='B', B='N', l='s')


def totem(half, frm):
    g = [[(DOWN.get(c, c) if x >= frm else c) for x, c in enumerate(r)] for r in mirror(half)]
    return dict(body=part(crop(outline(g, coloured=True)), bottom=0))


A = '''
...ssss
..sssss
..sssss
...dsss
..lllll
.lbbbbb
lbbbbbb
lbbbbww
lbbbbww
lbbbbbb
.lbbbbb
..lllll
...dsss
...ssss
...ssss
..sssss
.ssssss
.ssssss
'''
B = '''
t......
tt.tttt
.tttttt
.ttUUUt
.ttbbtt
.tttttt
..ttttt
.llllll
.lsssss
.lssbbb
.lssbbb
.lsssss
..lssss
...lsss
....lss
...uttt
..utttt
..utttt
'''
C = '''
......b
.....bb
.....bw
.....bb
......b
.....oo
......u
.oooooo
R.lllll
R.lBBBB
R.lBBoo
..lBBoo
..lBBBB
...lBBB
....lll
......u
......u
....sss
...ssss
'''

S = {'A  stone pillar': ('stone post, round blue shield, glowing centre', totem(A, 10)),
     'B  carved guardian': ('wooden horned head, glowing eyes, holds a shield', totem(B, 10)),
     'C  standard': ('pole with a crystal on top, shield and ribbons', totem(C, 10))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions9.png', S, 'MINION 9: SHIELD TOTEM (pick a letter)', 'minions9-parts.json', Z=10, per=3, CW=270, RH=320)
