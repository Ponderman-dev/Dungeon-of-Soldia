# ENEMY REDRAW (style C), BATCH 5: the last 6 regular enemies, ONE design each. Run: python3 enemies5.py <out.png>
import sys
import pilot
from pilot import PAL, part, styled
from heroes import hero
from knights2 import sheet
from slime import make, eyes

# two colour families the master palette lacks: imp pink, banshee teal (outline = their own dark, never ink)
pilot.PAL.update(i=0xe0559a, I=0x8a2f66, z=0xa4dfe4, n=0x5fa3b0, m=0x346878)
pilot.FAM.update(i=10, I=10, z=11, n=11, m=11); pilot.EDGE.update({10: 'I', 11: 'm'})
pilot.DARK.update(i='I', z='n', n='m')

E = {}
one = lambda rows: dict(body=part(styled('C', rows), bottom=0))

_imp = one(['I.........I', 'II.......II', '.iiiiiiiii.', 'iiiiiiiiiiI', 'iikiiiikiiI', 'iikiiiikiiI', 'iiiwiiwiiiI', '.iiiiiiiiI.',
            '..iiiiiI...', '.iiiiiiiI..', '..iiiiiI...', '..ii..iI...', '..II..II...'])
_imp['weapon'] = part(styled('C', ['.l.', '.ls', '.ls', 'ooO', 'iI.', '.u.']), grip=(5.5, -3), anchor=(2.5, 5.5))
E['blinkimp'] = ('pink imp with a dagger', _imp)

def d(cv):
    cv.ell(1, 0, 14, 13, 'n'); cv.rect(1, 6, 2, 14, 'n'); cv.rect(13, 6, 14, 12, 'n')
    cv.poly([(4, 8), (11, 8), (13, 17), (9, 15), (8, 18), (6, 15), (2, 17)], 'z'); cv.ell(4, 2, 11, 10, 'z')
def f(cv):
    cv.rect(5, 5, 6, 6, 'k'); cv.rect(9, 5, 10, 6, 'k'); cv.rect(7, 8, 8, 10, 'k'); cv.px(5, 3, 'w'); cv.px(6, 3, 'w')
E['banshee'] = ('pale teal ghost, long hair, screaming', make(d, f, 16, 19))

E['sentinel'] = ('a guardian cut from blue crystal', one([
    '......bb......', '.....bwbB.....', '....bbwbBB....', '....bkbbkB....', '....bkbbkB....', '.....bbBB.....', '.b..bbbbBB..b.',
    'bwbbbbwbbBBbbB', 'bbBbbwbbbBBbBB', '.bB.bbbbBB.bB.', '.bB.bbbbBB.bB.', '.B...bbBB...B.', '....bbbbBB....', '....bb..BB....',
    '....bb..BB....', '...bbb..BBB...']))

_ga = hero(
    ['....uuuuuuuR....', '...uuuuuuuuuU...', 'gg.gggggggggG.gg', 'ggggggggggggGggG', '.gggkgggkgggGgG.', '..ggkgggkgggGG..',
     '...ggggggggGG...', '...gwgggwggGG...', '....GGGGGGGG....'],
    ['uuuuuuUu', 'guuuuuUg', '.uuuuuU.', '.uutuuU.', '.gg..gG.', '.GG..GG.'],
    ['.t...', '..u..', '...u.', '...u.', '...u.', '..ggG', '...u.', '...u.', '...u.', '..u..', '.t...'], (3, 5), hand=(5.5, -5))
_bow = _ga['weapon']['art']  # bow string, drawn after the outline (same trick as the hero archer)
_bow['palette'].append('0x%06x' % PAL['l']); _si = '0123456789abcdefghijklmnopqrstuvwxyz'[len(_bow['palette']) - 1]
_bow['rows'] = [r if not 2 <= i <= 10 else r[:2] + _si + r[3:] for i, r in enumerate(_bow['rows'])]
E['goblinArcher'] = ('the goblin in a leather cap, with a bow', _ga)

E['ice_knight'] = ('ice armour, horned helm, glowing visor', hero(
    ['w..........w', 'ww.bbbbbb.ww', '.wbbbbbbbbB.', '.bbbbbbbbbBB', '.bNNNNNNNbBB', '.bNwNNNwNbBB', '.bNwNNNwNbBB', '.bbbbNbbbbBB',
     '..bbbbbbbBB.'],
    ['bbbbbbBb', 'bbwbbbBb', 'bbbbbbBb', '.bbbbBB.', '.NNwNNN.', '.bbbbBB.', '.bb..bB.', '.bb..bB.', '.BB..BB.'],
    ['.w.', '.wb', '.wb', '.wb', '.wb', '.wb', '.wb', 'BBB', 'bbB', '.N.'], (1, 8), hand=(5.5, -7)))

def d(cv): cv.ell(2, 2, 11, 11, 'v'); cv.poly([(4, 9), (9, 9), (8, 13), (10, 15), (6, 13)], 'v'); cv.poly([(4, 4), (5, 0), (8, 3)], 'v')
def f(cv): cv.ell(4, 4, 9, 9, 'p'); eyes(cv, 5, 8, 5, 'x')
E['shadeWisp'] = ('a purple shadow flame, glowing eyes', make(d, f, 14, 16))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies5.png', E,
          'ENEMIES 5: the last regular enemies, one design each (say which to change)', 'enemies5-parts.json')
