# SELA the Mirror Witch, new design drawn pixel by pixel (left half, mirrored; the hand mirror is laid on after):
# a tall witch whose face is a cracked mirror mask, long white hair, a halo of mirror shards behind her head, a long
# teal gown with a glass hem, a big brass hand mirror. python3 sela.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies5   # teal z / n / m

SELA = '''
...............w
.........w.....l
.........lw....l
..........ll.www
......w.....wwll
.....wl....wwlll
....wll....wlsss
...........wlsNs
...........wlsss
..........wwlssd
..........wl.lss
.........wwl..mm
.........wl.onnn
.......mmwlmnnno
......mnnwlmnnno
.....mnnnmwmnzno
....mnnznmmmnzno
...mnnznnm.mnnno
..mnnznnm..mnnoo
..mnnnnm...mnnno
..mmnnm....mnzno
...fffm...mnnzno
...ff....mnnznno
.........mnnznno
........mnnnznno
........mnnznnno
.......mnnnznnno
.......mnnznnnno
......mnnnznnnno
......mnnznnnnno
.....mnnnznnnnno
.....mnnznnnnnno
....mnnnznnnnnno
....mzzzzzzzzzzo
....mmmmmmmmmmmm
'''
MIRROR = '''
..ooooo..
.oollllo.
olwwllllo
olwlllzlo
ollllzzlo
olllzzllo
.olllllo.
..ooooo..
....o....
....o....
....o....
'''


def sela():
    PAD = 3; g = mirror(SELA, pad=PAD)
    for dy, r in enumerate(rows_of(MIRROR)):
        for dx, c in enumerate(r):
            if c != '.': g[10 + dy][PAD + 24 + dx] = c
    return finish(g)


S = {'SELA the Mirror Witch': ('mirror-mask face, shard halo, white hair, teal gown, hand mirror', sela())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'sela.png', S, 'SELA: new design', 'sela-parts.json', Z=7, per=1, CW=420, RH=360)
