"""BORDER + BUTTON STYLES (session 70): 5 tactile styles, each as one small sample (a window, a plain button, the
selected one, the main one, two tabs). Real buttons: press them. Used by make-ui-compare.py (section on top of the
review page). Picks: db `uiCompare` doc 'buttonsPick' {text: 'A'..'E'}, note doc 'buttons'."""
import base64, os

FONT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "src", "assets", "fonts", "ironslab.ttf")
STEP = ("polygon(4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), "
        "calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, "
        "4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px), 0 4px, 2px 4px, 2px 2px, 4px 2px)")
OCT = "polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)"
STYLES = [
    ("A", "Bevel", "A light edge on the top and left, a dark edge on the bottom and right, like a raised tile. Pressed: the edges swap, so it looks pushed in."),
    ("B", "Thick key", "A darker band along the bottom, like a keyboard key; pressed, the band goes and the word drops. NOTE: this is the 'lip under the button' you said no to earlier. Shown so you can compare."),
    ("C", "Stepped + shine", "Pixel-stepped corners and a lighter top half. Pressed: goes dark and moves down."),
    ("D", "Framed + studs", "A dark outline, a light line, a highlight under the top edge and small corner studs. Pressed: moves down and darkens."),
    ("E", "Cut corners", "Cut corners (like the new camp buttons) with a highlight on top and a shade below. Pressed: moves down and darkens."),
]

def css():
    font = base64.b64encode(open(FONT, "rb").read()).decode()
    return """
  @font-face { font-family: 'Ironslab'; src: url(data:font/ttf;base64,%s) format('truetype'); }
  .samples { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
  .smp { background: #0e0d1a; border: 2px solid #2a3050; padding: 12px; }
  .smp.sel { border-color: #e8b84e; }
  .smp h4 { margin: 0 0 2px; font-size: 15px; } .smp p.d { margin: 0 0 10px; font-size: 12.5px; color: #9aa3c0; min-height: 70px; }
  .stage { background: #1a1a24; padding: 14px 12px; font-family: 'Ironslab', monospace; -webkit-font-smoothing: none; font-smooth: never; display: grid; gap: 12px; }
  .bx { position: relative; isolation: isolate; background: var(--edge); clip-path: var(--clip, none); }
  .bx::before { content: ''; position: absolute; inset: 2px; z-index: -1; background: var(--face); box-shadow: var(--bevel, none); clip-path: var(--clip2, var(--clip, none)); }
  .win { padding: 2px; color: #f4e6c4; --face: #141a2e; }
  .win .strip { background: #1b2240; font-size: 20px; text-align: center; padding: 7px 0 5px; margin: var(--stripm, 0); border-bottom: 2px solid #2a3050; }
  .win .body { font-size: 20px; color: #cfd3e6; padding: 9px 12px 10px; }
  .btn { display: block; width: 100%%; height: 46px; border: 0; padding: 0; font: 20px 'Ironslab', monospace; color: #f4e6c4; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
         --face: #24305a; --hi: #3d4f8a; --lo: #161d38; --line: #5a658f; --down: #1a2244; }
  .btn .l { display: block; position: relative; top: var(--ly, 0px); }
  .btn.pick { color: #e8b84e; --line: #e8b84e; }
  .btn.main { color: #ffe9c8; --face: #a32e2e; --hi: #cf5560; --lo: #6e1c22; --line: #d2606a; --down: #7d2227; height: 54px; font-size: 24px; }
  .btn:active::before { background: var(--down); box-shadow: var(--bevel-down, none); }
  .btn:active .l { filter: brightness(0.72); }
  .btn:active { transform: translateY(var(--shift, 0px)); } .btn:active .l { top: var(--ly-down, var(--ly, 0px)); }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  /* A bevel */
  .vA .bx { --edge: #0b0f20; --bevel: inset 2px 2px 0 var(--hi, #2a3458), inset -2px -2px 0 var(--lo, #0e1324); }
  .vA .btn { --bevel-down: inset 2px 2px 0 var(--lo), inset -2px -2px 0 var(--hi); --ly-down: 1px; }
  .vA .btn.pick { --edge: #e8b84e; } .vA .win { --stripm: 2px 2px 0; }
  /* B thick key */
  .vB .bx { --edge: var(--line, #46507a); }
  .vB .btn { --bevel: inset 0 -5px 0 var(--lo); --ly: -2px; --ly-down: 1px; --down: var(--face); }
  /* C stepped + shine */
  .vC .bx { --edge: var(--line, #46507a); --clip: %s; }
  .vC .btn::before { background: linear-gradient(var(--hi) 0 2px, color-mix(in srgb, var(--face) 86%%, #fff) 2px 50%%, var(--face) 50%%); }
  .vC .btn:active::before { background: var(--down); } .vC .btn { --shift: 2px; }
  /* D framed + studs */
  .vD .bx { --edge: #0b0f20; --bevel: inset 0 0 0 2px var(--line, #46507a), inset 0 4px 0 0 var(--hi, #1f2848); }
  .vD .bx::after { content: ''; position: absolute; inset: 2px; z-index: -1; --s: var(--stud, #9aa3c0);
    background: linear-gradient(var(--s), var(--s)) 0 0 / 4px 4px no-repeat, linear-gradient(var(--s), var(--s)) 100%% 0 / 4px 4px no-repeat,
                linear-gradient(var(--s), var(--s)) 0 100%% / 4px 4px no-repeat, linear-gradient(var(--s), var(--s)) 100%% 100%% / 4px 4px no-repeat; }
  .vD .btn { --shift: 2px; --bevel-down: inset 0 0 0 2px var(--line); } .vD .btn.pick { --stud: #ffe08a; } .vD .btn.main { --stud: #ffd0c8; }
  .vD .win { padding: 4px; }
  /* E cut corners */
  .vE .bx { --edge: var(--line, #46507a); --clip: %s; --bevel: inset 0 3px 0 var(--hi, #1f2848), inset 0 -3px 0 var(--lo, #0e1324); }
  .vE .btn { --shift: 2px; --bevel-down: inset 0 3px 0 var(--lo); }
  .pk { margin-top: 10px; width: 100%%; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; cursor: pointer; }
  .smp.sel .pk { border-color: #e8b84e; color: #e8b84e; }
""" % (font, STEP, OCT)

