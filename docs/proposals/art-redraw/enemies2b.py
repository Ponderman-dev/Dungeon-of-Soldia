# ENEMY REDRAW, batch 2 round 2: the user flagged ORC BRUTE, BEETLE and CULTIST -> options that differ in KIND.
# Rules learned on the spider: NO ink outline (mid-tone fills only), a clear creature shape, nothing fat and blobby.
# Run: python3 enemies2b.py <out.png>
import sys
import pilot
from pilot import part, styled
from knights2 import sheet
from slime import make, eyes

pilot.PAL['q'] = 0x5a4c78; pilot.FAM['q'] = 1            # dusky purple-grey (soft dark outline)
pilot.PAL['a'] = 0x8a9a4e; pilot.PAL['A'] = 0x5c6a34      # olive orc skin (not the goblin's green)
pilot.FAM['a'] = pilot.FAM['A'] = 4; pilot.DARK['a'] = 'A'; pilot.DARK['A'] = 'G'

S = {}
CLUB = ['.ttttu.', 'tttttuu', 'tttttuu', 'tttttuu', '.tttuu.', '..tuu..', '..tu...', '..tu...', '.ggG...', '..tu...']


def man(head, body, wpn, grip_px, hand, sink=0):
    """Like heroes.hero, but the head can SINK into the shoulders (a hunched brute)."""
    return dict(body=part(styled('C', body), bottom=0), head=part(styled('C', head), bottom=-(len(body) + 1 - sink)),
                weapon=part(styled('C', wpn), grip=hand, anchor=(grip_px[0] + 1.5, grip_px[1] + 1.5)))


# ---------------- ORC BRUTE ----------------
S['orc a  HUNCHED'] = ('huge shoulders, small sunk head', man(
    ['..gggggg..', '.ggggggggG', 'gggggggggG', 'gGGggggGGG', 'ggkgggkggG', 'ggkgggkggG', 'gwggggggwG', '.wGGGGGGw.'],
    ['.gggggggggggG.', 'ggggggggggggGG', 'ggggggggggggGG', 'ggg.ggggggG.gg', 'ggg.ggggggG.gg', 'ggg.uuuuuuU.gg',
     'ggg.uuuouuU.gg', 'ggG.uuuuuuU.gG', 'ggG..gg.gG..gG', 'GGG..gg.gG..GG', '.....UU.UU....'],
    CLUB, (2, 8), hand=(7.5, -3), sink=4))

S['orc b  MOHAWK'] = ('olive skin, red mohawk, spiked mace', man(
    ['.....RR.....', '....RRRR....', '..aaRRRRaa..', '.aaaaRRaaaA.', 'aaaaaaaaaaAA', 'aAAAaaaAAAAA', 'aakaaaakaaAA',
     'aakaaaakaaAA', 'aaaaaaaaaaAA', '.waaaaaawAA.', '..AAAAAAAA..'],
    ['aaaaaaaaAa', 'aaaaaaaAAa', 'aaaaaaaAAa', 'aa.aaaaA.a', 'aa.uuuuU.a', 'aA.uuouU.A', '...uuuuU..', '...aa.aA..',
     '...aa.aA..', '...UU.UU..'],
    ['..l..', '.lsl.', 'lsssl', '.sss.', '..u..', '..u..', '..u..', '.aaA.', '..u..'], (2, 7), hand=(5.5, -5)))

S['orc c  IRON HELM'] = ('horned helmet, chest plate, cleaver', man(
    ['C............C', 'CC..ssssss..CC', '.CCssssssssCC.', '..ssssssssssd.', '..ssssssssssd.', '..sppppppppsd.',
     '..spRppppRpsd.', '..ssssssssssd.', '..gwggggggwgG.', '...gGGGGGGGG..'],
    ['ssssssssdd', 'ggsssssdgg', 'ggsssssdgg', 'gg.ssssd.g', 'gg.uuuuU.g', 'gG.uuouU.G', '...uuuuU..', '...gg.gG..',
     '...gg.gG..', '...dd.dd..'],
    ['llls', 'llls', 'llls', 'llls', '..u.', '..u.', '.ggG', '..u.'], (2, 6), hand=(5.5, -5)))

