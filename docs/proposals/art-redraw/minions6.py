# MINION REDRAW (style C), creature 6: the MIMIC (weak minion: bait that draws enemies in, then explodes).
# A chest that bites. Pixel by pixel, left half mirrored. Parts as in the game: body (the box, with the dark mouth
# on top) + head (the lid, hinged at its bottom-left corner, drawn a little open).
# python3 minions6.py <out.png>
import sys
from pilot import part, outline
from twins import mirror
from bosses1 import big_sheet


def mimic(lid, box, gap=1, mouth=2, extra=()):
    b = mirror(box)
    for x, y, c in extra: b[y][x] = c
    l = outline(mirror(lid), coloured=True)
    return dict(body=part(outline(b, coloured=True), bottom=0),
                head=part(l, bottom=-(len(b) - mouth) - gap, anchor=[1.5, len(l) - 0.5]))


A_LID = '''
.oooooo
otttttt
otttttt
ouuuuuo
.w.w.w.
'''
A_BOX = '''
.MMMMMM
.MMMMMM
MwMwMwM
otttttt
ottttto
otttttt
ouuuuuu
'''
B_LID = '''
..ooooo
.ottttt
otteett
ottektt
ouuuuuo
ow.w.w.
.w.....
'''
B_BOX = '''
.w.MMMM
owMMMMM
otttttt
ottttto
ouuuuuu
'''
C_LID = '''
...dddd
..dtttd
.dttttd
dtttttd
dtttttd
dsssssd
.w.w.w.
'''
C_BOX = '''
..MMMee
.MMMMek
.wMwMMM
dtttttd
dtttttd
duuuuud
'''
TONGUE = [(8, 1, 'R'), (9, 1, 'R'), (8, 2, 'R'), (9, 2, 'R'), (8, 3, 'R'), (9, 3, 'R'), (8, 4, 'R'), (9, 4, 'R'), (9, 5, 'R')]

S = {'A  classic': ('gold-bound chest, rows of teeth, tongue out', mimic(A_LID, A_BOX, gap=2, mouth=3, extra=TONGUE)),
     'B  angry lid': ('eyes on the lid, long corner fangs', mimic(B_LID, B_BOX)),
     'C  eye inside': ('iron-bound round lid, one eye in the mouth', mimic(C_LID, C_BOX, gap=3, mouth=3))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions6.png', S, 'MINION 6: MIMIC (pick a letter)', 'minions6-parts.json', Z=10, per=3, CW=270, RH=280)
