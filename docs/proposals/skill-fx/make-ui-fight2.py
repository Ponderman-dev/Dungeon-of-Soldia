# UI UPGRADE, FIGHT step 2 (session 69): the user's two picks from make-ui-fight.py on ONE full fight mock-up:
# TOP 1 (floating boxes) + DOCK 2 (one framed box for the squad).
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
body = f'''<section class="win"><h2>YOUR FIGHT SCREEN</h2><p>Top 1 (floating boxes) + dock 2 (one framed box for the whole squad).</p>
<section class="opt" data-group="final" data-id="ok" style="border:0;padding:0;background:none">{s.phone(s.T[0][3] + s.D[1][3])}
<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK ok</button></div></section></section>'''
html = html[:i] + body + html[j:]
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>FIGHT SCREEN</h1>', '<h1>FIGHT: YOUR PICKS TOGETHER</h1>')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Your two picks on one fight screen. If it is right, tap the button under it. If something is off (sizes, gaps, the skill button colours), write it in the note.</p>\n    ' + html[j:]
swap("b.textContent = (on ? 'PICKED ' : 'PICK ') + o.dataset.id;", "b.textContent = on ? 'OK (picked)' : 'OK: THIS IS IT';")
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
