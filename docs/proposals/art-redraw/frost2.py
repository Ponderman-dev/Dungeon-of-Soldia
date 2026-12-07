# THE FROST WARDEN, round 2 (user: 'you keep doing multiple simple shapes instead of properly redesigning it'):
# drawn PIXEL BY PIXEL (no circles / boxes), left half below, mirrored. python3 frost2.py <out.png>
import sys
import pilot
from pilot import part, outline, grid, get
from slime import crop
from bosses1 import big_sheet
import enemies5   # teal ice colours z / n / m

HALF = '''
..........w...........
..........zw..........
..........zz......mmmm
..........nzz...mmnnnn
...........nzz.mnnnzzz
...........nnzzmnnzzzz
............nnzmnnnnnn
.............nnmnnnnnn
..............mmNNNNNN
....w.........mmNwwNNN
...zzw..w.....mnmNNNNm
...zzn.zzw....mnnmmmmn
..nzzn.zzn.....mnnnnnn
..nzznnzzn..mmmmmnNnNn
.mmzznnzznmmnnnnmmmmmm
mnnnnnnnnnnnnzzzzzzzzz
mnzzzzzznnnmnnzzzzzzzz
mnzznnnnnnnmnnnnnnnnzw
mnnnnnnnnnmmnnnnnnnzww
mmnnnnnnnmm.mnnnnnnzwz
.mmmmmmmmm..mnnnnnzzwz
.mnzznnnm...mnnnnnnzwz
.mnznnnnm...mnnnnnnnzw
.mnznnnnm...mmnnnnnnnz
.mnznnnnm....mnnnnnnnn
.mnnnnnnm....mmmmnnnnn
.mmmmmmmm....mnnnmmmmm
mnzzznnnnm...mnnnnnnnn
mnznnnnnnm....mmmmmmmm
mnznnnnnnm....mzznnnwz
mnnnnnnnnm....mmmmmmmm
mnnmnmnmnm...mzznnnmnz
mnnmnmnmnm...mznnnnmnz
.mmmmmmmm....mznnnnmnn
.............mnnnnnmnn
.............mnnnnnmmn
..............mmmmmm.m
.............mzzznnnm.
.............mznnnnnm.
.............mznnnnnm.
.............mnnnnnnm.
............mmmmmmmmm.
...........mnzzznnnnm.
...........mnnnnnnnnm.
...........mmmmmmmmmm.
'''


def build(half):
    rows = [r for r in half.strip('\n').split('\n')]
    assert len({len(r) for r in rows}) == 1, [len(r) for r in rows]
    g = [list(r + r[::-1]) for r in rows]
    # the edge is drawn by outline(): take my own edge line off first, so the outline is 1 px everywhere
    e = [[('.' if c == 'm' and any(get(g, x + dx, y + dy) == '.' for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))) else c) for x, c in enumerate(r)] for y, r in enumerate(g)]
    return dict(body=part(crop(outline(e, coloured=True)), bottom=0))


S = {'GLACIER WARDEN': ('drawn pixel by pixel', build(HALF))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'frost2.png', S, 'THE FROST WARDEN: hand-drawn', 'frost2-parts.json', Z=7, per=1, CW=420, RH=380)
