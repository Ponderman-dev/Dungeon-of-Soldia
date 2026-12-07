# ART REDRAW, BATCH 1: the 10 heroes in STYLE C 'BOLD CHUNKY' (big head, tiny body, flat colour, coloured outline).
# Run:  python3 docs/proposals/art-redraw/heroes.py <out.png>   (from the repo root)
# Writes the review sheet PNG and docs/proposals/art-redraw/heroes-parts.json (parts in the GAME format:
# x, y, w, h, anchor, art). Nothing in src/data is touched: applying is a later step.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import pilot
from pilot import part, styled, render, floor, REPO

HAND = (5.5, -8)  # where the weapon hand is (world: feet = 0,0, up = negative)


def hero(head, body, wpn, grip_px, hand=HAND):
    """head / body / wpn = letter rows (pilot.PAL). grip_px = (col, row) of the weapon pixel the hand holds."""
    b = part(styled('C', body), bottom=0)
    hd = part(styled('C', head), bottom=-(len(body) + 1))
    wp = part(styled('C', wpn), grip=hand, anchor=(grip_px[0] + 1.5, grip_px[1] + 1.5))
    return dict(body=b, head=hd, weapon=wp)


HEROES = {}
_k = pilot.knight('C'); HEROES['knight'] = _k

HEROES['berserker'] = hero(
    ['..R.RR.RR.R.', '.RRRRRRRRRR.', 'RRRRRRRRRRRM', 'RRRRRRRRRRMM', 'RRffffffffMM', 'RRffkfffkFMM', 'RRffkfffkFMM',
     '.RMfffffFMM.', '.RMMMMMMMMM.', '..MMMMMMMM..', '....MMMM....'],
    ['ffffffff', 'ffFffFff', 'ffffffFf', '.ffffFF.', '.uuuoUU.', '.uuuuuU.', '.ff..fF.', '.ff..fF.', '.UU..UU.'],
    ['ll.u.ll', 'lllulls', 'lllulls', 'll.u.ls', '...u...', '...u...', '...u...', '...u...', '...U...'], (3, 5), hand=(6.5, -7))

HEROES['rogue'] = hero(
    ['...vvvvvV...', '..vvvvvvvV..', '.vvvvvvvvvV.', 'vvvvvvvvvvVV', 'vvVVVVVVVVVV', 'vVffkfffkFVV', 'vVffkfffkFVV',
     'vVppppppppVV', '.VppppppppV.', '..VppppppV..', '...VVVVVV...'],
    ['vvvvvvVv', 'vvppppVv', 'fvppppVf', '.vppppV.', '.uuuoUU.', '.vvvvVV.', '.pp..pp.', '.pp..pp.', '.kk..kk.'],
    ['.l.', '.ls', '.ls', '.ls', '.ls', 'ooO', '.u.'], (1, 6), hand=(5.5, -7.5))

HEROES['archer'] = hero(
    ['........w...', '...ggggwG...', '..gggggggG..', '.gggggggggG.', 'ggggggggggGG', 'ggGffffffGGG', 'ggffkfffkFGG',
     'ggffkfffkFGG', '.gfffffffFG.', '..gffffffG..', '...GGGGGG...'],
    ['ggggguGg', 'gggguGGg', 'fgguggGf', '.guuuuU.', '.gggggG.', '.gggggG.', '.GG..GG.', '.GG..GG.', '.uu..uU.'],
    ['.t..', '..u.', '...u', '...u', '...u', '...u', '...u', '...u', '...u', '..u.', '.t..'], (3, 5), hand=(5.5, -7))
_bow = HEROES['archer']['weapon']['art']  # the string: drawn after the outline so the bow stays open inside
_bow['palette'].append('0x%06x' % pilot.PAL['l']); _si = '0123456789abcdefghijklmnopqrstuvwxyz'[len(_bow['palette']) - 1]
_bow['rows'] = [r if not 2 <= i <= 10 else r[:2] + _si + r[3:] for i, r in enumerate(_bow['rows'])]

HEROES['samurai'] = hero(
    ['.....pp.....', '....pppp....', '..pppppppp..', '.pppppppppk.', 'ppppppppppkk', 'wwwwwwwwwwll', 'ppffffffffkk',
     'ppffkfffkFkk', '.pffkfffkFk.', '..fffffffF..', '...fffffF...'],
    ['RRRRRRMR', 'RMMMMMMR', 'fRRRRRMf', '.MMMMMM.', '.RRRRRM.', '.ppoppk.', '.pppppk.', '.pp..pk.', '.kk..kk.'],
    ['..w', '..w', '.wl', '.w.', '.w.', '.w.', 'wl.', 'w..', 'w..', 'oo.', 'p..', 'p..'], (0, 10))

HEROES['mage'] = pilot.mage('C')

