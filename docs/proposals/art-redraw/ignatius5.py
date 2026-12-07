# IGNATIUS, round 5 (user: 'mix of forge and armor, his face should be like a cage helmet'): the walking forge in
# plate armour: a round CAGE HELM (iron bars over the fire inside, brass bands), brass-trimmed shoulder plates,
# rivets, brass gauntlet cuffs and knee caps. python3 ignatius5.py <out.png>
import sys
from bosses1 import big_sheet
from twins import mirror, rows_of
import ignatius as ig
from ignatius2 import iron
from ignatius4 import FORGE

HELM = {3: '......PPPP', 4: '....PPSWWW', 5: '...PSSWWSS', 6: '..PSSSSSSS', 7: '..POOOOOOO', 8: '..PSrPePeP', 9: '..PSoPePwP',
        10: 'SPPSoPePwP', 11: 'SPPSrPoPeP', 12: 'SPPOOOOOOO'}
ARMOUR = {13: 'PSWSoSSSSoSSSSSSPPSSSSSS', 16: 'POOOOOOOOOPPSSSSSPPPPPPP', 25: 'POOOOOOOOOP..PSPOOOOOOOO', 34: '.............POOOOOOP...'}


def forge_knight():
    rows = rows_of(ig.IGNATIUS)
    for k, v in FORGE.items(): rows[k] = v
    for k, v in ARMOUR.items(): rows[k] = v
    for k, v in HELM.items(): rows[k] = rows[k][:14] + v
    return iron(mirror('\n'.join(rows)))


S = {'IGNATIUS the Forge Heart': ('forge in armour: cage helm with fire inside, furnace chest, red-hot fists', forge_knight())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius5.png', S, 'IGNATIUS: forge + armour, cage helm', 'ignatius5-parts.json', Z=7, per=1, CW=460, RH=380)
