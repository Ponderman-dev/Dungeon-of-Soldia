# ART REDRAW: CLERIC = Forest Healer with ANTLERS (user's pick D), 8 different HAIR options (user: 'd is good but I
# don't like the hair').
# Run:  python3 docs/proposals/art-redraw/cleric-hair.py <out.png>   Writes the sheet + cleric-hair-parts.json.
import sys
from knights2 import sheet
from cleric import cl, staff, LEAF
cf = __import__('cleric-forest')

TOP = ['t.t......t.t', 'ttt......ttt', '.ttrherhett.']
LONG = cf.BASE[1:]
BOB = LONG[:5] + ['.uufffffFUU.', '...fffffF...']
BRAIDS = LONG[:5] + ['.uufffffFUU.', '.uuU....UUU.', '.ooU....Uoo.']
PIXIE = ['.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuffffffffUU', '.uffkfffkFU.', '.ufffffffFU.', '..fffffffF..', '...fffffF...']
mk = lambda rows, a='u', b='U': cl(TOP + cf.hair(rows, a, b), cf.BODY, staff(LEAF))
K = {
    '1 Brown bob': ('short, chin length', mk(BOB)),
    '2 Blond long': ('long blond', mk(LONG, 'e', 'o')),
    '3 Silver long': ('long silver-white', mk(LONG, 'l', 's')),
    '4 Braids': ('two brown braids, gold ties', mk(BRAIDS)),
    '5 Lilac long': ('long light purple', mk(LONG, 'x', 'v')),
    '6 Auburn bob': ('short orange-brown', mk(BOB, 'O', 'U')),
    '7 Green long': ('long dark green', mk(LONG, 'g', 'G')),
    '8 Black pixie': ('very short black', mk(PIXIE, 'p', 'k')),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'cleric-hair.png', K, 'FOREST HEALER with antlers: 8 hair options', 'cleric-hair-parts.json')
