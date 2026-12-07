# ENEMY REDRAW (style C), BATCH 1: the 7 early-floor enemies, ONE design each (same creatures, new style).
# The user only flags the ones to change. Run: python3 enemies1.py <out.png>   Writes enemies1-parts.json.
import sys
from pilot import Cv, PAL, part, styled, outline, rim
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
for _p in ('head', 'body'):  # user: 'change the outline': bone's brown outline -> cool grey
    _sk[_p]['art']['palette'] = ['0x%06x' % PAL['d'] if c == '0x%06x' % PAL['u'] else c for c in _sk[_p]['art']['palette']]
E['skeletonArcher'] = ('skull, ribs, bow, grey outline', _sk)


import spider3  # PICKED by the user: 'head + back', dark body, 2 px darker legs with NO outline (spider3 option d)
E['spider'] = ('head + back, 3 bare legs a side', spider3.final())

E['bandit'] = ('red bandana + scarf, short blade', hero(
    ['...RRRRRR...', '..RRRRRRRM..', '.RRRRRRRRRM.', 'RRRRRRRRRRMM', 'RRffffffffFM', 'R.ffkfffkfF.', 'M.ffkfffkfF.',
     '..MMMMMMMMM.', '..MMMMMMMMM.', '...MMMMMMM..'],
    ['tttttttu', 'ttttttuu', 'fttttuuf', '.tttttu.', '.kkkokk.', '.tttttu.', '.UU..UU.', '.UU..UU.', '.kk..kk.'],
    ['.l.', '.ls', '.ls', '.ls', '.ls', 'ooO', 'fF.', '.u.'], (1, 6), hand=(5.5, -7.5)))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies1.png', {k: v for k, v in E.items()},
          'ENEMIES 1: early floors, one design each (say which to change)', 'enemies1-parts.json')
