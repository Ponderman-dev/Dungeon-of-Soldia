# ART REDRAW: Sun Knight, red kite shield, CHAINMAIL in DARK RED (user: '4 but chain mail is dark red').
# Run:  python3 docs/proposals/art-redraw/sun-mail.py <out.png>   Writes the sheet + sun-mail-parts.json.
import sys
from pilot import part, styled
from heroes import hero
from knights import SWORD
from knights2 import sheet, recolour
sk = __import__('sun-knight')
sh = __import__('sun-shirts')

def mail(a, b, sash):  # a / b = the two mail tones, sash = belt row
    rows = ['s' + (a + b) * 3 + 's', 'l' + (b + a) * 3 + 'l', 'l' + (a + b) * 3 + 'l', '.' + (b + a) * 3 + '.', sash, '.' + (a + b) * 3 + '.']
    h = hero(sk.FEATHER + sk.HELM, rows + sh.LEGS, SWORD, (2, 8))
    h['shield'] = part(styled('C', sh.KITE), bottom=-1, cx=-5)
    return h

K = {
    'A Dark red': ('dark red mail, gold belt', mail('M', 'R', '.OOoOOO.')),
    'B Darker': ('deeper red, gold belt', recolour(mail('M', 'R', '.OOoOOO.'), dict(R=0x9a2a34, M=0x5a1626))),
    'C Flat dark red': ('one tone, no rings', mail('M', 'M', '.OOoOOO.')),
    'D Dark red, brown belt': ('leather belt', mail('M', 'R', '.uuuouU.')),
}
# the recolour in B must not touch the shield or the feather: put the normal ones back
_n = mail('M', 'R', '.OOoOOO.'); K['B Darker'][1]['shield'] = _n['shield']; K['B Darker'][1]['head'] = _n['head']

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sun-mail.png', K, 'SUN KNIGHT: dark red chainmail', 'sun-mail-parts.json')
