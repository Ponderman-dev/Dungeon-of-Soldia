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
# User: 'show me the button transition animation too, right now these button appear first before the bar behind it
# animate' (the old rule `.sk { animation: none }` had switched the buttons' entrance off). ORDER NOW: 1 the panel
# rises, 2 the six skill buttons pop up one by one left to right (a small overshoot), 3 the health bars fill from the
# left and the names fade in.
def hero(i, cx, y, w=114):
    n, hp, mx, a, sp, cd = s.HEROES[i]; lx = cx - w // 2; low = 'low' if hp / mx <= 0.5 else ''; d = 10 + i
    return (s.skill(i, 0, cx - 57, y, 54, 4 + 2 * i) + s.skill(i, 1, cx + 3, y, 54, 5 + 2 * i) + f'<div class="hp {low} e eU" {st(lx, y + 62, w, 6, d, "transform-origin:0 50%;")}><i style="width:{round(100 * hp / mx)}%"></i></div>'
            + ic("q" + str(i), lx, y + 75, 16, "--d:" + str(d + 1)).replace('class="ic"', 'class="ic e eF"') + f'<b class="s8 e eF" {st(lx + 21, y + 79, d=d + 1)}>{n}</b><b class="s8 num {low} e eF" {st(lx + w - 40, y + 79, 40, 10, d + 1)}>{hp}</b>')
dock = f'<div class="qp e eB" {st(0, 728, 390, 118, 0)}></div>' + ''.join(hero(i, cx, 738) for i, cx in enumerate(s.CX))
# User on the top (floor box + speed box + round pause badge): 'feels very imbalance, we need to simplify them' ->
# balanced: the floor as plain text in the middle (no box), speed left and pause right as two SAME small square boxes.
TOP = (f'<b class="f20 flr e eL" {st(14, 20, d=1)}>FLOOR 3</b><div class="gb b c f20 e eR" {st(280, 10, 46, 40, 1)}><span>1X</span></div>'
       f'<div class="gb b e eR" {st(334, 10, 46, 40, 2)}><i class="pz" {st(13, 10, 16, 16)}></i></div>')
# User: 'pick no 1, but the speed button should be beside pause button' -> ONE final mock-up: take 1 (quiet, raised),
# speed + pause side by side on the right, the floor as plain text on the left. db `uiFight` doc 'final'.
def card(i, n, d, cls): return f'<section class="opt" data-group="calm" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{s.phone(TOP + dock, cls=cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>'
body = f'''<section class="win"><h2>YOUR FIGHT SCREEN</h2><p>Take 1 (quiet, raised buttons, no gold). On top: the floor as plain text on the left, speed and pause side by side on the right. HOW IT COMES IN (press PLAY AGAIN to watch): first the panel rises, then the skill buttons pop up one by one from left to right, then the health bars fill and the names fade in.</p>
<section class="opt" data-group="final" data-id="ok" style="border:0;padding:0;background:none">{s.phone(TOP + dock, cls='q')}
<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK ok</button></div></section></section>'''
html = (html[:i] + body + html[j:]).replace('</style>', QV + '</style>', 1)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>FIGHT SCREEN</h1>', '<h1>FIGHT: YOUR PICK</h1>')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Your pick with the speed button beside pause. If it is right, tap the button under it; if something is off, write it in the note. If something is off (sizes, gaps, the skill button colours), write it in the note.</p>\n    ' + html[j:]
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')

html = open(sys.argv[2]).read(); a = "b.textContent = (on ? 'PICKED ' : 'PICK ') + o.dataset.id;"; assert a in html
open(sys.argv[2], 'w').write(html.replace(a, "b.textContent = on ? 'OK (picked)' : 'OK: THIS IS IT';"))

# User: 'now when I clicked the button just lowered slightly with no extra animation' -> a tap CASTS the skill in the
# mock-up: the button pushes down, bounces back bigger with a bright flash and a ring that spreads out in its colour,
# then it dims and counts 3, 2, 1 and comes back with the ready flash. (The two looping buttons are left alone.)
CAST = """<script>document.addEventListener('click', (e) => { const k = e.target.closest('.sk'); if (!k || k.dataset.busy || k.classList.contains('cdA')) return;
  k.dataset.busy = 1; k.classList.remove('e', 'rdy'); k.classList.add('cast');
  const r = document.createElement('i'); r.className = 'ring ' + (k.classList.contains('atk') ? 'ra' : 'rs'); for (const a of ['left', 'top', 'width', 'height']) r.style[a] = k.style[a]; k.parentNode.appendChild(r); setTimeout(() => r.remove(), 520);
  setTimeout(() => { k.classList.remove('cast'); k.insertAdjacentHTML('beforeend', '<i class="cv"></i><b class="f20 jn">3</b>'); let n = 3; const b = k.querySelector('.jn');
    const t = setInterval(() => { n--; if (n > 0) { b.textContent = n; return; } clearInterval(t); k.querySelector('.cv').remove(); b.remove(); k.classList.add('rdy'); delete k.dataset.busy; }, 1000); }, 440); });</script>"""
html = open(sys.argv[2]).read(); assert '</body>' in html
a = "side by side on the right. HOW IT COMES IN"; assert a in html
html = html.replace(a, "side by side on the right. TAP A SKILL BUTTON to cast it: it pushes down, bounces back with a flash and a ring, then dims and counts 3, 2, 1 until it is ready again. HOW IT COMES IN")
open(sys.argv[2], 'w').write(html.replace('</body>', CAST + '</body>'))
