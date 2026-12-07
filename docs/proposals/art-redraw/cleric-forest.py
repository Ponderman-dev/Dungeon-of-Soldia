# ART REDRAW: CLERIC = FOREST HEALER (user's pick, cleric design 6): 8 variations of her.
# Run:  python3 docs/proposals/art-redraw/cleric-forest.py <out.png>   Writes the sheet + cleric-forest-parts.json.
import sys
from knights2 import sheet, recolour
from cleric import cl, staff, LEAF

BASE = ['..rherhehr..', '.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuffffffffUU', 'uuffkfffkFUU', 'uufffffffFUU', 'uuUfffffFUUU',
        'uuU......UUU', 'uuU......UUU']
BODY = ['.hhhhhg.', 'hhhhhhgh', 'fhhhhhgh', '.wwwwwl.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'hhhhhhgg']
WHITE = ['.wwwwwl.', 'wwwwwwlw', 'fwwwwwlw', '.hhhhhg.', '.wwwwwl.', '.wwwwwl.', 'wwwwwwll', 'hhhhhhgg']
SUNFLOWER = ['.eee.', 'euuue', 'euuue', '.eee.']
hair = lambda rows, a, b: [r.translate(str.maketrans('uU', a + b)) for r in rows]
K = {
    'A Flower crown': ('your pick, as drawn', cl(BASE, BODY, staff(LEAF))),
    'B Blond + pink': ('blond hair, pink flowers', recolour(cl(['..rhrhrhrh..'] + hair(BASE[1:], 'e', 'o'), BODY, staff(LEAF)),
                                                       dict(r=0xf4a0b8))),
    'C Leaf hood': ('green hood with leaf tips', cl(
        ['....h..h....', '...hhhhhh...', '..hhhhhhhhg.', '.hhhhhhhhhhg', 'hhhhhhhhhhgg', 'hhuuuuuuuugg', 'hhffkfffkFgg',
         'hhfffffffFgg', '.hhfffffFgg.', '..hhhhhhgg..'], BODY, staff(LEAF))),
    'D Antlers': ('small antlers with the flowers', cl(['t.t......t.t', 'ttt......ttt', '.ttrherhett.'] + BASE[1:], BODY, staff(LEAF))),
    'E Green hair': ('dark green hair, white dress', cl(['..whwewhwe..'] + hair(BASE[1:], 'g', 'G'), WHITE, staff(LEAF))),
    'F Braids': ('two braids, sunflower staff', cl(
        BASE[:6] + ['.uufffffFUU.', '.uuU....UUU.', '.ooU....Uoo.'], BODY, staff(SUNFLOWER))),
    'G Mushroom hat': ('red spotted cap', cl(
        ['...RRRRRR...', '.RRwRRRRwRM.', 'RRRRRwwRRRMM', 'RwRRRRRRRwMM', 'CCCCCCCCCCcc', '.uffffffffU.', '.uffkfffkFU.',
         '.ufffffffFU.', '..fffffffF..'], BODY, staff(LEAF))),
    'H Autumn': ('orange leaves, auburn hair', recolour(cl(BASE, BODY, staff(LEAF)),
                                                        dict(h=0xf08a30, g=0xa85018, u=0xa84a20, U=0x6a2a14))),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'cleric-forest.png', K, 'FOREST HEALER: 8 variations', 'cleric-forest-parts.json')
