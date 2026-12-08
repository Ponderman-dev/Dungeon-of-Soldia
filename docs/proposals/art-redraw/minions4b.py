# MINION REDRAW, WISP round 2 (round 1 was rejected: too plain). Three new drawings, bigger and with more shape:
# a ghost-flame with a face, a jagged living spark, an orb between two lightning arcs. One part: body.
# python3 minions4b.py <out.png>
import sys
from pilot import part, outline
from twins import rows_of
from bosses1 import big_sheet
import enemies5   # pale teal z (outline m)


def wisp(t): return dict(body=part(outline([list(r) for r in rows_of(t)], coloured=True), bottom=0))


D = '''
.....z.....
....zz...z.
.z..zzz.zz.
.zz.zzzzzz.
.zzzzzzzzz.
zzzwwwwwzzz
zzwwwwwwwzz
zzwNwwwNwzz
zzwNwwwNwzz
.zzwwwwwzz.
.zzzwwwzzz.
..zzzzzzz..
...zzzzz...
'''
E = '''
....e......
....ee...e.
.e..eee.ee.
.ee.eeeee..
..eeewweee.
.eeewwwwee.
eeewkwkwwee
.eewwwwwee.
..eewwweeee
.eeeeee.ee.
.ee.ee...e.
.e...e.....
'''
F = '''
...ee.......
..e.........
.e..zzzz....
.e.zzzzzz...
...zzwwzzz..
..zzwwwwzz..
..zzwwwwzz.e
...zzwwzz..e
....zzzz..e.
.........e..
.......ee...
'''

S = {'D  ghost flame': ('pale flame with three tongues and a face', wisp(D)),
     'E  living spark': ('jagged yellow spark, white heart, eyes', wisp(E)),
     'F  orb and arcs': ('pale orb between two lightning arcs', wisp(F))}

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'minions4b.png', S, 'WISP round 2: three new drawings', 'minions4b-parts.json', Z=12, per=3, CW=270, RH=260)
