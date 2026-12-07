# IGNATIUS the Forge Heart, new design drawn pixel by pixel (left half, mirrored): a hunched iron forge golem,
# chimney stacks burning on his shoulders, horned head with a glowing grate mouth, a furnace door in his chest,
# hammer fists. python3 ignatius.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of

pilot.PAL.update(S=0x5e4c56, P=0x43353e, W=0x826c74, X=0x2c2238)      # warm dark iron + its soft outline
pilot.FAM.update(S=13, P=13, W=13, X=13); pilot.EDGE[13] = 'X'

IGNATIUS = '''
......r.................
.....rer................
.....roer...............
....PSSSSP....S.........
.....SWSP.....SS........
.....SWSP.....WSS..PPPPP
.....SWSP......SSPSSSSSS
....PSWSSP......PSWWWWSS
...PSSSSSSPP....PSSSSSSS
..PSWWWWSSSSPP..PPrerPSS
.PSWWSSSSSSSSSPPPSPPPPSS
.PSWSSSSSSSSSSSPPSSRRRRR
PSWSSSSSSSSSSSSSPSSrPrPr
PSWSSSSSSSSSSSSSPPSSSSSS
PSSSSSSSSSSSSSSPPSSPPPPP
PSSSSSSSSSSSPPPSSSSSSSSS
PPSSSSSSSSPPSSSSSSSSWWWW
.PPPPPPPPPP.PSSSSPPPPPPP
.PSWWSSSSP..PSSSPrrPooPo
.PSWSSSSSP..PSSSProPeePe
.PSWSSSSSP..PSSSProPewPw
.PSWSSSSSP..PSSSProPeePe
.PSSSSSSSP..PSSSPrrPooPo
.PSSSSSSSP..PSSSSPPPPPPP
.PPPPPPPPP..PPSSSSSSSSSS
PSWWWSSSSSP..PSSSSSSSSSS
PSWSSSSrSSP..PPPPPPPPPPP
PSWSSSrrSSP..PSSoSSSSoSS
PSSSSSSrSSP..PPPPPPPPPPP
PSSSSSSSSSP..PSWSSSSP.PS
PSSPSSPSSSP..PSWSSSSP.PS
.PPPPPPPPP...PSWSSSSP.PP
.............PSSSSSSP...
.............PSSSrSSP...
.............PPPPPPPP...
............PSWWSSSSSP..
............PSWSSSSSSP..
............PSSSSSSSSP..
............PPPPPPPPPP..
'''


def ignatius():
    g = mirror(IGNATIUS)
    # inner iron lines are drawn with P; the edge line (P touching nothing) comes off, outline() redraws it
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c == 'P' and any(not (0 <= y + dy < len(g) and 0 <= x + dx < len(r)) or g[y + dy][x + dx] == '.' for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))): r[x] = '~'
    g = [[('.' if c == '~' else c) for c in r] for r in g]
    return finish(g)


S = {'IGNATIUS the Forge Heart': ('iron forge golem: chimneys, grate mouth, furnace chest, hammer fists', ignatius())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius.png', S, 'IGNATIUS: new design', 'ignatius-parts.json', Z=7, per=1, CW=460, RH=380)
