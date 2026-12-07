# ART REDRAW PILOT: 3 style directions (A, B, C) on 5 characters, ONE shared master palette.
# Run:  python3 docs/proposals/art-redraw/pilot.py <out.png>   (from the repo root)
# Writes the comparison sheet PNG and docs/proposals/art-redraw/pilot-parts.json (the new parts in the GAME format:
# x, y, w, h, anchor, art { palette, rows }), ready to paste over a character's `parts` (idle / anims stay as they are).
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))

# ---------- MASTER PALETTE (30 colours, one letter each) ----------
PAL = dict(
    k=0x1a1020, p=0x3a2e4a,                              # ink, deep shadow
    d=0x5a6078, s=0x8e96ac, l=0xc4cad8, w=0xf4f2ea,      # steel -> white
    N=0x24306e, B=0x3b5fc4, b=0x6f9bea,                  # blue
    V=0x4a2e80, v=0x7a4fc0, x=0xa884e0,                  # purple
    G=0x2c5a34, g=0x4f8f3a, h=0x8cc24a, y=0xc8e87a,      # green
    M=0x7a2030, R=0xc8403a, r=0xf07850,                  # red
    O=0xb86a1e, o=0xf2b63c, e=0xffe880,                  # gold
    U=0x4a2e22, u=0x7a4e2e, t=0xa87a48,                  # brown
    F=0xc88860, f=0xf2c9a0,                              # skin
    c=0xb8ac90, C=0xefe6cf,                              # bone
)
RAMPS = ['kp', 'dslw', 'NBb', 'Vvx', 'Ggh' + 'y', 'MRr', 'Ooe', 'Uut', 'Ff', 'cC']
FAM = {ch: i for i, r in enumerate(RAMPS) for ch in r}
DARK = {r[i]: r[i - 1] for r in RAMPS for i in range(1, len(r))}
DARK.update(d='p', N='k', V='k', G='k', M='k', O='U', U='k', F='u', c='u', p='k', k='k')
LIGHT = {r[i]: r[i + 1] for r in RAMPS for i in range(len(r) - 1)}
EDGE = {0: 'k', 1: 'p', 2: 'N', 3: 'V', 4: 'G', 5: 'M', 6: 'O', 7: 'U', 8: 'u', 9: 'u'}  # coloured outline per family


# ---------- tiny letter canvas ----------
class Cv:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.g = [['.'] * w for _ in range(h)]

    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.g[y][x] = c

    def _mask(s, fn, c, clip=None):
        im = Image.new('L', (s.w, s.h), 0); fn(ImageDraw.Draw(im)); m = im.load()
        for y in range(s.h):
            for x in range(s.w):
                if m[x, y] and (clip is None or clip(x, y)): s.g[y][x] = c

    def rect(s, x0, y0, x1, y1, c): s._mask(lambda d: d.rectangle([x0, y0, x1, y1], fill=255), c)
    def ell(s, x0, y0, x1, y1, c, clip=None): s._mask(lambda d: d.ellipse([x0, y0, x1, y1], fill=255), c, clip)
    def poly(s, pts, c): s._mask(lambda d: d.polygon(pts, fill=255), c)
    def rows(s): return [''.join(r) for r in s.g]


def grid(rows):
    w = max(len(r) for r in rows)
    for i, r in enumerate(rows):
        assert len(r) == w, f'row {i} width {len(r)} != {w}: {r}'
        for ch in r: assert ch == '.' or ch in PAL, ch
    return [list(r) for r in rows]


def get(g, x, y): return g[y][x] if 0 <= y < len(g) and 0 <= x < len(g[0]) else '.'


def rim(g, dark=1, light=0, keep='kwer'):
    """Light from the top-left: light rim on the top/left of each colour area, dark rim on its right/bottom."""
    out = [r[:] for r in g]
    for y in range(len(g)):
        for x in range(len(g[0])):
            c = g[y][x]
            if c == '.' or c in keep: continue
            other = lambda dx, dy: (lambda n: n == '.' or FAM[n] != FAM[c])(get(g, x + dx, y + dy))
            if any(other(i, 0) or other(0, i) for i in range(1, dark + 1)): out[y][x] = DARK.get(c, c)
            elif light and (other(-1, 0) or other(0, -1)) and c in LIGHT: out[y][x] = LIGHT[c]
    return out


