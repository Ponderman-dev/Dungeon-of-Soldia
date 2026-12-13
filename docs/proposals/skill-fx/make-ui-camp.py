# UI UPGRADE, PAGE 1 = CAMP (session 69). The user picked take B of round 5 (gold badges + crimson main button) and
# wants to tweak it page by page, bit by bit. This page: the CAMP only, 3 options each for the TOP STRIP, the BADGES
# and the BOTTOM PANEL (the main button stays). Cropped phone mock-ups in the take B style.
# Reuses make-ui-looks2.py (assets, helpers) + ui-looks.html's styles + ui-looks2/3/4.css, adds ui-camp.css.
# Picks + note in the page's db, collection `uiCamp` (docs 'top' / 'badges' / 'panel' {pick '1'-'3'}; 'general' {text}).
# Usage: python3 make-ui-camp.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('looks2', os.path.join(HERE, 'make-ui-looks2.py')); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
st, ic, TABS = r.st, r.ic, r.TABS
def phone(inner, top, h): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone camp L1 vB nd cr" style="margin-top:-{top}px">{inner}</div></div>'
def gear_badge(x, y, s, d=2): return f'<div class="bdg b e eP" {st(x, y, s, s, d)}><i class="gear" {st((s - 20) // 2, (s - 20) // 2 - 3)}></i></div>'
def face(x, y, s, d=0): return f'<div class="bdg e eP" {st(x, y, s, s, d)}>{ic("h0", (s - int(s * .8)) // 2, (s - int(s * .8)) // 2 - 3, int(s * .8), "background-size:cover")}</div>'
MAIN = lambda x=24, y=626, w=342, d=3: f'<div class="main b e eU" {st(x, y, w, 72, d)}><i class="glint"></i><b class="f30 c" {st(0, 10, w, 34)}>EXPEDITION</b><b class="s8 c" {st(0, 48, w, 14)}>NEXT BOSS: FLOOR 20</b></div>'
def badges(cs, y, s=56, i_s=40, ly=None, d0=5):
    ly = y + s + 10 if ly is None else ly
    return ''.join(f'<div class="bdg c{i} b e eP" {st(c - s // 2, y, s, s, d0 + i)}>{ic(k, (s - i_s) // 2, (s - i_s) // 2, i_s)}</div><b class="s8 c e eF" {st(c - 44, ly, 88, 14, d0 + i)}>{n}</b>' for i, ((k, n), c) in enumerate(zip(TABS, cs)))
CS = [63, 151, 239, 327]
PAN = f'<div class="pan e eB" {st(0, 606, 390, 240, 1)}></div>'
# ---- top strip ----
T = [('1', 'Three boxes', 'Separate gold-lined boxes: your profile with a face, the gems, and the gear as a raised badge.',
      f'<div class="gb b e eL" {st(8, 8, 214, 52)}>{face(6, 5, 40)}<b class="s8" {st(56, 11)}>Adventurer</b><b class="s8 gd" {st(56, 28)}>BEST FLOOR 0</b></div><div class="gb e eT" {st(230, 8, 92, 52, 1)}>{ic("gem", 10, 12, 24)}<b class="s8" {st(42, 20)}>0</b></div>{gear_badge(330, 8, 52)}'),
     ('2', 'Bar with a crest', 'One thin bar, and your face hangs in the middle as a big crest. Name on the left, gems and gear on the right.',
      f'<div class="pan top e eF" {st(0, 0, 390, 46)}></div><b class="s8 e eF" {st(16, 9, d=1)}>Adventurer</b><b class="s8 gd e eF" {st(16, 26, d=1)}>BEST FLOOR 0</b>{face(163, 8, 64, 2)}{ic("gem", 262, 11, 24)}<b class="s8 e eF" {st(290, 18, d=1)}>0</b><i class="gear b e eF" {st(352, 13, d=1)}></i>'),
     ('3', 'Tall bar', 'A taller bar: face on the left, your name in the big font, the gems in a dark box, the gear as a badge.',
      f'<div class="pan top e eF" {st(0, 0, 390, 70)}></div>{face(12, 9, 52, 1)}<b class="f20 e eF" {st(76, 12, d=1)}>Adventurer</b><b class="s8 gd e eF" {st(77, 44, d=1)}>BEST FLOOR 0</b><div class="dk e eF" {st(248, 19, 74, 32, 2)}>{ic("gem", 4, 4, 24)}<b class="s8" {st(36, 12)}>0</b></div>{gear_badge(334, 12, 46)}')]
