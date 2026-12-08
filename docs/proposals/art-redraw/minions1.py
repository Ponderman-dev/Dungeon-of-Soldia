# MINION REDRAW (style C), creature 1: the SKELETON (necromancer's weak minion). Drawn pixel by pixel, left half
# mirrored, then one shadow block on the right. Parts keep the game's names: body + weapon.
# python3 minions1.py <out.png>
import sys
import pilot
from pilot import part, outline, PAL
from slime import crop
from twins import rows_of, mirror
from bosses1 import big_sheet

GREY = '0x%06x' % PAL['d']; BROWN = '0x%06x' % PAL['u']


def shade(g, frm):
    # one solid shadow block: bone right of column `frm` drops one tone
    return [[('c' if c == 'C' and x >= frm else c) for x, c in enumerate(r)] for r in g]


def grey(p):
    # bone gets the same grey outline as the enemy skeleton (not brown)
    p['art']['palette'] = [GREY if c == BROWN else c for c in p['art']['palette']]; return p


def skeleton(half, frm, wpn, hand):
    g = shade(mirror(half), frm)
    body = grey(part(crop(outline(g, coloured=True)), bottom=0))
    w = outline([list(r) for r in rows_of(wpn)], coloured=True)
    weapon = grey(part(w, left=hand[0], top=hand[1] - len(w), anchor=[len(w[0]) / 2, len(w) - 2]))
    return dict(body=body, weapon=weapon)


A = '''
..CCC
.CCCC
CCCCC
CkkCC
CkhCC
CCCCk
.CCCC
.cCcC
....c
.CCCc
C.kCc
C.CCc
...kc
..CCc
..CC.
..C..
.CC..
'''
B = '''
..CCCC
.CCCCC
.CkkCC
.ChkCC
.CCCCk
..cCcC
.....c
.CCCCc
C.Ckkc
C.CCCc
C..kkc
..CCCc
..CC..
..CC..
.CCC..
'''
C = '''
.CCC
CCCC
CkkC
ChkC
CCCk
.CCC
.c.c
.CCC
...c
CCCc
C.kc
C.Cc
C.kc
C.Cc
..CC
..C.
..C.
..C.
.CC.
'''
CLUB = '''
CCC
CCC
CCC
.C.
.C.
.C.
.C.
.C.
'''
SWORD = '''
.l.
.l.
.l.
.l.
.l.
ooo
.u.
'''
SABRE = '''
..l
.ll
.l.
ll.
l..
oo.
u..
'''

S = {'A  big skull': ('big head, small body, bone club', skeleton(A, 7, CLUB, (5, -3))),
     'B  stocky': ('wide ribs, short legs, short sword', skeleton(B, 9, SWORD, (5, -3))),
     'C  tall and thin': ('small skull, open jaw, long arms, sabre', skeleton(C, 6, SABRE, (4, -5)))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions1.png', S, 'MINION 1: SKELETON (pick a letter)', 'minions1-parts.json', Z=10, per=3, CW=270, RH=300)
