# ART REDRAW: WARDEN = CAGE HELM (user's pick 4) with BLACK between the bars instead of skin (user: 'cage helm but
# black between'). 3 eye options.
# Run:  python3 docs/proposals/art-redraw/warden-cage.py <out.png>   Writes the sheet + warden-cage-parts.json.
import sys
from heroes import hero
from knights2 import sheet
import warden as w

BODY = ['ddduuuuddp', 'dduuuuuudp', 'ff.uuuU.ff', 'ff.uuuU.ff', '..UUUoUU..', '..dddddp..', '..dd..dp..', '.kkk..kkk.']
def cage(eyes):
    bars = 'dkdkdkdkdkdp'
    return hero(['..dddddddd..', '.dddddddddp.', bars, eyes, bars, bars, 'ddddddddddpp', '.dddddddddp.', '...fffffF...'],
                BODY, w.KEY, (2, 7), hand=(6.5, -5.5))

K = {
    'Before': ('skin between the bars', w.K['4 Cage helm'][1]),
    'A White eyes': ('black inside, white eyes', cage('dkdwdkdwdkdp')),
    'B Yellow eyes': ('black inside, yellow eyes', cage('dkdedkdedkdp')),
    'C No eyes': ('black inside, nothing showing', cage('dkdkdkdkdkdp')),
}

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'warden-cage.png', K, 'CAGE HELM warden: black between the bars', 'warden-cage-parts.json')

# FINAL (user: 'no eyes but the big key turn into big hook'): cage C + a big steel hook, fist on the shaft.
BIGHOOK = ['....lll.', '...ll.ll', '...l...l', '...l...l', '...l...s', '...l....', '...l....', '.ffs....', '...u....', '...u....',
           '...u....', '...U....']
WARDEN = hero(['..dddddddd..', '.dddddddddp.'] + ['dkdkdkdkdkdp'] * 4 + ['ddddddddddpp', '.dddddddddp.', '...fffffF...'],
              BODY, BIGHOOK, (2, 7), hand=(6.5, -5.5))
