# BOSS REDRAW (style C), part 1: Grukk, Brood Mother, Frost Warden, Rask, Vesh. ONE design each, same creatures.
# Bosses = the same rules as the enemies (mid-tone fills, coloured outline, no ink), about twice a hero.
# Run: python3 bosses1.py <out.png>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import pilot
from pilot import Cv, PAL, part, outline, rim, render, floor
from slime import crop
from spider import line
import enemies2b, enemies5   # extra colours: olive a/A, pink i/I, teal z/n/m

PAL['Y'] = 0x5f3da0; pilot.FAM['Y'] = 3   # the spider family's body purple (outline = V)
B = {}


def P(w, h, draw, face=None, keep='kwer', dark=1, **place):
    cv = Cv(w, h); draw(cv); cv.g = rim(cv.g, dark=dark, keep=keep)
    if face: face(cv)
    place = place or dict(bottom=0)
    return part(outline(crop(cv.g), coloured=True), **place)


def big_sheet(out, K, title, name, Z=5, per=3, CW=270, RH=270):
    json.dump({k: v[1] for k, v in K.items()}, open(os.path.join(os.path.dirname(__file__), name), 'w'), indent=1)
    n = len(K); nrow = (n + per - 1) // per
    im = Image.new('RGB', (32 + CW * per, 50 + RH * nrow + 190), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12); f3 = ImageFont.load_default(size=14)
    d.text((16, 14), title, font=f1, fill=(0xf0, 0x8a, 0x6a))
    for i, (nm, (sub, parts)) in enumerate(K.items()):
        x = 16 + (i % per) * CW; y = 50 + (i // per) * RH
        floor(d, x, y, x + CW - 6, y + RH - 6)
        spr, fx, fy = render(parts, Z); im.paste(spr, (x + CW // 2 - fx, y + RH - 50 - fy), spr)
        d.text((x + 6, y + RH - 42), nm, font=f3, fill=(0xf0, 0x8a, 0x6a))
        d.text((x + 6, y + RH - 24), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    y = 50 + RH * nrow
    d.text((16, y + 4), 'GAME SIZE (as big as on the phone), same order; the first one is a HERO for scale', font=f2, fill=(0xca, 0xc6, 0xdc))
    floor(d, 16, y + 24, im.width - 17, y + 178); x = 50
    hero = json.load(open(os.path.join(os.path.dirname(__file__), 'cohesion-parts.json')))['knight']
    for parts in [hero] + [v[1] for v in K.values()]:
        spr, fx, fy = render(parts, 3); im.paste(spr, (x - fx, y + 168 - fy), spr); x += (im.width - 80) // (n + 1)
    im.save(out); print('wrote', out, im.size)


# ---------------- GRUKK THE WAR DRUM: the orcs' warlord, a war drum strapped to his belly, a bone mallet ----------------
def d(cv):
    cv.rect(8, 29, 12, 35, 'A'); cv.rect(17, 29, 21, 35, 'A'); cv.rect(7, 33, 12, 35, 'u'); cv.rect(17, 33, 22, 35, 'u')
    cv.ell(1, 14, 8, 28, 'a'); cv.ell(21, 14, 28, 28, 'a'); cv.ell(5, 13, 24, 31, 'a'); cv.rect(7, 28, 22, 30, 'u')
    cv.ell(8, 15, 21, 28, 'R')
    cv.poly([(6, 8), (2, 5), (7, 12)], 'a'); cv.poly([(23, 8), (27, 5), (22, 12)], 'a')
    cv.poly([(8, 5), (4, 0), (11, 3)], 'C'); cv.poly([(21, 5), (25, 0), (18, 3)], 'C')
    cv.ell(6, 2, 23, 16, 'a'); cv.rect(13, 0, 16, 4, 'R')
def f(cv):
    cv.ell(10, 17, 19, 26, 'C')
    for x in (12, 14, 17): cv.rect(x, 19 + (x == 14), x + (x == 14), 24 - (x != 14), 'R')   # claw marks (no cross emblems)
    for p in ((14, 15), (9, 18), (20, 18), (8, 22), (21, 22), (10, 26), (19, 26), (15, 28)): cv.px(*p, 'o')
    cv.rect(9, 7, 20, 7, 'A'); cv.rect(10, 8, 11, 10, 'k'); cv.rect(18, 8, 19, 10, 'k')
    cv.rect(9, 12, 10, 14, 'w'); cv.rect(19, 12, 20, 14, 'w'); cv.rect(12, 13, 17, 13, 'A')
    for y in (10, 11): cv.px(8, y, 'R'); cv.px(21, y, 'R'); cv.px(7, y, 'R'); cv.px(22, y, 'R')
def m(cv): cv.rect(4, 7, 5, 21, 'u'); cv.ell(0, 0, 9, 8, 'C'); cv.rect(0, 4, 9, 4, 'R'); cv.rect(3, 14, 6, 16, 'a')
B['GRUKK the War Drum'] = ('orc warlord, drum on the belly, bone mallet',
                           dict(body=P(30, 36, d, f), weapon=P(10, 22, m, left=8, top=-27)))

# ---------------- THE BROOD MOTHER: the Giant Spider, huge (same shape: big back, small head, 8 legs) ----------------
def _brood():
    W, H = 47, 31
    body = Cv(W, H); body.ell(12, 0, 34, 17, 'Y'); body.ell(17, 14, 29, 26, 'Y')
    body.g = rim(body.g, dark=2, keep='kwer')
    body.rect(16, 3, 21, 4, 'v'); body.rect(16, 5, 17, 6, 'v')
    body.poly([(21, 5), (25, 5), (23, 9), (26, 13), (20, 13), (23, 9)], 'R')            # the red mark on the back
    for x in (19, 26): body.rect(x, 18, x + 1, 20, 'R')
    for p in ((22, 17), (24, 17), (18, 16), (28, 16)): body.px(*p, 'R')
    body.rect(21, 24, 21, 26, 'w'); body.rect(25, 24, 25, 26, 'w')
    g = outline(body.g, coloured=True)
    legs = Cv(W + 2, H + 2)
    for pts in ([(19, 17), (8, 6), (0, 14)], [(19, 19), (12, 12), (1, 23)], [(19, 21), (15, 17), (4, 28)], [(19, 23), (12, 30)]):
        for mm in (lambda x: x + 1, lambda x: W - 3 - x + 1): line(legs, [(mm(x), y + 1) for x, y in pts], 'V', 3)
    g = [[b if b != '.' else l for b, l in zip(br, lr)] for br, lr in zip(g, legs.g)]
    return dict(body=part(crop(g), bottom=0))
B['The BROOD MOTHER'] = ('the Giant Spider grown huge, red mark, six eyes', _brood())

# ---------------- THE FROST WARDEN: the Ice Knights' lord: antler crown, huge shoulders, ice beard ----------------
def d(cv):
    cv.rect(10, 30, 15, 37, 'B'); cv.rect(19, 30, 24, 37, 'B'); cv.rect(9, 35, 15, 37, 'b'); cv.rect(19, 35, 25, 37, 'b')
    cv.rect(2, 19, 7, 30, 'b'); cv.rect(27, 19, 32, 30, 'b'); cv.ell(8, 16, 26, 32, 'b')
    cv.ell(0, 12, 11, 22, 'B'); cv.ell(23, 12, 34, 22, 'B')
    cv.poly([(2, 13), (1, 9), (5, 12)], 'w'); cv.poly([(32, 13), (33, 9), (29, 12)], 'w')
    for sx, s in ((11, -1), (23, 1)):                                            # antlers of ice
        cv.poly([(sx, 6), (sx + s * 4, 0), (sx + s * 5, 0), (sx + s * 2, 7)], 'w'); cv.poly([(sx + s * 2, 4), (sx + s * 7, 3), (sx + s * 7, 4), (sx + s * 3, 6)], 'w')
    cv.ell(9, 4, 25, 18, 'b')
def f(cv):
    cv.rect(11, 9, 23, 13, 'N'); cv.rect(13, 10, 14, 12, 'w'); cv.rect(20, 10, 21, 12, 'w')
    for x, n in ((12, 3), (14, 5), (16, 7), (18, 7), (20, 5), (22, 3)): cv.rect(x, 14, x, 14 + n, 'w')   # beard of icicles
    cv.rect(11, 6, 13, 6, 'w'); cv.px(11, 7, 'w'); cv.rect(13, 27, 21, 28, 'N'); cv.rect(16, 27, 18, 28, 'w')
    cv.rect(2, 28, 7, 30, 'B'); cv.rect(27, 28, 32, 30, 'B'); cv.rect(2, 15, 4, 15, 'b'); cv.rect(25, 15, 27, 15, 'b')
B['The FROST WARDEN'] = ('lord of the Ice Knights: antlers, icicle beard', dict(body=P(35, 38, d, f, keep='kwerN')))

# ---------------- RASK THE BANDIT KING: the Bandit grown big: crown on the bandana, eyepatch, great sabre ----------------
def d(cv):
    cv.poly([(27, 26), (29, 4), (33, 1), (33, 8), (30, 26)], 'l')                 # sabre
    cv.rect(8, 27, 12, 33, 'U'); cv.rect(16, 27, 20, 33, 'U'); cv.rect(7, 31, 12, 33, 'k'); cv.rect(16, 31, 21, 33, 'k')
    cv.poly([(3, 14), (25, 14), (27, 29), (1, 29)], 'M')                          # fur cloak
    cv.ell(5, 14, 23, 30, 't'); cv.rect(2, 16, 6, 26, 't'); cv.rect(23, 16, 27, 26, 't')
    cv.ell(1, 11, 9, 18, 'C'); cv.ell(19, 11, 27, 18, 'C')                        # fur shoulders
    cv.ell(6, 2, 22, 16, 'f'); cv.ell(6, 1, 22, 9, 'R', clip=lambda x, y: y < 7)
    cv.rect(2, 4, 5, 6, 'R'); cv.rect(1, 6, 3, 9, 'R')                            # bandana tails
    for x in (9, 13, 17): cv.poly([(x, 3), (x + 1, 0), (x + 2, 3)], 'o')
    cv.rect(8, 3, 20, 4, 'o')
def f(cv):
    cv.rect(7, 12, 21, 16, 'M'); cv.rect(10, 8, 11, 10, 'k'); cv.rect(16, 7, 19, 10, 'k'); cv.rect(7, 7, 21, 7, 'k')
    cv.rect(7, 24, 21, 25, 'k'); cv.rect(13, 24, 15, 25, 'o'); cv.rect(26, 26, 31, 26, 'o'); cv.rect(23, 24, 27, 26, 'f')
    cv.rect(28, 27, 29, 29, 'u'); cv.px(14, 4, 'R')
    for y in range(17, 24): cv.px(14, y, 'u')
B['RASK the Bandit King'] = ('crowned bandana, eyepatch, fur cloak, sabre', dict(body=P(34, 34, d, f, keep='kwerl')))

# ---------------- VESH THE BANDIT QUEEN (ranged): red hooded cloak, gold circlet, crossbow ----------------
def d(cv):
    cv.rect(9, 28, 12, 33, 'U'); cv.rect(15, 28, 18, 33, 'U'); cv.rect(8, 32, 12, 33, 'k'); cv.rect(15, 32, 19, 33, 'k')
    cv.poly([(6, 12), (21, 12), (25, 30), (20, 27), (17, 31), (13, 27), (10, 31), (7, 27), (2, 30)], 'R')
    cv.poly([(13, 0), (14, 0), (22, 8), (21, 15), (6, 15), (5, 8)], 'R')
    cv.rect(21, 18, 31, 19, 'u'); cv.rect(28, 14, 29, 23, 'u'); cv.rect(22, 17, 25, 20, 'f')   # crossbow + hand
def f(cv):
    cv.ell(8, 5, 19, 14, 'f'); cv.rect(8, 5, 19, 6, 'k'); cv.rect(8, 7, 9, 10, 'k'); cv.rect(18, 7, 19, 10, 'k')   # hair
    cv.rect(10, 6, 17, 6, 'o'); cv.px(13, 5, 'o'); cv.px(14, 5, 'o')
    cv.rect(11, 9, 12, 11, 'k'); cv.rect(15, 9, 16, 11, 'k'); cv.rect(9, 12, 18, 14, 'M')
    cv.rect(8, 22, 19, 23, 'o'); cv.rect(13, 16, 14, 21, 'M'); cv.px(30, 18, 'l'); cv.px(31, 18, 'l'); cv.rect(30, 13, 30, 24, 'l')
B['VESH the Bandit Queen'] = ('red hood, gold circlet, crossbow', dict(body=P(32, 34, d, f, keep='kwerl')))

if __name__ == '__main__':
    big_sheet(sys.argv[1] if len(sys.argv) > 1 else 'bosses1.png', B, 'BOSSES 1: one design each (say which to change)', 'bosses1-parts.json')
