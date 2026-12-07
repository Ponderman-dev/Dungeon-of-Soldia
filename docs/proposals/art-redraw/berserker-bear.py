# ART REDRAW: BERSERKER = BEAR + PIT FIGHTER combined (user: 'bear and pit fighter is cool, try combine'). 6 mixes.
# Run:  python3 docs/proposals/art-redraw/berserker-bear.py <out.png>   Writes the sheet + berserker-bear-parts.json.
import sys
from heroes import hero
from knights2 import sheet, recolour
bz = __import__('berserker')

BEAR = ['.uu......uu.', 'utuu....uutU', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uukuttttukUU', 'uuuttkkttuUU', 'uwffffffffwU',
        'uuffkfffkFUU', 'uudddddddpUU', '.udkdkdkdpU.', '...dddddp...']   # bear-head hood (clearer snout) + iron muzzle
BALD = ['...ffffff...', '..ffffffffF.', '.fffffffffFF', 'ffffffffffFF', 'ffkkfffkkfFF', 'ffwkfffwkfFF', 'dddddddddddp',
        'dkdkdkdkdkdp', '.ddddddddpp.', '..dddddppp..']
WIDE = ['uuuffffuUU', 'uuffffffUU', 'fffffffFff', 'ff.ffFF.ff', '..dddodd..', '..RRRRRM..', '..ff..fF..', '..ff..fF..', '.ddd..ddp.']
SLIM = ['uuffffUu', 'uuffffFU', 'ffffffFf', '.ffffFF.', '.dddodd.', '.RRRRRM.', '.ff..fF.', '.ff..fF.', '.dd..dp.']
FLAIL = ['.s.s.', 'sssss', '.sss.', 'sssss', '.s.s.', '..d..', '..d..', '..u..', '..u..', '..U..']
ham = lambda head, body=WIDE, x=6.5: hero(head, body, bz.HAMMER, (2, 7), hand=(x, -7))
fla = lambda head, body=WIDE, x=6.5: hero(head, body, FLAIL, (2, 8), hand=(x, -7))


def fur(h, swap):  # recolour the fur only (head + body), not the weapon
    r = recolour(h, swap); r['weapon'] = h['weapon']; return r


K = {
    'A Bear + muzzle': ('brown bear hood, hammer', ham(BEAR)),
    'B Bear + flail': ('same, with the flail', fla(BEAR)),
    'C Bald + pelt': ('bald, fur on the shoulders', ham(BALD)),
    'D Black bear': ('black fur, flail', fur(fla(BEAR), dict(u=0x3a2e4a, U=0x1a1020, t=0x5a6078))),
    'E Polar bear': ('white fur, hammer', fur(ham(BEAR), dict(u=0xf4f2ea, U=0xc4cad8, t=0xefe6cf))),
    'F Slim bear': ('normal-width body, flail', fla(BEAR, SLIM, 5.5)),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'berserker-bear.png', K, 'BERSERKER: bear + pit fighter, 6 mixes', 'berserker-bear-parts.json')
