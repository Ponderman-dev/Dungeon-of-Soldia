# ENEMY REDRAW: LAVA HOUND options (flagged in batch 4). python3 hound.py <out.png>
import sys
from pilot import part, styled
from knights2 import sheet
from slime import make, eyes

S = {}
def one(rows):  # user: 'a bit longer legs' -> the upper leg row twice more (+2 px)
    rows = rows[:-1] + [rows[-2]] * 2 + rows[-1:]
    return dict(body=part(styled('C', rows), bottom=0))

S['a  MOLTEN BELLY'] = ('rock back, glowing lava belly', one([
    '.............u..u...', '.e..........uuuuuu..', 'eoe..uuuuuu.uuuuuuu.', '.oo.uuuuuuuuuueuuuuu', '..ouuuuuuuuuuueuuuuu',
    '...ouoouoouoouuooow.', '...ooooooooooouuuu..', '...oo.oo...oo.oo....', '...uu.uu...uu.uu....']))

S['b  STONE WOLF'] = ('grey stone, big head, fire in the jaw', one([
    '..........d....d..', '..........ssssss..', '.o.......ssssssss.', 'oeo......sesssess.', '.o.sssssssesssessd',
    '..ssssosssssssssdd', '..sssossossswoowd.', '..ssssssssddddd...', '..ss.ss...ss.ss...', '..dd.dd...dd.dd...']))

S['c  HELLHOUND'] = ('red dog, a mane of flames', one([
    '.....e..e..e.......', '....eoeeoeeoe.R.R..', '.o..ooooooooo.RRRR.', 'oeo.RRRRRRRRRRRRRRR', '.oRRRRRRRRRRRReRRRR',
    '..RRRRRRRRRRRReRRRw', '..RRRRRRRRRRRRRRMM.', '..RRMRRMMMMRRMR....', '..RR.RR....RR.RR...', '..MM.MM....MM.MM...']))

def d(cv):
    cv.px(0, 3, 'e'); cv.px(0, 4, 'o'); cv.px(1, 4, 'o'); cv.px(1, 5, 'o')
    for x in (2, 8, 12, 15): cv.rect(x, 12, x + 1, 15, 'u')
    cv.ell(1, 5, 11, 12, 'u'); cv.ell(7, 1, 18, 11, 'u')
    cv.poly([(8, 4), (8, 0), (11, 2)], 'u'); cv.poly([(17, 4), (17, 0), (14, 2)], 'u')
def f(cv):
    eyes(cv, 10, 15, 5, 'e'); cv.rect(12, 8, 13, 8, 'k'); cv.px(12, 9, 'o'); cv.px(13, 9, 'o')
    for p in ((3, 8), (4, 7), (5, 9), (6, 8), (9, 3), (16, 9)): cv.px(*p, 'o')
S['d  MAGMA PUP'] = ('chunky, big head, looks at you', make(d, f, 20, 16, keep='kwero'))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'hound.png', S, 'LAVA HOUND: 4 kinds', 'hound-parts.json')
