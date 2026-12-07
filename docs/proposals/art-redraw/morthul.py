# MORTHUL the Bone Archon, new design drawn pixel by pixel (left half, mirrored; the staff is laid on afterwards):
# a floating lich: spiked crown, skull with green eyes, high collar, bone shoulders, ribs showing, tattered robe.
# python3 morthul.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of

MORTHUL = '''
.............e...e
.............o.e.o
............ooeoeo
............oooooh
............OOOOOO
.......o...cCCCCCC
.......vo..cCCCCCC
......Vvvo.cCpppCC
......Vvvvo.CphpCC
.....VVvvvvoccppCp
.....VvvvvvvocCCCp
....VVvvvvvvvoCpCp
....VvvvvvvvvVoccc
...VVvvvvvvvVVpccc
..CCcvvvvvvVpCCCpc
.CCCccvvvvvVppppCc
.CcCccvvvvvVpCCCpc
..cccvvvvvvVppppCc
..VvvvvvvvvVpCCppc
.VVvvvvvvvvVpppppc
.VvvvvvvvvvVVooooo
.VvvvxvvvvvvVvvvov
VVvvxvvvvvvvVvvvov
VvvxvvvvVvvvVvvvov
VVVVVVVVVvvvVvvvov
.cCcCc..VvvvVvvvov
.c.c.c..VvvvVvvvov
........VvvvVvvvov
.......VVvvvVvvvov
.......VvvvvVvvvov
.......VvvvvVvvvov
......VVvvvvVvvvov
......VvvvvvVvvvov
......VvvvvVVvvvov
.....VVvvvvVvvvvov
.....VvvvvvVvvvvov
.....VvvvvvVvvvvov
....VVvvvvvVvvvvov
....VvvVvvvVvvvVvv
....Vvv.VvvVvv.Vvv
....Vv..Vv.Vvv.VvV
....V...V...Vv..V.
............V.....
'''

ORB = '''
...y...
..yhy..
.yhhhg.
.yhhgg.
..hgg..
.o.g.o.
.ooooo.
'''


def morthul():
    PAD = 2; g = mirror(MORTHUL, pad=PAD); g += [['.'] * len(g[0]) for _ in range(3)]
    sx = PAD + 32
    for y in range(7, 43):
        if not 24 <= y <= 26: g[y][sx] = 'u'; g[y][sx + 1] = 'U'
    for dy, r in enumerate(rows_of(ORB)):
        for dx, c in enumerate(r):
            if c != '.': g[dy][sx - 3 + dx] = c
    return finish(g)


S = {'MORTHUL the Bone Archon': ('floating lich: crown, skull, ribs, tattered robe, crystal staff', morthul())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'morthul.png', S, 'MORTHUL: new design', 'morthul-parts.json', Z=7, per=1, CW=420, RH=400)
