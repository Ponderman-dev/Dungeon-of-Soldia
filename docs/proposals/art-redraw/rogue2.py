# ART REDRAW: ROGUE round 2. User on round 1: 'all of it not great and too different' -> stay CLOSE to today's rogue
# (purple hood, dark mask, dagger) and only vary the hood, the face, a scarf / cloak and the colours a little.
# Run:  python3 docs/proposals/art-redraw/rogue2.py <out.png>   Writes the sheet + rogue2-parts.json.
import sys
from pilot import part, styled
from heroes import hero, HEROES
from knights2 import sheet, recolour
from rogue import DAGGER

HOOD = ['......vv....', '....vvvvV...', '...vvvvvvV..', '..vvvvvvvvV.', '.vvvvvvvvvVV', 'vvVVVVVVVVVV', 'vVffffffffVV', 'vVfwkffwkFVV']
MASK = ['vVppppppppVV', '.VppppppppV.', '..VVVVVVVV..']
BODY = ['vvvvvvVv', 'vvppppVv', 'fvppppVf', '.vppppV.', '.uuuoUU.', '.vvvvVV.', '.pp..pp.', '.pp..pp.', '.kk..kk.']
dag = lambda head, body=BODY: hero(head, body, DAGGER, (1, 6), hand=(5.5, -7.5))
scarf = lambda: dag(HOOD + ['vVRRRRRRRMVV', '.RRRRRRRRRM.', 'RRMVVVVVVV..'])
twin = dag(HOOD + MASK, ['vvvvvvVV', 'VvppppVV', 'fvppppVf', 'VvppppVV', 'VuuuoUUV', 'VvvvvVVV', 'Vpp..ppV', '.pp..pp.', '.kk..kk.'])
twin['offhand'] = part(styled('C', DAGGER), bottom=-3, cx=-5.5)

K = {
    'A Round hood': ('the closest to today', HEROES['rogue']),
    'B Pointed hood': ('peaked hood, bigger eyes', dag(HOOD + MASK)),
    'C Red scarf': ('scarf instead of the mask', scarf()),
    'D Two daggers': ('cloak + a second dagger', twin),
    'E Shadow face': ('face in shadow, yellow eyes', dag(HOOD[:6] + ['vVkkkkkkkkVV', 'vVkeekkeekVV', 'vVkkkkkkkkVV', '.VkkkkkkkkV.', '..VVVVVVVV..'])),
    'F No mask': ('open face, smirk', dag(HOOD + ['vVfffffffFVV', '.VffffkkFFV.', '..VVVVVVVV..'])),
    'G Dark violet': ('darker hood, pink scarf', recolour(scarf(), dict(v=0x4a2e80, V=0x2a1a50, R=0xd040a0, M=0x8a2070))),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'rogue2.png', K, 'ROGUE: close to today, 7 variations', 'rogue2-parts.json')