def side_dark(g, frm, keep='kwer'):
    """Moody side light: everything right of `frm` (0..1 of the width) drops one tone."""
    w = len(g[0])
    def f(x, c):
        if c == '.' or c in keep: return c
        for lim in (frm, frm + 0.27):
            if x >= lim * w and DARK.get(c, c) != 'k': c = DARK[c] if c in DARK else c
        return c
    return [[f(x, c) for x, c in enumerate(r)] for r in g]


def outline(g, coloured=False):
    """Adds a 1 px outline AROUND the picture (it grows by 1 px on every side)."""
    h, w = len(g), len(g[0])
    big = [['.'] * (w + 2) for _ in range(h + 2)]
    for y in range(h):
        for x in range(w): big[y + 1][x + 1] = g[y][x]
    out = [r[:] for r in big]
    for y in range(h + 2):
        for x in range(w + 2):
            if big[y][x] != '.': continue
            ns = [get(big, x + dx, y + dy) for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1))]
            ns = [n for n in ns if n != '.']
            if ns: out[y][x] = EDGE[max(FAM[n] for n in ns) if False else FAM[ns[0]]] if coloured else 'k'
    return out


# ---------- part -> game format ----------
def part(g, left=None, top=None, grip=None, anchor=None, bottom=None, cx=0):
    """left/top = world position of the picture's top-left (feet = 0,0, up = negative). bottom = world y of its last
    row's bottom edge, cx = world x of its middle. grip = world point the anchor sits on (weapons)."""
    h, w = len(g), len(g[0])
    if grip is not None:
        left, top = grip[0] - anchor[0], grip[1] - anchor[1]
    else:
        if left is None: left = cx - w / 2
        if top is None: top = bottom - h
        if anchor is None: anchor = [w / 2, h]
    letters = []
    for r in g:
        for ch in r:
            if ch != '.' and ch not in letters: letters.append(ch)
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    rows = [''.join('.' if ch == '.' else digits[letters.index(ch)] for ch in r) for r in g]
    return dict(x=left + w / 2, y=top + h / 2, w=w, h=h, anchor=list(anchor),
                art=dict(palette=['0x%06x' % PAL[ch] for ch in letters], rows=rows))


def styled(style, rows):
    g = grid(rows)
    if style == 'A': return outline(g)
    if style == 'C': return outline(g, coloured=True)
    return g


