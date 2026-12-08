# MINION REDRAW (style C), creature 7: the ICE SPIRIT KNIGHT (greater minion; drawn see-through in the game).
# Pale ice-teal (the enemy Ice Knight is solid blue). Pixel by pixel, left half mirrored.
# Parts as in the game: body + head + weapon.
# python3 minions7.py <out.png>
import sys
from pilot import part, outline
from twins import rows_of, mirror
from bosses1 import big_sheet
import enemies5   # pale teal z / n / m

SWORD = '''
.z.
.z.
.z.
.z.
.z.
.z.
.z.
nnn
.n.
'''
GREAT = '''
.zw.
.zw.
.zw.
.zw.
.zw.
.zw.
.zw.
.zw.
nnnn
.nn.
.nn.
'''


def knight(head, body, wpn, hand, lift=0):
    b = outline(mirror(body), coloured=True); h = outline(mirror(head), coloured=True)
    w = outline([list(r) for r in rows_of(wpn)], coloured=True)
    return dict(body=part(b, bottom=-lift), head=part(h, bottom=-lift - len(b) + 3),
                weapon=part(w, left=hand[0], top=hand[1] - len(w), anchor=[len(w[0]) / 2, len(w) - 2]))


A_HEAD = '''
..zzz
.zzzz
zzzzz
zNNNN
zNwNN
zzzzz
.zzzn
..znn
'''
A_BODY = '''
.zznnn
zzznzz
zz.nzz
z..nnn
...nnn
....nn
....nn
.....n
'''
B_HEAD = '''
z...z
z..zz
zzzzz
zzzzz
zNwwN
zzzzz
.zzzn
..zzz
'''
B_BODY = '''
zzznnn
zzznzz
.z.nzz
.z.nnn
.z.NNN
...nn.
...nn.
...nn.
..znn.
'''
C_HEAD = '''
....w
...zw
..zzz
.zzzz
.zNNN
.zwNN
.zzzz
..zzn
'''
C_BODY = '''
.zznnn
zznnzw
zznnzw
.znnzw
.znnnn
.zznnn
zznnnn
zn.nn.
z..n..
'''

S = {'A  ghost': ('round helm, no legs: fades to a point', knight(A_HEAD, A_BODY, SWORD, (6, -6), lift=2)),
     'B  ice armour': ('spiked helm, full armour, greatsword', knight(B_HEAD, B_BODY, GREAT, (6, -4))),
     'C  spectre': ('crested helm, long ragged tabard', knight(C_HEAD, C_BODY, SWORD, (6, -5), lift=1))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions7.png', S, 'MINION 7: ICE SPIRIT KNIGHT (pick a letter)', 'minions7-parts.json', Z=10, per=3, CW=270, RH=320)
