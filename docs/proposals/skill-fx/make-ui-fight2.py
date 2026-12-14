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
# User: 'is the skill button gonna hang just like that?' -> option B seats each hero's two buttons in a dark sunken tray.
wells = ''.join(f'<i class="well e eF" {s.st(cx - 60, 717, 120, 64, 2)}></i>' for cx in s.CX)
def card(i, n, d, inner): return f'<section class="opt" data-group="final" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{s.phone(inner)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>'
dock = s.D[1][3]; k = dock.index('<div class="bdg')
body = ('<section class="win"><h2>YOUR FIGHT SCREEN</h2><p>Top 1 (floating boxes) + dock 2 (one framed box for the whole squad). Two ways for the skill buttons to sit in the box. The recharging skills are animated now: the dark cover drains while the seconds count down, then a flash and a pop when the skill is ready (they loop so you can watch).</p><div class="grid">'
        + card('A', 'Buttons on the box', 'As before: the skill buttons sit straight on the box.', s.T[0][3] + dock)
        + card('B', 'Buttons in a tray', 'Each hero&#39;s two buttons sit in a dark sunken tray, so they look set into the box and not floating.', s.T[0][3] + dock[:k] + wells + dock[k:]) + '</div></section>')
html = html[:i] + body + html[j:]
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>FIGHT SCREEN</h1>', '<h1>FIGHT: YOUR PICKS TOGETHER</h1>')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Your two picks on one fight screen. Pick A or B. If something is off (sizes, gaps, the skill button colours), write it in the note.</p>\n    ' + html[j:]
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