# ---- badges ----
plates = ''.join(f'<div class="bdg plt c{i} b e eP" {st(20 + 89 * i, 712, 82, 104, 5 + i)}>{ic(k, 19, 12, 44)}<b class="s8 c" {st(0, 66, 82, 14)}>{n}</b></div>' for i, (k, n) in enumerate(TABS))
shields = ''.join(f'<div class="shd c{i} b e eP" {st(c - 34, 710, 68, 78, 5 + i)}>{ic(k, 12, 8, 44)}</div><b class="s8 c e eF" {st(c - 44, 796, 88, 14, 5 + i)}>{n}</b>' for i, ((k, n), c) in enumerate(zip(TABS, CS)))
G = [('1', 'Bigger badges', 'The same eight-sided badges, clearly bigger, with bigger icons.', PAN + MAIN() + badges(CS, 712, 70, 48)),
     ('2', 'Plates with the name inside', 'Four tall raised plates. The name sits INSIDE the button, so the whole plate is the tap area.', PAN + MAIN() + plates),
     ('3', 'Shields', 'Each menu is a small shield with a gold rim, the name under it.', PAN + MAIN() + shields)]
# ---- bottom panel ----
P = [('1', 'Low panel', 'The panel is only behind the badges. The main button sits ON its gold line, half over the camp, so more art shows.',
      f'<div class="pan e eB" {st(0, 694, 390, 152, 1)}></div>' + MAIN(y=654) + badges(CS, 738, 56, 40, 802)),
     ('2', 'Framed box', 'Not edge to edge: a box with the gold line all round and a second thin line inside, with a gap to the screen sides.',
      f'<div class="frm e eB" {st(10, 604, 370, 230, 1)}></div>' + MAIN(28, 622, 334) + badges([69, 153, 237, 321], 712, 56, 40, 778)),
     ('3', 'No panel', 'Nothing behind them: the button and badges float right on the camp floor.', MAIN() + badges(CS, 720))]
def section(gid, title, text, opts, top, h):
    cards = ''.join(f'<section class="opt" data-group="{gid}" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, inner in opts)
    return f'<section class="win"><h2>{title}</h2><p>{text}</p><div class="grid">{cards}</div></section>'
body = (section('top', '1. TOP STRIP', 'Name, best floor, gems and the settings gear.', T, 0, 130)
        + section('badges', '2. MENU BADGES', 'Heroes, Glossary, Leaders, Shop. Shown on the panel as it is now.', G, 560, 284)
        + section('panel', '3. BOTTOM PANEL', 'The navy area behind the main button and the badges. Shown with the badges as they are now.', P, 560, 284))
src = open(os.path.join(HERE, 'ui-looks.html')).read()
css = src[src.index('<style>') + 7:src.index('</style>')].replace('/*VARS*/', r.css_vars).replace('/*IRONSLAB*/', 'data:font/ttf;base64,' + r.b64(os.path.join(HERE, '../../../src/assets/fonts/ironslab.ttf'))).replace('/*SMALL*/', 'data:font/woff2;base64,' + r.b64(os.path.join(HERE, '../../../src/assets/fonts/soldia-small.woff2')))
css += ''.join(open(os.path.join(HERE, f)).read() for f in ('ui-looks2.css', 'ui-looks3.css', 'ui-looks4.css', 'ui-camp.css'))
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', css).replace('<!--BODY-->', body)
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