# ---------------- ARMORED BEETLE ----------------
def d(cv):
    cv.ell(13, 4, 19, 12, 'd', clip=lambda x, y: y < 10); cv.poly([(16, 6), (21, 0), (23, 0), (23, 2), (19, 8)], 's')
    cv.ell(0, 0, 15, 18, 'B', clip=lambda x, y: y < 10)
    for x in (2, 7, 12, 16): cv.rect(x, 10, x + 1, 11, 'd')
def f(cv):
    cv.px(17, 7, 'w'); cv.px(17, 8, 'k'); cv.rect(3, 2, 5, 2, 'b'); cv.px(3, 3, 'b')
    for y in range(1, 10): cv.px(8, y, 'N')
S['beetle a  RHINO'] = ('side view, one big horn', make(d, f, 24, 13))

def d(cv):
    cv.poly([(5, 5), (2, 0), (5, 0), (8, 4)], 'd'); cv.poly([(14, 5), (17, 0), (14, 0), (11, 4)], 'd')
    for y in (7, 9, 11): cv.rect(0, y, 2, y, 'd'); cv.rect(17, y, 19, y, 'd'); cv.px(0, y + 1, 'd'); cv.px(19, y + 1, 'd')
    cv.ell(2, 3, 17, 13, 'B')
def f(cv):
    for y in range(3, 7): cv.px(9, y, 'N'); cv.px(10, y, 'N')
    cv.rect(4, 7, 15, 7, 'N'); eyes(cv, 7, 12, 9); cv.rect(5, 4, 6, 4, 'b')
S['beetle b  STAG'] = ('front view, two pincers', make(d, f, 20, 14))

def d(cv):
    cv.ell(14, 4, 20, 12, 'B', clip=lambda x, y: y < 10)
    cv.ell(0, 0, 16, 18, 'l', clip=lambda x, y: y < 10)
    for x in (2, 6, 10, 14, 17): cv.rect(x, 10, x + 1, 11, 'd')
def f(cv):
    for x0 in (5, 10):
        for y in range(1, 10): cv.px(x0 + (1 if y < 3 else 0), y, 's')
    for x, y in ((3, 6), (8, 5), (13, 6)): cv.px(x, y, 'd')
    cv.px(18, 6, 'k'); cv.px(18, 7, 'k'); cv.px(20, 3, 'B'); cv.px(21, 2, 'B'); cv.rect(2, 2, 3, 2, 'w')
S['beetle c  PLATED'] = ('steel plates like a pillbug', make(d, f, 22, 13, keep='ker'))

def d(cv):
    cv.ell(13, 5, 19, 12, 'u', clip=lambda x, y: y < 10); cv.poly([(17, 6), (20, 3), (21, 4), (19, 7)], 'u')
    cv.ell(1, 1, 15, 17, 'o', clip=lambda x, y: y < 10)
    for x in (3, 8, 12, 16): cv.rect(x, 10, x + 1, 11, 'u')
def f(cv):
    for y in range(2, 10): cv.px(8, y, 'O')
    cv.rect(4, 3, 6, 3, 'e'); cv.px(4, 4, 'e'); cv.px(17, 7, 'k'); cv.px(17, 8, 'k')
S['beetle d  SCARAB'] = ('golden shell, brown head', make(d, f, 22, 13, keep='kwr'))

# ---------------- DARK CULTIST ----------------
def robe(c, hood='round'):
    def d(cv):
        if hood == 'round': cv.ell(3, 0, 12, 10, c)
        else: cv.poly([(7, 0), (8, 0), (13, 10), (2, 10)], c)
        cv.poly([(4, 8), (11, 8), (13, 19), (2, 19)], c)
    return d

