# ENEMY REDRAW (style C), BATCH 1: the 7 early-floor enemies, ONE design each (same creatures, new style).
# The user only flags the ones to change. Run: python3 enemies1.py <out.png>   Writes enemies1-parts.json.
import sys
from pilot import Cv, PAL, part, styled, outline
from heroes import hero
from knights2 import sheet
import slime

E = {}
E['slime'] = ('dome (option a)', slime.S['a  DOME'][1])

E['goblin'] = ('big ears, fangs, club', hero(
    ['....gggggggg....', '...gggggggggG...', 'gg.gggggggggG.gg', 'ggggggggggggGggG', '.gggkgggkgggGgG.',
     '..ggkgggkgggGG..', '...ggggggggGG...', '...gwgggwggGG...', '....GGGGGGGG....'],
    ['ggggggGg', 'gggggGGg', '.uuuuuU.', '.uutuuU.', '.gg..gG.', '.GG..GG.'],
    ['.ttt.', 'ttttu', 'ttttu', '.tuu.', '..u..', '..u..', '.ggG.', '..u..'], (2, 6), hand=(5.5, -5)))

E['bat'] = ('round body, wide wings', dict(body=part(styled('C', [
    '.......x.....x.......', '.vv....xx...xx....vv.', 'vvvv...xxxxxxx...vvvV', 'vvvvvv.xxxxxxx.vvvvvV',
    'vvvvvvvxkxxxkxvvvvvVV', 'vVvvvvvxkxxxkxvvvvVvV', 'V.VvVvvxxxxxxxvVvV.V.', '.......xwxxxwv.......',
    '........vvvvv........']), bottom=0)))

E['rat'] = ('grey, pink tail and ears', dict(body=part(styled('C', [
    '..........ss.ss...', '..........sFssFs..', '.....sssssssssss..', '...ssssssssssksss.', 'F.sssssssssssksssF',
    '.FFsssssssssssssw.', '...sdddddddddddd..', '...dd.dd...dd.dd..']), bottom=0)))

_sk = hero(
    ['..CCCCCCCC..', '.CCCCCCCCCc.', 'CCCCCCCCCCcc', 'CCCCCCCCCCcc', 'CCkkCCCkkCcc', 'CCkkCCCkkCcc', '.CCCCkCCCcc.',
     '..CCCCCCcc..', '..CkCkCkCc..', '..cccccccc..'],
    ['.CCCCCc.', 'CCkkkkcC', 'CcCCCCcC', '.CkkkkC.', '..CCCc..', '.CCCCCc.', '.CC..Cc.', '.CC..Cc.', '.cc..cc.'],
    ['.t...', '..u..', '...u.', '...u.', '...u.', '..CCc', '...u.', '...u.', '...u.', '..u..', '.t...'], (3, 5),
    hand=(5.5, -7))
_bow = _sk['weapon']['art']  # the string goes on after the outline so the bow stays open inside
_bow['palette'].append('0x%06x' % PAL['l']); _si = '0123456789abcdefghijklmnopqrstuvwxyz'[len(_bow['palette']) - 1]
_bow['rows'] = [r if not 2 <= i <= 10 else r[:2] + _si + r[3:] for i, r in enumerate(_bow['rows'])]
E['skeletonArcher'] = ('skull, ribs, bow', _sk)


def _spider():
    cv = Cv(26, 12)
    def line(pts, c):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n + 1): cv.px(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)
    for legs in ([(9, 5), (3, 0), (0, 11)], [(8, 8), (5, 6), (5, 11)]):  # 2 clear legs a side, 4 px apart
        line(legs, 'V'); line([(25 - x, y) for x, y in legs], 'V')
    cv.ell(8, 2, 17, 11, 'V')
    cv.px(10, 4, 'v'); cv.px(11, 4, 'v'); cv.px(10, 5, 'v')
    for x in (10, 14): cv.rect(x, 7, x + 1, 8, 'R')
    cv.px(10, 7, 'r'); cv.px(14, 7, 'r')
    cv.px(12, 10, 'w'); cv.px(13, 10, 'w')
    return dict(body=part(outline(cv.g), bottom=0))  # dark body: black outline (a purple one would vanish)
E['spider'] = ('dark, red eyes, 4 clear legs', _spider())

E['bandit'] = ('red bandana + scarf, short blade', hero(
    ['...RRRRRR...', '..RRRRRRRM..', '.RRRRRRRRRM.', 'RRRRRRRRRRMM', 'RRffffffffFM', 'R.ffkfffkfF.', 'M.ffkfffkfF.',
     '..MMMMMMMMM.', '..MMMMMMMMM.', '...MMMMMMM..'],
    ['tttttttu', 'ttttttuu', 'fttttuuf', '.tttttu.', '.kkkokk.', '.tttttu.', '.UU..UU.', '.UU..UU.', '.kk..kk.'],
    ['.l.', '.ls', '.ls', '.ls', '.ls', 'ooO', 'fF.', '.u.'], (1, 6), hand=(5.5, -7.5)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies1.png', {k: v for k, v in E.items()},
          'ENEMIES 1: early floors, one design each (say which to change)', 'enemies1-parts.json')
