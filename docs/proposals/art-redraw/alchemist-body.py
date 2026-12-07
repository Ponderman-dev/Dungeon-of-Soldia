# ART REDRAW: ALCHEMIST with the VISOR (user's pick) + 'maybe something on the body': 8 body ideas.
# Run:  python3 docs/proposals/art-redraw/alchemist-body.py <out.png>   Writes the sheet + alchemist-body-parts.json.
import sys
from heroes import hero
from knights2 import sheet
from alchemist import al, flask, COAT
a2 = __import__('alchemist2')

VISOR = a2.HEAD[:4] + ['uoooooooooOU', 'uowbbbbbbbOU', 'uobbbbbbbbOU'] + a2.HEAD[7:]
LEGS = ['.ww..wl.', '.uu..uU.']
K = {
    'A Plain': ('white coat, nothing added', al(VISOR, COAT)),
    'B Bandolier': ('chest strap with 2 vials', al(VISOR,
        ['wwwwwulw', 'wwwhuwlw', 'fwruwwlw', '.wuwwwl.', '.uuuuuU.', '.wwwwwl.'] + LEGS)),
    'C Apron': ('brown leather apron', al(VISOR,
        ['wwwwwwlw', 'wuuuuulw', 'fuuuuuUw', '.uuuuuU.', '.uuuuuU.', '.ww..wl.'] + LEGS)),
    'D Vial belt': ('3 coloured vials on his belt', al(VISOR,
        ['wwwwwwlw', 'wwwwwwlw', 'fwwwwwlw', '.wwwwwl.', '.uuuuuU.', '.hwrwxl.'] + LEGS)),
    'E Red scarf': ('red scarf at the neck', al(VISOR, ['RRRRRRRM'] + COAT[1:])),
    'F Stains': ('green splashes on the coat', al(VISOR,
        ['wwwwwwlw', 'wwhwwwlw', 'fwwwwhlw', '.whwwwl.', '.uuuuuU.', '.wwwhwl.'] + LEGS)),
    'G Yellow rubber': ('yellow collar, gloves, hem, boots', al(VISOR,
        ['eeeeeeoe', 'wwwwwwlw', 'ewwwwwlw', '.wwwwwl.', '.uuuuuU.', '.eeeeeo.', '.ww..wl.', '.ee..eo.'], flask(fist='e'))),
    'H Back tank': ('green tank on his back', hero(VISOR,
        ['ddwwwwwwlw', 'hdwwwwwwlw', 'hdfwwwwwlw', 'hd.wwwwwl.', 'dd.uuuuuU.', '...wwwwwl.', '...ww..wl.', '...uu..uU.'],
        flask(), (2, 1), hand=(6.5, -5.5))),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'alchemist-body.png', K, 'VISOR alchemist: 8 things on the body', 'alchemist-body-parts.json')
