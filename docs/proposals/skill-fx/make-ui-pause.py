# UI UPGRADE, PAGE 6 = PAUSE + DEFEAT (session 69), in the picked menu look 2 (quiet, flat buttons, gold ONLY on the
# main choice). Only the windows are shown (cropped), over the dimmed fight. db collection `uiPause` (doc 'general').
# Usage: python3 make-ui-pause.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
argv = sys.argv[:]; sys.argv = [argv[0], argv[1], os.devnull]; c = load('make-ui-camp'); sys.argv = argv
r, st = c.r, c.st
VARS = ':root{--fight:url(' + r.shot('fight-bare.png') + ');}'
def phone(inner, top, h): return f'<div class="fit" style="aspect-ratio:390/{h}"><div class="phone fight ov L1 vB nd cr" style="margin-top:-{top}px"><i class="scrim e eF"></i>{inner}</div></div>'
def btn(x, y, w, t, d, cls=''): return f'<div class="mb {cls} b c f20 e eF" {st(x, y, w, 46, d)}><span>{t}</span></div>'
pause = (f'<div class="mb on e eP" {st(45, 290, 300, 262, 1)}></div><b class="f30 c e eF" {st(45, 310, 300, 34, 2)}><span>PAUSED</span></b>'
         + btn(65, 364, 260, 'RESUME', 3, 'tab sel') + btn(65, 422, 260, 'SETTINGS', 4) + btn(65, 480, 260, 'GIVE UP', 5, 'bad'))
defeat = (f'<b class="f40 c bad e eT" {st(0, 236, 390, 46, 1)}><span>SQUAD</span></b><b class="f40 c bad e eT" {st(0, 304, 390, 46, 2)}><span>DEFEATED</span></b>'
          f'<p class="f20 dl e eF" {st(40, 420, 310, None, 4)}>The squad reached floor 3, before their torches went out for good.</p>' + btn(85, 640, 220, 'CONTINUE', 6, 'tab sel'))
def card(i, n, d, inner, top, h): return f'<section class="opt" data-group="pd" data-id="{i}"><div class="ttl"><span class="ltr">{i}</span><span class="nm">{n}</span></div><p>{d}</p>{phone(inner, top, h)}<div class="row"><button class="btn rp" type="button">PLAY AGAIN</button><button class="btn pk" type="button" aria-pressed="false" hidden>PICK</button></div></section>'
body = ('<section class="win"><h2>PAUSE AND DEFEAT</h2><p>Both in the menu look you picked: flat buttons, grey-blue lines, gold only on the main choice. GIVE UP and the defeat title are red because they end the run.</p><div class="grid">'
        + card('1', 'Pause', 'The window when you press pause in a fight.', pause, 250, 340) + card('2', 'Defeat', 'When the whole squad is down, before the run summary.', defeat, 200, 520) + '</div></section>')
html = open(os.path.join(HERE, 'ui-camp.html')).read().replace('/*CSS*/', c.css + VARS + open(os.path.join(HERE, 'ui-fight.css')).read() + open(os.path.join(HERE, 'ui-reward.css')).read() + open(os.path.join(HERE, 'ui-menus.css')).read() + open(os.path.join(HERE, 'ui-pause.css')).read()).replace('<!--BODY-->', body)
def swap(a, b):
    global html
    assert a in html, a; html = html.replace(a, b)
swap('<h1>CAMP: PART BY PART</h1>', '<h1>PAUSE AND DEFEAT</h1>')
swap('<title>Soldia UI: the camp screen, part by part</title>', '<title>Soldia UI: pause and defeat</title>')
swap('about its camp screen in a navy and gold interface look. It shows three options each for the top strip, the menu badges and the bottom panel', 'about its pause window and defeat screen in a quiet navy interface look. It shows one mock-up of each')
i, j = html.index('<p class="lede">'), html.index('<p class="status"')
html = html[:i] + '<p class="lede">Page 6, the last one: the pause window and the defeat screen. Write in the note what to change.</p>\n    ' + html[j:]
html = html.replace("collection('uiCamp')", "collection('uiPause')").replace('soldia-ui-camp', 'soldia-ui-pause')
swap('placeholder="e.g. top strip 1 but without the face…"', 'placeholder="e.g. bigger buttons; GIVE UP not red…"')
open(sys.argv[2], 'w').write(html); print(len(html) // 1024, 'KB')
