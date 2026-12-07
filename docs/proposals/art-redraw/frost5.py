# THE FROST WARDEN (picked: frost4 'c THICK + CROWN + DARK') + his SHIELD: the 3 armour plates (2 shoulder plates and
# a breastplate, `plates` in enemies.json) hand-drawn to sit on the new body; they break chest -> right -> left.
# python3 frost5.py <out.png>
import sys
import pilot
from bosses1 import big_sheet
from twins import finish
from frost4 import CROWN, BODY, plates

W = 27
# user: 'his armor needs to be bluish to differentiate': the plates are BLUE ice, the body stays teal
pilot.PAL.update(E=0x6f9bea, D=0x5580d8, H=0xb8d2f8, K=0x3b5fc4); pilot.FAM.update(E=12, D=12, H=12, K=12); pilot.EDGE[12] = 'K'
BLUE = dict(z='E', n='D', w='H', m='K')
SHOULDER = (0, 14, '''
.mmmmmmmmmmmmm.
mzwwwzzzzzzzznm
mzwzzzzzzzzznnm
mzzzzzzzzzznnnm
mzzzzzzzzznnnnm
mnzzzzzznnnnnm.
.mnnnnnnnnnmm..
..mmmmmmmmm....
''')
CHEST = (16, 15, '''
mmmmmmmmmmm
mzwwzzzzzzz
mzwzzzzzzzn
mzzzzzzzzzn
mzzzzzzzzzn
mzzzzzzzznn
mnzzzzzzznn
.mzzzzzzznn
.mnzzzzzznn
..mnzzzznnn
...mnzznnnn
....mnnnnnn
.....mmnnnn
.......mmmm
''')


def warden(left=False, right=False, chest=False):
    g = [list(r + r[::-1]) for r in plates(CROWN + BODY)]
    def lay(piece, flip):
        x0, y0, t = piece
        for dy, r in enumerate(t.strip('\n').split('\n')):
            for dx, c in enumerate(r):
                if c != '.': g[y0 + dy][(2 * W - 1 - (x0 + dx)) if flip else x0 + dx] = BLUE[c]
    if left: lay(SHOULDER, False)
    if right: lay(SHOULDER, True)
    if chest: lay(CHEST, False); lay(CHEST, True)
    return finish(g)


S = {
    '3 PLATES': ('full shield: chest + both shoulders', warden(True, True, True)),
    '2 PLATES': ('chest plate broken', warden(True, True)),
    '1 PLATE': ('one shoulder left', warden(True)),
    'NO PLATES': ('shield gone: the bare warden', warden()),
}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'frost5.png', S, 'THE FROST WARDEN: his ice shield plates', 'frost5-parts.json', Z=5, per=4, CW=310, RH=290)
