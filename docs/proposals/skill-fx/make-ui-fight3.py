# UI UPGRADE, FIGHT step 3 (session 69): the user's two picks from make-ui-fight.py on ONE full fight mock-up:
# (step 2 = make-ui-fight2.py: top 1 + dock 2 combined, then judged too cluttered / too yellow.)
# db collection `uiFight`: doc 'final' {pick 'ok'}, doc 'general' {text}.
# Usage: python3 make-ui-fight2.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; s = load('make-ui-fight'); sys.argv = argv
html = s.html
tail = open(os.path.join(HERE, 'ui-camp.html')).read().split('<!--BODY-->')[1][:60]   # what follows the body in the template
i, j = html.index('<section class="win">'), html.index(tail)
# User on step 2: 'ngl it feels cluttered right now, and unnessecarry yellow to be there' -> CALMER fight HUD, 3 takes.
# Out: the gold rim on every skill button, the gold frame, trays, divider lines, empty item slots, the gold frame of
# the passive icon. The dock is one plain low navy panel; health / name / number stay.
import base64, io
from PIL import Image
def unframed(i):   # the passive icon without its gold frame (the 20px texture has a 2px frame)
    im = Image.open(io.BytesIO(base64.b64decode(s.tex[f'skillIcon-passive_{s.IDS[i]}-f']['d'].split(',')[1]))).crop((2, 2, 18, 18)); return s.r.uri(im)
QV = ':root{' + ''.join(f'--q{i}:url({unframed(i)});' for i in range(3)) + '}'
st, ic = s.st, s.ic
def hero(i, cx, y, d, w=114):
    n, hp, mx, a, sp, cd = s.HEROES[i]; lx = cx - w // 2; low = 'low' if hp / mx <= 0.5 else ''
    return (s.skill(i, 0, cx - 57, y, 54, d) + s.skill(i, 1, cx + 3, y, 54, d + 1) + f'<div class="hp {low} e eF" {st(lx, y + 62, w, 6, d)}><i style="width:{round(100 * hp / mx)}%"></i></div>'
            + ic("q" + str(i), lx, y + 75, 16, "--d:" + str(d)) + f'<b class="s8 e eF" {st(lx + 21, y + 79, d=d)}>{n}</b><b class="s8 num {low} e eF" {st(lx + w - 40, y + 79, 40, 10, d)}>{hp}</b>')
dock = f'<div class="qp e eB" {st(0, 728, 390, 118, 1)}></div>' + ''.join(hero(i, cx, 738, 3 + i) for i, cx in enumerate(s.CX))
# User on the top (floor box + speed box + round pause badge): 'feels very imbalance, we need to simplify them' ->
# balanced: the floor as plain text in the middle (no box), speed left and pause right as two SAME small square boxes.
TOP = (f'<div class="gb b c f20 e eL" {st(10, 10, 46, 40, 1)}><span>1X</span></div><b class="f20 c flr e eF" {st(95, 18, 200, 24, 1)}><span>FLOOR 3</span></b>'
       f'<div class="gb b e eR" {st(334, 10, 46, 40, 2)}><i class="pz" {st(13, 10, 16, 16)}></i></div>')
def card(i, n, d, cls): return f'<section class="opt" data-group="calm" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{s.phone(TOP + dock, cls=cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>'
body = ('<section class="win"><h2>A CALMER FIGHT SCREEN</h2><p>Less on screen and almost no yellow. Gone: the gold rim on every skill button, the gold frame, the trays and divider lines, the empty item slots (items show only when a hero has some). The recharge animation stays, with a white flash. The top is simpler and balanced too: the floor as plain text in the middle, speed on the left and pause on the right as two boxes of the same size.</p><div class="grid">'
        + card('1', 'Quiet, raised', 'Skill buttons keep their raised lip but with a grey-blue rim. No gold at all.', 'q')
        + card('2', 'Quiet, flat', 'The calmest: flat colour buttons, no rim and no lip.', 'q qf')
        + card('3', 'Quiet + one gold line', 'Like 1, plus a single thin gold line on top of the panel and around the two top boxes, so it still matches camp and squad.', 'q qg') + '</div></section>')
html = (html[:i] + body + html[j:]).replace('</style>', QV + '</style>', 1)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>FIGHT SCREEN</h1>', '<h1>FIGHT: CALMER</h1>')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Three calmer takes of the fight screen. Pick one. If something is off (sizes, gaps, the skill button colours), write it in the note.</p>\n    ' + html[j:]
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
