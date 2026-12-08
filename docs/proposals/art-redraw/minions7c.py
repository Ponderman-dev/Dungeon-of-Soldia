# MINION REDRAW, ICE SPIRIT KNIGHT: the PICK = E (horned, no eyes) with cleaner shading: one shadow block on the
# right of each mass (helm, chest, far arm, far leg), light left. Parts: body + head + weapon.
# python3 minions7c.py <out.png>
import sys
import pilot
from pilot import part, outline
from twins import rows_of, mirror
from bosses1 import big_sheet
import minions7b as m

DOWN = {'z': 'n', 'n': '6'}


def shade(g, frm): return [[(DOWN.get(c, c) if x >= frm else c) for x, c in enumerate(r)] for r in g]


def knight():
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'm'
    b = outline(shade(mirror(m.E_BODY), 9), coloured=True); h = outline(shade(mirror(m.E_HEAD), 8), coloured=True)
    w = outline([list(r) for r in rows_of(m.SWORD)], coloured=True)
    pilot.EDGE[1] = old
    return dict(body=part(b, bottom=0), head=part(h, bottom=-len(b) + 3),
                weapon=part(w, left=5, top=-5 - len(w), anchor=[len(w[0]) / 2, len(w) - 2]))


S = {'ICE SPIRIT KNIGHT': ('E with one clean shadow side', knight())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions7c.png', S, 'ICE SPIRIT KNIGHT: E, cleaner shading', 'minions7c-parts.json', Z=9, per=2, CW=270, RH=320)
