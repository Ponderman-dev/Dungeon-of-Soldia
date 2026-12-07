# THE FROST WARDEN, round 4 (user: 'maybe a frost warden that is thicker'): the same warden redrawn by hand with a
# much broader chest, heavier arms and legs. python3 frost4.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from frost2 import HALF, build
import frost3   # dark plate colour '6'

HORNS = '''
...............w...........
...............zw..........
...............zz......mmmm
...............nzz...mmnnnn
................nzz.mnnnzzz
................nnzzmnnzzzz
.................nnzmnnnnnn
..................nnmnnnnnn
...................mmNNNNNN
.....w.....w.......mmNwwNNN
....zzw...zw.......mnmNNNNm
....zzn..zzzw......mnnmmmmn
...nzzn..zzzn.......mnnnnnn
...nzznn.zzznn..mmmmmmnNnNn
..mmzznnnzzznnmmnnnnnmmmmmm
'''.strip('\n').split('\n')

CROWN = '''
..........................w
.....................w....z
.....................z...zz
....................zz...zz
....................zzn.zzn
....................mzznzzn
...................mnnnnnnn
......w............mnzzzzzz
......zw...........mmNNNNNN
.....zzzw..........mmNwwNNN
.....zzzn..........mnmNNNNm
....zzzzn..w.......mnnmmmmn
...nzzznn.zzw.......mnnnnnn
...nzzznn.zzzn..mmmmmmnNnNn
..mmzzznnnzzznmmnnnnnmmmmmm
'''.strip('\n').split('\n')

BODY = '''
.mnnnnnnnnnnnnnnnnzzzzzzzzz
mnzzzzzzzzznnnnmnnzzzzzzzzz
mnzzznnnnnnnnnnmnnnnnnnnnzw
mnznnnnnnnnnnnmmnnnnnnnnzww
mnnnnnnnnnnnnmmmnnnnnnnnzwz
mmnnnnnnnnnnmm.mnnnnnnnzzwz
.mmmmmmmmmmmm..mnnnnnnnnzwz
.mnzzznnnnnm...mnnnnnnnnnzw
.mnzznnnnnnm...mnnnnnnnnnnz
.mnznnnnnnnm...mmnnnnnnnnnn
.mnznnnnnnnm....mnnnnnnnnnn
.mnznnnnnnnm....mmmmmnnnnnn
.mnnnnnnnnnm....mnnnnmmmmmm
.mmmmmmmmmmm....mnnnnnnnnnn
mnzzzznnnnnnm...mmmmmmmmmmm
mnzznnnnnnnnm...mzzznnnnnwz
mnznnnnnnnnnm...mmmmmmmmmmm
mnnnnnnnnnnnm..mzzznnnnmnnz
mnnmnnmnnmnnm..mzznnnnnmnnz
mnnmnnmnnmnnm..mznnnnnnmnnn
.mmmmmmmmmmm...mznnnnnnmnnn
...............mnnnnnnnmmnn
................mmmmmmmm.mm
...............mzzzznnnnm..
...............mzznnnnnnm..
...............mznnnnnnnm..
...............mnnnnnnnnm..
..............mmmmmmmmmmm..
.............mnzzzznnnnnm..
.............mnnnnnnnnnnm..
.............mmmmmmmmmmmm..
'''.strip('\n').split('\n')


def plates(rows):
    zones = [(2, 13, 19, 26), (15, 20, 0, 14), (29, 34, 0, 12), (29, 31, 16, 26), (42, 45, 0, 26)]
    out = []
    for y, r in enumerate(rows):
        out.append(''.join(({'n': '6', 'z': 'n'}.get(c, c) if any(y0 <= y <= y1 and x0 <= x <= x1 for y0, y1, x0, x1 in zones) else c) for x, c in enumerate(r)))
    return out


J = lambda rows: '\n'.join(rows)
S = {
    'BEFORE': ('the slimmer one, to compare', build(HALF)),
    'a  THICK': ('broad chest, heavy arms and legs', build(J(HORNS + BODY))),
    'b  THICK + DARK PLATES': ('a with darker armour pieces', build(J(plates(HORNS + BODY)))),
    'c  THICK + CROWN + DARK': ('icicle crown, big shoulder crystal', build(J(plates(CROWN + BODY)))),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'frost4.png', S, 'THE FROST WARDEN: thicker', 'frost4-parts.json', Z=5, per=4, CW=310, RH=290)