def html():
    out = ['<h2 id="styles">Border and button styles: press them</h2>',
           '<p class="lead">Five ways to make buttons and boxes feel less flat. These are real buttons: press and hold each one to feel it. Pick one (or tell me a mix in the note).</p>',
           '<div class="samples">']
    for k, name, desc in STYLES:
        out.append(f'''<div class="smp v{k}" data-style="{k}"><h4>{k}. {name}</h4><p class="d">{desc}</p>
<div class="stage">
  <div class="bx win"><div class="strip">REWARD</div><div class="body">Floor 3</div></div>
  <button class="bx btn pick" type="button"><span class="l">RESUME</span></button>
  <button class="bx btn" type="button"><span class="l">SETTINGS</span></button>
  <div class="row2"><button class="bx btn pick" type="button"><span class="l">SOUND</span></button><button class="bx btn" type="button"><span class="l">GAME</span></button></div>
  <button class="bx btn main" type="button"><span class="l">EXPEDITION</span></button>
</div>
<button class="pk" type="button" data-pick="{k}" aria-pressed="false">PICK {k}</button></div>''')
    out.append('</div><textarea data-id="buttons" aria-label="Your note on the button styles" placeholder="Your note on the styles (a mix is fine: e.g. A for buttons, D for boxes)…"></textarea><p class="saved" data-for="buttons"></p>')
    return "\n".join(out)

JS = """
function renderPick() { const p = (notes.buttonsPick || {}).text || ''; for (const s of document.querySelectorAll('.smp')) { const on = s.dataset.style === p, b = s.querySelector('.pk'); s.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); b.textContent = (on ? 'PICKED ' : 'PICK ') + s.dataset.style; } }
for (const b of document.querySelectorAll('.pk')) b.addEventListener('click', () => { const cur = (notes.buttonsPick || {}).text || ''; save('buttonsPick', cur === b.dataset.pick ? '' : b.dataset.pick).then(renderPick); notes.buttonsPick = { text: cur === b.dataset.pick ? '' : b.dataset.pick }; renderPick(); });
"""
