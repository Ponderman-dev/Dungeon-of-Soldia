# ART REDRAW: the 5 knight designs in 6 COLOUR PALETTES (user: 'let's play with different colour palettes too').
# Run:  python3 docs/proposals/art-redraw/knight-palettes.py <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
import pilot
from pilot import render, floor, PAL
from knights import K

# each palette = only the letters it changes (the rest stay as in pilot.PAL)
PALETTES = [
    ('A Royal blue', 'as drawn', {}),
    ('B Crimson', 'red + bronze steel', dict(k=0x24121a, p=0x44283a, d=0x5c4a4a, s=0x9a8478, l=0xd2c0a8, w=0xf8f0dc,
                                                   N=0x6a1a2a, B=0xb8323a, b=0xea6a5a)),
    ('C Forest', 'green + cream trim', dict(d=0x4a5a50, s=0x7e9484, l=0xb8ccb4, w=0xeef4e0, N=0x1e4a34, B=0x2f7a4a, b=0x6cc070,
                                             o=0xe8d8a0, O=0xa89060, e=0xfff8d0)),
    ('D Frost', 'pastel teal + pink', dict(k=0x2a2a4a, p=0x4a4a78, d=0x6a7aa8, s=0xa0b4d8, l=0xd4e2f4, w=0xffffff,
                                            N=0x2a6a80, B=0x3aa8b8, b=0x8ae0e0, o=0xf4a0b8, O=0xc06a90, U=0x4a3a5a, u=0x7a5a8a)),
    ('E Dusk', 'salmon + maroon', dict(k=0x1a0e1e, p=0x3a1e3a, d=0x5a3a5a, s=0x8a6a88, l=0xc0a0b8, w=0xf4e0e0,
                                                       N=0x6a2038, B=0xc04a50, b=0xf08a6a, o=0xf8d078, O=0xc88a48)),
    ('F Holy gold', 'white + gold, blue trim', dict(d=0x8a7a5a, s=0xc8b888, l=0xeee0b8, w=0xfffaf0,
                                                          N=0x8a8aa0, B=0xe8e8f0, b=0xffffff, o=0x3b5fc4, O=0x24306e, e=0x6f9bea)),
]


def recolour(parts, swap):
    m = {'0x%06x' % PAL[ch]: '0x%06x' % v for ch, v in swap.items()}
    return {k: dict(p, art=dict(p['art'], palette=[m.get(c, c) for c in p['art']['palette']])) for k, p in parts.items()}


def sheet(out):
    Z = 5; CW = 124; RH = 150; LW = 110
    Wd = LW + CW * len(PALETTES) + 16; Hd = 70 + RH * len(K) + 10
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=15); f2 = ImageFont.load_default(size=11)
    for i, (name, sub, _) in enumerate(PALETTES):
        d.text((LW + i * CW + 4, 16), name, font=f1, fill=(0xf0, 0x8a, 0x6a)); d.text((LW + i * CW + 4, 38), sub, font=f2, fill=(0x8c, 0x88, 0xb6))
    for r, (kname, (_, parts)) in enumerate(K.items()):
        y = 66 + r * RH; floor(d, LW, y, Wd - 17, y + RH - 5)
        d.text((8, y + RH // 2 - 8), kname, font=f2, fill=(0xca, 0xc6, 0xdc))
        for i, (_, _, swap) in enumerate(PALETTES):
            spr, fx, fy = render(recolour(parts, swap), Z); im.paste(spr, (LW + i * CW + CW // 2 - 10 - fx, y + RH - 20 - fy), spr)
    im.save(out); print('wrote', out, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'knight-palettes.png')
