#!/usr/bin/env python3
"""UI OLD vs BUILT vs UNIFORM (session 70): every screen of the game three times, with a note box under each.
Usage: make-ui-compare.py <shots dir> <out.html>   (shots dir holds old/, new/ and uni/ NN-name.png, 390x844, taken
with Playwright: old = `main`, new = the UI upgrade branch, uni = `main` + only the branch's config.js and uiKit.js,
i.e. the old layouts in the new colours and flat buttons). Notes: db collection `uiCompare`, one doc per screen
(id = the shot name) {text}, plus 'general' {text}."""
import base64, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ui_button_samples as samples

SHOTS, OUT = sys.argv[1], sys.argv[2]
GROUPS = [
    ("Camp and squad", [("01-camp", "Camp"), ("02-squad", "Squad"), ("03-squad-hero", "Squad: a hero's card")]),
    ("Fight", [("04-fight", "Fight"), ("05-pause", "Pause"), ("06-give-up", "Give up?"), ("07-defeat", "Defeat")]),
    ("Reward", [("08-reward", "Choose a reward"), ("09-reward-picked", "Who gets it?"), ("10-who-gets-it", "Who gets it? A hero chosen")]),
    ("Heroes and Settings", [("11-heroes", "Heroes"), ("12-hero-page", "A hero's page"), ("13-settings-sound", "Settings: sound"),
                             ("14-settings-game", "Settings: game"), ("15-settings-more", "Settings: more")]),
    ("Glossary, Leaders, Shop, Profile", [
        ("16-glossary", "Glossary"), ("17-glossary-basics", "Glossary: basics"), ("18-glossary-items", "Glossary: items"),
        ("19-leaders", "Leaders"), ("20-shop-deals", "Shop: deals"), ("21-shop-looks", "Shop: looks"), ("22-shop-gems", "Shop: gems"),
        ("23-profile", "Profile"), ("24-profile-hero", "Profile: hero"), ("25-profile-banner", "Profile: banner")]),
]
uri = lambda side, name: "data:image/png;base64," + base64.b64encode(open(os.path.join(SHOTS, side, name + ".png"), "rb").read()).decode()
html = ["""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia UI: old vs built vs uniform</title>
<meta name="claude:search" content="A side by side review of the Dungeon of Soldia interface: each screen of the game shown three times, the old look, the look built so far and a proposed uniform look. Scroll through camp, squad, fight, reward and the menu pages, and type a note under each one. Also called the UI comparison.">
<style>
  :root { color-scheme: dark; }
  body { margin: 0; background: #0e0d1a; color: #f4e6c4; font: 15px/1.4 system-ui, sans-serif; }
  main { max-width: 860px; margin: 0 auto; padding: 16px 12px 60px; }
  h1 { font-size: 22px; margin: 8px 0 4px; }
  p.lead { color: #9aa3c0; margin: 0 0 12px; }
  nav { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
  nav a { color: #f4e6c4; text-decoration: none; border: 2px solid #46507a; background: #141a2e; padding: 6px 10px; font-size: 13px; }
  h2 { font-size: 17px; margin: 34px 0 4px; padding-top: 10px; border-top: 2px solid #2a3050; color: #e8b84e; }
  h3 { font-size: 15px; margin: 22px 0 8px; }
  .pair { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; min-height: 64px; background: #141a2e; color: #f4e6c4; border: 2px solid #46507a; padding: 8px; font: inherit; resize: vertical; }
  textarea:focus { outline: none; border-color: #e8b84e; }
  .saved { font-size: 12px; color: #9aa3c0; min-height: 17px; margin: 3px 0 0; } .saved.ok { color: #5fe36a; } .saved.bad { color: #f25a4a; }
  .status { font-size: 13px; color: #9aa3c0; } .status.bad { color: #f25a4a; }
  ul.lead { color: #cfd3e6; margin: 0 0 12px; padding-left: 20px; } ul.lead b { color: #f4e6c4; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: 12px; letter-spacing: .08em; color: #9aa3c0; margin-bottom: 4px; }
  figure.new figcaption { color: #f4e6c4; }
  img { display: block; width: 100%; height: auto; image-rendering: pixelated; border: 2px solid #2a3050; box-sizing: border-box; }
STYLES_CSS</style></head><body><main>
<h1>Soldia UI: old, built, uniform</h1>
<p class="lead">Top: border and button styles to pick. Below: every screen three times, with a note box under each.</p>
<ul class="lead">
<li><b>OLD</b>: the game before the UI upgrade.</li>
<li><b>BUILT</b>: what is in the new UI build now (some screens changed a lot, some barely).</li>
<li><b>UNIFORM</b> (the proposal): every screen keeps its old layout. Only the skin changes, the same way everywhere: navy boxes, grey-blue lines, flat buttons, no salmon or maroon.</li>
</ul>
<p class="status" id="status" aria-live="polite">Connecting…</p>
SAMPLES_HTML
<h2>Every screen: old, built, uniform</h2>
<h3>Overall note</h3><textarea data-id="general" placeholder="What you think overall…"></textarea><p class="saved" data-for="general"></p>
<nav>"""]
html += [f'<a href="#g{i}">{t.split(" (")[0]}</a>' for i, (t, _) in enumerate(GROUPS)]
html.append("</nav>")
for i, (title, shots) in enumerate(GROUPS):
    html.append(f'<h2 id="g{i}">{title}</h2>')
    for name, label in shots:
        figs = "".join(f'<figure class="{c}"><figcaption>{cap}</figcaption><img alt="{label}, {cap.lower()} look" src="{uri(side, name)}"></figure>'
                       for side, cap, c in (("old", "OLD", ""), ("new", "BUILT", ""), ("uni", "UNIFORM", "new")))
        html.append(f'<h3>{label}</h3><div class="pair">{figs}</div>'
                    f'<textarea data-id="{name}" aria-label="Your note on {label}" placeholder="Your note on {label}…"></textarea><p class="saved" data-for="{name}"></p>')
