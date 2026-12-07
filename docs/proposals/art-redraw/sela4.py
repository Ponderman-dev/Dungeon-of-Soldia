# SELA, round 4 (user: 'stick with the mask witch, several designs of her, same concept and colour'): the mask witch
# with hand-drawn changes: a bigger, sharper mask; a halo of mirror shards behind her head; a hem of long glass
# shards (she floats); and all three together. python3 sela4.py <out.png>
import math, sys
import pilot
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
import enemies5
import sela2
from sela2 import SHARD, SMALL

CLAWS = {27: '..lwlwlm...mnnnznnno', 28: '..l.w.l...mnnnnznnno', 29: '..l.w.l...mnnnznnnno', 30: '..w...w..mnnnnznnnno'}
BIG_MASK = {6: '............wwwwssss', 7: '...........wwwssssss', 8: '...........wwsssssss', 9: '..........wwwsNNssss', 10: '..........wwlsssNNNs',
            11: '..........wwlsssssss', 12: '..........wwwlssssss', 13: '..........wwl.ssssss', 14: '.........wwwl.lsssss', 15: '.........wwl....lsss',
            16: '........wwwl.oonnnls'}
SHARD_HEM = {40: '....mznnz.znnz.znnzo', 41: '....zzzz..zzzz..zzzz', 42: '.....zz....zz....zzz'}
HEM_MORE = ['.....zw....zw....zwz', '......w.....w.....w.']
CRACK = ((18, 7), (18, 8), (17, 9), (17, 11), (18, 12), (18, 13), (17, 14))
CRACK_BIG = ((18, 6), (18, 7), (17, 8), (17, 12), (18, 13), (18, 14), (17, 15))


def witch(mask=False, halo=False, hem=False):
    rows = rows_of(sela2.SELA)
    for d in (CLAWS, BIG_MASK if mask else {}, SHARD_HEM if hem else {}):
        for k, v in d.items(): rows[k] = v
    if hem: rows += HEM_MORE
    PAD = 7; TOP = 7 if halo else 0
    g = [['.'] * (40 + 2 * PAD) for _ in range(TOP)] + mirror('\n'.join(rows), pad=PAD); w = len(g[0])
    if halo:                                               # mirror shards radiating from behind her head
        cx, cy = PAD + 19.5, TOP + 9
        for a in (0, 26, 52, 78):
            for r10 in range(115, 175, 5):
                r = r10 / 10; x = round(cx - 0.5 + math.sin(math.radians(a)) * r); y = round(cy - math.cos(math.radians(a)) * r)
                for xx in (x, x + 1):
                    for X in (xx, w - 1 - xx):
                        if 0 <= y < len(g) and 0 <= X < w and g[y][X] == '.': g[y][X] = 'w' if r > 16 else 'l'
    for grid, x0, y0 in ((SHARD, 0, 6 + TOP + (4 if halo else 0)), (SMALL, 3, 33 + TOP)):
        for dy, r in enumerate(rows_of(grid)):
            for dx, c in enumerate(r):
                if c != '.': g[y0 + dy][x0 + dx] = c; g[y0 + dy][w - 1 - x0 - dx] = c
    for x, y in (CRACK_BIG if mask else CRACK): g[TOP + y][PAD + x] = 'd'
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'
    try: return finish(g)
    finally: pilot.EDGE[1] = old


S = {'a  AS BEFORE': ('the mask witch with glass claws', witch()),
     'b  BIG MASK': ('a bigger mask with a pointed chin', witch(mask=True)),
     'c  SHARD HALO': ('mirror shards fan out behind her head', witch(halo=True)),
     'd  GLASS HEM': ('the gown ends in long glass shards; she floats', witch(hem=True)),
     'e  ALL THREE': ('big mask + halo + glass hem', witch(True, True, True))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'sela4.png', S, 'SELA the mask witch: variants', 'sela4-parts.json', Z=5, per=3, CW=310, RH=320)
