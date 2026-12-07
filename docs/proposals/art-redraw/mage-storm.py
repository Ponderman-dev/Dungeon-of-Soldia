# ART REDRAW: MAGE = STORM CALLER (user's pick) with a LONGER beard; 8 mixes of a new STAFF + a new COLOUR PALETTE
# (user: 'storm caller with longer beard, and change the staff and color palette').
# Run:  python3 docs/proposals/art-redraw/mage-storm.py <out.png>   Writes the sheet + mage-storm-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour
from mage import staff, FIRE
from mage2 import BOLT, ORB

HEAD = ['......NN....', '.....NNNk...', '....NNNNNk..', '...NNNNNNNk.', '..NNNNNNNNkk', '.NNkkkkkkkkk', '.NNkeekkeekk',
        '.NNllllllskk', '..NlllllsNk.', '...lllllss..', '...lllllss..', '....lllss...', '.....lss....']
BODY = ['.NNNNNk.', 'NNNNNNkN', 'fNNNNNkN', '.eeeeeo.', '.NNNNNk.', '.NNNNNk.', 'NNNNNNkk', 'eeeeeeoo']
FORK = staff(['e.e.e', 'e.e.e', '.eee.', '..e..'])
GEM = staff(['..b..', '.bwb.', 'u.b.u', '.uuu.'])
RING = staff(['.eee.', 'e...e', 'e...e', '.eee.'])
STAR = staff(['..e..', 'eeeee', '.eee.', 'e...e'])
CROOK = staff(['.uuu.', 'u..eu', '...eu', '..u..'])


def storm(st, swap):
    h = hero(HEAD, BODY, st, (2, 7), hand=(5.5, -5.5))
    h['head']['y'] += 3   # the long beard hangs down over the robe
    return recolour(h, swap)


K = {
    'A Violet': ('purple robe, fork staff', storm(FORK, dict(N=0x5a3aa0))),
    'B Teal': ('teal robe, gem staff', storm(GEM, dict(N=0x1e6a70))),
    'C Ash': ('grey robe, ring staff', storm(RING, dict(N=0x5a6078, e=0x7ae0f0, o=0x3aa8c8))),
    'D Crimson': ('dark red robe, star staff', storm(STAR, dict(N=0x8a2030))),
    'E Moss': ('green robe, crooked staff', storm(CROOK, dict(N=0x2c5a34, e=0xc8e87a, o=0x8cc24a))),
    'F Royal blue': ('brighter blue, bolt staff', storm(BOLT, dict(N=0x3b5fc4))),
    'G Ember': ('black robe, fire staff', storm(FIRE, dict(N=0x3a2e4a, e=0xf8a040))),
    'H White': ('white robe, orb staff', storm(ORB, dict(N=0xe8e8f0, l=0x8e96ac, s=0x5a6078))),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'mage-storm.png', K, 'STORM CALLER: longer beard, 8 staffs + palettes', 'mage-storm-parts.json')
