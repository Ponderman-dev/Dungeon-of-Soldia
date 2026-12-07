# ART REDRAW: NECROMAGE = GREEN FLAME skull (user's pick 4) with a ROBE COLOUR that is not the mage's black
# (user: '4 but the color is almost the same as mage'). 8 robe colours.
# Run:  python3 docs/proposals/art-redraw/necro-flame.py <out.png>   Writes the sheet + necro-flame-parts.json.
import sys
from knights2 import sheet, recolour
from cleric import cl
import necro as n

HEAD = ['...h..y.h...', '..hh.yh.hh..', '.hhyhhhhyhg.', 'hhCCCCCCCChg', 'hCCCCCCCCCcg', 'hCkkCCCCkkcg', 'hCkkCCCCkkcg',
        '.CCCCkkCCCc.', '.CkCkCkCkcc.', '..CCCCCCcc..']
flame = lambda robe, **more: recolour(cl(HEAD, n.ROBE, n.GFLAME), dict(p=robe, **more))
K = {
    'A Purple': ('violet robe', flame(0x6a44b0)),
    'B Dark green': ('forest green robe', flame(0x2c5a34, h=0x8cc24a)),
    'C Bone white': ('pale bone robe', flame(0xd8d0b8)),
    'D Dark red': ('blood red robe', flame(0x8a2030)),
    'E Teal': ('deep teal robe', flame(0x1e6a70)),
    'F Navy': ('dark blue robe', flame(0x2c3c8a)),
    'G Grave brown': ('earthy brown robe', flame(0x6a4a30)),
    'H Ash grey': ('grey robe', flame(0x6a7088)),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'necro-flame.png', K, 'GREEN FLAME necromage: 8 robe colours', 'necro-flame-parts.json')
