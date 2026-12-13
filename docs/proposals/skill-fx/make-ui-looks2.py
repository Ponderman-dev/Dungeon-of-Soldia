# UI UPGRADE, ROUND 3 (session 69): 5 NEW LOOKS, each built FROM ONE REFERENCE GAME of round 2 (the user could not
# pick from the board: 'based on these ref try make me 5 new looks'). Same kind of page as round 1: animated HTML
# mock-ups of CAMP + SQUAD over real screenshots with the buttons hidden. Reuses round 1's template (ui-looks.html:
# page chrome, phone + entrance classes) and adds the 5 looks' styles (ui-looks2.css).
# Pick + note in the page's db, collection `uiLooks2` (doc 'look' {pick '1'-'5', text}; doc 'general' {text}).
# Usage: python3 make-ui-looks2.py <shots dir> <out.html>   (same shots dir as make-ui-looks.py)
import sys, base64, io, os, json
from PIL import Image
D, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
def b64(path): return base64.b64encode(open(path, 'rb').read()).decode()
def uri(im, colors=None):
    if colors: im = im.convert('RGB').quantize(colors=colors, method=Image.Quantize.MEDIANCUT)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def shot(name): return uri(Image.open(os.path.join(D, name)), 128)
sq = Image.open(os.path.join(D, 'squad.png')).convert('RGBA')
def head(i):  # a hero head cut from today's squad tile (tile fill keyed out, the check corner cleared)
    im = sq.crop((62 + 70 * i, 482, 118 + 70 * i, 540)); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] == (20, 19, 42) or (x >= 42 and y <= 14): px[x, y] = (0, 0, 0, 0)
    return uri(im)
tex = json.load(open(os.path.join(D, 'tex.json')))
V = {'camp': shot('camp-bare.png'), 'squad': shot('squad-bare.png'), 'h0': head(0), 'h1': head(1), 'h2': head(2),
     'heroes': tex['camp-icon-heroes'], 'glossary': tex['camp-icon-glossary'], 'leaders': tex['camp-icon-leaderboard'],
     'shop': tex['camp-icon-shop'], 'gem': tex['camp-gem']}
css_vars = ':root{' + ''.join(f'--{k}:url({v});' for k, v in V.items()) + '}'

TABS = [('heroes', 'HEROES'), ('glossary', 'GLOSSARY'), ('leaders', 'LEADERS'), ('shop', 'SHOP')]
HEROES = [('KNIGHT', 88, 372, 'TANK'), ('ROGUE', 195, 338, 'ASSASSIN'), ('ARCHER', 302, 372, 'RANGED')]
def st(x, y, w=None, h=None, d=None, extra=''):
    s = f'left:{x}px;top:{y}px;'
    if w is not None: s += f'width:{w}px;'
    if h is not None: s += f'height:{h}px;'
    if d is not None: s += f'--d:{d};'
    return f'style="{s}{extra}"'
def ic(k, x, y, s, extra=''): return f'<i class="ic" {st(x, y, s, s, None, f"background-image:var(--{k});{extra}")}></i>'
def tiles(x0, y0, size, gap, d0=4):
    out = ''
    for i in range(4):
        inner = f'<i class="hd" style="background-image:var(--h{i})"></i><i class="ck"></i>' if i < 3 else '<b class="q c">?</b>'
        out += f'<div class="tile {"on" if i < 3 else "lock"} k{i} b e eP" {st(x0 + i * (size + gap), y0, size, size, d0 + i)}>{inner}</div>'
    return out
def names(cls, w=124, h=30):
    return ''.join(f'<div class="{cls} k{i} c f20 e eP" {st(cx - w // 2, y, w, h, 2 + i)}><span>{n}</span></div>' for i, (n, cx, y, _) in enumerate(HEROES))

