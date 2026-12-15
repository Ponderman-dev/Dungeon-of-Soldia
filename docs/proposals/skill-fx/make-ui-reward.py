# UI UPGRADE, PAGE 4 = REWARD SHEET (session 69): 'Choose a reward' after a floor, in the navy + gold window style
# (it is a window like the camp / squad boxes; the fight HUD under it stays quiet). ONLY the sheet is shown (cropped;
# user rule: show just the part). 3 options. Item icons cut from a real screenshot (shots: reward.png).
# db collection `uiReward` (doc 'sheet' {pick '1'-'3'}, 'general' {text}).
# Usage: python3 make-ui-reward.py <shots dir> <out.html>
import sys, os, importlib.util
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st, ic = c.r, c.st, c.ic
rw = Image.open(os.path.join(sys.argv[1], 'reward.png')).convert('RGBA')
def icon(box):   # an item icon out of its frame: the frame's fill colour keyed out, trimmed
    im = rw.crop(box); px = im.load(); bg = px[1, 1][:3]
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == bg: px[x, y] = (0, 0, 0, 0)
    return r.uri(im.crop(im.getbbox()))
# (rarity, name, kind, text, per stack, icon box in reward.png)
ITEMS = [('epic', 'Bulwark Plate', 'SPECIAL', '+35 defense, 8% chance to block a hit completely, -15 evasion. Block from all items stops at 60%.', '+35 defense, +8% block, -15 evasion', (46, 268, 106, 330)),
         ('common', 'Storm Charm', 'ON-HIT', '+10% electric damage, inflict electric damage on attacks.', '+10% electric damage, +10% of attack as electric', (44, 437, 108, 501)),
         ('common', 'Tough Skin', 'SPECIAL', 'Every hit on this hero deals 3 less (never below 1).', '3 less damage', (44, 589, 108, 653))]
V = {'fight': r.shot('fight-bare.png')}
for i, it in enumerate(ITEMS): V[f'i{i}'] = icon(it[5])
VARS = ':root{' + ''.join(f'--{k}:url({v});' for k, v in V.items()) + '}'
def phone(inner, top=0, h=844, cls=''): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone fight L1 vB nd cr {cls}" style="margin-top:-{top}px"><i class="scrim e eF"></i>{inner}</div></div>'
HEAD = lambda y, d=1: f'<b class="s8 gd c e eF" {st(0, y, 390, 12, d)}>FLOOR 3 CLEARED</b><b class="f20 c e eF" {st(0, y + 18, 390, 26, d)}><span>CHOOSE A REWARD</span></b>'
def txt(x, y, w, s, d, cls=''): return f'<p class="s8 tx {cls} e eF" {st(x, y, w, None, d)}>{s}</p>'

def rows():   # 1: one framed window, three rows; a rarity strip on the left edge
    out = f'<div class="frm e eB" {st(10, 130, 370, 590, 0)}></div>' + HEAD(150)
    for i, (rar, n, kind, t, per, _) in enumerate(ITEMS):
        y = 216 + i * 164; d = 3 + i * 2
        out += (f'<div class="rw {rar} b e eL" {st(26, y, 338, 152, d)}><i class="strip"></i></div>{ic("i" + str(i), 44, y + 26, 56, "--d:" + str(d + 1)).replace("class=\"ic\"", "class=\"ic e eP\"")}'
                f'<b class="s8 kd c e eF" {st(40, y + 92, 64, 10, d + 1)}>{kind}</b><b class="s8 tag {rar} e eF" {st(120, y + 14, d=d + 1)}>{rar.upper()}</b><b class="f20 e eF" {st(120, y + 30, d=d + 1)}>{n}</b>'
                + txt(120, y + 58, 232, t, d + 1) + txt(120, y + 118, 232, 'Per stack: ' + per, d + 1, 'per'))
    return out
def cards():  # 2: three separate cards, each with a rarity band on top that holds the name
    out = HEAD(136)
    for i, (rar, n, kind, t, per, _) in enumerate(ITEMS):
        y = 198 + i * 176; d = 2 + i * 2
        out += (f'<div class="gb rc {rar} b e eB" {st(16, y, 358, 164, d)}><i class="band"></i></div><b class="f20 e eF" {st(32, y + 9, d=d + 1)}>{n}</b><b class="s8 e eF" {st(290, y + 16, 70, 10, d + 1, "text-align:right;")}>{rar.upper()}</b>'
                f'{ic("i" + str(i), 34, y + 56, 56, "--d:" + str(d + 1)).replace("class=\"ic\"", "class=\"ic e eP\"")}<b class="s8 kd c e eF" {st(30, y + 122, 64, 10, d + 1)}>{kind}</b>'
                + txt(110, y + 54, 250, t, d + 1) + txt(110, y + 112, 250, 'Per stack: ' + per, d + 1, 'per'))
    return out
