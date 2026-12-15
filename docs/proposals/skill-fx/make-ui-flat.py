# UI UPGRADE, CAMP + SQUAD REDRAWN (session 69). Both were picked early with gold frames and raised badges; on every
# later page the user asked for FLAT buttons (no dark band under them) and gold only as an exception. Same layouts as
# picked (make-ui-camp2.py, make-ui-squad2.py), restyled by the phone class `fl`. Two takes of the MAIN button:
# A flat crimson, B plain box with a gold line. Also adds the X beside each squad name (send the hero back; the first
# squad mock-up had left it out). db collection `uiFlat` (doc 'main' {pick 'A' / 'B'}, 'general' {text}).
# Usage: python3 make-ui-flat.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c2 = load('make-ui-camp2'); s = load('make-ui-squad'); sys.argv = argv
c, r, st = s.c, s.r, s.st
xs = ''.join(f'<div class="gb xb b c s8 e eP" {st(cx + 46, y + 5, 22, 22, 3 + i)}><span>X</span></div>' for i, (n, cx, y, _) in enumerate(r.HEROES))
squad = s.TOP + s.N[0][3] + xs + s.BOX + s.TILES
def ph(kind, inner, cls): return f'<div class="fit" style="aspect-ratio:390/844"><div class="phone {kind} L1 vB nd cr fl {cls}">{inner}</div></div>'
O = [('A', 'Flat crimson main button', 'EXPEDITION and BEGIN DESCENT stay crimson, but flat: no band under them, no shine.', 'fA'),
     ('B', 'Plain main button, gold line', 'No red at all: the main button is a plain box with the one gold line and gold text.', 'fB')]
cards = ''.join(f'<section class="opt" data-group="main" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{ph("camp", c2.camp, cls)}<div style="height:10px"></div>{ph("squad", squad, cls)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false">PICK {i}</button></div></section>' for i, n, d, cls in O)
body = f'<section class="win"><h2>CAMP AND SQUAD, REDRAWN</h2><p>Same layouts you picked, now with the rules from the later pages: every button flat (no band under it), grey-blue lines, gold only on what is selected (your 3 picked heroes, the squad count). The squad screen also has the small X beside each name to send a hero back. The two takes differ only in the big main button. Camp on top, squad under it.</p><div class="grid">{cards}</div></section>'
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + s.FVARS + open(os.path.join(HERE, 'ui-squad.css')).read() + open(os.path.join(HERE, 'ui-flat.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>CAMP AND SQUAD, REDRAWN</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: camp and squad, redrawn</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its camp and squad screens in a quiet navy interface look. It shows two takes that differ in the main button')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Camp and squad brought in line with the later pages. Pick the main button, and write in the note anything else to change.</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiFlat')").replace('soldia-ui-camp', 'soldia-ui-flat')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. A but the plates smaller…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
