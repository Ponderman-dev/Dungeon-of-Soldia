# BOSSES, batch 2: the 7 other bosses = their CURRENT game designs moved into the new style, the same way as Grukk
# (grukk2.py): old colours -> nearest master palette colour, black outline -> soft coloured outline, inner black
# lines -> shadow tone. python3 bosses2.py <out.png>
import json, os, sys
import pilot
from pilot import PAL, REPO
import enemies5   # brings the banshee teals (z, n, m) into the palette
from grukk2 import restyle
from bosses1 import big_sheet

OLD = json.load(open(os.path.join(REPO, 'src/data/enemies.json')))
NAMES = dict(frost_warden='FROST WARDEN', rask='RASK', vesh='VESH', morthul='MORTHUL', ignatius='IGNATIUS', sela='SELA', vharox='VHAROX')
FIX = dict(
    frost_warden={'0x4a6680': 'm', '0x5a7a96': 'n', '0x5aa0c8': 'b'},
    sela={'0x2f8f8a': 'm', '0x5fc4bc': 'n'},
    morthul={'0x3a1f5a': 'V', '0x56307f': 'v', '0x6dff8f': 'h', '0xdfffe8': 'y'},
)   # per boss: old hex -> letter, where the nearest colour is wrong


def nearest(hx, skip='k'):
    v = int(hx, 16); r, g, b = v >> 16, v >> 8 & 255, v & 255
    d = lambda c: (2 * ((c >> 16) - r)) ** 2 + (3 * ((c >> 8 & 255) - g)) ** 2 + ((c & 255) - b) ** 2
    return min((k for k in PAL if k not in skip and len(k) == 1 and k.isalpha()), key=lambda k: d(PAL[k]))


def boss(name):
    parts = OLD[name]['parts']
    cols = {c for p in parts.values() for c in p['art']['palette']}
    M = {c: nearest(c) for c in cols}; M.update(FIX.get(name, {}))
    return {k: restyle(v, 'Ccw', M) for k, v in parts.items()}


S = {v: ('', boss(k)) for k, v in NAMES.items()}

if __name__ == '__main__':
    if '--map' in sys.argv:
        for k in NAMES: print(k, {c: nearest(c) for p in OLD[k]['parts'].values() for c in p['art']['palette']})
    else:
        big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'bosses2.png', S, 'BOSSES: the current designs in the new style', 'bosses2-parts.json', Z=4, per=4, CW=250, RH=230)