# =====================================================================================================
# A = "BRIGHT HANDHELD RPG": 1 px ink outline, flat bright colours + ONE shadow tone, tidy symmetric shapes.
# B = "MOODY DUNGEON CRAWLER": no outline, strong light from the top-left, 3-4 tone ramps, the far side sinks into shadow.
# C = "BOLD CHUNKY MOBILE": big heads, tiny bodies, big eyes, flat colour, soft COLOURED outline, almost no detail.
# =====================================================================================================
def knight(S):
    if S == 'A':
        head = ['..llllss..', '.lllllsss.', 'llllllsssd', 'lskkkkkkkd', 'llllsssssd', 'lssdsdsddd', '.sssssddd.', '..sdddd...']
        body = ['.lsBBBBNs.', 'lssBBBBNsd', 'lsdBooBNsd', 'lsdBooBNsd', '.sdBBBBNsd', '.ldBBBBNll', '..uuuoUUll',
                '..BBBBBBN.', '..BBBNBBN.', '..ls..sd..', '..ls..sd..', '..ls..sd..', '..ss..sd..', '..uuU.uuU.']
        wpn = ['..l..', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', 'ooooO', '..u..', '..u..', '..o..']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-14)
        wp = part(styled(S, wpn), grip=(5.5, -9), anchor=(3.5, 10.5))
    elif S == 'B':
        head = ['..wllssd..', '.wlllssdp.', 'wllllssddp', 'lkkkkkkkkk', 'wlllssddpp', '.lssdsdpp.', '.lsssddpp.', '..sdddpp..']
        body = ['.wllsddpp.', 'wlsbBBNdpp', 'lsdbeoNNdp', 'lsdBoONNdp', '.sdbBBNNdp', '.s.bBBNN.d', '.l.bBNNN.s', '..utoOUU.l',
                '..bBBBNNN.', '..bBBNNNN.', '..ll..sd..', '..ls..dp..', '..ls..dp..', '..ls..dp..', '..sd..pp..', '..tuU.uUU.']
        wpn = ['..w..', '.wsd.', '.wsd.', '.wsd.', '.wsd.', '.wsd.', '.wsd.', '.wsd.', 'eooOU', '..u..', '..U..']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-16)
        wp = part(styled(S, wpn), grip=(5.5, -8), anchor=(2.5, 9.5))
    else:
        head = ['...llllss...', '.lllllllsss.', 'llllllllssss', 'lllllllssssd', 'lkkkkkkkkkkd', 'lkkkwwkkkwwd', 'lkkkwwkkkwwd',
                'lsssssssssdd', 'lssdsdsdssdd', '.sssssssssd.', '..sddddddd..']
        body = ['sBBBBBBs', 'lBBooBBl', 'lBBooBNl', '.BBBBBN.', '.uuuouU.', '.BBBBBN.', '.ss..sd.', '.ss..sd.', '.UU..UU.']
        wpn = ['..l..', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', '.lls.', 'ooooO', '..u..', '..u..']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-10)
        wp = part(styled(S, wpn), grip=(5.5, -8), anchor=(3.5, 9.5))
    return dict(body=b, head=hd, weapon=wp)


def mage(S):
    if S == 'A':
        head = ['......vv..', '....vvvV..', '...vvvVV..', '..vvvvVVV.', '..ooooooO.', 'vvvvvvvVVV', '..fffffF..', '..fkffkF..', '..wwwwwc..', '...wwwc...']
        body = ['..BBBBBN..', '.BBBBBBNN.', 'BBBBooBNBB', 'BNBBooBNBN', 'BNBBBBBNBN', 'ffBBBBBNff', '..BBBBBN..', '.BBBBBBNN.',
                '.BBBBBBNN.', 'BBBBBBBNNN', 'BBBBBBBNNN', 'oooooooooO']
        wpn = ['.o.', 'oeo', 'ror', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.', '.u.']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-12)
        wp = part(styled(S, wpn), grip=(6.5, -7.5), anchor=(2.5, 8.5))
    elif S == 'B':
        head = ['.......xv.', '.....xvVV.', '....xvVVV.', '..xvvVVVp.', '..eooOOUU.', 'xxvvVVVVpp', '..ffFFFu..', '..fkfFku..', '..wwCCcc..', '...wCcc...']
        body = ['..bBBNN...', '.bBBBNNN..', 'bBBeoBNNBN', 'bBBoOBNNNN', 'bBBBBNNNNN', 'fFBBBNNNNF', '..bBBNN...', '..bBBNNN..',
                '.bBBBNNN..', '.bBBBNNNN.', 'bBBBBNNNN.', 'bBBBBNNNNN', 'bBBBNNNNNN', 'eooooOOOUU']
        wpn = ['.e.', 'eor', 'orR', '.t.', '.t.', '.u.', '.u.', '.u.', '.u.', '.u.', '.U.', '.U.', '.U.', '.U.']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-14)
        wp = part(styled(S, wpn), grip=(5.5, -8), anchor=(1.5, 8.5))
    else:
        head = ['.......vv...', '......vvvV..', '.....vvvVV..', '....vvvvVV..', '...vvvvvVVV.', '...oooooooO.', 'vvvvvvvvvVVV',
                '..ffkfffkF..', '..ffkfffkF..', '..wwwwwwwc..', '..wwwwwwwc..', '...wwwwwc...']
        body = ['.BBBBBN.', 'BBBooBNB', 'fBBooBNf', '.BBBBBN.', '.BBBBBN.', '.BBBBBN.', 'BBBBBBNN', 'ooooooOO']
        wpn = ['..o..', '.oeo.', 'roeor', '.rrr.', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..']
        b = part(styled(S, body), bottom=0); hd = part(styled(S, head), bottom=-9)
        wp = part(styled(S, wpn), grip=(5.5, -6.5), anchor=(3.5, 8.5))
    return dict(body=b, head=hd, weapon=wp)


def goblin(S):
    if S == 'A':
        body = ['g...hhhhg...g', 'gg.hhhhhhg.gG', '.gghhhhhhggG.', '..hhekhhekG..', '..hhhhhhhgG..', '...gkCkCkG...',
                '...uuuuuuUggh', '.gguuuuuuU...', '.h.uuuuuuU...', '...gg...gG...', '..ggg..ggG...']
        wpn = ['.tt.', 'tuuU', 'tuuU', '.uU.', '.u..', '.u..', '.u..', '.u..', '.u..']
        b = part(styled(S, body), bottom=0, cx=-1.5); wp = part(styled(S, wpn), grip=(6, -5.5), anchor=(2, 9))
    elif S == 'B':
        body = ['y...yhhg....g', 'hg.yhhhggG.gG', '.ghhhhhggGGG.', '..hhekggekG..', '..hhhhgggGG..', '..ghkCkckGG..', '...ggggGGGGgg',
                '.gtuuuuUUU...', '.h.tuuUUUU...', '...uuu.UUU...', '...hg..GG....', '...hg..GG....', '..hhg.gGG....']
        wpn = ['.tt.', 'ttuU', 'tuuU', '.uU.', '.u..', '.u..', '.u..', '.U..', '.U..']
        b = part(styled(S, body), bottom=0, cx=-1.5); wp = part(styled(S, wpn), grip=(5.5, -6.5), anchor=(2, 8.5))
    else:
        body = ['....hhhhh....', 'g..hhhhhhh..g', 'gghhhhhhhhhgg', '.gheehhheehg.', '..hekhhhekh..', '..hhhhhhhhh..', '..hhkCkCkhh..',
                '...hhhhhhh...', '..hguuuuUgggh', '....uuuuU....', '....gg.gg....']
        wpn = ['.tt.', 'tuuU', 'tuuU', '.uU.', '.u..', '.u..', '.u..']
        b = part(styled(S, body), bottom=0, cx=-1.5); wp = part(styled(S, wpn), grip=(5.5, -3.5), anchor=(2.5, 7.5))
    return dict(body=b, weapon=wp)


def slime(S):
    if S == 'A':
        body = ['....hhhhhh....', '..hhwwhhhhhh..', '.hhhwhhhhhhhg.', '.hhhhkhhhkhhg.', 'hhhhhkhhhkhhgg', 'hhhhhhhkhhhggg', '.gggggggggggg.']
    elif S == 'B':
        body = ['......yyhh......', '....yyhhhhgg....', '...ywwhhhhggG...', '..yhwhhhhgggGG..', '.yhhhhkhhgkgGGG.',
                'yhhhhhkhhgkggGGG', 'hhhhhhhhggggGGGG', 'gghhhhgggggGGGGG', '.gggggggGGGGGGG.']
    else:
        body = ['....hhhhhh....', '..hhhhhhhhhh..', '.hhhkkhhhkkhh.', '.hhhkwhhhkwhh.', 'hhhhkkhhhkkhhh', 'hhhhhhhhhhhhhh', '.gggggggggggg.']
    return dict(body=part(styled(S, body), bottom=0))


def grukk(S):
    """Goblin king: beast-skull helm, gold crown, long horns, fur mantle, skull belt, red cape, cleaver. Drawn with
    shapes on a 38 x 42 board, then shaded per style."""
    W, H = 38, 42
    c = Cv(W, H); big = S == 'C'
    mir = lambda pts: [(W - 1 - x, y) for x, y in pts]
    if not big:
        c.poly([(5, 18), (32, 18), (36, 39), (1, 39)], 'R')
        c.rect(9, 35, 16, 39, 'g'); c.rect(21, 35, 28, 39, 'g'); c.rect(8, 39, 17, 41, 'u'); c.rect(20, 39, 29, 41, 'u')
        c.ell(7, 17, 30, 38, 'g'); c.ell(11, 22, 25, 32, 'h') if S == 'A' else None
        c.rect(14, 34, 23, 37, 'M'); c.rect(8, 31, 29, 33, 'u')
        c.rect(16, 30, 21, 34, 'C'); c.px(17, 32, 'k'); c.px(20, 32, 'k'); c.px(18, 34, 'k'); c.px(19, 34, 'k')
        for a in (0, 1):
            f = (lambda v: W - 1 - v) if a else (lambda v: v)
            x0, x1 = sorted((f(0), f(8))); c.ell(x0, 19, x1, 32, 'g')
            x0, x1 = sorted((f(1), f(7))); c.rect(x0, 26, x1, 27, 'o')
            x0, x1 = sorted((f(0), f(7))); c.ell(x0, 28, x1, 34, 'h')
        c.ell(2, 14, 35, 23, 'u')
        for x in range(3, 35, 3): c.px(x, 24, 'u'); c.px(x + 1, 24, 'u'); c.px(x, 25, 'u')
        for x in range(5, 33, 4): c.px(x, 16 + (x % 3), 't'); c.px(x + 1, 17 + (x % 3), 't')
        c.ell(11, 9, 26, 22, 'g')
        c.rect(15, 18, 23, 18, 'k')
        for x in (14, 24): c.px(x, 18, 'w'); c.px(x, 17, 'w'); c.px(x, 16, 'w')
        c.ell(10, 3, 27, 15, 'C', clip=lambda x, y: y <= 12)
        for x in (11, 12, 25, 26): c.px(x, 13, 'C'); c.px(x, 14, 'C')
        for x in (15, 17, 20, 22): c.px(x, 13, 'C')
        c.rect(13, 8, 16, 10, 'k'); c.rect(21, 8, 24, 10, 'k'); c.px(15, 9, 'r'); c.px(16, 9, 'r'); c.px(23, 9, 'r'); c.px(24, 9, 'r')
        c.px(18, 11, 'k'); c.px(19, 11, 'k')
        horn = [(10, 6), (10, 10), (4, 9), (1, 4), (1, 0), (3, 0), (4, 4), (6, 6)]
        c.poly(horn, 'c'); c.poly(mir(horn), 'c')
        c.rect(13, 2, 24, 3, 'o')
        for x in (13, 16, 18, 19, 21, 24): c.px(x, 1, 'o'); c.px(x, 0, 'o') if x in (13, 18, 19, 24) else None
        c.px(18, 2, 'R'); c.px(19, 2, 'R')
        grip = (33.5, 31.5)
    else:
        c.poly([(6, 26), (31, 26), (35, 40), (2, 40)], 'R')
        c.rect(10, 37, 16, 40, 'g'); c.rect(21, 37, 27, 40, 'g'); c.rect(9, 40, 17, 41, 'u'); c.rect(20, 40, 28, 41, 'u')
        c.ell(8, 24, 29, 39, 'g'); c.rect(9, 34, 28, 35, 'u')
        c.rect(16, 33, 21, 36, 'C'); c.px(17, 34, 'k'); c.px(20, 34, 'k')
        for a in (0, 1):
            f = (lambda v: W - 1 - v) if a else (lambda v: v)
            x0, x1 = sorted((f(0), f(7))); c.ell(x0, 25, x1, 34, 'g'); c.ell(x0, 30, x1, 36, 'h')
        c.ell(2, 22, 35, 30, 'u')
        for x in range(4, 34, 4): c.px(x, 31, 'u'); c.px(x + 1, 31, 'u')
        c.ell(7, 10, 30, 28, 'g')
        c.rect(13, 23, 24, 23, 'k')
        for x in (11, 12, 25, 26):
            for yy in (20, 21, 22, 23): c.px(x, yy, 'w')
        c.ell(6, 3, 31, 21, 'C', clip=lambda x, y: y <= 17)
        for x in (8, 9, 28, 29): c.px(x, 18, 'C'); c.px(x, 19, 'C')
        for x in (14, 15, 18, 19, 22, 23): c.px(x, 18, 'C')
        c.rect(10, 10, 15, 14, 'k'); c.rect(22, 10, 27, 14, 'k'); c.rect(13, 11, 14, 13, 'r'); c.rect(25, 11, 26, 13, 'r')
        c.rect(18, 15, 19, 16, 'k')
        horn = [(7, 7), (7, 13), (2, 11), (0, 5), (0, 0), (3, 0), (3, 5), (5, 7)]
        c.poly(horn, 'c'); c.poly(mir(horn), 'c')
        c.rect(12, 2, 25, 4, 'o')
        for x in (12, 13, 18, 19, 24, 25): c.px(x, 1, 'o'); c.px(x, 0, 'o')
        c.rect(18, 3, 19, 3, 'R')
        grip = (33.5, 33)
    g = c.g
    if S == 'A': g = outline(rim(g, dark=1))
    elif S == 'B': g = side_dark(rim(g, dark=1, light=1), 0.55)
    else: g = outline(rim(g, dark=1), coloured=True)
    off = 0 if S == 'B' else 1
    body = part(g, bottom=0 + off)  # the outline's bottom row sits just under the feet line
    gx, gy = body['x'] - body['w'] / 2 + grip[0] + off + 0.5, body['y'] - body['h'] / 2 + grip[1] + off + 0.5
    # cleaver
    k = Cv(10, 22)
    k.rect(0, 0, 8, 12, 's'); k.rect(7, 0, 8, 12, 'l'); k.rect(0, 0, 0, 12, 'd'); k.px(8, 0, '.'); k.px(8, 12, '.'); k.px(0, 12, '.')
    k.px(2, 2, 'p'); k.px(2, 3, 'p') if big else None
    k.px(5, 9, 'M'); k.px(6, 10, 'M'); k.px(5, 4, 'M')
    k.rect(3, 13, 5, 21, 'u'); k.rect(3, 15, 5, 15, 'U'); k.rect(3, 18, 5, 18, 'U'); k.rect(3, 21, 5, 21, 'o')
    kg = k.g
    if S == 'A': kg = outline(rim(kg, dark=1, keep='kwerM'))
    elif S == 'B': kg = rim(kg, dark=1, light=1, keep='kwerM')
    else: kg = outline(kg, coloured=True)
    wp = part(kg, grip=(gx, gy), anchor=(4.5 + off, 17 + off))
    return dict(body=body, weapon=wp)


CAST = [('knight', 'Knight (hero)', knight), ('mage', 'Mage (hero)', mage), ('goblin', 'Goblin', goblin),
        ('slime', 'Slime', slime), ('grukk', 'Grukk (boss)', grukk)]
STYLES = [('A', 'A  Bright handheld', 'ink outline, flat + 1 shadow'), ('B', 'B  Moody crawler', 'no outline, hard top-left light'),
          ('C', 'C  Bold chunky', 'big heads, coloured outline')]


# ---------- renderer (same maths as the game: part x / y = the picture's middle, feet = 0,0) ----------
def render(parts, scale):
    boxes = []
    for p in parts.values():
        rows = p['art']['rows']; w = max(len(r) for r in rows); h = len(rows)
        boxes.append((round(p['x'] - w / 2), round(p['y'] - h / 2), w, h, p))
    x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes)
    x1 = max(b[0] + b[2] for b in boxes); y1 = max(max(b[1] + b[3] for b in boxes), 0)
    im = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0)); px = im.load()
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    for bx, by, w, h, p in boxes:
        pal = [int(v, 16) for v in p['art']['palette']]
        for y, r in enumerate(p['art']['rows']):
            for x, ch in enumerate(r):
                if ch == '.': continue
                v = pal[digits.index(ch)]
                px[bx - x0 + x, by - y0 + y] = ((v >> 16) & 255, (v >> 8) & 255, v & 255, 255)
    im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    return im, -x0 * scale, -y0 * scale  # image + where the feet point (0,0) is inside it


