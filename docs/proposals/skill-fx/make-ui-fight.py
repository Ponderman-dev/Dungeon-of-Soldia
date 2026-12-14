# UI UPGRADE, PAGE 3 = FIGHT SCREEN (session 69). Camp and squad mock-ups are picked; this page: a first draft of the
# FIGHT screen in the same navy + gold style + 3 options each for the TOP (floor, speed, pause) and the HERO DOCK
# (skill buttons, health, name, items). Drawn over a real fight screenshot with the HUD hidden (shots: fight-bare.png;
# icons from tex-fight.json = game.textures.getBase64 of the skill / passive icons).
# Reuses make-ui-camp.py (which loads make-ui-looks2.py). db collection `uiFight` (docs 'top' / 'dock' {pick '1'-'3'},
# 'general' {text}).
# Usage: python3 make-ui-fight.py <shots dir> <out.html>
import sys, os, json, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st, ic = c.r, c.st, c.ic
tex = json.load(open(os.path.join(sys.argv[1], 'tex-fight.json')))
# (name, health now, health max, attack skill, support skill, cooldown seconds left on [attack, support] or None)
HEROES = [('KNIGHT', 121, 126, 'defense_bash', 'challenge', (None, 4)), ('ROGUE', 105, 105, 'multistrike', 'smoke_bomb', (None, None)), ('ARCHER', 46, 100, 'arrow_rain', 'hunters_mark', (7, None))]
IDS = ['knight', 'rogue', 'archer']
V = {'fight': r.shot('fight-bare.png')}
for i, (n, hp, mx, a, s, cd) in enumerate(HEROES):
    V[f'a{i}'] = tex[f'skillIcon-{a}']['d']; V[f's{i}'] = tex[f'skillIcon-{s}']['d']; V[f'p{i}'] = tex[f'skillIcon-passive_{IDS[i]}-f']['d']
VARS = ':root{' + ''.join(f'--{k}:url({v});' for k, v in V.items()) + '}'
def phone(inner, top=0, h=844, cls=''): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone fight L1 vB nd cr {cls}" style="margin-top:-{top}px">{inner}</div></div>'

def pause(x, y, s, d): return f'<div class="bdg b e eP" {st(x, y, s, s, d)}><i class="pz" {st(s // 2 - 8, s // 2 - 11, 16, 16)}></i></div>'
T = [('1', 'Floating boxes', 'Like today: the floor in a gold-lined box on the left, speed and pause on the right. The dungeon wall stays in view.',
      f'<div class="gb c f20 e eL" {st(10, 10, 150, 40, 1)}><span>FLOOR 3</span></div><div class="gb b c f20 e eR" {st(272, 10, 56, 40, 2)}><span>1X</span></div>' + pause(336, 8, 44, 3)),
     ('2', 'Tall bar', 'The same tall bar as camp and squad: floor in the middle, speed on the left, pause on the right.',
      f'<div class="pan top e eF" {st(0, 0, 390, 62)}></div><div class="gb b c f20 e eF" {st(12, 11, 60, 40, 1)}><span>1X</span></div><b class="f20 c e eF" {st(95, 9, 200, 26, 1)}><span>FLOOR 3</span></b><b class="s8 c dm e eF" {st(95, 38, 200, 12, 1)}>NEXT BOSS: FLOOR 20</b>' + pause(334, 8, 46, 2)),
     ('3', 'Hanging sign', 'The floor on a framed sign in the middle, with the next boss under it; speed and pause as badges in the corners.',
      f'<div class="frm e eT" {st(105, -4, 180, 62, 1)}></div><b class="f20 c e eT" {st(105, 6, 180, 26, 1)}><span>FLOOR 3</span></b><b class="s8 c dm e eT" {st(105, 36, 180, 12, 1)}>NEXT BOSS: FLOOR 20</b>'
      f'<div class="bdg b e eP" {st(10, 8, 46, 46, 2)}><b class="f20 c" {st(0, 0, 46, 40)}>1X</b></div>' + pause(334, 8, 46, 3))]

