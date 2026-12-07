# VESH, round 3 (user: 'a, but no daggers on her chest: each hand holds two daggers'): face a (slits in shadow),
# each hand holds a fan of two long daggers. python3 vesh2.py <out.png>
import sys
from bosses1 import big_sheet
from twins import VESH, finish, mirror, rows_of
import vesh as v1

PAD = 3
FACE = {6: '......VvVpppp', 7: '......VvVeeep', 8: '......Vvppppp', 9: '.....VVvppppp', 10: '.....VvvVpppp', 11: '....VVvvvVppp', 12: '...VVvvvvvVpp'}


def vesh():
    rows = rows_of(VESH)[:]
    for k, v in list(v1.MORE.items()) + list(FACE.items()):
        if k not in (17, 18, 19): rows[k] = v
    rows[20] = '..VooovvVpppp'
    g = mirror('\n'.join(rows), pad=PAD); w = len(g[0])
    for i in range(9):                                     # the second dagger of each hand, fanned outwards
        y = 21 + i; x = PAD + 2 - (i + 1) // 2
        for xx, c in ((x, 'l'), (x + 1, 'w')) if i < 8 else ((x + 1, 'l'),):
            g[y][xx] = c; g[y][w - 1 - xx] = c
    return finish(g)


S = {'VESH the Bandit Queen': ('slits in shadow, two long daggers in each hand', vesh())}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'vesh2.png', S, 'VESH: two daggers in each hand', 'vesh2-parts.json', Z=8, per=1, CW=420, RH=360)
