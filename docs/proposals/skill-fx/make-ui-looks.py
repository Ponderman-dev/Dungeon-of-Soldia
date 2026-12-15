# UI UPGRADE, ROUND 1 (session 69): 4 NEW LOOKS for the whole interface, tried on the CAMP + SQUAD screens.
# HTML mock-ups drawn over real game screenshots with the buttons hidden, with motion (entrance, idle, press).
# Published over the Skill Effects page (CLAUDE.md: reuse it). Pick + notes in the page's db, collection `uiLooks`
# (doc 'look': {pick 'A'-'D', text}; doc 'general': {text}).
# Usage: python3 make-ui-looks.py <shots dir> <out.html>
#   the dir holds camp.png / squad.png (today), camp-bare.png / squad-bare.png (uiParts hidden) and tex.json
#   (game.textures.getBase64 of camp-icon-heroes / glossary / leaderboard / shop and camp-gem), 390x844 at 1x.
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
# Hero heads: cut from today's squad tiles (tile fill keyed out, the yellow check corner cleared).
sq = Image.open(os.path.join(D, 'squad.png')).convert('RGBA')
def head(i):
    im = sq.crop((62 + 70 * i, 482, 118 + 70 * i, 540)); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if (r, g, b) == (20, 19, 42) or (x >= 42 and y <= 14): px[x, y] = (0, 0, 0, 0)
    return uri(im)
tex = json.load(open(os.path.join(D, 'tex.json')))
V = {'camp': shot('camp-bare.png'), 'squad': shot('squad-bare.png'), 'h0': head(0), 'h1': head(1), 'h2': head(2),
     'heroes': tex['camp-icon-heroes'], 'glossary': tex['camp-icon-glossary'], 'leaders': tex['camp-icon-leaderboard'],
     'shop': tex['camp-icon-shop'], 'gem': tex['camp-gem']}
css_vars = ':root{' + ''.join(f'--{k}:url({v});' for k, v in V.items()) + '}'

TABS = [('heroes', 'HEROES'), ('glossary', 'GLOSSARY'), ('leaders', 'LEADERS'), ('shop', 'SHOP')]
def ic(k, x, y, s, extra=''): return f'<i class="ic" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;background-image:var(--{k});{extra}"></i>'
def tiles(x0, y0, size, gap, cls='tile'):
    out = ''
    for i in range(4):
        x = x0 + i * (size + gap)
        inner = f'<i class="hd" style="background-image:var(--h{i})"></i><i class="ck"></i>' if i < 3 else '<b class="q c">?</b>'
        out += f'<div class="{cls} {"on" if i < 3 else "lock"} b e eP" style="left:{x}px;top:{y0}px;width:{size}px;height:{size}px;--d:{4 + i}">{inner}</div>'
    return out
NAMES = [('KNIGHT', 88, 372), ('ROGUE', 195, 338), ('ARCHER', 302, 372)]
def names(cls, w=124, h=30):
    return ''.join(f'<div class="{cls} c f20 e eP" style="left:{cx - w // 2}px;top:{y}px;width:{w}px;height:{h}px;--d:{2 + i}"><span>{n}</span></div>' for i, (n, cx, y) in enumerate(NAMES))