def skill(i, j, x, y, s, d):
    # A recharging skill is ANIMATED (user: 'will there be animation for the skill box?'): a dark cover drains away
    # while the seconds count down, then the button flashes and its icon pops = ready. Loops so it can be watched.
    cd = HEROES[i][5][j]; extra = ''
    if cd:
        nums = '<br>'.join(str(k) for k in range(cd, 0, -1))
        extra = f'<i class="cv"></i><i class="fl"></i><b class="f20 cnt" {st(0, (s - 6 - 24) // 2, s, 24)}><span>{nums}</span></b>'
    return f'<div class="bdg sk {"atk" if j == 0 else "sup"} {"cdA n" + str(cd) if cd else ""} b e eP" {st(x, y, s, s, d)}>{ic(("a", "s")[j] + str(i), (s - 32) // 2, (s - 38) // 2, 32)}{extra}</div>'
def hero(i, cx, y, d, items=True, w=114):
    n, hp, mx, a, s, cd = HEROES[i]; lx = cx - w // 2; low = 'low' if hp / mx <= 0.5 else ''
    out = skill(i, 0, cx - 57, y, 54, d) + skill(i, 1, cx + 3, y, 54, d + 1)
    out += f'<div class="hp {low} e eF" {st(lx, y + 62, w, 6, d)}><i style="width:{round(100 * hp / mx)}%"></i></div>'
    out += f'{ic("p" + str(i), lx, y + 73, 20, "--d:" + str(d))}<b class="s8 e eF" {st(lx + 25, y + 79, d=d)}>{n}</b><b class="s8 num {low} e eF" {st(lx + w - 40, y + 79, 40, 10, d)}>{hp}</b>'
    if items: out += ''.join(f'<i class="it e eF" {st(lx + k * 20, y + 98, 16, 16, d)}></i>' for k in range(3))
    return out
CX = (65, 195, 325)
D = [('1', 'Hero cards', 'Each hero gets a gold-lined card: two raised skill buttons, health, name and items together.',
      ''.join(f'<div class="gb e eB" {st(cx - 63, 714, 126, 126, 1 + i)}></div>' + hero(i, cx, 720, 3 + i) for i, cx in enumerate(CX))),
     ('2', 'One framed box', 'One box for the whole squad, like the camp and squad boxes, with a thin line between the heroes.',
      f'<div class="frm e eB" {st(-2, 708, 394, 140, 1)}></div><i class="dv e eF" {st(129, 722, 2, 108, 2)}></i><i class="dv e eF" {st(259, 722, 2, 108, 2)}></i>' + ''.join(hero(i, cx, 722, 3 + i, w=108) for i, cx in enumerate(CX))),
     ('3', 'Open floor', 'No boxes: the skill buttons stand on the floor and only a low strip holds health, names and items. Shows the most art.',
      f'<div class="pan e eB" {st(0, 772, 390, 74, 1)}></div>' + ''.join(hero(i, cx, 712, 3 + i) for i, cx in enumerate(CX)))]

def section(gid, title, text, opts, top, h):
    cards = ''.join(f'<section class="opt" data-group="{gid}" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, inner in opts)
    return f'<section class="win"><h2>{title}</h2><p>{text}</p><div class="grid">{cards}</div></section>'
draft = f'<section class="win"><h2>THE FIGHT SCREEN (FIRST DRAFT)</h2><p>The fight in the same style. Skill buttons are raised gold-rimmed badges: red inside = attack skill, green inside = support skill. A skill that is recharging is covered dark and counts its seconds down while the cover drains; when it is ready it flashes and the icon pops (watch Knight&#39;s second skill and Archer&#39;s first, they loop). Archer is at low health: its bar and number turn orange. The three small squares are the item slots. It uses option 1 for the top and option 1 for the dock; change them below.</p>{phone(T[0][3] + D[0][3])}</section>'
body = (draft + section('top', '1. TOP: FLOOR, SPEED, PAUSE', 'The floor number, the speed button and the pause button.', T, 0, 130)
        + section('dock', '2. HERO DOCK', 'The bottom of the fight: skill buttons, health, name and items of your three heroes.', D, 640, 204))
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + VARS + open(os.path.join(HERE, 'ui-fight.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>FIGHT SCREEN</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: the fight screen</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its fight screen in a navy and gold interface look. It shows a first draft of the whole screen and three options each for the top and the hero dock')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Page 3: the fight screen, in the same style as your camp and squad. First the whole screen as a draft, then two parts with three options each. Pick one per part, and write in the note anything else to change (button size, colours of the skill buttons, what is missing).</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiFight')").replace('soldia-ui-camp', 'soldia-ui-fight')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. dock 1 but bigger skill buttons; no red and green…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
