# GRUKK + THE BROOD MOTHER redrawn pixel by pixel to match the other seven bosses (user). Grukk loses most of his
# accessories (no crown, no belt of skulls, no cloak): a squat goblin warlord in a horned skull helm, hide on his
# shoulders, one belt, his cleaver. The Brood Mother keeps her picked look (heavy body, dark legs, eight eyes, dim
# branching veins) with a hand-drawn, shaded body. python3 early-bosses.py <out.png>
import sys
import pilot
from pilot import Cv
from bosses1 import big_sheet
from twins import finish, mirror, rows_of
from brood4 import limb
import brood9   # purple Y / J / L + the dim vein reds 1 / 2 / 3

pilot.FAM.update({'1': 5, '2': 5, '3': 5})

GRUKK = '''
....c...............
....Cc..............
.....CC.............
.....cCC......cccccc
......cCCc..ccCCCCCC
.......cCCCcCCCCCCCC
........cCCCCCCCCCCC
...........cCkkCCCCC
...........cCCkkkCCC
...........cCwCwCwCw
..........GgggGGGGgg
..........GggggGRRgg
..........Gggggggggg
.........GGgggggGGgg
.........GgwggggGGGG
.........GgwwggGgggg
....uuuu..GggggGGggg
..uutttuuuuGGGGGGggg
.uttttttuuuUgggggggg
utttuttttuuUgggGgggg
uttutttttuUggggGgggg
UuuuuuuuuUgggggGGGGG
.GggggggGUgggggggggg
GgghggggG.Gggggggggg
GghgggggG.GggggggggG
GggggggGG.GGgggggggg
GgggggggG.UUUUUUUUUU
UuuuuuuuU.UuuuuuuuCC
UutuuuuuU.UUUUUUUUCC
UUUUUUUUU.MRRRRRRMRR
GgggggggG.MRRRRRRMRR
GgGgGgggG..MRRRRMRRR
.GGGGGGG...GggggGMRR
...........GggggG.MR
...........GggggG...
..........UUUUUUUU..
..........Uuutuuuu..
..........UUUUUUUU..
'''
CLEAVER = '''
..sssssssss
.slllllllls
sllwwllllls
sllwlllllls
sllllllldls
sllllllllls
slllllldlls
sllllllllls
.slllllllls
..sssssssss
....uU.....
....uU.....
....uU.....
....uU.....
....uU.....
'''


def grukk():
    PAD = 2; g = mirror(GRUKK, pad=PAD)
    for dy, r in enumerate(rows_of(CLEAVER)):
        for dx, c in enumerate(r):
            if c != '.': g[15 + dy][PAD + 29 + dx] = c
    old = pilot.EDGE[1]; pilot.EDGE[1] = 'd'
    try: return finish(g)
    finally: pilot.EDGE[1] = old


BROOD = '''
..........L...
......L...L..L
......L..LL..L
..L...LL.LL.LL
..LL..YYYYYYYY
...LYYYvvvYYYY
...YYvvvvvYYYY
..YYvvvvYYYY3Y
.YYvvvYYYY3YY3
.YYvvYYY33YY3Y
YYvvYYYYYY3Y11
YYvYYY3YYY3122
YYvYYYY33YY122
YYYYYYYYY33122
YYYYYY3YYYY311
YYYYYYY3YY3YY3
YYYYY33Y3YYYY3
YYYYYYYYY3YYY3
JYYYYYYY3YYYYY
JYYYYYYYYYYYY3
JJYYYYYYYYYYYY
.JYYYYYYYYYYYY
.JJYYYYYYYYYYY
..JJYYYYYYYYYY
...JJJYYYYYYYY
....JJJJJYYYYY
......VYYYYJJJ
.....VYYvvYYYY
.....YYvvYYYYY
.....YYYeeYYee
.....YYYeeYYee
.....YYYYYYYYY
.....JYYeYYeYY
......JYYYYYYY
......JJYYYJJJ
.......LLLLJLL
.......LLvLJLv
.......LLLLJLL
.......LLLLJLL
........LLL.LL
..........w...
..........ww..
...........ww.
............w.
'''


def brood():
    W, H, O = 65, 46, 6
    body = [['.'] * W for _ in range(H)]
    for y, r in enumerate(rows_of(BROOD)):
        full = '.' * 19 + r                      # columns 19..32, then mirrored round column 32
        for x, c in enumerate(full + full[-2::-1]): body[2 + y][x] = c
    g = pilot.outline([[('.' if c == 'V' and False else c) for c in r] for r in body], coloured=True)
    lg = Cv(W, H)                                 # the picked legs: thick, dark, tapered, light knees
    for sh, kn, ft in (((25, 22), (7, 7), (0, 39)), ((25, 25), (13, 14), (8, 39)), ((25, 28), (18, 21), (15, 39)), ((26, 30), (22, 28), (22, 39))):
        sh, kn, ft = [(x, y + O) for x, y in (sh, kn, ft)]
        limb(lg, sh, kn, 6, 5, 'L'); limb(lg, kn, ft, 5, 3, 'L'); lg.rect(kn[0], kn[1], kn[0] + 4, kn[1] + 1, 'Y')
    lit = [(x, y) for y in range(1, H) for x in range(W) if lg.g[y][x] == 'L' and lg.g[y - 1][x] == '.']
    for x, y in lit:                              # leg shading (user asked): the top edge of every leg catches the light
        lg.g[y][x] = 'Y'
        if y + 1 < H and lg.g[y + 1][x] == 'L': lg.g[y + 1][x] = 'V'                  # a softer step under it
    for y in range(H):                            # the long lower legs: a lit OUTER edge all the way down to the foot
        for x in range(1, W // 2):
            if lg.g[y][x] == 'L' and lg.g[y][x - 1] == '.': lg.g[y][x] = 'V'
    for y in range(H):
        for x in range(W // 2): lg.g[y][W - 1 - x] = lg.g[y][x]
    g = [[bb if bb != '.' else (lg.g[y - 1][x - 1] if 0 < y <= H and 0 < x <= W else '.') for x, bb in enumerate(br)] for y, br in enumerate(g)]
    from slime import crop
    return dict(body=pilot.part(crop(g), bottom=0))


S = {'GRUKK': ('skull helm, hide shoulders, one belt, cleaver', grukk()),
     'THE BROOD MOTHER': ('same picked look, hand-drawn shaded body', brood())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'early-bosses.png', S, 'GRUKK + BROOD MOTHER: redrawn to match', 'early-bosses-parts.json', Z=6, per=2, CW=460, RH=340)
