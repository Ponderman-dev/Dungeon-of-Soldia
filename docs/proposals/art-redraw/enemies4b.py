# ENEMY REDRAW, batch 4 round 2: the user flagged SAPPER, SHIELDBEARER, GOLEM, WORM, ACOLYTE -> 3 kinds of each.
# Run: python3 enemies4b.py <out.png>
import sys
from pilot import part, styled
from heroes import hero
from knights2 import sheet
from slime import make, eyes
from spider import line
import enemies2b  # olive orc skin letters a / A

S = {}

# ---------------- KOBOLD SAPPER ----------------
KH = ['..C.....C....', '.rrrrrrrr....', 'rrrrrrrrrr...', 'rrkrrrrkrrrrr', 'rrkrrrrkrrrrr', 'rrrrrrrrwrwr.', '.RRRRRRRR....']
KB = ['uuuuuuUu', 'ruuuuuUr', '.uuuuuU.', '.uuouuU.', '.rr..rR.', '.RR..RR.']
S['sapper a  LIZARD'] = ('red lizard snout, horns, big bomb', hero(
    KH, KB, ['....oe', '...t..', '.dddd.', 'ddsddd', 'dddddd', 'dddddd', '.dddd.'], (1, 5), hand=(6.5, -4)))
S['sapper b  MINER'] = ('goggles, candle helmet, dynamite', hero(
    ['.....e......', '...oooooo...', '..oooooooO..', '.tttttttttu.', 'tsllstsllstu', 'tslkstslkstu', '.tttttttttu.', '..uuuuuuuu..'],
    ['uuuuuuUu', 'tuuuuuUt', '.uuuuuU.', '.uukuuU.', '.tt..tu.', '.UU..UU.'],
    ['..te.', '..t..', 'RMRMR', 'RMRMR', 'CCCCC', 'RMRMR', 'RMRMR'], (2, 4), hand=(6.5, -4)))
S['sapper c  BARREL'] = ('carries a powder barrel overhead', hero(
    KH, KB, ['......oe', '.....t..', '.uuuuuu.', 'dddddddd', 'tttttttu', 'tttttttu', 'dddddddd', '.uuuuuU.'], (3, 7),
    hand=(-0.5, -16)))

# ---------------- SHIELDBEARER ----------------
S['shield a  RED KNIGHT'] = ('closed helm, red tabard, kite shield', hero(
    ['.....RR.....', '..ssssssss..', '.ssssssssssd', 'sssssssssssd', 'spRpppRpppsd', 'spRpppRpppsd', 'sssssssssssd', '.sssdsdsddd.'],
    ['ssRRRMds', 'ssRRRMds', 'ssRRRMds', '.sRRRMd.', '.ooooOO.', '.RRRRRM.', '.ss..sd.', '.ss..sd.', '.dd..dd.'],
    ['sssssss', 'sRRRRRd', 'sRRRRRd', 'sRRoRRd', 'sRRoRRd', 'sRRRRMd', 'sRRRRMd', '.sRRMd.', '.sRRMd.', '..sdd..'],
    (3, 4), hand=(6.5, -6)))
S['shield b  ORC WALL'] = ('olive orc, iron cap, plank shield', hero(
    ['..ssssssss..', '.ssssssssssd', 'aaaaaaaaaaAA', 'aAAAaaaAAAAA', 'aakaaaakaaAA', 'aakaaaakaaAA', 'aaaaaaaaaaAA', '.waaaaaawAA.',
     '..AAAAAAAA..'],
    ['aaaaaaaaAa', 'aaaaaaaAAa', 'aaaaaaaAAa', 'aa.aaaaA.a', 'aa.uuuuU.a', 'aA.uuouU.A', '...uuuuU..', '...aa.aA..', '...aa.aA..',
     '...UU.UU..'],
    ['tttutttu', 'tttutttu', 'dddddddd', 'tttutttu', 'tttutttu', 'tttutttu', 'tttutttu', 'dddddddd', 'tttutttu', 'tttutttu',
     '.ttuttu.'], (3, 5), hand=(7.5, -5)))