def f(cv):
    cv.ell(5, 3, 10, 9, 'C'); eyes(cv, 6, 9, 5); cv.px(7, 5, 'k'); cv.px(7, 6, 'k') if False else None
    for x in (6, 8, 10): cv.px(x, 9, 'R')
    cv.rect(5, 12, 10, 12, 'o'); cv.rect(13, 9, 13, 13, 'l'); cv.px(13, 14, 'o'); cv.px(13, 15, 'u')
S['cult a  SKULL MASK'] = ('red robe, bone mask, knife', make(robe('R'), f, 16, 20))

pilot.PAL['Q'] = 0x44385f; pilot.PAL['j'] = 0x7868a4; pilot.FAM['Q'] = pilot.FAM['j'] = 1   # robe shadow / light

def f(cv):  # PICKED (user: 'cult b but better shading'): a hard shadow down the right third, a light edge on the left
    for y, row in enumerate(cv.g):
        xs = [x for x, c in enumerate(row) if c == 'q']
        if not xs: continue
        x0, x1 = xs[0], xs[-1]; cut = x0 + round((x1 - x0 + 1) * 0.62)
        for x in xs:
            if x >= cut: row[x] = 'Q'
        if x1 - x0 > 3: row[x0] = 'j'
    for y in range(14, 20): cv.px(6, y, 'Q')                                   # one fold in the cloth
    cv.rect(2, 19, 13, 19, 'Q')                                                 # hem
    cv.ell(5, 5, 10, 10, 'p'); cv.rect(7, 7, 8, 8, 'x'); cv.px(7, 7, 'w')       # the dark hood opening, one eye
    cv.rect(4, 12, 11, 12, 'v'); cv.rect(9, 12, 11, 12, 'V')                    # sash
    cv.rect(11, 13, 13, 14, 'q'); cv.px(11, 14, 'Q'); cv.px(12, 14, 'Q')        # the sleeve that holds the candle
    cv.rect(13, 10, 13, 13, 'C'); cv.px(13, 9, 'o'); cv.px(13, 8, 'e')
S['cult b  ONE EYE'] = ('pointed hood, one eye, candle', make(robe('q', 'point'), f, 16, 20, keep='kwerqQj'))
_a = S['cult b  ONE EYE'][1]['body']['art']  # user: 'slightly darker outline' (also darkens the hood opening)
_a['palette'] = ['0x2c2238' if c == '0x%06x' % pilot.PAL['p'] else c for c in _a['palette']]

def d(cv):
    robe('u')(cv); cv.rect(14, 3, 14, 19, 't'); cv.ell(13, 0, 15, 2, 'x')
    for p in ((3, 2), (2, 1), (2, 0), (12, 2), (13, 1)): cv.px(*p, 'C')
def f(cv):
    cv.ell(5, 3, 10, 8, 'C'); cv.rect(6, 8, 9, 10, 'C'); eyes(cv, 6, 9, 5); cv.px(7, 10, 'c'); cv.px(8, 10, 'c')
    cv.rect(2, 0, 3, 2, 'C'); cv.px(1, 0, 'C'); cv.rect(12, 0, 12, 2, 'C')
S['cult c  GOAT SKULL'] = ('brown robe, horned skull, staff', make(d, f, 16, 20, keep='kwerx'))

def d(cv):
    robe('q')(cv); cv.rect(1, 6, 2, 11, 'q'); cv.rect(13, 6, 14, 11, 'q'); cv.rect(2, 10, 13, 11, 'q')
    for x in (3, 4, 7, 8, 11, 12): cv.px(x, 19, '.'); cv.px(x, 18, '.') if x % 4 == 3 else None
def f(cv):
    cv.ell(5, 3, 10, 8, 'p'); eyes(cv, 6, 9, 5, 'x')
    for x in (1, 13): cv.rect(x, 3, x + 1, 4, 'x'); cv.px(x, 3, 'w')
S['cult d  FLOATING'] = ('arms raised, two orbs, torn hem', make(d, f, 16, 20, keep='kwerx'))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies2b.png', S,
          'ORC BRUTE / BEETLE / CULTIST: pick one of each (or mix)', 'enemies2b-parts.json')
