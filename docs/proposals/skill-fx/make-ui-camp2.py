# UI UPGRADE, CAMP step 2 (session 69): the user's three picks from make-ui-camp.py put together on ONE full camp
# mock-up: TOP 3 (tall bar: face, big name, gems box, gear badge) + BADGES 2 (plates with the name inside) +
# PANEL 2 (framed box), crimson main button. The user says OK or what to change.
# db collection `uiCamp` again: doc 'final' {pick 'ok' / 'change'}, doc 'general' {text}.
# Usage: python3 make-ui-camp2.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st, ic = c.r, c.st, c.ic
plates = ''.join(f'<div class="bdg plt c{i} b e eP" {st(x, 708, 78, 108, 5 + i)}>{ic(k, 17, 12, 44)}<b class="s8 c" {st(0, 68, 78, 14)}>{n}</b></div>' for (i, (k, n)), x in zip(enumerate(c.TABS), (28, 113, 199, 284)))
camp = (c.T[2][3] + f'<div class="frm e eB" {st(10, 604, 370, 230, 1)}></div>' + c.MAIN(28, 622, 334) + plates)
body = f'''<section class="win"><h2>YOUR CAMP</h2><p>Top strip 3 (tall bar) + badges 2 (plates with the name inside) + panel 2 (framed box), with the crimson main button. Press the buttons to feel the push.</p>
<section class="opt" data-group="final" data-id="ok" style="border:0;padding:0;background:none"><div class="fit"><div class="phone camp L1 vB nd cr">{camp}</div></div>
<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK ok</button></div></section></section>'''
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>CAMP: YOUR PICKS TOGETHER</h1>')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Your three picks on one camp screen. If it is right, tap the button under it and I build this camp in the real game. If something is off (sizes, gaps, colours, a part that does not fit the others), write it in the note.</p>\n    ' + html[j:]
swap("b.textContent = (on ? 'PICKED ' : 'PICK ') + o.dataset.id;", "b.textContent = on ? 'OK: BUILD IT (picked)' : 'OK: BUILD IT';")
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. the plates a bit shorter, the name smaller…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
