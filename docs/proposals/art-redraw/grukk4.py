# GRUKK, round 5 (user: 'c, now make his shading like the rest'): the approved Grukk without crown / arm bands /
# necklace / side skulls, with hand-placed light and shadow like the other bosses: light on the skull, horns, brow,
# left arm and belly; shadow on the far cheek, right arm, hide and belly. Highlights kept small.
import sys
from pilot import part, outline
from bosses1 import big_sheet
import grukk2, grukk3


def shaded():
    p = grukk2.old['body']; g = grukk2.restyle_grid(p); h, w = len(g), len(g[0])
    for y in (1, 2, 3):
        for x in range(15, 25): g[y][x] = '.'
    for y in (25, 26): g[y] = [('g' if c == 'o' else c) for c in g[y]]
    g[24] = [('g' if c in 'CR' and 13 < x < 25 else c) for x, c in enumerate(g[24])]
    for y in (29, 30, 31): g[y] = [('U' if c in 'Cc' and not 18 < x < 22 else c) for x, c in enumerate(g[y])]

    def put(cells, frm, to):
        for x, y in cells:
            if g[y][x] == frm: g[y][x] = to
    span = lambda y, x0, x1: [(x, y) for x in range(x0, x1 + 1)]
    block = lambda x0, x1, y0, y1: [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    # clean shading (user: the first try was messy): light from the top left, so the RIGHT side of every mass is one
    # solid block of shadow. No ticks, no dots, no lone highlight dashes.
    put(block(23, 25, 5, 9), 'C', 'c')                      # skull
    put(block(22, 24, 13, 15), 'g', 'G')                    # face
    put(block(28, 35, 17, 21), 't', 'u')                    # hide
    put(block(26, 35, 23, 23) + block(24, 29, 24, 26), 'g', 'G')   # belly
    put(block(34, 36, 25, 32), 'g', 'G')                    # right arm
    put(block(4, 4, 25, 31), 'g', 'h')                      # one light edge on the near arm
    body = part(outline(g, coloured=True), left=p['x'] - w / 2 - 1, top=p['y'] - h / 2 - 1)
    return dict(body=body, weapon=grukk2.NEW['weapon'])


S = {'BEFORE': ('c from the last sheet, flat', grukk3.lighter(crown=False)),
     'SHADED': ('light and shadow added by hand', shaded())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk4.png', S, 'GRUKK: shaded like the other bosses', 'grukk4-parts.json', Z=7, per=2, CW=380, RH=380)
