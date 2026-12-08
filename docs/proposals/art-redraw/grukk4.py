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
    put(span(6, 24, 25) + span(7, 24, 25) + span(8, 23, 25) + span(9, 22, 25), 'C', 'c')            # its shaded side
    put([(7, 0), (6, 1), (5, 2), (5, 3), (31, 0), (32, 1), (33, 2), (33, 3)], 'c', 'C')             # horn tips catch light
    put(span(13, 13, 14), 'g', 'h')                                                                 # brow
    put(span(14, 23, 25) + span(15, 23, 25), 'g', 'G')                                              # far cheek in shadow
    put([(x, 19) for x in range(6, 34, 4)] + [(x, 20) for x in range(8, 34, 4)], 't', 'u')          # fur ticks on the hide
    put(span(17, 27, 34) + span(18, 27, 35), 't', 'u')                                              # hide: shaded side
    put([(4, y) for y in range(23, 32)], 'g', 'h')                                                  # left arm
    put([(34, y) for y in range(27, 32)] + [(35, y) for y in range(27, 32)], 'g', 'G')              # right arm in shadow
    put(span(25, 10, 12), 'g', 'h')                                                                 # belly light
    put(span(25, 26, 29) + span(26, 25, 29) + span(23, 27, 30), 'g', 'G')                           # belly shadow
    put([(5, y) for y in range(34, 39)] + [(6, y) for y in range(36, 38)], 'M', 'R')                # cloak fold
    put(span(41, 11, 13) + span(41, 23, 25), 'U', 'u')                                              # boots
    body = part(outline(g, coloured=True), left=p['x'] - w / 2 - 1, top=p['y'] - h / 2 - 1)
    return dict(body=body, weapon=grukk2.NEW['weapon'])


S = {'BEFORE': ('c from the last sheet, flat', grukk3.lighter(crown=False)),
     'SHADED': ('light and shadow added by hand', shaded())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk4.png', S, 'GRUKK: shaded like the other bosses', 'grukk4-parts.json', Z=7, per=2, CW=380, RH=380)
