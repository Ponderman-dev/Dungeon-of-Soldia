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
# FULL ROSTER (user: 'show how it looks like full hero'): all 10 heroes found, 3 picked. Heads cut from a screenshot
# of today's squad screen with the test toggle 'unlock every hero' on (shots dir: squad-full.png, tiles 5 x 2).
from PIL import Image
full = Image.open(os.path.join(sys.argv[1], 'squad-full.png')).convert('RGBA')
ROSTER = ['KNIGHT', 'ROGUE', 'ARCHER', 'BERSERKER', 'SAMURAI', 'MAGE', 'CLERIC', 'NECROMAGE', 'WARDEN', 'ALCHEMIST']
def fhead(i):
    im = full.crop((27 + 70 * (i % 5), 456 + 73 * (i // 5), 83 + 70 * (i % 5), 514 + 73 * (i // 5))); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == (20, 19, 42) or (i < 3 and x >= 42 and y <= 14): px[x, y] = (0, 0, 0, 0)
    return r.uri(im)
FVARS = ':root{' + ''.join(f'--f{i}:url({fhead(i)});' for i in range(10)) + '}'
def box(top, main_y):
    return (f'<div class="frm e eB" {st(10, top, 370, 834 - top, 3)}></div><b class="s8 dm e eF" {st(28, top + 18, d=4)}>CHOOSE 3 HEROES</b><div class="gb b c s8 e eF" {st(292, top + 8, 76, 28, 4)}><span>RANDOM</span></div>'
            f'<div class="main b e eU" {st(28, main_y, 334, 72, 8)}><i class="glint"></i><b class="f30 c" {st(0, 0, 334, 66)}>BEGIN DESCENT</b></div>')
def tiles10(y0, size=56, rowgap=12):
    out = ''
    for i in range(10):
        x, y = 28 + round((i % 5) * (334 - size) / 4), y0 + (i // 5) * (size + rowgap)
        out += f'<div class="tile {"on" if i < 3 else ""} b e eP" {st(x, y, size, size, 4 + i % 5)}><i class="hd" style="background-image:var(--f{i});background-size:52px 54px"></i><i class="ck"></i></div>'
    return out
SHORT = {'BERSERKER': 'BERSERK', 'NECROMAGE': 'NECRO', 'ALCHEMIST': 'ALCHEM'}   # 5 plates in a row: 8 letters is the most that fits
def plates10(y0):
    out = ''
    for i in range(10):
        x, y = 28 + round((i % 5) * 67.5), y0 + (i // 5) * 84
        out += f'<div class="bdg plt {"on" if i < 3 else ""} b e eP" {st(x, y, 64, 76, 4 + i % 5)}>{ic("f" + str(i), 10, 3, 44, "background-size:cover")}<b class="s8 c" {st(-4, 52, 72, 12)}>{SHORT.get(ROSTER[i], ROSTER[i])}</b></div>'
    return out
BOX = box(540, 726); TILES = tiles10(578)
BOXP = box(508, 734); PLATES = plates10(546)
N = [('1', 'Plain names', 'Just the name over the floor, with a short gold line under it. Nothing covers the art.', r.names('nmA', 124, 34), ''),
     ('2', 'Gold-lined boxes', 'Each name in a small navy box with the gold line, like the other boxes.', r.names('gb', 124, 32), ''),
     ('3', 'Raised plates', 'Each name on a raised gold-rimmed plate, like a button: it shows you can tap it to send the hero back.', r.names('bdg plt nmp', 128, 40), '')]
H = [('1', 'Eight-sided badges', 'All 10 heroes as gold-rimmed badges, 5 in a row. A picked hero is raised and brighter.', BOX + TILES, ''),
     ('2', 'Plates with the name inside', 'Like the camp menus: a plate with the face and the hero name inside it. Takes more room, so the box is taller, and long names get cut short (BERSERK, NECRO, ALCHEM).', BOXP + PLATES, ''),
     ('3', 'Square tiles', 'Simple square tiles; a picked hero gets the gold line, a lip and a gold corner mark.', BOX + TILES, 'sqt')]
def section(gid, title, text, opts, top, h):
    cards = ''.join(f'<section class="opt" data-group="{gid}" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h, cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, inner, cls in opts)
    return f'<section class="win"><h2>{title}</h2><p>{text}</p><div class="grid">{cards}</div></section>'
draft = f'<section class="win"><h2>THE SQUAD SCREEN (FIRST DRAFT)</h2><p>The whole screen in the camp&#39;s style: the tall bar on top (back, squad count, sound), the framed box with the heroes, the crimson main button. Shown with all 10 heroes found. It uses option 2 for the names and option 1 for the tiles; change them below.</p>{phone(TOP + N[1][3] + BOX + TILES)}</section>'
body = (draft + section('names', '1. HERO NAME LABELS', 'The names under the three heroes of your squad.', N, 250, 180)
        + section('tiles', '2. HERO TILES', 'The heroes you can pick from, shown with ALL 10 HEROES found and 3 picked.', H, 494, 350))
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + FVARS + open(os.path.join(HERE, 'ui-squad.css')).read()).replace('<!--BODY-->', body)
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