html.append("""<script>
const notes = {}; let db = null; const KEY = 'soldia-ui-compare';
function local(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || 'null'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return null; } }
const boxes = [...document.querySelectorAll('textarea[data-id]')];
const savedEl = (id) => document.querySelector('.saved[data-for="' + id + '"]') || document.querySelector('.saved[data-for="buttons"]');
function render() { if (window.renderPick) renderPick(); for (const ta of boxes) if (document.activeElement !== ta) ta.value = (notes[ta.dataset.id] || {}).text || ''; }
async function save(id, text) {
  notes[id] = { text }; local(notes); const el = savedEl(id);
  if (!db) { el.textContent = 'Kept in this browser only (not saved online)'; el.className = 'saved bad'; return; }
  try {
    const ref = db.collection('uiCompare').doc(id);
    if (!text.trim()) await ref.delete(); else await ref.set({ text, updatedAt: new Date().toISOString() });
    el.textContent = 'Saved'; el.className = 'saved ok';
  } catch (e) { el.textContent = 'Could not save: ' + (e && e.message ? e.message : 'try again'); el.className = 'saved bad'; }
}
for (const ta of boxes) {
  let t = null; const id = ta.dataset.id;
  ta.addEventListener('input', () => { const el = savedEl(id); el.textContent = 'Typing…'; el.className = 'saved'; clearTimeout(t); t = setTimeout(() => { t = null; save(id, ta.value); }, 900); });
  ta.addEventListener('blur', () => { if (t) { clearTimeout(t); t = null; save(id, ta.value); } });
}
BUTTONS_JS
Object.assign(notes, local() || {}); render();
(async () => {
  const st = document.getElementById('status');
  try { db = window.claude ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { st.textContent = 'Your notes stay in this browser (sign in to claude.ai to save them)'; st.classList.add('bad'); return; }
  st.textContent = 'Your notes save automatically';
  db.collection('uiCompare').onSnapshot((snap) => { for (const d of snap.docs) { const v = d.data() || {}; notes[d.id] = { text: v.text || '' }; } local(notes); render(); });
})();
</script>""")
html.append("</main></body></html>")
open(OUT, "w").write("\n".join(html).replace("STYLES_CSS", samples.css()).replace("SAMPLES_HTML", samples.html()).replace("BUTTONS_JS", samples.JS))
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
