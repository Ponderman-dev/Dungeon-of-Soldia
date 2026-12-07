# THE FROST WARDEN, round 3 (user: 'great design, now make proper variations of it'): the hand-drawn warden with
# hand-drawn changes (new helms / shoulders, a darker second armour tone). python3 frost3.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from frost2 import HALF, build

pilot.PAL['6'] = 0x3f7590; pilot.FAM['6'] = 11; pilot.DARK['6'] = 'm'    # dark ice plate

BASE = HALF.strip('\n').split('\n')

CROWN = '''
.....................w
................w....z
................z...zz
...............zz...zz
...............zzn.zzn
...............mzznzzn
..............mnnnnnnn
....w.........mnzzzzzz
....zw........mmNNNNNN
...zzw........mmNwwNNN
...zzn........mnmNNNNm
...zzn..w.....mnnmmmmn
..nzzn.zzw.....mnnnnnn
..nzznnzzn..mmmmmnNnNn
.mmzznnzznmmnnnnmmmmmm
'''.strip('\n').split('\n')

RAM = '''
......................
......................
..................mmmm
................mmnnnn
.........zzzz..mnnnzzz
.......zzzznnnnmnnzzzz
......zznn..nnnmnnnnnn
......zzn......mnnnnnn
......zzn.....mmNNNNNN
......nzzn....mmNwwNNN
.......nzzw...mnmNNNNm
...w....nnw...mnnmmmmn
..zzw..........mnnnnnn
..nzzn.zw...mmmmmnNnNn
.mmzznnzznmmnnnnmmmmmm
'''.strip('\n').split('\n')


def plates(rows):
    """Second armour tone: helm, shoulder plates, gauntlets, belt and boots go one step darker."""
    zones = [(2, 13, 14, 21), (15, 19, 0, 11), (27, 32, 0, 9), (28, 30, 13, 21), (41, 44, 0, 21)]
    out = []
    for y, r in enumerate(rows):
        r = list(r)
        for x, c in enumerate(r):
            if any(y0 <= y <= y1 and x0 <= x <= x1 for y0, y1, x0, x1 in zones):
                r[x] = {'n': '6', 'z': 'n'}.get(c, c)
        out.append(''.join(r))
    return out


J = lambda rows: '\n'.join(rows)
S = {
    'a  AS BEFORE': ('the one you liked', build(HALF)),
    'b  DARK PLATES': ('helm, shoulders, fists, boots darker', build(J(plates(BASE)))),
    'c  ICE CROWN': ('crown of icicles, one big shoulder crystal', build(J(CROWN + BASE[15:]))),
    'd  RAM HORNS': ('horns that curl down beside the helm', build(J(RAM + BASE[15:]))),
    'e  CROWN + DARK': ('c with the dark plates', build(J(plates(CROWN + BASE[15:])))),
    'f  RAM + DARK': ('d with the dark plates', build(J(plates(RAM + BASE[15:])))),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'frost3.png', S, 'THE FROST WARDEN: variations', 'frost3-parts.json', Z=5, per=3, CW=290, RH=290)