HEROES['cleric'] = hero(
    ['...eeeeee...', '............', '..wwwwwwww..', '.wwwwwwwwwl.', 'wwwwwwwwwwll', 'wwwffffffwll', 'wwffkfffkFll',
     'wwffkfffkFll', 'wwwfffffFwll', '.wwwwwwwwll.', '..wwwwwwll..'],
    ['.wwwowl.', 'wwwwowlw', 'fwwwowlf', '.wwwowl.', '.wwwowl.', '.wwwowl.', 'wwwwowll', 'llllllls'],
    ['..o..', '.oeo.', 'ooeoo', '.oeo.', '..o..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..'], (2, 8),
    hand=(5.5, -6.5))

HEROES['necromancer'] = hero(
    ['...pppppp...', '..ppppppppk.', '.ppppppppppk', 'ppppppppppkk', 'ppkkkkkkkkkk', 'ppCCCCCCCckk', 'ppChhCChhckk',
     'ppChyCChyckk', '.pCCCkCCCck.', '.pkCkCkCkck.', '..kkkkkkkk..'],
    ['pppppppk', 'ppggggpk', 'Cpphgpkc', '.pphgpk.', '.pppppk.', '.pppppk.', 'pppppppk', 'ppkppkpk'],
    ['.CCC.', 'ChChc', 'CCCCc', '.CCc.', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..', '..u..'], (2, 8),
    hand=(5.5, -6.5))

HEROES['bard'] = hero(  # the Warden (the id is still 'bard')
    ['...pppppp...', '..pppppppp..', '.ppppppppppk', 'ppppppppppkk', 'ppsssssssskk', 'ppffffffffkk', 'ppffkfffkFkk',
     'ppffkfffkFkk', 'ppuuuuuuuUkk', '.puuuuuuUUk.', '...uuuuUU...'],
    ['ssuuuuds', 'ssduuuUs', 'fuuduuUf', '.uuuduU.', '.UUUUoU.', '.dddodd.', '.dd..dp.', '.dd..dp.', '.kk..kk.'],
    ['..lll.', '.ll.ls', '.l...s', '.l...s', '.l....', '.l....', '.s....', '.u....', '.u....'], (1, 7))

HEROES['alchemist'] = hero(
    ['..u.uu.uu...', '.uuuuuuuuuU.', 'uuuuuuuuuuUU', 'uuuuuuuuuuUU', 'uoooooooooOU', 'uowbooowboOU', 'uobbooobboOU',
     '.ufffffffFU.', '..ffwwwwfF..', '...fffffF...'],
    ['wwwwwwlw', 'wwwgwwlw', 'fwwwwglf', '.wwwwwl.', '.uuuuuU.', '.wwgwwl.', '.ww..wl.', '.ww..wl.', '.uu..uU.'],
    ['..l..', '..l..', '.hyh.', 'hyhhg', 'hhhhg', '.ggg.'], (2, 0), hand=(5.5, -6.5))

ORDER = ['knight', 'berserker', 'rogue', 'archer', 'samurai', 'mage', 'cleric', 'necromancer', 'bard', 'alchemist']


def sheet(out_png):
    cur = pilot.current()
    json.dump(HEROES, open(os.path.join(os.path.dirname(__file__), 'heroes-parts.json'), 'w'), indent=1)
    Z = 6; CW = 118; LW = 16; RH = 190
    Wd = LW * 2 + CW * 5; Hd = 60 + RH * 4 + 200
    im = Image.new('RGB', (Wd, Hd), (0x12, 0x10, 0x1c)); d = ImageDraw.Draw(im)
    f1 = ImageFont.load_default(size=17); f2 = ImageFont.load_default(size=12)
    d.text((LW, 12), 'HEROES in style C (bold chunky)', font=f1, fill=(0xf0, 0x8a, 0x6a))
    d.text((LW, 36), 'left = in the game today, right = new', font=f2, fill=(0x8c, 0x88, 0xb6))
    y = 60
    for r in range(2):
        for key in ('cur', 'new'):
            floor(d, LW, y, Wd - LW - 1, y + RH - 6)
            for i, cid in enumerate(ORDER[r * 5:r * 5 + 5]):
                parts = cur[cid]['parts'] if key == 'cur' else HEROES[cid]
                spr, fx, fy = render(parts, Z)
                im.paste(spr, (LW + i * CW + CW // 2 - 8 - fx, y + RH - 34 - fy), spr)
                d.text((LW + i * CW + 6, y + RH - 26), cur[cid]['name'] + ('' if key == 'cur' else '  NEW'), font=f2,
                       fill=(0xca, 0xc6, 0xdc) if key == 'cur' else (0xf0, 0x8a, 0x6a))
            y += RH
    d.text((LW, y + 4), 'GAME SIZE (as big as on the phone): today, then new', font=f2, fill=(0xca, 0xc6, 0xdc)); y += 24
    floor(d, LW, y, Wd - LW - 1, y + 168)
    for key, yy in (('cur', y + 78), ('new', y + 160)):
        x = LW + 14
        for cid in ORDER:
            spr, fx, fy = render(cur[cid]['parts'] if key == 'cur' else HEROES[cid], 3)
            im.paste(spr, (x, yy - fy), spr); x += 56
    im.save(out_png); print('wrote', out_png, im.size)


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'heroes.png')
