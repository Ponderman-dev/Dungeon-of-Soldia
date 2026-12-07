# ART REDRAW: ALCHEMIST goggles (user: 'goggles adjust?'): the gold band covered his whole face, so here are 7 goggle
# shapes on the same alchemist (only head rows 4-6 change).
# Run:  python3 docs/proposals/art-redraw/alchemist-goggles.py <out.png>   Writes the sheet + alchemist-goggles-parts.json.
import sys
from knights2 import sheet
from alchemist import al, COAT
a2 = __import__('alchemist2')

H = a2.HEAD
g = lambda r4, r5, r6: al(H[:4] + [r4, r5, r6] + H[7:], COAT)
K = {
    '1 Now': ('gold band across the whole face', al(H, COAT)),
    '2 Two frames': ('two gold frames, nose showing', g('uuoooffoooUU', 'uuowbffowbUU', 'uuobbffobbUU')),
    '3 Leather strap': ('thin dark strap, blue lenses', g('uuffffffffUU', 'UUwbUUUUwbUU', 'uubbffffbbUU')),
    '4 Visor': ('one wide blue lens', g('uoooooooooOU', 'uowbbbbbbbOU', 'uobbbbbbbbOU')),
    '5 Big lenses': ('big round lenses, no frame', g('uuwbbffwbbUU', 'uubbboobbbUU', 'uubbbffbbbUU')),
    '6 Small steel': ('small steel glasses', g('uuffffffffUU', 'uusbsoosbsUU', 'uuffffffffUU')),
    '7 Goggles up': ('on the forehead, eyes showing', a2.K['H Goggles up'][1]),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'alchemist-goggles.png', K, 'ALCHEMIST: 7 goggle shapes', 'alchemist-goggles-parts.json')
