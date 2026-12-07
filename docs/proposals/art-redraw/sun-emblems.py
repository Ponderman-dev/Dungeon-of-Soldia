# ART REDRAW: Sun Knight WITHOUT the cross (user: 'I don't want cross'): 8 other emblems, on the tabard and a round shield.
# Run:  python3 docs/proposals/art-redraw/sun-emblems.py <out.png>   Writes the sheet + sun-emblems-parts.json.
import sys
from heroes import hero
from knights import SWORD
from knights2 import sheet
sk = __import__('sun-knight')

LEGS = ['.ss..sd.', '.ss..sd.', '.UU..UU.']
# name: (note, 4 tabard rows, hem row, 3x3 shield face)
E = {
    '1 Plain': ('no emblem, red hem', ['seeeeees', 'leeeeeel', 'leeeeeel', '.eeeeee.'], '.RRRRRM.', ['RRR', 'ReR', 'RRR']),
    '2 Dot': ('one red dot', ['seeeeees', 'leeRReel', 'leeRReel', '.eeeeee.'], '.eeeeeo.', ['eee', 'eRe', 'eee']),
    '3 Sun rays': ('orange sun, 4 red rays', ['seReeRes', 'leeooeel', 'leeooeel', '.eReeRe.'], '.eeeeeo.', ['ReR', 'eoe', 'ReR']),
    '4 Chevron': ('red V', ['seeeeees', 'leReeRel', 'leeRReel', '.eeeeee.'], '.eeeeeo.', ['ReR', 'eRe', 'eee']),
    '5 Stripe': ('red stripe down the middle', ['seeRRees', 'leeRReel', 'leeRReel', '.eeRRee.'], '.eeRReo.', ['eRe', 'eRe', 'eRe']),
    '6 Split': ('half yellow, half red', ['seeeRRRs', 'leeeRRRl', 'leeeRRRl', '.eeeRRM.'], '.eeeRRM.', ['eRR', 'eRR', 'eRR']),
    '7 Band': ('red band across', ['seeeeees', 'leeeeeel', 'lRRRRRRl', '.eeeeee.'], '.eeeeeo.', ['eee', 'RRR', 'eee']),
    '8 Checks': ('yellow and red quarters', ['seeeRRRs', 'leeeRRRl', 'lRRReeel', '.RRReee.'], '.eeeeeo.', ['eRR', 'eRR', 'Ree']),
}


def body(tab, hem, face):
    core = tab + ['.uuuouU.', hem] + LEGS  # 8 wide; with the shield it sits at columns 2..9
    sh = [None, '.ooo.'] + ['o' + r + 'o' for r in face] + ['.ooo.']
    out = []
    for i, c in enumerate(core):
        row = list('..' + c); s = sh[i] if i < len(sh) and sh[i] else '.....'
        for x, ch in enumerate(s):
            if ch != '.': row[x] = ch
        out.append(''.join(row))
    return out


K = {k: (v[0], hero(sk.FEATHER + sk.HELM, body(v[1], v[2], v[3]), SWORD, (2, 8), hand=(6.5, -8))) for k, v in E.items()}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'sun-emblems.png', K, 'SUN KNIGHT without the cross: 8 emblems (with a round shield)', 'sun-emblems-parts.json')
