# LOGO STYLE REVIEW, round 2 (2026-12-07): the smaller logo with the simple two-tone shine, in the colour versions
# of scripts/art/logo-finish.py STYLES, each over the real title screen. Published over the Skill Effects page
# (CLAUDE.md: reuse it). Pick + notes in the page's db, collection `logo2` (doc 'style': {pick, text}; 'general': {text}).
# Usage:
#   python3 scripts/art/logo-design.py rows.json preview.png shapes.npz
#   (title screenshot with the logo hidden: title.json logo.y = -999, dev server, 390x844) -> bg.png
#   python3 docs/proposals/skill-fx/make-logo-review.py shapes.npz bg.png out.html [tiles dir]
import sys, os, io, base64, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('finish', os.path.join(HERE, '../../../scripts/art/logo-finish.py'))
F = importlib.util.module_from_spec(spec); spec.loader.exec_module(F)
SH, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TILES = sys.argv[4] if len(sys.argv) > 4 else None
z = np.load(SH)
bg = Image.open(BG).convert('RGB')
CY, CROP = 440, (0, 350, 390, 530)        # logo middle on screen (title.json logo.y) and the crop shown


def tile(st):
    img, _ = F.finish(z['chars'], z['kind'], z['t'], st)
    lg = Image.fromarray(img, 'RGBA')
    lg = lg.resize((lg.width * 2, lg.height * 2), Image.NEAREST)
    im = bg.copy()
    im.paste(lg, (195 - lg.width // 2, CY - lg.height // 2), lg)
    return im.crop(CROP)


def data_url(im):
    im = im.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


opts = ''
for pick, name, desc, st in F.STYLES:
    im = tile(st)
    if TILES:
        im.save(os.path.join(TILES, f"{pick}.png"))
    opts += f'''<div class="opt" data-group="style" data-id="{pick}"><div class="ttl"><span class="ltr">{pick}</span><span class="nm">{name}</span></div>
<p>{desc}</p><div class="shots"><img src="{data_url(im)}" alt="Logo style {pick}: {name}" width="390"></div><button class="btn pk" type="button" aria-pressed="false">PICK {pick}</button></div>'''
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = open(os.path.join(HERE, 'logo-review.html')).read()
html = html.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('<!--STYLES-->', opts)
open(OUT, 'w').write(html)
print(len(html) // 1024, 'KB')
