# GRUKK, round 4 (user: 'you changed Grukk too much, now he is ugly'): back to the APPROVED Grukk (grukk2 = the game's
# design in the new style), with only a few accessories taken off: the gold arm bands, the bone necklace and two of
# the three belt skulls; with or without the crown. Skull helm, horns, hide, cloak and cleaver stay.
# python3 grukk3.py <out.png>
import sys
from pilot import part, outline
from bosses1 import big_sheet
import grukk2


def lighter(crown=True):
    p = grukk2.old['body']; g = grukk2.restyle_grid(p); h, w = len(g), len(g[0])
    if not crown:
        for y in (1, 2, 3):
            for x in range(15, 25): g[y][x] = '.'
    for y in (25, 26): g[y] = [('g' if c == 'o' else c) for c in g[y]]              # gold arm bands -> skin
    g[24] = [('g' if c in 'CR' and 13 < x < 25 else c) for x, c in enumerate(g[24])]   # bone necklace off
    for y in (29, 30, 31):                                                           # only the middle belt skull stays
        g[y] = [('U' if c in 'Cc' and not 18 < x < 22 else c) for x, c in enumerate(g[y])]
    body = part(outline(g, coloured=True), left=p['x'] - w / 2 - 1, top=p['y'] - h / 2 - 1)
    return dict(body=body, weapon=grukk2.NEW['weapon'])


S = {'a  APPROVED': ('every accessory, as you approved him', grukk2.NEW),
     'b  LIGHTER': ('no arm bands, no necklace, one belt skull', lighter()),
     'c  LIGHTER, NO CROWN': ('b without the crown', lighter(crown=False))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk3.png', S, 'GRUKK: the approved design, fewer accessories', 'grukk3-parts.json', Z=6, per=3, CW=330, RH=340)
