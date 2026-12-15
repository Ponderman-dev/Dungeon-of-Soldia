# UI UPGRADE, PAGE 5 = MENU PAGES (session 69). The six menu pages (Heroes, Glossary, Leaders, Shop, Settings, Profile)
# share one SHELL: back button, title, tabs, boxes / rows. This page shows 3 looks of that shell on two of them
# (HEROES = a grid of boxes, SETTINGS = tabs + rows with buttons); the other four follow the pick.
# Hero sprites cut from a real screenshot (shots: menu-Heroes.png; all six pages are in shots/menu-*.png).
# db collection `uiMenus` (doc 'shell' {pick '1'-'3'}, 'general' {text}).
# Usage: python3 make-ui-menus.py <shots dir> <out.html>
import sys, os, importlib.util
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st, ic = c.r, c.st, c.ic
hs = Image.open(os.path.join(sys.argv[1], 'menu-Heroes.png')).convert('RGBA')
def sprite(box):
    im = hs.crop(box); px = im.load(); bg = px[0, 0][:3]
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == bg: px[x, y] = (0, 0, 0, 0)
    return r.uri(im.crop(im.getbbox()))
VARS = ':root{' + ''.join(f'--m{i}:url({sprite(b)});' for i, b in enumerate([(78, 132, 136, 206), (78, 264, 136, 338), (255, 264, 313, 338)])) + '}'
def phone(inner, h, cls): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone menu L1 vB nd cr {cls}">{inner}</div></div>'
def top(title, bar):
    if bar: return f'<div class="pan top e eF" {st(0, 0, 390, 62)}></div><div class="bdg b e eP" {st(12, 8, 46, 46, 1)}><b class="f20 c" {st(0, 0, 46, 40)}>&lt;</b></div><b class="f20 c e eF" {st(95, 18, 200, 26, 1)}><span>{title}</span></b>', 78
    return f'<div class="mb b c s8 e eL" {st(16, 14, 76, 34, 1)}><span>&lt; CAMP</span></div><b class="f30 c e eF" {st(104, 14, 270, 34, 1)}><span>{title}</span></b>', 66
# (name, unlocked, what unlocks it, progress text)
HEROES = [('KNIGHT', 1, '', ''), ('BERSERKER', 0, 'Reach floor 5', '0/5'), ('ROGUE', 1, '', ''), ('ARCHER', 1, '', ''), ('SAMURAI', 0, 'Clear 60 floors', '0/60'), ('MAGE', 0, 'Defeat 100 enemies', '0/100'),
          ('CLERIC', 0, 'Reach floor 15', '0/15'), ('NECROMAGE', 0, 'Defeat 1000 enemies', '0/1000'), ('WARDEN', 0, 'Play 10 runs', '0/10'), ('ALCHEMIST', 0, 'Reach floor 30', '0/30')]
def heroes(bar):
    out, y0 = top('HEROES', bar); k = 0
    for i, (n, on, need, prog) in enumerate(HEROES):
        x, y, d = 16 + (i % 2) * 183, y0 + (i // 2) * 118, 2 + i
        if on:
            out += f'<div class="mb on b e eP" {st(x, y, 175, 108, d)}></div>{ic("m" + str(k), x + 62, y + 10, 52, "--d:" + str(d + 1) + ";background-size:contain;background-repeat:no-repeat;background-position:center").replace("class=\"ic\"", "class=\"ic e eP\"")}<b class="f20 c e eF" {st(x, y + 72, 175, 24, d + 1)}><span>{n}</span></b>'; k += 1
        else:
            out += f'<div class="mb off e eP" {st(x, y, 175, 108, d)}></div><b class="f20 c dm2 e eF" {st(x, y + 14, 175, 24, d + 1)}><span>{n}</span></b><b class="s8 c e eF" {st(x, y + 50, 175, 10, d + 1)}>{need}</b><i class="pbar e eF" {st(x + 28, y + 70, 119, 5, d + 1)}></i><b class="s8 c acc e eF" {st(x, y + 84, 175, 10, d + 1)}>{prog}</b>'
    return out
def settings(bar):
    out, y0 = top('SETTINGS', bar)
    for i, t in enumerate(('SOUND', 'GAME', 'MORE')): out += f'<div class="mb tab {"sel" if i == 0 else ""} b c f20 e eP" {st(16 + i * 122, y0, 114, 40, 2 + i)}><span>{t}</span></div>'
    for i, (n, d, v) in enumerate((('MUSIC', 'Songs in camp and fights.', 7), ('EFFECTS', 'Hits, skills and doors.', 9))):
        y = y0 + 56 + i * 122; dd = 5 + i
        out += (f'<div class="mb on e eL" {st(16, y, 358, 110, dd)}></div><b class="f20 acc e eF" {st(30, y + 12, d=dd + 1)}>{n}</b><b class="f20 e eF" {st(300, y + 12, 60, 24, dd + 1, "text-align:right;")}>{v}</b><b class="s8 dm2 e eF" {st(30, y + 40, d=dd + 1)}>{d}</b>'
                f'<div class="mb btn2 b c f20 e eP" {st(30, y + 60, 42, 36, dd + 1)}><span>-</span></div><div class="mb btn2 b c f20 e eP" {st(318, y + 60, 42, 36, dd + 1)}><span>+</span></div>'
                + ''.join(f'<i class="pip {"on" if k < v else ""} e eF" {st(86 + k * 22, y + 68, 16, 20, dd + 1)}></i>' for k in range(10)))
    return out
# User on the first 3 looks: 'too much gold actually and the button remove the shadow' -> NO gold bar, NO raised
# badge with the dark band under it (the 'shadow'; the back button is a flat box everywhere). Two looks left.
O = [('1', 'Quiet', 'No gold at all: plain title, grey-blue lines, flat buttons. Selected things light up in cream.', 'mB', False),
     ('2', 'Quiet + a touch of gold', 'The same, but ONLY the selected thing is gold (the open tab, the setting names and their bars). Nothing else.', 'mB mD', False)]
cards = ''.join(f'<section class="opt" data-group="shell" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(heroes(bar), 680, cls)}<div style="height:10px"></div>{phone(settings(bar), 380, cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, cls, bar in O)
body = f'<section class="win"><h2>MENU PAGES: ONE SHELL</h2><p>Heroes, Glossary, Leaders, Shop, Settings and Profile all use the same parts: a back button, a title, tabs, boxes and rows. Two calm looks for those parts, each shown on HEROES (top) and SETTINGS (under it). All buttons are flat, no band under them. The other four pages follow your pick.</p><div class="grid">{cards}</div></section>'
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + VARS + open(os.path.join(HERE, 'ui-menus.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>MENU PAGES</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: the menu pages</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its menu pages in a navy and gold interface look. It shows three looks for the shared parts of the menu pages, each on the heroes page and the settings page')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Page 5: the menu pages. Pick the look for their shared parts; write in the note what to change.</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiMenus')").replace('soldia-ui-camp', 'soldia-ui-menus')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. 2 but with a bigger back button…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