def current():
    heroes = json.load(open(os.path.join(REPO, 'src/data/heroes.json')))
    enemies = json.load(open(os.path.join(REPO, 'src/data/enemies.json')))
    out = {h['id']: h for h in heroes}; out.update(enemies)
    return out


GAME_SCALE = lambda c: round(c.get('drawScale', 3))


def floor(d, x0, y0, x1, y1):
    d.rectangle([x0, y0, x1, y1], fill=(0x36, 0x33, 0x33))
    for gx in range(x0, x1, 48): d.line([gx, y0, gx, y1], fill=(0x1d, 0x16, 0x10))
    for gy in range(y0, y1, 48): d.line([x0, gy, x1, gy], fill=(0x1d, 0x16, 0x10))


def sheet(out_png):
    cur = current()
    new = {S: {cid: fn(S) for cid, _, fn in CAST} for S, _, _ in STYLES}
    json.dump(new, open(os.path.join(os.path.dirname(__file__), 'pilot-parts.json'), 'w'), indent=1)
    cols = [('cur', 'CURRENT', 'in the game today')] + STYLES
    Z = 4; LW = 120; CW = 216; PADT = 64
    rowh = [130, 130, 92, 76, 216]
    small_h = 150
    Wd = LW + CW * len(cols) + 16; Hd = PADT + sum(rowh) + 30 + small_h * 4 + 50
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12)
    for i, (key, title, sub) in enumerate(cols):
        x = LW + i * CW
        d.text((x + 8, 14), title, font=f1, fill=(0xf0, 0x8a, 0x6a) if key != 'cur' else (0xca, 0xc6, 0xdc))
        d.text((x + 8, 38), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    y = PADT
    for r, (cid, name, _) in enumerate(CAST):
        floor(d, LW, y, LW + CW * len(cols) - 1, y + rowh[r] - 5)
        d.text((10, y + rowh[r] // 2 - 8), name, font=f2, fill=(0xca, 0xc6, 0xdc))
        for i, (key, _, _) in enumerate(cols):
            parts = cur[cid]['parts'] if key == 'cur' else new[key][cid]
            spr, fx, fy = render(parts, Z)
            im.paste(spr, (LW + i * CW + CW // 2 - fx, y + rowh[r] - 16 - fy), spr)
        y += rowh[r]
    # game size: every character at the scale the game draws it on the 390 px wide screen, then at 1 : 1
    y += 26
    d.text((10, y - 20), 'GAME SIZE (as big as on the 390 px wide phone screen)   +   1 : 1 pixels on the right', font=f2, fill=(0xca, 0xc6, 0xdc))
    for key, title, _ in cols:
        floor(d, LW, y, Wd - 17, y + small_h - 5)
        d.text((10, y + small_h // 2 - 8), title, font=f2, fill=(0xca, 0xc6, 0xdc))
        for zf, x in ((lambda cid: GAME_SCALE(cur[cid]), LW + 30), (lambda cid: 1, LW + 620)):
            for cid, _, _ in CAST:
                parts = cur[cid]['parts'] if key == 'cur' else new[key][cid]
                z = zf(cid); spr, fx, fy = render(parts, z)
                im.paste(spr, (x, y + small_h - 14 - fy), spr)
                x += spr.width + (22 if z > 1 else 8)
        y += small_h
    # palette strip
    y += 10
    d.text((10, y + 2), 'Shared palette', font=f2, fill=(0xca, 0xc6, 0xdc))
    for i, (ch, v) in enumerate(PAL.items()):
        d.rectangle([LW + i * 28, y, LW + i * 28 + 25, y + 20], fill=((v >> 16) & 255, (v >> 8) & 255, v & 255))
    im.save(out_png)
    dbg = Image.new('RGB', (1560, 640), (0x36, 0x33, 0x33)); x = 8
    for r0, ids in ((0, ['knight', 'mage']), (320, ['goblin', 'slime'])):
        x = 8
        for cid in ids:
            for key, _, _ in cols:
                spr, fx, fy = render(cur[cid]['parts'] if key == 'cur' else new[key][cid], 10); dbg.paste(spr, (x, r0 + 300 - fy), spr); x += spr.width + 16
    dbg.save(out_png.replace('.png', '-zoom.png'))
    print('wrote', out_png, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'pilot.png')
