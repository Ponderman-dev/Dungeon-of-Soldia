# IGNATIUS, round 2 (user: 'make several different designs' + 'the current one looks like he has a peepee'):
# three different hand-drawn designs. a = the forge golem with the plate between his legs replaced by a full armour
# skirt, b = a magma titan (rock, burning head, glowing heart, molten hands), c = a demon smith (red skin, horns,
# fire beard, leather apron, forge hammer). python3 ignatius2.py <out.png>
import sys
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import ignatius as ig


def iron(g):
    """Inner iron lines are drawn with P; the P on the very edge comes off, outline() redraws the edge."""
    h, w = len(g), len(g[0])
    e = [[('.' if c == 'P' and any(not (0 <= y + dy < h and 0 <= x + dx < w) or g[y + dy][x + dx] == '.' for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))) else c)
          for x, c in enumerate(r)] for y, r in enumerate(g)]
    return finish(e)


def golem():
    rows = rows_of(ig.IGNATIUS)
    rows[29] = 'PSSSSSSSSSP..PSSSSSSSSSS'; rows[30] = 'PSSPSSPSSSP..PSWSSSSP...'; rows[31] = '.PPPPPPPPP...PSWSSSSP...'
    rows[26] = 'PSWSSSSSSSP..PPPPPPPPPPP'; rows[27] = 'PSWSSSSSSSP..PSSoSSSSoSS'; rows[28] = 'PSSSSSSSSSP..PPPPPPPPPPP'
    return iron(mirror('\n'.join(rows)))


TITAN = '''
..................r...
.................rr.r.
.............S...rorrr
.............SS.rroeor
..............SSroeeeo
..............WSSoeeee
...............SSSSSSS
...............PSWWWSS
..S............PSSSSSS
..WS....S......PSeerSS
..WSS...WS.....PSPPPPS
.PSSSS.PSSS....PPSSSSS
.PSWSSSSSSSSP...PSrPrP
PSWWSSSSSSSSSPP.PPSSSS
PSWSSSSSSSSSSSSPPPPPPP
PSSSSSSSSSSSSSSSSSSSSS
PSSSSSSSSSSPSSSSSSPrrr
PPSSSSSSSPPPSSSSSProoo
.PPPPPPPP..PSSSrSProee
.PSWSSSSP..PSSrSrProew
.PSWSSSSP..PSSSrSProee
.PSSSSSSP..PSSSSSProoo
.PSSrSSSP..PSSSSSSPrrr
.PSSSrSSP..PPSSSSSSSrS
.PPSSrSPP...PSSSSSSrSS
PRRrrRRRRP..PSSSSSSSrS
PRroorRRRP..PPPPPPPPPP
PRrooorRRP..PSSSSSSSSS
PRRrorrRRP..PSSSSSSSSS
PRrRRrRrRP..PSWSSSSP..
.r.Rr.Rr....PSWSrSSP..
.r..r..r....PSSrSSSP..
............PSSSSSSP..
............PPPPPPPP..
...........PSWWSSSSSP.
...........PSWSSSrSSP.
...........PSSSSSSSSP.
...........PPPPPPPPPP.
'''

SMITH = '''
..........c.........
..........Cc........
..........CC........
...........CC..MMMMM
...........cCCMRRRRR
............cCMRRRRR
.............MRMMMMR
.............MRMeeMR
.............MRRRRRM
..............rRRRRR
.............rroRkkk
....MM.......roerooo
...MRRMM......roeroe
..MRrRRRMM.MMM.roeoe
.MRrRRRRRRMRRRM.rooe
.MRrRRRRRRRRRRRMMror
MRrRRRRRRRMRRRRRRMro
MRRRRRRRRMMRRrRRRRMr
MRRRRRRRMM.MRRRRRRRM
.MRRRRRM...MRMMMMMRR
.MRrRRRM...Uuttttttt
.MRRRRRM...Uuttttttt
.PSSSSSP...Uuttttttt
.PSWWSSP...UUUUUUUUU
.PSSSSSP...Uuuuuuuoo
.MRRRRRM...UUUUUUUUU
MRrRRRRRM..Uuttttttt
MRRRRRRRM..Uuttttttt
MRRMRMRRM..Uuttttttt
.MMMMMMM...Uuttttttt
...........Uutttttt.
............Uuttttt.
............UUUUUUU.
...........MRRRRRM..
...........MRrRRRM..
...........MRRRRRM..
..........PPSSSSSP..
..........PSWSSSSP..
..........PPPPPPPP..
'''
HAMMER = '''
PPPPPPPPP
PSWWWWSSr
PSWSSSSSo
PSSSSSSSo
PSSSSSSSr
PPPPPPPPP
'''


def smith():
    PAD = 3; g = mirror(SMITH, pad=PAD); hx = PAD + 35
    for y in range(8, 37):
        if not 26 <= y <= 28: g[y][hx] = 'u'; g[y][hx + 1] = 'U'
    for dy, r in enumerate(rows_of(HAMMER)):
        for dx, c in enumerate(r):
            if c != '.': g[3 + dy][hx - 4 + dx] = c
    return iron(g)


S = {'a  FORGE GOLEM': ('as before, with a full armour skirt', golem()),
     'b  MAGMA TITAN': ('rock body, burning head, glowing heart, molten hands', iron(mirror(TITAN))),
     'c  DEMON SMITH': ('red demon, horns, fire beard, apron, forge hammer', smith())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius2.png', S, 'IGNATIUS: three different designs', 'ignatius2-parts.json', Z=6, per=3, CW=330, RH=320)
