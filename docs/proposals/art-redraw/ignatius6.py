# IGNATIUS, round 6 (user: 'legs'): the forge knight with proper, longer armoured legs: brass skirt hem, thigh
# plates, big brass knee caps, greaves, heavy iron boots. python3 ignatius6.py <out.png>
import sys
from bosses1 import big_sheet
from twins import mirror, rows_of
import ignatius as ig
from ignatius2 import iron
from ignatius4 import FORGE
from ignatius5 import HELM, ARMOUR

LEGS = rows_of('''
PRrPrrPrrRP..POOOOOOOOOO
.PPPPPPPPP...PSWSSSSP...
.............PSWSSSSP...
.............PSSSSSSP...
............POOOOOOOOP..
............POOooOOOOP..
.............PPPPPPPP...
.............PSWSSSSP...
.............PSWSSSSP...
.............PSWSSrSP...
.............PSSSSSSP...
............PPPPPPPPPP..
...........PSWWSSSSSSP..
...........PSWSSSSSSSP..
...........PPPPPPPPPPP..
''')


def forge_knight():
    rows = rows_of(ig.IGNATIUS)
    for k, v in list(FORGE.items()) + list(ARMOUR.items()): rows[k] = v
    for k, v in HELM.items(): rows[k] = rows[k][:14] + v
    return iron(mirror('\n'.join(rows[:30] + LEGS)))


S = {'IGNATIUS the Forge Heart': ('longer armoured legs: knee caps, greaves, iron boots', forge_knight())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius6.png', S, 'IGNATIUS: new legs', 'ignatius6-parts.json', Z=7, per=1, CW=460, RH=400)