# ---------- 1: GOLD LINE (Dome Keeper) ----------
def L1_camp():
    tabs = ''.join(f'<div class="bdg c{i} b e eP" {st(35 + 88 * i, 720, 56, 56, 5 + i)}>{ic(k, 8, 8, 40)}</div><b class="s8 c e eF" {st(19 + 88 * i, 786, 88, 14, 5 + i)}>{n}</b>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp L1"><div class="pan top e eF" {st(0, 0, 390, 54)}></div>
<b class="s8 e eF" {st(20, 13, d=1)}>Adventurer</b><b class="s8 gd e eF" {st(20, 30, d=1)}>BEST FLOOR 0</b>{ic('gem', 286, 15, 24)}<b class="s8 e eF" {st(314, 22, d=1)}>0</b><i class="gear b e eF" {st(352, 17, d=1)}></i>
<div class="pan e eB" {st(0, 606, 390, 240, 1)}></div>
<div class="main b e eU" {st(24, 626, 342, 72, 3)}><i class="glint"></i><b class="f30 c" {st(0, 10, 342, 34)}>EXPEDITION</b><b class="s8 c" {st(0, 48, 342, 14)}>NEXT BOSS: FLOOR 20</b></div>
<i class="dots" {st(63, 747, 264, 2)}></i>{tabs}</div>'''
def L1_squad():
    return f'''<div class="phone squad L1"><div class="pan top e eF" {st(0, 0, 390, 54)}></div>
<b class="s8 b e eF" {st(20, 22, d=1)}>&lt; CAMP</b><b class="f20 c e eF" {st(95, 12, 200, 30, 1)}><span>SQUAD <em>3/3</em></span></b><b class="s8 b e eF" {st(326, 22, d=1)}>SOUND</b>
{names('nm1', 124, 34)}
<div class="pan e eB" {st(0, 540, 390, 306, 3)}></div><b class="s8 dm e eF" {st(24, 558, d=4)}>CHOOSE 3 HEROES</b><b class="s8 gd b e eF" {st(312, 558, d=4)}>RANDOM</b>
<i class="dots" {st(60, 613, 270, 2)}></i>{tiles(33, 584, 60, 28)}<b class="s8 dm c e eF" {st(0, 660, 390, 14, 8)}>6 more heroes to find</b>
<div class="main b e eU" {st(24, 694, 342, 72, 8)}><i class="glint"></i><b class="f30 c" {st(0, 0, 342, 72)}>BEGIN DESCENT</b></div></div>'''

# ---------- 2: COLOUR BLOCKS (Balatro) ----------
def L2_camp():
    cols = ['blu', 'org', 'grn', 'pur']
    tabs = ''.join(f'<div class="blk {cols[i]} b e eP" {st(20 + 90 * i, 718, 80, 96, 4 + i)}>{ic(k, 18, 10, 44)}<b class="s8 c" {st(0, 66, 80, 16)}>{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp L2">
<div class="dash e eL" {st(12, 12, 190, 62)}><b class="s8" {st(12, 9)}>Adventurer</b><div class="box" {st(8, 26, 168, 28)}><b class="s8" {st(8, 10)}>BEST FLOOR</b><b class="f20 org-t" {st(138, 4)}>0</b></div></div>
<div class="dash e eT" {st(210, 12, 112, 62, 1)}>{ic('gem', 8, 16, 24)}<div class="box c f20" {st(40, 14, 60, 30)}><span class="blu-t">0</span></div></div>
<div class="blk pur b e eR" {st(332, 12, 46, 52, 2)}><i class="gear" {st(13, 16)}></i></div>
<div class="dash e eB" {st(8, 590, 374, 246, 2)}><div class="box" {st(250, 12, 112, 100)}><b class="s8 c" {st(0, 10, 112, 14)}>NEXT BOSS</b><b class="f40 c org-t wob" {st(0, 28, 112, 44)}>20</b><b class="s8 c" {st(0, 78, 112, 14)}>FLOOR</b></div></div>
<div class="e eP" {st(20, 602, 228, 104, 3)}><div class="blk red big b" {st(0, 0, 228, 94)}><b class="f20 c" {st(0, 22, 228, 26)}>EXPEDITION</b><b class="s8 c" {st(0, 56, 228, 14)}>PICK YOUR SQUAD</b></div></div>
{tabs}</div>'''
def L2_squad():
    return f'''<div class="phone squad L2">
<div class="blk pur b c f30 e eL" {st(12, 12, 50, 52)}><span>&lt;</span></div>
<div class="dash e eT" {st(72, 12, 200, 62, 1)}><b class="f20" {st(14, 20)}>SQUAD</b><div class="box c f20" {st(112, 14, 76, 32)}><span class="org-t">3/3</span></div></div>
<div class="blk blu b c s8 e eR" {st(282, 12, 96, 52, 2)}><span>SOUND</span></div>
{names('dash nm2', 128, 34)}
<div class="dash e eB" {st(8, 548, 374, 288, 3)}><b class="s8" {st(14, 18)}>PICK 3 HEROES</b><b class="s8 dm2" {st(14, 134)}>6 more heroes to find</b></div>
<div class="blk org b c s8 e eP" {st(280, 558, 92, 32, 4)}><span>RANDOM</span></div>
{tiles(28, 602, 64, 26)}
<div class="e eP" {st(20, 716, 350, 104, 8)}><div class="blk red big b" {st(0, 0, 350, 94)}><b class="f30 c" {st(0, 0, 350, 88)}>BEGIN DESCENT</b></div></div></div>'''

# ---------- 3: CLASS COLOURS (Slice and Dice) ----------
def L3_camp():
    left = ''.join(f'<div class="row k{i} b e eL" {st(8, 100 + 52 * i, 148, 44, 1 + i)}><i class="fc" style="background-image:var(--h{i})"></i><b class="f20 kc" {st(44, 4)}>{n}</b><i class="pips" {st(46, 30)}></i></div>' for i, (n, _, _, _) in enumerate(HEROES))
    right = ''.join(f'<div class="row b e eR" {st(258, 100 + 52 * i, 124, 44, 1 + i)}><b class="s8" {st(10, 16)}>{n}</b>{ic(k, 84, 2, 36)}</div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp L3">
<div class="row b c e eT" {st(8, 8, 44, 44)}><i class="gear" style="position:static"></i></div>
<div class="row b e eT" {st(58, 8, 204, 44, 1)}><b class="s8" {st(12, 8)}>Adventurer</b><b class="s8 yl" {st(12, 24)}>BEST FLOOR 0</b></div>
<div class="row e eT" {st(268, 8, 114, 44, 2)}>{ic('gem', 8, 8, 24)}<b class="s8" {st(40, 16)}>0</b></div>
{left}{right}
<div class="row big b e eB" {st(8, 752, 374, 84, 5)}><b class="f30" {st(18, 12)}>EXPEDITION</b><b class="s8 dm3" {st(20, 54)}>NEXT BOSS: FLOOR 20</b><div class="tick c f30" {st(306, 14, 52, 52)}><span>&gt;</span></div></div></div>'''
def L3_squad():
    tags = ''.join(f'<b class="s8 c tag3 k{i} e eP" {st(cx - 40, y + 4, 80, 18, 2 + i)}><span>{n}</span></b>' for i, (n, cx, y, _) in enumerate(HEROES))
    rows = ''
    for i in range(4):
        x, y = 8 + 191 * (i % 2), 560 + 56 * (i // 2)
        if i < 3: rows += f'<div class="row on k{i} b e eB" {st(x, y, 183, 48, 3 + i)}><i class="fc" style="background-image:var(--h{i});top:4px"></i><b class="f20 kc" {st(44, 6)}>{HEROES[i][0]}</b><b class="s8 dm3" {st(46, 31)}>{HEROES[i][3]}</b><i class="chk" {st(147, 10)}></i></div>'
        else: rows += f'<div class="row lock b e eB" {st(x, y, 183, 48, 3 + i)}><b class="f20 dm3 c" {st(2, 4, 36, 36)}>?</b><b class="s8 dm3" {st(46, 18)}>NOT FOUND YET</b></div>'
    return f'''<div class="phone squad L3">
<div class="row b c f20 e eT" {st(8, 8, 44, 44)}><span>&lt;</span></div>
<div class="row c f20 e eT" {st(58, 8, 204, 44, 1)}><span>SQUAD <em>3/3</em></span></div>
<div class="row b c s8 e eT" {st(268, 8, 114, 44, 2)}><span>SOUND</span></div>
{tags}{rows}
<b class="s8 dm3 e eF" {st(12, 690, d=7)}>6 more heroes to find</b><div class="row b c s8 e eF" {st(290, 680, 92, 30, 7)}><span>RANDOM</span></div>
<div class="row big b e eB" {st(8, 752, 374, 84, 8)}><b class="f30 c" {st(0, 0, 368, 78)}>BEGIN DESCENT</b></div></div>'''

# ---------- 4: CONTROL ROOM (Into the Breach) ----------
def L4_camp():
    tabs = ''.join(f'<div class="btn4 b e eF" {st(22 + 178 * (i % 2), 730 + 50 * (i // 2), 168, 44, 5 + i)}>{ic(k, 6, 4, 32)}<b class="s8" {st(48, 16)}>{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp L4">
<div class="pnl e eT" {st(-2, -2, 394, 52)}><i class="gear b" {st(16, 16)}></i><b class="s8" {st(50, 13)}>ADVENTURER</b><b class="s8 yl" {st(50, 29)}>BEST FLOOR 7</b>{ic('gem', 296, 14, 24)}<b class="s8" {st(326, 22)}>0</b></div>
<div class="pnl e eS" {st(8, 592, 374, 244, 1)}><b class="tab f20 c" {st(-2, -30, 160, 30)}><span>EXPEDITION</span></b>
<b class="s8" {st(14, 14)}>NEXT BOSS: FLOOR 20</b><b class="s8 yl" {st(322, 14)}>7/20</b><i class="seg" {st(14, 32, 345, 14)}></i><i class="seg on" {st(14, 32, 105, 14)}></i></div>
<div class="go4 brk b e eF" {st(22, 660, 346, 58, 4)}><b class="f30 c" {st(0, 0, 346, 54)}>START</b></div>{tabs}</div>'''
def L4_squad():
    tags = ''.join(f'<b class="s8 c tab e eP" {st(cx - 38, y + 4, 76, 18, 2 + i)}><span>{n}</span></b>' for i, (n, cx, y, _) in enumerate(HEROES))
    rows = ''.join(f'<div class="btn4 b e eF" {st(20, 562 + 52 * i, 350, 46, 4 + i)}><i class="fc4" style="background-image:var(--h{i})"></i><b class="f20" {st(52, 6)}>{n}</b><b class="s8 dm4" {st(54, 30)}>{r}</b><b class="s8 c chg" {st(270, 10, 68, 24)}><span>CHANGE</span></b></div>' for i, (n, _, _, r) in enumerate(HEROES))
    return f'''<div class="phone squad L4">
<div class="btn4 b c f20 e eL" {st(8, 8, 104, 42)}><span>BACK</span></div><div class="btn4 b c s8 e eR" {st(292, 8, 90, 42)}><span>SOUND</span></div>
{tags}
<div class="pnl e eS" {st(8, 548, 374, 288, 3)}><b class="tab f20 c" {st(-2, -30, 160, 30)}><span>SQUAD 3/3</span></b><b class="s8 dm4" {st(14, 176)}>4 OF 10 HEROES FOUND</b></div>{rows}
<div class="btn4 b c f20 e eF" {st(20, 762, 150, 58, 8)}><span>RANDOM</span></div>
<div class="go4 brk b e eF" {st(180, 762, 190, 58, 9)}><b class="f30 c" {st(0, 0, 190, 54)}>START</b></div></div>'''

# ---------- 5: LEATHER AND BRASS (Backpack Hero / Peglin) ----------
def L5_camp():
    tabs = ''.join(f'<div class="pkt b e eP" {st(16 + 92 * i, 694, 82, 110, 5 + i)}>{ic(k, 19, 30, 44)}<b class="s8 c" {st(0, 84, 76, 14)}>{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp L5">
<div class="lth b e eT" {st(10, 12, 212, 56)}><i class="slot5" {st(10, 7, 36, 36)}></i>{ic('h0', 11, 8, 34, 'background-size:cover')}<b class="s8" {st(56, 12)}>Adventurer</b><b class="s8 br" {st(56, 29)}>BEST FLOOR 0</b></div>
<div class="lth e eT" {st(230, 12, 94, 56, 1)}>{ic('gem', 12, 13, 24)}<b class="s8" {st(44, 20)}>0</b></div>
<div class="pkt nof b e eT" {st(332, 12, 48, 56, 2)}><i class="gear" {st(11, 15)}></i></div>
<div class="lth flap e eB" {st(-6, 628, 402, 230, 2)}></div>
<div class="strap b e eL" {st(-6, 588, 402, 84, 4)}><i class="bkl" {st(24, 17)}></i><b class="f30 c" {st(84, 12, 300, 34)}>EXPEDITION</b><b class="s8 c" {st(84, 52, 300, 14)}>NEXT BOSS: FLOOR 20</b></div>
{tabs}</div>'''
def L5_squad():
    return f'''<div class="phone squad L5">
<div class="pkt nof b c f20 e eT" {st(10, 12, 122, 50)}><span>&lt; CAMP</span></div>
<div class="lth c f20 e eT" {st(140, 12, 150, 50, 1)}><span>SQUAD <em>3/3</em></span></div>
<div class="pkt nof b c s8 e eT" {st(298, 12, 82, 50, 2)}><span>SOUND</span></div>
{names('lth sm', 124, 32)}
<div class="lth flap e eB" {st(-6, 536, 402, 320, 3)}><b class="s8" {st(30, 22)}>CHOOSE 3 HEROES</b><b class="s8 c" {st(0, 132, 402, 14)}>6 more heroes to find</b></div>
<div class="pkt nof b c s8 e eP" {st(288, 548, 88, 32, 4)}><span>RANDOM</span></div>
{tiles(47, 592, 60, 12)}
<div class="strap b e eL" {st(-6, 704, 402, 84, 8)}><i class="bkl" {st(24, 17)}></i><b class="f30 c" {st(84, 0, 300, 78)}>BEGIN DESCENT</b></div></div>'''

LOOKS = [
 ('1', 'Gold Line', 'Dome Keeper', 'Dark blue panels drawn with one thin GOLD line. The menus are small eight-sided badges joined by a dotted line, the main button is solid gold. Quiet and elegant, the art stays open.', 'The dotted line DRAWS itself, the badges pop in one after another, a glint runs over the gold button.', L1_camp, L1_squad),
 ('2', 'Colour Blocks', 'Balatro', 'Fat rounded blocks, ONE COLOUR PER BUTTON (red = go, blue, orange, green, purple), big numbers in dark boxes. A dashboard at the bottom with the next boss as a big number. Loud and juicy.', 'Blocks pop in with a bounce, the red button breathes, the boss number wobbles, buttons sink deep when pressed.', L2_camp, L2_squad),
 ('3', 'Class Colours', 'Slice and Dice', 'Every hero is a ROW with a face and a thin outline in that hero&#39;s own colour (knight blue, rogue purple, archer green). Your squad is always on the left, the menus on the right, the camp in the middle. On the squad screen you tick heroes like a list.', 'Rows slide in from their side, the main button&#39;s outline blinks, the tick box flips when picked.', L3_camp, L3_squad),
 ('4', 'Control Room', 'Into the Breach', 'Tidy navy panels with a pale line and a filled NAME TAB on top. A bar of 20 small cells shows how far you are to the next boss. The squad is a list with roles and a CHANGE button. Clear and exact.', 'Panels open like a shutter, the cells fill one by one, corner marks blink round START.', L4_camp, L4_squad),
 ('5', 'Leather and Brass', 'Backpack Hero and Peglin', 'Warm brown leather with stitching. The menus are four POCKETS of a backpack, the main button is a belt strap across the screen with a brass buckle.', 'The flap drops in, the strap slides across, the buckle glints, pockets pop.', L5_camp, L5_squad),
]
def build(looks, css_files, h1, lede, coll, title, search, placeholder, out):
    opts = ''.join(f'''<section class="opt" data-id="{l}"><div class="ttl"><span class="ltr">{l}</span><span class="nm">{n}</span></div><p class="mo">From <b>{src}</b>.</p><p>{d}</p><p class="mo"><b>Motion:</b> {m}</p>
<div class="shots"><div class="fit">{camp()}</div><div class="fit">{squad()}</div></div>
<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {l}</button></div></section>''' for l, n, src, d, m, camp, squad in looks)
    today = f'<div class="shots"><div class="fit"><img src="{shot("camp.png")}" width="390" height="844" alt="The camp screen today"></div><div class="fit"><img src="{shot("squad.png")}" width="390" height="844" alt="The squad screen today"></div></div>'
    html = open(os.path.join(HERE, 'ui-looks.html')).read()
    def swap(a, b):
        nonlocal html
        assert a in html, a
        html = html.replace(a, b)
    swap('/*VARS*/', css_vars); swap('/*IRONSLAB*/', 'data:font/ttf;base64,' + b64(os.path.join(HERE, '../../../src/assets/fonts/ironslab.ttf')))
    swap('/*SMALL*/', 'data:font/woff2;base64,' + b64(os.path.join(HERE, '../../../src/assets/fonts/soldia-small.woff2')))
    swap('<!--OPTS-->', opts); swap('<!--TODAY-->', today)
    swap('</style>', ''.join(open(os.path.join(HERE, f)).read() for f in css_files) + '</style>')
    swap('<h1>NEW UI LOOK: PICK ONE</h1>', f'<h1>{h1}</h1>')
    i, j = html.index('<p class="lede">'), html.index('<p class="status"')
    html = html[:i] + f'<p class="lede">{lede}</p>\n    ' + html[j:]
    html = html.replace("collection('uiLooks')", f"collection('{coll}')").replace('soldia-ui-looks', 'soldia-' + coll)
    swap('<title>Soldia UI Looks: camp and squad</title>', f'<title>{title}</title>')
    i, j = html.index('<meta name="claude:search" content="') + 36, html.index('">', html.index('<meta name="claude:search"'))
    html = html[:i] + search + html[j:]
    swap('placeholder="e.g. A, but brighter; I like the big GO button of C…"', f'placeholder="{placeholder}"')
    open(out, 'w').write(html)
    print(len(html) // 1024, 'KB')
if __name__ == '__main__':
    build(LOOKS, ['ui-looks2.css'], '5 LOOKS FROM REAL GAMES', 'Five new looks, each built from one of the reference games (named under its title), not invented. Each has its own <b>layout</b> and <b>motion</b>, tried on the <b>camp</b> and the <b>squad</b> screen. They are mock-ups over the real game art: press the buttons to see the push, tap PLAY AGAIN to see things arrive. Pick one, or mix in the note.',
          'uiLooks2', 'Soldia UI Looks 2: five looks from real games', 'A review page for the game Dungeon of Soldia showing five possible new interface looks (Gold Line, Colour Blocks, Class Colours, Control Room, Leather and Brass), each based on a real pixel-art game, on the camp and squad screens. Each look is an animated phone-size mock-up over the game art. The viewer replays the motion, picks one look and leaves a note.',
          'e.g. 2, but with the hero rows of 3…', OUT)
