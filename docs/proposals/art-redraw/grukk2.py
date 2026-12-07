# GRUKK, round 3 (user: 'the current Grukk redrawn in the new style'): the SAME design as in the game (skull helm,
# long horns, crown, hide, belt of skulls, red cloak, cleaver), moved onto the master palette, the black outline
# swapped for the style C coloured outline, inner black lines turned into a shadow tone. python3 grukk2.py <out.png>
import json, os, sys
from collections import Counter
from pilot import PAL, DARK, REPO, part, outline
from bosses1 import big_sheet

MAP = {'0x2f5a1c': 'G', '0x4f8f30': 'g', '0xff3a2a': 'R', '0xefe6cf': 'C', '0x4a2e18': 'U', '0x7a5530': 'u', '0xa89270': 't',
       '0x5e4c38': 'u', '0xd9b44a': 'o', '0x8a2a24': 'M', '0x2a1010': 'U', '0xb8ac90': 'c',
       '0xd0d4dc': 'l', '0x8a90a0': 's', '0x4c5160': 'd'}
INK = '0x1a1020'


def restyle_grid(p, keep_ink_in='Cc', MAP=MAP):
    pal = p['art']['palette']; digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    g = [[('.' if ch == '.' else ('#' if pal[digits.index(ch)] == INK else MAP[pal[digits.index(ch)]])) for ch in r] for r in p['art']['rows']]
    h, w = len(g), len(g[0]); get = lambda x, y: g[y][x] if 0 <= y < h and 0 <= x < w else '.'
    out = [r[:] for r in g]
    for y in range(h):
        for x in range(w):
            if g[y][x] != '#': continue
            ns = [get(x + dx, y + dy) for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))]
            if '.' in ns: out[y][x] = '.'; continue                      # the old black outline goes
            cols = [n for n in ns if n not in '#.']
            if cols and all(n in keep_ink_in for n in cols): out[y][x] = 'k'   # eye sockets / teeth gaps in bone stay black
            else:
                c = Counter(cols).most_common(1)[0][0] if cols else 'U'
                out[y][x] = DARK.get(c, c)                                 # an inner line = that colour's shadow
    # anything black still touching the new edge is leftover outline
    changed = True
    while changed:
        changed = False
        for y in range(h):
            for x in range(w):
                if out[y][x] == '#' or (out[y][x] == 'k' and any((out[y + dy][x + dx] if 0 <= y + dy < h and 0 <= x + dx < w else '.') == '.' for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)))):
                    out[y][x] = '.'; changed = True
    return out


def restyle(p, keep_ink_in='Cc', MAP=MAP):
    out = restyle_grid(p, keep_ink_in, MAP); h, w = len(out), len(out[0])
    left = p['x'] - w / 2 - 1; top = p['y'] - h / 2 - 1
    return part(outline(out, coloured=True), left=left, top=top)


old = json.load(open(os.path.join(REPO, 'src/data/enemies.json')))['grukk']['parts']
NEW = {k: restyle(v) for k, v in old.items()}
S = {'IN THE GAME NOW': ('black outline, old colours', old), 'NEW STYLE': ('same design, style C colours + soft outline', NEW)}

def boss(name, MAP, keep_ink_in='Cc'):
    old = json.load(open(os.path.join(REPO, 'src/data/enemies.json')))[name]['parts']
    return old, {k: restyle(v, keep_ink_in, MAP) for k, v in old.items()}


if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'grukk2.png', S, 'GRUKK: the current design in the new style', 'grukk2-parts.json', Z=6, per=2, CW=330, RH=340)
