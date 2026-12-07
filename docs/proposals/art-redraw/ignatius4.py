# IGNATIUS, round 4 (user: 'too robotic, not enough forgey'): back to the hunched iron golem (round 1), turned into a
# walking FORGE: his chest is an open furnace arch with a brass rim, a fire burning on a bed of coals inside, molten
# metal dripping from the sill; chimneys burn on his shoulders; his fists glow red-hot like iron fresh from the fire.
# python3 ignatius4.py <out.png>
import sys
from bosses1 import big_sheet
from twins import mirror, rows_of
import ignatius as ig
from ignatius2 import iron

FORGE = {
    16: 'PPSSSSSSSSPPSSSSSPPPPPPP',
    17: '.PPPPPPPPPP.PSSSPPOOOOOO',
    18: '.PSWWSSSSP..PSSPOOkkkkkk',
    19: '.PSWSSSSSP..PSSPOkkkrkkr',
    20: '.PSWSSSSSP..PSSPOkkrrkro',
    21: '.PSWSSSSSP..PSSPOkrroroe',
    22: '.PSSSSSSSP..PSSPOrroeoee',
    23: '.PSSSSSSSP..PSSPOroeeeew',
    24: '.PPPPPPPPP..PSSPOMRMRRMR',
    25: 'PSWWWSSSSSP..PSPOOOOOOOO',
    26: 'PSWSSSSSSSP..PSSPPrPPPPP',
    27: 'PMMMRRRRMMP..PSSSSrSSSSS',
    28: 'PRRRrrrrRRP..PPPPPPPPPPP',
    29: 'PRrrooorrRP..PSSSSSSSSSS',
    30: 'PRrPrrPrrRP..PSWSSSSP...',
    31: '.PPPPPPPPP...PSWSSSSP...',
}


def forge():
    rows = rows_of(ig.IGNATIUS)
    for k, v in FORGE.items(): rows[k] = v
    return iron(mirror('\n'.join(rows)))


S = {'IGNATIUS the Forge Heart': ('a walking forge: open furnace chest, coals, molten drips, red-hot fists', forge())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'ignatius4.png', S, 'IGNATIUS: a walking forge', 'ignatius4-parts.json', Z=7, per=1, CW=460, RH=380)
