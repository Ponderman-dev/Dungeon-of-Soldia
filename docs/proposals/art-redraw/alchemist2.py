# ART REDRAW: ALCHEMIST = GOGGLES (user's pick 1): 8 variations of him.
# Run:  python3 docs/proposals/art-redraw/alchemist2.py <out.png>   Writes the sheet + alchemist2-parts.json.
import sys
from knights2 import sheet
from alchemist import al, flask, COAT

HEAD = ['..u.uu.uu...', '.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uoooooooooOU', 'uowbooowboOU', 'uobbooobboOU',
        '.ufffffffFU.', '..ffwwwwfF..', '...fffffF...']
lens = lambda a: HEAD[:5] + ['uow' + a + 'ooow' + a + 'oOU', 'uo' + a * 2 + 'ooo' + a * 2 + 'oOU'] + HEAD[7:]
tint = lambda rows, a, b: [r.translate(str.maketrans('wl', a + b)) for r in rows]
K = {
    'A Goggles': ('your pick, as drawn', al(HEAD, COAT)),
    'B Yellow coat': ('yellow coat', al(HEAD, tint(COAT, 'e', 'o'))),
    'C Green lenses': ('green goggles, purple flask', al(lens('h'), COAT, flask('x', 'v', 'V'))),
    'D Wild hair': ('taller messy hair, red lenses', al(['.u..u.u..u..', 'uu.uuuuu.uu.'] + lens('r')[1:], COAT)),
    'E Ginger': ('ginger hair, orange coat', al(
        [r if 4 <= i <= 6 else r.translate(str.maketrans('u', 'O')) for i, r in enumerate(HEAD)], tint(COAT, 'r', 'R'), flask())),
    'F Apron + gloves': ('leather apron, big gloves', al(HEAD,
        ['wwwwwwlw', 'wuuuuulw', 'uuuuuuUw', '.uuuuuU.', '.uuuuuU.', '.ww..wl.', '.ww..wl.', '.uu..uU.'], flask(fist='u'))),
    'G Red scarf': ('scarf over the mouth', al(HEAD[:7] + ['.RRRRRRRRRM.', '..RRRRRRMM..', '...RRRRMM...'], COAT)),
    'H Goggles up': ('goggles on the forehead', al(
        HEAD[:2] + ['uoooooooooOU', 'uowbooowboOU', 'uuffffffffUU', 'uufwkffwkFUU', '.ufffffffFU.', '..ffwwwwfF..', '...fffffF...'], COAT)),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'alchemist2.png', K, 'GOGGLES alchemist: 8 variations', 'alchemist2-parts.json')
