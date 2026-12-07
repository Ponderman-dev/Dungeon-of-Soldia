# ART REDRAW: ARCHER round 3: GREEN stays her main colour (user: 'noo, let's stick with green main'). 8 green archers.
# Run:  python3 docs/proposals/art-redraw/archer3.py <out.png>   Writes the sheet + archer3-parts.json.
import sys
from knights2 import sheet
import archer as a1
from archer import archer, HOOD, tr

TUNIC = ['ggggggGg', 'ggggggGg', 'fgggggGf', '.guuuuU.', '.gggggG.', '.uu..uU.', '.uu..uU.', '.UU..UU.']
leaf = tr(HOOD, 'h', 'g'); leaf[5] = 'hhoffffffogg'
K = {
    'A Green hood': ('the closest to today', a1.K['1 Green hood'][1]),
    'B Ranger cap': ('feathered cap, blond hair', a1.K['2 Ranger cap'][1]),
    'C Elf': ('long ears, gold hair, white bow', a1.K['3 Elf'][1]),
    'D Hood + braid': ('blond braid, green cape', archer(
        HOOD[:8] + ['egfffffffFG.', 'eegffffffG..', 'eoGGGGGGG...'],
        ['GgggggGG', 'GgggggGG', 'fgggggGf', 'GguuuuUG', 'GgggggGG', 'Guu..uUG', '.uu..uU.', '.UU..UU.'])),
    'E Fur trim': ('green hood, brown fur', archer(
        ['...gggggg...', '..ggggggggG.', '.ggggggggggG', 'ggttttttttGG', 'gtffffffffgG', 'gtfwkffwkFGG', 'gtfffffffFGG',
         '.ttfffffFtG.', '..tttttttG..'],
        ['gggggggG', 'ttggggGt', 'fuuuuuUf', '.uuuuuU.', '.UUoUUU.', '.GGGGGG.', '.GG..GG.', '.GG..GG.', '.UU..UU.'])),
    'F Red ponytail': ('no hood, red hair', archer(
        ['...RRRRRR...', '..RRRRRRRRM.', '.RRRRRRRRRMM', 'hhhhhhhhhhhg', 'RRffffffffMM', 'RRfwkffwkFMM', 'RRfffffffFM.',
         'RRMfffffF...', 'RRM.........', '.RM.........'], TUNIC)),
    'G Leaf green': ('bright green hood, gold trim', archer(leaf,
        ['hhhhhhgh', 'hhhhhhgh', 'fhhhhhgf', '.hoooog.', '.hhhhhg.', '.uu..uU.', '.uu..uU.', '.UU..UU.'])),
    'H Beret': ('green beret, red scarf', archer(
        ['....gggg....', '..ggggggggG.', '.gggggggggGG', 'ggggggggggGG', '.uffffffffU.', '.ufwkffwkFU.', '.ufffffffFU.',
         '.uufffffFUU.', '...fffffF...'],
        ['RRRRRRRM', 'ggggggGg', 'fgggggGf', '.guuuuU.', '.gggggG.', '.GG..GG.', '.GG..GG.', '.UU..UU.'])),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'archer3.png', K, 'ARCHER: green stays the main colour, 8 designs', 'archer3-parts.json')
