# ART REDRAW: ARCHER, 7 designs in style C (hero 4). All clearly an archer (she keeps the bow), each with its own
# outline and colours; no costumes, not just small tweaks (what worked for the rogue).
# Run:  python3 docs/proposals/art-redraw/archer.py <out.png>   Writes the sheet + archer-parts.json.
import sys
import pilot
from heroes import hero, HEROES
from knights2 import sheet

D36 = '0123456789abcdefghijklmnopqrstuvwxyz'


def archer(head, body, limb='u', tip='t', string='l'):
    """Bow = outlined limb + a thin string drawn AFTER the outline (so the bow stays open inside)."""
    rows = ['.' + tip + '..', '..' + limb + '.'] + ['...' + limb] * 7 + ['..' + limb + '.', '.' + tip + '..']
    h = hero(head, body, rows, (3, 5), hand=(7.5, -7))  # held out in front, so the bow never covers her face
    a = h['weapon']['art']; a['palette'].append('0x%06x' % pilot.PAL[string]); si = D36[len(a['palette']) - 1]
    a['rows'] = [r if not 2 <= i <= 10 else r[:2] + si + r[3:] for i, r in enumerate(a['rows'])]
    return h


tr = lambda rows, a, b: [r.translate(str.maketrans('gG', a + b)) for r in rows]
HOOD = ['........w...', '...ggggwG...', '..gggggggG..', '.gggggggggG.', 'ggggggggggGG', 'ggGffffffGGG', 'ggffkfffkFGG',
        'ggffkfffkFGG', '.gfffffffFG.', '..gffffffG..', '...GGGGGG...']
K = {}
K['1 Green hood'] = ('the closest to today', archer(HOOD,
    ['ggggguGg', 'gggguGGg', 'fgguggGf', '.guuuuU.', '.gggggG.', '.gggggG.', '.GG..GG.', '.GG..GG.', '.uu..uU.']))
K['2 Ranger cap'] = ('feathered cap, blond hair', archer(
    ['.........R..', '....ggggR...', '..gggggggRG.', '.ggggggggggG', 'GGGGGGGGGGGG', '.effffffffo.', '.efwkffwkFo.',
     '.efffffffFo.', '.eefffffFoo.', '...fffffF...'],
    ['ggggggGg', 'ggggggGg', 'fgggggGf', '.guuuuU.', '.gggggG.', '.uu..uU.', '.uu..uU.', '.UU..UU.']))
K['3 Elf'] = ('long ears, gold hair, white bow', archer(
    ['...eeeeee...', '..eeeeeeeeo.', '.eeeeeeeeeoo', 'eehhhhhhhhoo', 'feffffffffof', 'fefwkffwkFof', '.efffffffFo.',
     '.eefffffFoo.', '.eeeffffooo.', '.eeeffFFooo.'],
    ['ehhhhhgo', 'ehhhhhgo', 'fhhhhhgf', '.hoooog.', '.hhhhhg.', '.ww..wl.', '.ww..wl.', '.uu..uU.'], limb='C', tip='c', string='e'))
K['4 Hunter'] = ('fur hood, brown leather', archer(
    ['...uuuuuu...', '..uuuuuuuuU.', '.uuuuuuuuuuU', 'uuttttttttUU', 'utffffffffuU', 'utfwkffwkFUU', 'utfffffffFUU',
     '.ttfffffFtU.', '..tttttttU..'],
    ['uuuuuuUu', 'ttuuuuUt', 'fuuuuuUf', '.uuuuuU.', '.UUoUUU.', '.GGGGGG.', '.GG..GG.', '.GG..GG.', '.UU..UU.'], limb='p', tip='d'))
K['5 Blue hawk'] = ('blue hood, white stripe', archer(tr(HOOD, 'B', 'N'),
    ['BBBBBBNB', 'wwwwwwlw', 'fBBBBBNf', '.BuuuuU.', '.BBBBBN.', '.ww..wl.', '.ww..wl.', '.uu..uU.']))
K['6 Red ponytail'] = ('no hood, red hair, green scarf', archer(
    ['...RRRRRR...', '..RRRRRRRRM.', '.RRRRRRRRRMM', 'wwwwwwwwwwwl', 'RRffffffffMM', 'RRfwkffwkFMM', 'RRfffffffFM.',
     'RRMfffffF...', 'RRM.........', '.RM.........'],
    ['hhhhhhhg', 'uuuuuuUu', 'fuuuuuUf', '.uuuuuU.', '.UUoUUU.', '.dddddp.', '.dd..dp.', '.dd..dp.', '.UU..UU.']))
K['7 Dark ranger'] = ('dark hood, green eyes', archer(
    ['...GGGGGk...', '..GGGGGGGk..', '.GGGGGGGGGk.', 'GGGGGGGGGGkk', 'GGkkkkkkkkkk', 'GGkyhkkyhkkk', 'GGkkkkkkkkkk',
     '.GkkkkkkkGk.', '..GGGGGGGk..'],
    ['GGGGGGGk', 'GGGGGGGk', 'GGGGGGkG', 'GGGGGGGk', 'GGGGGGGk', '.GG..Gk.', '.kk..kk.'], limb='p', tip='d', string='h'))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'archer.png', K, 'ARCHER: 7 designs', 'archer-parts.json')