S['shield c  BRONZE GUARD'] = ('bronze armour, spiked helm, round shield', hero(
    ['.....l......', '....oooo....', '..oooooooo..', '.ooooooooooO', 'offffffffooO', 'ofkfffkffooO', 'ofkfffkffooO', '.ffffffffOO.'],
    ['ooooooOo', 'ooooooOo', 'foooooOf', '.oooooO.', '.uuuuuU.', '.RRRRRM.', '.ff..fF.', '.ff..fF.', '.uu..uU.'],
    ['..oooo..', '.oeoooO.', 'oeoooooO', 'oooRRooO', 'oooRRooO', 'ooooooOO', '.ooooOO.', '..OOOO..'], (3, 3), hand=(6.5, -5)))

# ---------------- STONE GOLEM ----------------
def d(cv):
    cv.rect(6, 14, 8, 16, 'd'); cv.rect(11, 14, 13, 16, 'd'); cv.ell(0, 5, 5, 16, 'd'); cv.ell(14, 5, 19, 16, 'd')
    cv.ell(3, 2, 16, 14, 's'); cv.ell(7, 0, 12, 5, 's')
def f(cv):
    cv.rect(6, 5, 13, 6, 'p'); eyes(cv, 8, 11, 5, 'e')
    for p in ((5, 9), (6, 10), (6, 11), (13, 8), (12, 9)): cv.px(*p, 'd')
    cv.rect(8, 1, 10, 1, 'g'); cv.px(9, 2, 'g')
S['golem a  BOULDER'] = ('round boulders, big fists, yellow eyes', make(d, f, 20, 17))

def d(cv):
    cv.rect(5, 13, 7, 17, 'u'); cv.rect(10, 13, 12, 17, 'u'); cv.rect(0, 8, 3, 14, 'u'); cv.rect(14, 8, 17, 14, 'u')
    cv.ell(0, 4, 5, 9, 't'); cv.ell(12, 4, 17, 9, 't'); cv.poly([(3, 5), (14, 5), (12, 13), (5, 13)], 't'); cv.rect(6, 1, 11, 5, 't')
def f(cv):
    eyes(cv, 7, 10, 2, 'b'); cv.poly([(8, 7), (9, 7), (11, 9), (9, 12), (8, 12), (6, 9)], 'b'); cv.px(8, 8, 'w'); cv.px(8, 9, 'w')
S['golem b  CRYSTAL HEART'] = ('brown rock, blue crystal in the chest', make(d, f, 18, 18))

def d(cv):
    cv.rect(0, 8, 1, 13, 'd'); cv.rect(12, 8, 13, 13, 'd'); cv.rect(2, 1, 11, 18, 's'); cv.px(2, 1, '.'); cv.px(11, 1, '.')
def f(cv):
    cv.rect(4, 4, 5, 6, 'b'); cv.rect(8, 4, 9, 6, 'b'); cv.rect(4, 9, 9, 9, 'p')
    for x in (4, 6, 8): cv.px(x, 10, 'p')
    for y in range(12, 17): cv.px(6, y, 'b'); cv.px(7, y, 'b') if y % 2 else None
    cv.rect(3, 1, 7, 1, 'g'); cv.px(4, 2, 'g'); cv.rect(2, 18, 11, 18, 'd')
S['golem c  TOTEM'] = ('a carved standing stone, rune glow', make(d, f, 14, 19))

# ---------------- CAVE WORM ----------------
def d(cv):
    cv.ell(2, 1, 19, 24, 'r', clip=lambda x, y: y < 12 and (x < 15 or y < 7)); cv.ell(7, 6, 14, 20, '.')
    cv.ell(13, 4, 20, 11, 'r'); cv.ell(0, 9, 9, 15, 'u', clip=lambda x, y: y < 12)
def f(cv):
    cv.ell(17, 6, 20, 10, 'M'); cv.px(17, 7, 'w'); cv.px(17, 9, 'w'); cv.px(19, 6, 'w'); cv.px(19, 10, 'w'); eyes(cv, 15, 15, 5)
    for p in ((4, 5), (5, 4), (8, 2), (8, 3), (12, 2), (12, 3)): cv.px(*p, 'R')
