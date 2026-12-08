# MINION REDRAW, ICE SPIRIT KNIGHT round 2 (user: 'needs to look a bit bigger, with legs'; then 'eyes not visible':
# the visor is now a big dark block with 2x2 white eyes). Three knights on legs,
# about as tall as a hero. Pale ice-teal. Pixel by pixel, left half mirrored. Parts: body + head + weapon.
# python3 minions7b.py <out.png>
import sys
import pilot
from pilot import part, outline
from twins import rows_of, mirror
from bosses1 import big_sheet
import enemies5   # pale teal z / n / m
pilot.PAL['6'] = 0x3f7590; pilot.FAM['6'] = 11    # dark ice (the Frost Warden's plate colour)

SWORD = '''
.zw.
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


def knight(head, body, hand):
    b = outline(mirror(body), coloured=True); h = outline(mirror(head), coloured=True)
    w = outline([list(r) for r in rows_of(SWORD)], coloured=True)
    return dict(body=part(b, bottom=0), head=part(h, bottom=-len(b) + 3),
                weapon=part(w, left=hand[0], top=hand[1] - len(w), anchor=[len(w[0]) / 2, len(w) - 2]))


D_HEAD = '''
.zzzzz
zzzzzz
zzzzzz
zNNNNN
zNwwNN
zNwwNN
zNNNNN
zzzzzn
.zzzzn
..zzzn
'''
D_BODY = '''
.zzznnn
zzzznzz
zzz.nzz
.nn.nzz
.nn.nnn
.zz.NNN
....nnn
....nn.
....nn.
....nn.
....zz.
....nn.
...znn.
'''
E_HEAD = '''
w....z
zw..zz
zz.zzz
.zzzzz
.zNNNN
.zNwwN
.zNwwN
.zNNNN
..zzzn
...zzn
'''
E_BODY = '''
w..z...
zw.znnn
zzzznzz
zzzznzz
.nn.nzz
.nn.nnn
.zz.NNN
....nnn
....nn.
....nn.
....nn.
...znn.
'''
F_HEAD = '''
.....w
....zw
...zzw
..zzzz
.zNNNN
.zNwww
.zNwww
.zNNNN
.zzzzz
..zzzz
'''
F_BODY = '''
..zznnn
.zzznzz
6zz.nzz
66n.nzz
66n.nnn
66z.NNN
666.nnn
666.nn.
666.nn.
.66.nn.
.66.nn.
..6znn.
'''

_old = pilot.EDGE[1]; pilot.EDGE[1] = 'm'    # white ice gets the teal outline too, not the dark one
S = {'D  great helm': ('flat helm, wide shoulders', knight(D_HEAD, D_BODY, (5, -6))),
     'E  horned': ('ice horns, spiked shoulders', knight(E_HEAD, E_BODY, (5, -5))),
     'F  crest and cape': ('ice crest, glowing slit, dark cape', knight(F_HEAD, F_BODY, (5, -5)))}
pilot.EDGE[1] = _old

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions7b.png', S, 'ICE SPIRIT KNIGHT round 2: bigger, on legs', 'minions7b-parts.json', Z=9, per=3, CW=270, RH=320)
