# UI UPGRADE, PAGE 2 = SQUAD (session 69). The camp mock-up was accepted ('next page', no change notes). This page: a
# first draft of the SQUAD screen in the camp's style (tall top bar, framed box, crimson main button) + 3 options
# each for the HERO NAME LABELS and the HERO TILES.
# Reuses make-ui-camp.py (which loads make-ui-looks2.py). db collection `uiSquad` (docs 'names' / 'tiles'
# {pick '1'-'3'}, 'general' {text}).
# Usage: python3 make-ui-squad.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st, ic = c.r, c.st, c.ic
def phone(inner, top=0, h=844, cls=''): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone squad L1 vB nd cr {cls}" style="margin-top:-{top}px">{inner}</div></div>'
TOP = (f'<div class="pan top e eF" {st(0, 0, 390, 70)}></div><div class="bdg b e eP" {st(12, 12, 46, 46, 1)}><b class="f20 c" {st(0, 0, 46, 40)}>&lt;</b></div>'
       f'<b class="f20 c e eF" {st(95, 20, 200, 30, 1)}><span>SQUAD <em>3/3</em></span></b><div class="gb b c s8 e eF" {st(304, 15, 74, 40, 2)}><span>SOUND</span></div>')
BOX = (f'<div class="frm e eB" {st(10, 590, 370, 244, 3)}></div><b class="s8 dm e eF" {st(28, 608, d=4)}>CHOOSE 3 HEROES</b><div class="gb b c s8 e eF" {st(292, 598, 76, 28, 4)}><span>RANDOM</span></div>'
       f'<b class="s8 dm c e eF" {st(0, 712, 390, 14, 8)}>6 more heroes to find</b>'
       f'<div class="main b e eU" {st(28, 738, 334, 72, 8)}><i class="glint"></i><b class="f30 c" {st(0, 0, 334, 66)}>BEGIN DESCENT</b></div>')
TILES = r.tiles(28, 638, 60, 31)
def plate(i, x):
    if i < 3: return f'<div class="bdg plt c{i} on b e eP" {st(x, 632, 78, 76, 4 + i)}>{ic("h" + str(i), 15, 2, 48, "background-size:cover")}<b class="s8 c" {st(0, 50, 78, 14)}>{r.HEROES[i][0]}</b></div>'
    return f'<div class="bdg plt off b e eP" {st(x, 632, 78, 76, 4 + i)}><b class="f20 c dm" {st(0, 10, 78, 30)}>?</b><b class="s8 c dm" {st(0, 50, 78, 14)}>LOCKED</b></div>'
PLATES = ''.join(plate(i, x) for i, x in enumerate((28, 113, 199, 284)))
N = [('1', 'Plain names', 'Just the name over the floor, with a short gold line under it. Nothing covers the art.', r.names('nmA', 124, 34), ''),
     ('2', 'Gold-lined boxes', 'Each name in a small navy box with the gold line, like the other boxes.', r.names('gb', 124, 32), ''),
     ('3', 'Raised plates', 'Each name on a raised gold-rimmed plate, like a button: it shows you can tap it to send the hero back.', r.names('bdg plt nmp', 128, 40), '')]
H = [('1', 'Eight-sided badges', 'Hero faces in the gold-rimmed badges. Picked = gold rim and raised, not found yet = grey.', BOX + TILES, ''),
     ('2', 'Plates with the name inside', 'Like the camp menus: a plate with the face and the hero name inside it.', BOX + PLATES, ''),
     ('3', 'Square tiles', 'Simple square tiles with a gold line; a picked hero gets a gold corner mark.', BOX + TILES, 'sqt')]
def section(gid, title, text, opts, top, h):
    cards = ''.join(f'<section class="opt" data-group="{gid}" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h, cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, inner, cls in opts)
    return f'<section class="win"><h2>{title}</h2><p>{text}</p><div class="grid">{cards}</div></section>'
draft = f'<section class="win"><h2>THE SQUAD SCREEN (FIRST DRAFT)</h2><p>The whole screen in the camp&#39;s style: the tall bar on top (back, squad count, sound), the framed box with the heroes, the crimson main button. It uses option 2 for the names and option 1 for the tiles; change them below.</p>{phone(TOP + N[1][3] + BOX + TILES)}</section>'
body = (draft + section('names', '1. HERO NAME LABELS', 'The names under the three heroes of your squad.', N, 250, 180)
        + section('tiles', '2. HERO TILES', 'The heroes you can pick from, inside the box.', H, 576, 268))
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + open(os.path.join(HERE, 'ui-squad.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>SQUAD SCREEN</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: the squad screen</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its squad screen in a navy and gold interface look. It shows a first draft of the whole screen and three options each for the hero name labels and the hero tiles')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Page 2: the squad screen, in the same style as your camp. First the whole screen as a draft, then two parts with three options each. Pick one per part, and write in the note anything else to change on this screen (the top bar, the box, where RANDOM sits, sizes).</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiSquad')").replace('soldia-ui-camp', 'soldia-ui-squad')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. tiles 2 but smaller; move RANDOM to the top bar…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
