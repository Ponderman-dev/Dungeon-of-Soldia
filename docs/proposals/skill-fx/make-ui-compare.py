#!/usr/bin/env python3
"""UI OLD vs NEW (session 70): every screen of the game, the old look next to the new one.
Usage: make-ui-compare.py <shots dir> <out.html>   (shots dir holds old/NN-name.png and new/NN-name.png, 390x844,
taken with Playwright from `main` and from the UI upgrade branch). No picks, no db: the user reviews and tells us."""
import base64, os, sys

SHOTS, OUT = sys.argv[1], sys.argv[2]
GROUPS = [
    ("Camp and squad", [("01-camp", "Camp"), ("02-squad", "Squad"), ("03-squad-hero", "Squad: a hero's card")]),
    ("Fight", [("04-fight", "Fight"), ("05-pause", "Pause"), ("06-give-up", "Give up?"), ("07-defeat", "Defeat")]),
    ("Reward", [("08-reward", "Choose a reward"), ("09-reward-picked", "Who gets it?"), ("10-who-gets-it", "Who gets it? A hero chosen")]),
    ("Heroes and Settings", [("11-heroes", "Heroes"), ("12-hero-page", "A hero's page"), ("13-settings-sound", "Settings: sound"),
                             ("14-settings-game", "Settings: game"), ("15-settings-more", "Settings: more")]),
    ("Glossary, Leaders, Shop, Profile (not restyled yet: colours and back box only)", [
        ("16-glossary", "Glossary"), ("17-glossary-basics", "Glossary: basics"), ("18-glossary-items", "Glossary: items"),
        ("19-leaders", "Leaders"), ("20-shop-deals", "Shop: deals"), ("21-shop-looks", "Shop: looks"), ("22-shop-gems", "Shop: gems"),
        ("23-profile", "Profile"), ("24-profile-hero", "Profile: hero"), ("25-profile-banner", "Profile: banner")]),
]
uri = lambda side, name: "data:image/png;base64," + base64.b64encode(open(os.path.join(SHOTS, side, name + ".png"), "rb").read()).decode()
html = ["""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Soldia UI: old vs new</title>
<meta name="claude:search" content="A side by side review of the Dungeon of Soldia interface: each screen of the game shown twice, the old look on the left and the new navy look on the right. Scroll through camp, squad, fight, reward and the menu pages to compare them. Also called the UI old vs new comparison.">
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
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: 12px; letter-spacing: .08em; color: #9aa3c0; margin-bottom: 4px; }
  figure.new figcaption { color: #f4e6c4; }
  img { display: block; width: 100%; height: auto; image-rendering: pixelated; border: 2px solid #2a3050; box-sizing: border-box; }
</style></head><body><main>
<h1>Soldia UI: old vs new</h1>
<p class="lead">Every screen twice: the old look on the left, the new look on the right.</p>
<nav>"""]
html += [f'<a href="#g{i}">{t.split(" (")[0]}</a>' for i, (t, _) in enumerate(GROUPS)]
html.append("</nav>")
for i, (title, shots) in enumerate(GROUPS):
    html.append(f'<h2 id="g{i}">{title}</h2>')
    for name, label in shots:
        html.append(f'<h3>{label}</h3><div class="pair"><figure><figcaption>OLD</figcaption><img alt="{label}, old look" src="{uri("old", name)}"></figure>'
                    f'<figure class="new"><figcaption>NEW</figcaption><img alt="{label}, new look" src="{uri("new", name)}"></figure></div>')
html.append("</main></body></html>")
open(OUT, "w").write("\n".join(html))
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
