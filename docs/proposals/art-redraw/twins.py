# RASK the Bandit King + VESH the Bandit Queen, new designs drawn pixel by pixel (left half, mirrored; Rask's axe is
# laid on afterwards). python3 twins.py <out.png>
import sys
import pilot
from pilot import part, outline, get, FAM, EDGE
from slime import crop
from bosses1 import big_sheet

RASK = '''
..........e..e..
.........ooe.oeo
.........ooooooR
.........OOOOOOO
........RRrrrrrr
........MRRRRRRR
........FfUUUUff
........FffkkfFF
.......UUfffFFFF
..sls..UuUUUUUUU
.slllssUuUUUkkkk
sllsllsdUuUUUUUU
slsslssd.UuUUUUU
dsssssdduUuUUUUU
.ddddd.UttUuUUFF
.FfffF.UtttUUtFF
FffffFFUttttuuFF
FfffFFFUtttuuuuF
FffFFFFUttuuuuuu
.FFFFF.Uuuuuuuuu
.ddddd.UUUUUUUUU
.dslld.pppppppoo
.dsssd.ppppppoeo
.ddddd.pppppppoo
.FfffF.UuuuuuUuu
.FffFF.UuuuuuUuu
..FFF..UuuuuuUuu
.......UUuuuuUUu
........dddddd..
........dssddd..
........dsdddd..
........dddddd..
........dddddd..
.......UUUUUUU..
.......Utuuuuu..
.......Utuuuuu..
......UUuuuuuu..
......UUUUUUUU..
'''

AXE = '''
...lll....
...sllll..
...sslllw.
.ssssllllw
.ssssllllw
...ssslllw
...sssllw.
....sslw..
'''

VESH = '''
..........VVV
........VVvvv
.......VVvvvx
......VVvvvvv
......VvoooeR
......Vvppppp
......Vvpwwpp
......Vvppwwp
......VVMMMMM
.....VVvMRRRR
....VVvvvMMMM
...VVvvvvvVvv
..VVvvvvvvVpp
..VvvvvvvVppp
..VvvvvvVpppp
.VVvvvvvVpppp
.VvvvvvVVpooo
.VvvvvvVppppp
.VvvFFvVppppp
.VvvFFvVVpppp
.VVvoovvVpppp
..VvlwvvVpp.p
..VvlwvvVppp.
..VVlwvvVppp.
...VlwVvVppp.
...VVlvvVppp.
...VvvvvVppp.
....VvVvVppp.
....V.VvVppp.
......V.Vppp.
........UUUU.
........Uuuu.
........Uuuu.
.......UUuuu.
.......UUUUU.
'''


def rows_of(t):
    rows = t.strip('\n').split('\n'); assert len({len(r) for r in rows}) == 1, [len(r) for r in rows]
    return rows


def finish(g):
    # my own edge lines come off first, outline() draws the edge: 1 px everywhere
    e = [[('.' if c != '.' and c == EDGE[FAM[c]] and any(get(g, x + dx, y + dy) == '.' for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))) else c) for x, c in enumerate(r)] for y, r in enumerate(g)]
    return dict(body=part(crop(outline(e, coloured=True)), bottom=0))


def mirror(t, pad=0): return [list('.' * pad + r + r[::-1] + '.' * pad) for r in rows_of(t)]


def rask():
    g = mirror(RASK, pad=7); hx = 7 + 27                      # haft column, in his right fist (our right)
    for y in range(1, 37):
        if not 24 <= y <= 26:
            g[y][hx] = 'u'; g[y][hx + 1] = 'U'
    for dy, r in enumerate(rows_of(AXE)):
        for dx, c in enumerate(r):
            if c != '.': g[1 + dy][hx - 2 + dx] = c
    return finish(g)


S = {'RASK the Bandit King': ('stolen crown, fur mantle, great axe', rask()),
     'VESH the Bandit Queen': ('hooded, masked, two daggers', finish(mirror(VESH)))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'twins.png', S, 'RASK + VESH: new designs', 'twins-parts.json', Z=7, per=2, CW=360, RH=340)