# ---------- A: IRON AND EMBER ----------
def A_camp():
    tabs = ''.join(f'<div class="plate b e eB" style="left:{24 + i * 88}px;top:734px;width:78px;height:92px;--d:{3 + i}">{ic(k, 15, 8, 48)}<b class="s8 c" style="left:0;top:64px;width:100%;height:16px">{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp A">
<i class="chain e eT" style="left:40px;top:0;height:22px"></i><i class="chain e eT" style="left:210px;top:0;height:22px"></i>
<div class="iron riv b e eT" style="left:16px;top:20px;width:222px;height:56px"><i class="slot" style="left:8px;top:8px;width:40px;height:40px"></i>{ic('h0', 10, 9, 36, 'background-size:cover')}
<b class="s8" style="left:58px;top:13px">Adventurer</b><b class="s8 gold" style="left:58px;top:31px">BEST FLOOR 0</b></div>
<i class="chain e eT" style="left:272px;top:0;height:22px;--d:1"></i><i class="chain e eT" style="left:350px;top:0;height:22px;--d:1"></i>
<div class="iron riv e eT" style="left:250px;top:20px;width:124px;height:56px;--d:1">{ic('gem', 10, 16, 24)}<b class="s8" style="left:40px;top:22px">0</b><i class="div" style="left:72px;top:10px;height:36px"></i><i class="gear b" style="left:90px;top:20px"></i></div>
<div class="ember b e eB" style="left:24px;top:590px;width:342px;height:104px;--d:2"><i class="glow"></i><i class="shine"></i><b class="f30 c" style="left:0;top:20px;width:100%;height:40px">EXPEDITION</b><b class="s8 c" style="left:0;top:66px;width:100%;height:16px">NEXT BOSS: FLOOR 20</b></div>
<div class="iron bar e eB" style="left:-4px;top:716px;width:398px;height:140px;--d:2"></div>{tabs}</div>'''
def A_squad():
    return f'''<div class="phone squad A">
<i class="chain e eT" style="left:36px;top:0;height:18px"></i><i class="chain e eT" style="left:160px;top:0;height:18px"></i>
<div class="iron riv c f20 e eT" style="left:16px;top:16px;width:170px;height:44px"><span>SQUAD <em>3/3</em></span></div>
<div class="iron riv b c s8 e eT" style="left:314px;top:16px;width:60px;height:44px;--d:1"><span>SOUND</span></div>
{names('iron tag')}
<div class="iron riv e eB" style="left:24px;top:446px;width:342px;height:136px;--d:3"><b class="strip s8 c" style="left:6px;top:6px;width:326px;height:22px">CHOOSE 3 HEROES</b><b class="s8 c dim" style="left:0;top:110px;width:100%;height:14px">6 more heroes to find</b></div>
{tiles(47, 484, 60, 12)}
<div class="ember b e eB" style="left:24px;top:602px;width:342px;height:84px;--d:5"><i class="glow"></i><i class="shine"></i><b class="f30 c" style="left:0;top:0;width:100%;height:76px">BEGIN DESCENT</b></div>
<div class="iron bar e eB" style="left:-4px;top:716px;width:398px;height:140px;--d:5"></div>
<div class="plate b c f20 e eB" style="left:24px;top:744px;width:166px;height:60px;--d:6"><span>&lt; CAMP</span></div>
<div class="plate b c f20 e eB" style="left:200px;top:744px;width:166px;height:60px;--d:7"><span>RANDOM</span></div></div>'''

# ---------- B: PARCHMENT AND INK ----------
def B_camp():
    tabs = ''.join(f'<div class="paper mark b e eR" style="left:298px;top:{150 + i * 78}px;width:96px;height:66px;--d:{2 + i}">{ic(k, 34, 4, 40)}<b class="s8 c" style="left:18px;top:46px;width:72px;height:14px">{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp B">
<div class="paper ribbon e eT" style="left:60px;top:18px;width:238px;height:48px"><b class="s8 c" style="left:0;top:9px;width:100%;height:14px">Adventurer</b><b class="s8 c red" style="left:0;top:26px;width:100%;height:14px">BEST FLOOR 0</b></div>
<div class="paper tabL b e eL" style="left:-4px;top:22px;width:52px;height:40px;--d:1"><i class="gear" style="left:18px;top:10px"></i></div>
<div class="paper tabR b e eR" style="left:310px;top:22px;width:84px;height:40px;--d:1">{ic('gem', 10, 8, 24)}<b class="s8" style="left:42px;top:13px">0</b></div>
{tabs}
<div class="scroll b e eU" style="left:24px;top:690px;width:342px;height:112px;--d:6"><i class="cap" style="left:0"></i><i class="cap" style="right:0"></i>
<b class="f30 c red" style="left:0;top:22px;width:100%;height:40px">EXPEDITION</b><i class="rule" style="left:60px;top:66px;width:222px"></i><b class="s8 c" style="left:0;top:74px;width:100%;height:16px">NEXT BOSS: FLOOR 20</b>
<i class="seal c s8" style="left:284px;top:-14px"><span>GO</span></i></div></div>'''
def B_squad():
    return f'''<div class="phone squad B">
<div class="paper tabL b c s8 e eL" style="left:-4px;top:20px;width:92px;height:40px"><span>&lt; CAMP</span></div>
<div class="paper ribbon c f20 e eT" style="left:104px;top:16px;width:182px;height:48px;--d:1"><span>SQUAD <em>3/3</em></span></div>
<div class="paper tabR b c s8 e eR" style="left:310px;top:20px;width:84px;height:40px;--d:1"><span>SOUND</span></div>
{names('paper ribbon small', 132, 32)}
<div class="paper sheet e eB" style="left:16px;top:528px;width:358px;height:158px;--d:3"><b class="f20 red" style="left:16px;top:10px">THE COMPANY</b><b class="s8 b link" style="left:262px;top:16px">RANDOM</b><i class="rule" style="left:14px;top:40px;width:330px"></i>
<b class="s8 c" style="left:0;top:130px;width:100%;height:14px">6 more heroes to find</b></div>
{tiles(47, 580, 60, 12)}
<div class="wax b e eU" style="left:24px;top:716px;width:342px;height:84px;--d:6"><b class="f30 c" style="left:0;top:0;width:100%;height:76px">BEGIN DESCENT</b></div></div>'''

# ---------- C: ARCADE POP ----------
def C_camp():
    xs = [2, 68, 256, 322]
    tabs = ''.join(f'<div class="nav b e eB" style="left:{xs[i]}px;top:752px;width:66px;height:84px;--d:{3 + i}">{ic(k, 11, 8, 44)}<b class="s8 c" style="left:0;top:58px;width:100%;height:16px">{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp C">
<div class="pop b e eL" style="left:12px;top:14px;width:192px;height:48px"><i class="ava" style="left:3px;top:3px;width:36px;height:36px"></i>{ic('h0', 4, 4, 34, 'background-size:cover')}<b class="s8" style="left:50px;top:8px">Adventurer</b><b class="s8 yel" style="left:50px;top:24px">BEST FLOOR 0</b></div>
<div class="pop b e eT" style="left:214px;top:14px;width:108px;height:48px;--d:1">{ic('gem', 8, 9, 24)}<b class="s8" style="left:38px;top:16px">0</b><b class="plus c f20" style="left:72px;top:6px"><span>+</span></b></div>
<div class="pop cy b e eR" style="left:332px;top:14px;width:46px;height:48px;--d:2"><i class="gear" style="left:12px;top:13px"></i></div>
<div class="bar e eB" style="left:0;top:744px;width:390px;height:104px;--d:2"></div>{tabs}
<div class="e eP" style="left:137px;top:696px;width:116px;height:112px;--d:7"><div class="go b" style="left:0;top:0;width:116px;height:104px"><b class="f40 c" style="left:0;top:12px;width:100%;height:50px">GO!</b><b class="s8 c" style="left:0;top:68px;width:100%;height:16px">EXPEDITION</b></div></div>
<div class="e eP" style="left:90px;top:650px;width:210px;height:30px;--d:8"><div class="chip c s8" style="left:0;top:0;width:210px;height:30px"><span>NEXT BOSS: FLOOR 20</span></div></div></div>'''
def C_squad():
    return f'''<div class="phone squad C">
<div class="pop cy b c f30 e eL" style="left:12px;top:14px;width:48px;height:48px"><span>&lt;</span></div>
<div class="pop c f20 e eT" style="left:72px;top:14px;width:196px;height:48px;--d:1"><span>SQUAD <em>3/3</em></span></div>
<div class="pop b c s8 e eR" style="left:310px;top:14px;width:68px;height:48px;--d:2"><span>SOUND</span></div>
{names('poptag', 124, 32)}
<div class="bar sheetC e eB" style="left:0;top:520px;width:390px;height:328px;--d:3"><b class="s8" style="left:24px;top:24px">PICK 3 HEROES</b><b class="s8 dimC" style="left:24px;top:136px">6 more heroes to find</b></div>
<div class="e eP" style="left:286px;top:532px;width:84px;height:40px;--d:4"><div class="pop pink b c s8" style="left:0;top:0;width:80px;height:36px"><span>RANDOM</span></div></div>
{tiles(24, 578, 64, 14)}
<div class="e eP" style="left:24px;top:718px;width:342px;height:100px;--d:8"><div class="go b" style="left:0;top:0;width:342px;height:84px"><b class="f30 c" style="left:0;top:0;width:100%;height:74px">BEGIN DESCENT</b></div></div></div>'''

# ---------- D: MOONGLASS ----------
def D_camp():
    tabs = ''.join(f'<div class="lnk b e eF" style="left:{24 + i * 86}px;top:724px;width:84px;height:88px;--d:{4 + i}">{ic(k, 20, 6, 44)}<b class="s8 c" style="left:0;top:60px;width:100%;height:16px">{n}</b></div>' for i, (k, n) in enumerate(TABS))
    return f'''<div class="phone camp D">
<div class="veil top e eF" style="left:0;top:0;width:390px;height:58px"></div>
<b class="s8 b e eF" style="left:20px;top:14px;--d:1">Adventurer</b><b class="s8 teal e eF" style="left:20px;top:32px;--d:1">BEST FLOOR 0</b>
{ic('gem', 290, 17, 24, 'animation:eF .5s both .3s')}<b class="s8 e eF" style="left:318px;top:24px;--d:2">0</b><i class="gear b e eF" style="left:354px;top:21px;--d:2"></i>
<div class="veil bot e eF" style="left:0;top:596px;width:390px;height:248px;--d:2"></div>
<div class="act b e eL" style="left:24px;top:616px;width:342px;height:84px;--d:3"><b class="f40" style="left:0;top:4px">EXPEDITION</b><b class="cur f30" style="left:318px;top:10px">&gt;</b><i class="under" style="left:0;top:54px;width:342px"></i><b class="s8 dimD" style="left:0;top:66px">NEXT BOSS: FLOOR 20</b></div>
{tabs}<i class="vl e eF" style="left:109px;top:738px;--d:5"></i><i class="vl e eF" style="left:195px;top:738px;--d:6"></i><i class="vl e eF" style="left:281px;top:738px;--d:7"></i></div>'''
def D_squad():
    heads = ''.join((f'<div class="hdD on b e eF" style="left:{30 + i * 84}px;top:588px;width:76px;height:74px;--d:{4 + i}"><i class="hd" style="background-image:var(--h{i})"></i><i class="dot"></i></div>' if i < 3 else
                     f'<div class="hdD b e eF" style="left:{30 + i * 84}px;top:588px;width:76px;height:74px;--d:{4 + i}"><b class="q c f30">?</b></div>') for i in range(4))
    return f'''<div class="phone squad D">
<div class="veil top e eF" style="left:0;top:0;width:390px;height:58px"></div>
<b class="s8 b e eF" style="left:20px;top:24px;--d:1">&lt; CAMP</b><b class="f20 c e eF" style="left:95px;top:14px;width:200px;height:30px;--d:1"><span>SQUAD <em>3/3</em></span></b><b class="s8 b e eF" style="left:326px;top:24px;--d:1">SOUND</b>
{names('nameD', 124, 34)}
<div class="veil bot e eF" style="left:0;top:540px;width:390px;height:304px;--d:3"></div>
<b class="s8 dimD e eF" style="left:24px;top:560px;--d:3">CHOOSE 3 HEROES</b><b class="s8 teal b e eF" style="left:310px;top:560px;--d:3">RANDOM</b>
{heads}<b class="s8 dimD c e eF" style="left:0;top:678px;width:390px;height:14px;--d:8">6 more heroes to find</b>
<div class="act b e eL" style="left:24px;top:724px;width:342px;height:70px;--d:8"><b class="f30" style="left:0;top:6px">BEGIN DESCENT</b><b class="cur f30" style="left:318px;top:6px">&gt;</b><i class="under" style="left:0;top:48px;width:342px"></i></div></div>'''

LOOKS = [
 ('A', 'Iron and Ember', 'Dark forged metal. Heavy riveted iron plates hang from chains at the top, the main button is a hot ember that glows and shines, the bottom is an iron bar with four plates. Layout close to today, but richer.', 'Things DROP in heavy and settle. The ember button pulses and a shine runs across it.', A_camp, A_squad),
 ('B', 'Parchment and Ink', 'Light paper on the dark dungeon: cream scrolls with brown ink, a ribbon at the top, a red wax button. The four menus are bookmarks on the right edge, so the bottom is free for one big scroll.', 'Bookmarks slide out from the sides, the scroll UNROLLS, the wax seal wobbles.', B_camp, B_squad),
 ('C', 'Arcade Pop', 'Bright and chunky like a mobile arcade game: thick black outlines, hard shadows, yellow, pink and cyan. A big GO button sits raised in the middle of the bottom bar. The squad list is a sheet from the bottom.', 'Everything POPS in with a bounce. GO bobs up and down, the boss chip wiggles.', C_camp, C_squad),
 ('D', 'Moonglass', 'Almost no boxes: see-through dark bands, thin lines, one mint accent. Text and icons float over the art, so the dungeon shows the most. The main action is a big word with a blinking cursor.', 'Soft fades, the underline DRAWS itself, the cursor blinks.', D_camp, D_squad),
]
opts = ''.join(f'''<section class="opt" data-id="{l}"><div class="ttl"><span class="ltr">{l}</span><span class="nm">{n}</span></div><p>{d}</p><p class="mo"><b>Motion:</b> {m}</p>
<div class="shots"><div class="fit">{camp()}</div><div class="fit">{squad()}</div></div>
<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {l}</button></div></section>''' for l, n, d, m, camp, squad in LOOKS)
today = f'<div class="shots"><div class="fit"><img src="{shot("camp.png")}" width="390" height="844" alt="The camp screen today"></div><div class="fit"><img src="{shot("squad.png")}" width="390" height="844" alt="The squad screen today"></div></div>'
html = open(os.path.join(HERE, 'ui-looks.html')).read()
html = (html.replace('/*VARS*/', css_vars).replace('/*IRONSLAB*/', 'data:font/ttf;base64,' + b64(os.path.join(HERE, '../../../src/assets/fonts/ironslab.ttf')))
        .replace('/*SMALL*/', 'data:font/woff2;base64,' + b64(os.path.join(HERE, '../../../src/assets/fonts/soldia-small.woff2')))
        .replace('<!--OPTS-->', opts).replace('<!--TODAY-->', today))
open(OUT, 'w').write(html)
print(len(html) // 1024, 'KB')