S['worm a  ARC'] = ('arcs out of the ground, head forward', make(d, f, 22, 13))

def d(cv): cv.ell(8, 6, 15, 15, 'F'); cv.ell(1, 1, 13, 14, 'f')
def f(cv):
    cv.ell(3, 3, 11, 12, 'M'); cv.ell(5, 5, 9, 10, 'k')
    for p in ((7, 3), (4, 5), (10, 5), (3, 8), (11, 8), (5, 11), (9, 11), (7, 12)): cv.px(*p, 'w')
S['worm b  MAW'] = ('a round mouth of teeth, faces you', make(d, f, 16, 16))

def d(cv):
    for x in (2, 6, 10): cv.px(x, 10, 'c'); cv.px(x + 1, 10, 'c')
    for x0 in (0, 4, 8): cv.ell(x0, 2, x0 + 6, 9, 'C')
    cv.ell(11, 1, 17, 9, 't')
def f(cv):
    for x in (5, 9):
        for y in range(3, 9): cv.px(x, y, 'c')
    eyes(cv, 14, 14, 3); cv.px(17, 7, 'u'); cv.px(16, 8, 'u'); cv.px(18, 6, 'u')
S['worm c  GRUB'] = ('a pale fat grub with a brown head', make(d, f, 20, 11))

# ---------------- BONE ACOLYTE ----------------
S['aco a  COWLED SKELETON'] = ('skeleton in a purple cowl, green flame', hero(
    ['..vvvvvvvv..', '.vvvvvvvvvV.', 'vvCCCCCCCCVV', 'vCCCCCCCCCcV', 'vCkkCCCkkCcV', 'vCkkCCCkkCcV', '.CCCCkCCCcV.', '..CCCCCCcc..',
     '..CkCkCkCc..'],
    ['vvvvvvVv', 'vCkkkkcv', 'CvCCCCVC', '.vkkkkV.', '.vvCCVV.', '.vvvvvV.', '.CC..Cc.', '.cc..cc.'],
    ['.y.', '.h.', 'hyh', 'hyh', '.h.', 'CCc'], (1, 5), hand=(5.5, -6)))

def d(cv):
    cv.rect(14, 5, 14, 19, 'c'); cv.ell(13, 1, 15, 4, 'C')
    cv.poly([(4, 9), (11, 9), (13, 19), (2, 19)], 'v'); cv.ell(4, 3, 11, 10, 'C'); cv.poly([(5, 4), (7, 0), (8, 0), (10, 4)], 'v')
def f(cv):
    eyes(cv, 6, 9, 6); cv.px(7, 9, 'c'); cv.px(8, 9, 'c'); cv.rect(5, 4, 10, 4, 'o'); cv.rect(7, 11, 8, 18, 'o'); cv.px(14, 2, 'k')
S['aco b  BONE PRIEST'] = ('tall hat, gold trim, skull staff', make(d, f, 16, 20))

def d(cv):
    line(cv, [(3, 9), (0, 13)], 'C', 2); line(cv, [(11, 9), (14, 13)], 'C', 2)
    cv.rect(7, 9, 8, 16, 'C'); cv.px(8, 17, 'C'); cv.rect(5, 11, 10, 11, 'C'); cv.rect(5, 13, 10, 13, 'C'); cv.rect(6, 15, 9, 15, 'C')
    cv.ell(2, 6, 13, 10, 'v'); cv.ell(4, 0, 11, 7, 'C'); cv.rect(6, 7, 9, 8, 'C')
    cv.rect(0, 14, 1, 15, 'h'); cv.rect(14, 14, 15, 15, 'h')
def f(cv): eyes(cv, 6, 9, 3); cv.px(6, 3, 'h'); cv.px(9, 3, 'h'); cv.px(7, 8, 'c'); cv.px(0, 14, 'y'); cv.px(14, 14, 'y')
S['aco c  FLOATING BONES'] = ('skull, ribs and spine, no legs, two orbs', make(d, f, 16, 18, keep='kwerh'))

if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'enemies4b.png', S,
          'SAPPER / SHIELDBEARER / GOLEM / WORM / ACOLYTE: pick one of each (or mix)', 'enemies4b-parts.json')