def slim():   # 3: the calmest: short rows (icon, name, one line); the long text only on the one you tap
    out = f'<div class="frm e eB" {st(10, 180, 370, 478, 0)}></div>' + HEAD(200); y = 266
    for i, (rar, n, kind, t, per, _) in enumerate(ITEMS):
        d = 3 + i * 2; h = 176 if i == 0 else 84
        out += (f'<div class="rw {rar} {"sel" if i == 0 else ""} b e eL" {st(26, y, 338, h, d)}><i class="strip"></i></div>{ic("i" + str(i), 42, y + 14, 56, "--d:" + str(d + 1)).replace("class=\"ic\"", "class=\"ic e eP\"")}'
                f'<b class="s8 tag {rar} e eF" {st(114, y + 10, d=d + 1)}>{rar.upper()} · {kind}</b><b class="f20 e eF" {st(114, y + 24, d=d + 1)}>{n}</b>' + txt(114, y + 50, 238, per, d + 1, 'per'))
        if i == 0: out += txt(42, y + 84, 306, t, d + 1) + f'<div class="main b e eU" {st(42, y + 130, 306, 36, d + 2)}><b class="s8 c" {st(0, 0, 306, 32)}>TAKE IT</b></div>'
        y += h + 10
    return out
O = [('1', 'One window, three rows', 'One framed window like the camp box. Each reward is a row with a colour strip on its left edge for the rarity.', rows(), 110, 630),
     ('2', 'Three cards', 'No big window: three separate cards, each with a colour band on top that holds the name and the rarity.', cards(), 110, 630),
     ('3', 'Short rows, tap to open', 'The calmest: short rows with one line each. Tap a row to open it and read the full text, then TAKE IT. This CHANGES how picking works (today one tap picks).', slim(), 160, 510)]
# PICK = layout 2 (three cards). User then asked 'which hero gets?' -> STEP 2 'WHO GETS IT?' in the same card style
# (the game already has this step: pick a card, pick the hero, Give; docs/systems/rewards.md). Defense numbers are the
# three heroes' real level 1 defense + the item's 35.
import json
HS = {h['id']: h for h in json.load(open(os.path.join(HERE, '..', '..', '..', 'src', 'data', 'heroes.json')))}
def who():
    rar, n, kind, t, per, _ = ITEMS[0]
    out = (f'<div class="gb b c s8 e eL" {st(16, 138, 64, 30, 1)}><span>&lt; BACK</span></div>' + HEAD(136).replace('CHOOSE A REWARD', 'WHO GETS IT?')
           + f'<div class="gb rc {rar} e eB" {st(16, 198, 358, 100, 2)}><i class="band"></i></div><b class="f20 e eF" {st(32, 207, d=3)}>{n}</b><b class="s8 e eF" {st(290, 214, 70, 10, 3, "text-align:right;")}>{rar.upper()}</b>'
           + ic("i0", 32, 246, 40, "--d:3").replace('class="ic"', 'class="ic e eP"') + txt(86, 246, 276, t, 3))
    for i, (hid, nm) in enumerate((('knight', 'KNIGHT'), ('rogue', 'ROGUE'), ('archer', 'ARCHER'))):
        y = 312 + i * 86; d = 4 + i; df = HS[hid]['stats']['defense']
        out += (f'<div class="gb hr {"sel" if i == 0 else ""} b e eL" {st(16, y, 358, 76, d)}></div>{ic("h" + str(i), 32, y + 12, 50, "--d:" + str(d + 1)).replace('class="ic"', 'class="ic e eP"')}'
                f'<b class="f20 e eF" {st(98, y + 14, d=d + 1)}>{nm}</b><b class="s8 kd e eF" {st(98 + 15 * len(nm) + 14, y + 24, d=d + 1)}>Lv 1</b><b class="s8 up e eF" {st(98, y + 46, d=d + 1)}>DEF {df} &gt; {df + 35}</b>'
                + (f'<i class="tick e eP" {st(336, y + 28, 20, 20, d + 2)}></i>' if i == 0 else ''))
    # user note: 'no red button, simpler button' -> a plain flat box like the hero rows (cream line), no crimson, no glint
    return out + f'<div class="gb give b c f20 e eF" {st(16, 578, 358, 48, 8)}><span>GIVE TO KNIGHT</span></div>'
def card(i, n, d, inner, top, h): return f'<section class="opt" data-group="who" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false" hidden>PICK</button></div></section>'
body = ('<section class="win"><h2>REWARD: THE TWO STEPS</h2><p>Your pick (three cards), then the step after it: who gets the item. Tap a card, pick the hero, then GIVE. That is how the game works today; only the look is new.</p><div class="grid">'
        + card('1', 'Choose a reward', 'Your pick: three cards with the rarity band on top.', cards(), 110, 630)
        + card('2', 'Who gets it?', 'The chosen item on top, one row per hero with the change it brings in green. The picked hero is lit and ticked; BACK returns to the three cards.', who(), 110, 630) + '</div></section>')
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + VARS + open(os.path.join(HERE, 'ui-fight.css')).read() + open(os.path.join(HERE, 'ui-reward.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>REWARD: BOTH STEPS</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: the reward sheet</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its reward sheet in a navy and gold interface look. It shows three options for the window where the player chooses one of three item rewards')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Page 4: the reward window, both steps, in the layout you picked. Write in the note what to change.</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiReward')").replace('soldia-ui-camp', 'soldia-ui-reward')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. 1 but bigger icons; less text…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
