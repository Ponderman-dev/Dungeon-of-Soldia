# GIANT SPIDER round 2 (user: 'too fat'): SLIM spiders, small dark body, long thin lighter legs. python3 spider2.py <out>
import sys
from pilot import Cv
from spider import line, done, face

S = {}


def sym(cv, W, legs):  # 1 px legs, mirrored
    for pts in legs:
        line(cv, pts, 'V', 1); line(cv, [(W - 1 - x, y) for x, y in pts], 'V', 1)


# a. two long legs a side
W = 25; cv = Cv(W, 12)
sym(cv, W, [[(9, 5), (4, 0), (0, 11)], [(9, 8), (7, 6), (5, 11)]])
cv.ell(9, 3, 15, 10, 'v'); cv.px(10, 4, 'x'); cv.px(11, 4, 'x'); face(cv, 10, 13, 6, 9)
S['a  TWO LEGS'] = ('small body, 2 long legs a side', done(cv))

# b. three legs a side
W = 29; cv = Cv(W, 12)
sym(cv, W, [[(11, 5), (3, 0), (0, 11)], [(11, 7), (6, 4), (4, 11)], [(11, 9), (9, 8), (8, 11)]])
cv.ell(11, 3, 17, 10, 'v'); cv.px(12, 4, 'x'); cv.px(13, 4, 'x'); face(cv, 12, 15, 6, 9)
S['b  THREE LEGS'] = ('small body, 3 long legs a side', done(cv))

# c. head + back: a small head low in front, the round back behind it
W = 25; cv = Cv(W, 13)
sym(cv, W, [[(9, 6), (4, 1), (0, 12)], [(9, 9), (7, 7), (5, 12)]])
cv.ell(8, 0, 16, 7, 'v'); cv.ell(9, 5, 15, 11, 'v'); cv.px(10, 1, 'x'); cv.px(11, 1, 'x')
for x in range(10, 15): cv.px(x, 5, 'x' if x % 2 == 0 else 'v')
face(cv, 10, 13, 7, 10)
S['c  HEAD + BACK'] = ('small head in front, round back', done(cv))

# d. long legs: tiny body carried high
W = 25; cv = Cv(W, 15)
sym(cv, W, [[(10, 5), (4, 0), (0, 14)], [(10, 6), (7, 3), (5, 14)], [(10, 8), (9, 10), (9, 14)]])
cv.ell(9, 3, 15, 9, 'v'); cv.px(10, 4, 'x'); face(cv, 10, 13, 5, 8)
S['d  LONG LEGS'] = ('tiny body carried high on stilts', done(cv))

def wide_sheet(out, K, title, name='spider2-parts.json'):  # like knights2.sheet, but 2 per row: these sprites are too wide for its cells
    from PIL import Image, ImageDraw, ImageFont
    from pilot import render, floor
    import json, os
    json.dump({k: v[1] for k, v in K.items()}, open(os.path.join(os.path.dirname(__file__), name), 'w'), indent=1)
    Z, CW, RH = 8, 300, 200
    im = Image.new('RGB', (32 + CW * 2, 50 + RH * 2 + 120), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12); f3 = ImageFont.load_default(size=14)
    d.text((16, 14), title, font=f1, fill=(0xf0, 0x8a, 0x6a))
    for i, (name, (sub, parts)) in enumerate(K.items()):
        x = 16 + (i % 2) * CW; y = 50 + (i // 2) * RH
        floor(d, x, y, x + CW - 6, y + RH - 6)
        spr, fx, fy = render(parts, Z); im.paste(spr, (x + CW // 2 - fx, y + RH - 50 - fy), spr)
        d.text((x + 6, y + RH - 42), name, font=f3, fill=(0xf0, 0x8a, 0x6a))
        d.text((x + 6, y + RH - 24), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    y = 50 + RH * 2
    d.text((16, y + 4), 'GAME SIZE (as big as on the phone), same order', font=f2, fill=(0xca, 0xc6, 0xdc))
    floor(d, 16, y + 24, im.width - 17, y + 108); x = 70
    for name, (sub, parts) in K.items():
        spr, fx, fy = render(parts, 3); im.paste(spr, (x - fx, y + 98 - fy), spr); x += 140
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    wide_sheet(sys.argv[1] if len(sys.argv) > 1 else 'spider2.png', S, 'GIANT SPIDER, slim: dark body, thin separate legs')
