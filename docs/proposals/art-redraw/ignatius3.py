# IGNATIUS, round 3 (user: 'more robotic, more forgey'): a forge MACHINE drawn pixel by pixel: riveted iron boxes,
# steel piston arms and legs, brass bands, smokestacks, a round furnace door with a brass ring, a pressure gauge
# (his heat), hammer-block fists. b = the same machine with a crucible of molten metal for a head.
# python3 ignatius3.py <out.png>
import sys
from bosses1 import big_sheet
from twins import mirror, rows_of
import ignatius
from ignatius2 import iron

ROBOT = '''
....r...................
...rer..................
...ror..................
..PSSSP.................
...SWS...........PPPPPPP
...OoO..........PSWWWWSS
...SWS..........PSSSSSSS
...SWS..........PPPPPPPP
...OoO..........Pkeerkkk
...SWS..........PPPPPPPP
..PSWSP.........PSrPrPrP
.PPSSSPPPPP.....PSrPrPrP
PSWWWWWSSSSPP...PPPPPPPP
PSWoSSSSoSSSSPPPPSSSSSSS
PSSSSSSSSSSSSSPooooooooo
PSSoSSSSoSSSSPPSSSSSSSSS
PPPPPPPPPPPPPPSWWWWWWWWW
...dsld.....PSoSSSSSSSoS
...dsld.....PSSSSPPPPPPP
...dsld.....PSSSPOOOOOOO
...OoOO.....PSSPOrrrrooo
...dsld.....PSSPOrrooeee
...dsld.....PSSPOrooeeww
..PPPPPPP...PSSPOrrooeee
.PSWWWWSSP..PSSPOrrrrooo
.PSWoSSoSP..PSSSPOOOOOOO
.PSWSSSSSP..PSoSSPPPPPPP
.PSSSSSSSP..PSSSSSSSSSSS
.PPPPPPPPP..PPPPPPPPPPPP
PSWWWWWWSSP.PSoSSSSSSOOO
PSWSSSSSSSP.PSSSSSSSSOww
PSWSSSSSSSP.PSSSSSSSSOwR
PSSSSSSSSSP.PSoSSSSSSOOO
PSSSSSSSSSP.PPPPPPPPPPPP
PPPPPPPPPPP..PSSSSSSSSSS
.............PPPPPPPPPP.
...............dsld.....
...............dsld.....
...............OoOO.....
............PPPPPPPPP...
...........PSWWWSSSSSP..
...........PSWSoSSSoSP..
...........PSSSSSSSSSP..
...........PPPPPPPPPPP..
'''
CRUCIBLE = ['PPoeeeew', 'PoPPPPPP', 'PrWSSSSS', 'PSSeeSSS', 'PSSSSSSS', '.PSSoSSS', '.PSSSSSS', '..PPPPPP']


def robot(head=None):
    rows = rows_of(ROBOT)
    if head:
        for i, h in enumerate(head): rows[4 + i] = rows[4 + i][:16] + h
    return iron(mirror('\n'.join(rows)))


S = {'a  FORGE MACHINE': ('pistons, rivets, furnace door, pressure gauge', robot()),
     'b  CRUCIBLE HEAD': ('the same with a pot of molten metal for a head', robot(CRUCIBLE))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius3.png', S, 'IGNATIUS: more robotic, more forge', 'ignatius3-parts.json', Z=6, per=2, CW=380, RH=340)
