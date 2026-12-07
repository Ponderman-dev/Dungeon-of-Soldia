# LOGO STYLE REVIEW (2026-12-07): the title logo's letter shapes (scripts/art/logo-design.py) restyled 12 ways
# (today + 11: colours, texture, pixel-art style), each over the real title screen. Published over the Skill Effects
# page (CLAUDE.md: reuse it). Pick + notes in the page's db, collection `logo` (doc 'style': {pick, text};
# 'general': {text}).
# Usage:
#   python3 scripts/art/logo-design.py rows.json preview.png shapes.npz
#   (title screenshot with the logo hidden: title.json logo.y = -999, dev server, 390x844) -> bg.png
#   python3 docs/proposals/skill-fx/make-logo-review.py shapes.npz bg.png out.html [tiles dir]
import sys, os, io, base64
import numpy as np
from PIL import Image

SH, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TILES = sys.argv[4] if len(sys.argv) > 4 else None
z = np.load(SH)
chars, kind, tmap = z['chars'], z['kind'], z['t']
PAD = 8
h0, w0 = chars.shape
H, W = h0 + PAD * 2, w0 + PAD * 2


def padded(a, fill):
    out = np.full((H, W), fill, dtype=a.dtype)
    out[PAD:PAD + h0, PAD:PAD + w0] = a
    return out


chars, kind, tmap = padded(chars, '.'), padded(kind, '.'), padded(tmap, 0.0)
YY, XX = np.mgrid[0:H, 0:W]
GOLDC, SILVC = set('Gabcdh'), set('Spqrut')
letter = np.isin(chars, list(GOLDC | SILVC))
ink = chars == 'k'
metal = np.where(np.isin(chars, list(GOLDC)), 'g', np.where(np.isin(chars, list(SILVC)), 's', '.'))
hi = np.isin(chars, ['G', 'S'])
lo = np.isin(chars, ['h', 't'])
body = letter | ink                      # the letters with their ink lines (the side is re-made per style)
rng = np.random.default_rng(7)
noise = rng.random((H, W))


def hexrgb(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.uint8)


def sh(m, dx, dy, fill=False):
    out = np.full_like(m, fill)
    ys = slice(max(dy, 0), H + min(dy, 0)); yd = slice(max(-dy, 0), H + min(-dy, 0))
    xs = slice(max(dx, 0), W + min(dx, 0)); xd = slice(max(-dx, 0), W + min(-dx, 0))
    out[ys, xs] = m[yd, xd]
    return out


def grow(m, r=1, diag=True):
    out = m.copy()
    for _ in range(r):
        g = out.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if diag or dx == 0 or dy == 0:
                    g |= sh(out, dx, dy)
        out = g
    return out


BAYER = np.array([[0, 2], [3, 1]]) / 4.0


def render(st):
    img = np.zeros((H, W, 4), np.uint8)
    def put(mask, col, a=255):
        img[mask, :3] = hexrgb(col); img[mask, 3] = a
    # glow (under everything)
    if st.get('glow'):
        col, r = st['glow']
        g1, g2 = grow(body, r), grow(body, max(1, r // 2))
        put(g1 & ~body, col, 70); put(g2 & ~body, col, 140)
    # hard drop shadow (retro)
    if st.get('shadow'):
        col, dx, dy = st['shadow']
        sd = np.zeros_like(body)
        for k in range(1, max(abs(dx), abs(dy)) + 1):
            sd |= sh(grow(body, 1), round(dx * k / max(abs(dx), abs(dy))), round(dy * k / max(abs(dx), abs(dy))))
        put(sd, col)
    # 3D side
    side = np.zeros_like(body); sidek = np.full((H, W), '.', dtype='<U1'); last = np.zeros_like(body)
    if st.get('side'):
        dx, dy, n = st['side']['dir']
        shape = body.copy()
        for d in range(1, n + 1):
            s_ = sh(shape, dx * d, dy * d)
            sk = sh(metal if True else None, dx * d, dy * d, '.')
            new = s_ & ~body & ~side
            sidek[new] = np.where(sk[new] == '.', 'g', sk[new])
            side |= new
        last = side & ~sh(side, -dx, -dy)
        for k in ('g', 's'):
            mid, low = st['side'][k]
            put(side & (sidek == k), mid); put(last & (sidek == k), low)
    # outer outline(s)
    allshape = body | side
    o1 = grow(allshape, 1) & ~allshape
    put(o1, st.get('outline', '#160c12'))
    if st.get('outline2'):
        put(grow(allshape, 2) & ~grow(allshape, 1), st['outline2'])
    put(ink, st.get('ink', st.get('outline', '#160c12')))
    # faces
    for k in ('g', 's'):
        p = st[k]
        m = letter & (metal == k)
        bands = p['bands']; n = len(bands)
        t = tmap.copy()
        if p.get('tex') == 'speckle':
            t = t + (noise - 0.5) * p.get('amt', 0.5)
        if p.get('tex') == 'grain':
            wave = np.sin(XX * 0.35 + np.sin(YY * 0.9) * 2.0 + YY * 1.7)
            t = t + wave * p.get('amt', 0.12)
        f = np.clip(t, 0, 0.999) * n
        idx = np.floor(f).astype(int)
        if p.get('dither'):
            frac = f - idx
            idx = idx + (frac > 0.5 + (BAYER[YY % 2, XX % 2] - 0.375) * 0.9).astype(int) * (frac > 0.62)
            idx = np.clip(idx, 0, n - 1)
        if p.get('flat'):
            idx[:] = 0
        for i, c in enumerate(bands):
            put(m & (idx == i), c)
        if p.get('hi'): put(m & hi, p['hi'])
        if p.get('lo'): put(m & lo, p['lo'])
        if p.get('tex') == 'speckle':
            put(m & (noise < p.get('dark', 0.05)) & ~hi, p.get('pit', bands[-1]))
        if p.get('cracks'):
            cr = m & (((XX * 3 + YY * 5) % 23 == 0) & (noise < 0.55)) & ~hi
            put(cr, p['cracks'])
        if p.get('moss'):
            top = m & ~sh(m, 0, 1) & (noise < 0.45)
            put(top, p['moss']); put(sh(top, 0, 1) & m & (noise < 0.6), p['moss'])
        if p.get('glint'):
            gl = m & (((XX + YY) % 34) < 2) & (tmap < 0.55)
            put(gl, p['glint'])
    # drips / icicles: hang under the whole letter (below its 3D side and outline), 1 px wide with an outline
    if st.get('drips'):
        col, col2 = st['drips']
        oc = hexrgb(st.get('outline', '#160c12'))
        bottom = letter & ~sh(letter, 0, -1)
        for y, x in zip(*np.nonzero(bottom & (noise < 0.13))):
            if x in (0, W - 1): continue
            yy = y
            while yy < H and img[yy, x, 3] > 0: yy += 1
            L = 2 + int(noise[(y + 3) % H, (x + 5) % W] * 5)
            for d in range(L + 1):
                y2 = yy + d - 1
                if y2 >= H - 1: break
                img[y2, x, :3] = hexrgb(col2 if d == L else col); img[y2, x, 3] = 255
                for xx in (x - 1, x + 1):
                    if img[y2, xx, 3] == 0: img[y2, xx, :3] = oc; img[y2, xx, 3] = 255
            y2 = min(H - 1, yy + L)
            img[y2, x, :3] = oc; img[y2, x, 3] = 255
    # sparkles
    if st.get('sparkle'):
        col = st['sparkle']
        pts = [(x, y) for y, x in zip(*np.nonzero(letter & hi & (noise < 0.035)))]
        for x, y in pts[:14]:
            for ddx, ddy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + ddx < W and 0 <= y + ddy < H:
                    img[y + ddy, x + ddx, :3] = hexrgb(col); img[y + ddy, x + ddx, 3] = 255
    return Image.fromarray(img, 'RGBA')


GS = lambda mid, low: {'g': mid, 's': low}
SIDE = lambda gm, gl, sm, sl, d=(0, 1, 4): {'dir': d, 'g': (gm, gl), 's': (sm, sl)}
STYLES = [
    ('A', 'Today: gold metal', 'What is in the game now: gold bands, silver DUNGEON, a bronze 3D side.',
     {'g': {'bands': ['#fff09e', '#ffd648', '#f6ac28', '#de801e'], 'hi': '#fffcde', 'lo': '#964a14'},
      's': {'bands': ['#f0eefa', '#cecae4', '#a8a0c8', '#847aaa'], 'hi': '#ffffff', 'lo': '#544a76'},
      'side': SIDE('#803a16', '#522212', '#463a64', '#2c2242')}),
    ('B', 'Royal treasure (16-bit)', 'Richer gold with soft dithered steps between the colours, a light diagonal shine and little star sparkles. The classic SNES title look.',
     {'g': {'bands': ['#fff6c0', '#ffe070', '#ffc13a', '#f09a26', '#c8661a'], 'hi': '#ffffff', 'lo': '#8a3a12', 'dither': True, 'glint': '#fffbe6'},
      's': {'bands': ['#ffffff', '#dcd8f0', '#b4acd6', '#8a80b8'], 'hi': '#ffffff', 'lo': '#544a76', 'dither': True},
      'side': SIDE('#9a4a18', '#5e2610', '#4a3e6e', '#2c2242', (0, 1, 5)), 'sparkle': '#ffffff'}),
    ('C', 'Knight steel', 'Cold blue-silver letters with a gold DUNGEON: calm, heroic, like polished armour.',
     {'g': {'bands': ['#f4f8ff', '#cad6ea', '#9aaac8', '#6e7ea4'], 'hi': '#ffffff', 'lo': '#3c4668'},
      's': {'bands': ['#fff09e', '#ffd648', '#f6ac28', '#de801e'], 'hi': '#fffcde', 'lo': '#964a14'},
      'side': SIDE('#2e3654', '#1a1f36', '#803a16', '#522212')}),
    ('D', 'Bloodstone', 'Deep crimson letters with pale bone DUNGEON. Dark and dangerous, fits a dungeon.',
     {'g': {'bands': ['#ff8a8a', '#e8404a', '#b81e34', '#861428'], 'hi': '#ffd0c8', 'lo': '#4e0a18'},
      's': {'bands': ['#fbf3e2', '#e6d8bc', '#c8b48e', '#a48c66'], 'hi': '#ffffff', 'lo': '#6a5236'},
      'side': SIDE('#4a0c18', '#24060e', '#5a4430', '#33261a')}),
    ('E', 'Ancient stone', 'Carved grey stone with a rough speckled texture, small cracks and moss on the top edges.',
     {'g': {'bands': ['#c8c4bc', '#a8a49c', '#8c887f', '#706c64'], 'hi': '#e8e4da', 'lo': '#4a4640', 'tex': 'speckle', 'amt': 0.35, 'dark': 0.06, 'pit': '#5a564e', 'cracks': '#3e3a34', 'moss': '#6aa040'},
      's': {'bands': ['#d8d4cc', '#b8b4ac', '#98948c'], 'hi': '#f4f0e8', 'lo': '#5a564e', 'tex': 'speckle', 'amt': 0.3, 'dark': 0.04, 'pit': '#77736b'},
      'side': SIDE('#3c3934', '#24221f', '#3c3934', '#24221f')}),
    ('F', 'Molten lava', 'Glowing hot metal: yellow-white at the top to red at the bottom, a dark rock side and an orange glow around it.',
     {'g': {'bands': ['#fffbe0', '#ffe25a', '#ff9a22', '#e8461a', '#a81e14'], 'hi': '#ffffff', 'lo': '#5e0e0a', 'dither': True},
      's': {'bands': ['#ffd9a0', '#ff9a40', '#e05a20'], 'hi': '#fff2d8', 'lo': '#6e1e10'},
      'side': SIDE('#3a1410', '#1c0a08', '#3a1410', '#1c0a08'), 'glow': ('#ff6a1a', 4)}),
    ('G', 'Frost', 'Ice: white to cyan to deep blue, icicles hanging from the bottom edges and a few sparkles.',
     {'g': {'bands': ['#ffffff', '#d4f6ff', '#8adcff', '#4aa2e8', '#2a64c0'], 'hi': '#ffffff', 'lo': '#1a3a80'},
      's': {'bands': ['#ffffff', '#e0f4ff', '#b0d8f4'], 'hi': '#ffffff', 'lo': '#4a6ea0'},
      'side': SIDE('#1c2e6a', '#0e1840', '#2a3e70', '#16224a'), 'drips': ('#bfeeff', '#ffffff'), 'sparkle': '#ffffff'}),
    ('H', 'Poison', 'Toxic green letters dripping slime, with a dark swamp side. Matches the poison effects.',
     {'g': {'bands': ['#eaffb0', '#a8f05a', '#5ccc3a', '#2e9a2e'], 'hi': '#f8ffe0', 'lo': '#145a22'},
      's': {'bands': ['#f2f6e8', '#d0dcc0', '#a8b894'], 'hi': '#ffffff', 'lo': '#5a6a4a'},
      'side': SIDE('#123e1c', '#08220e', '#36402c', '#1e2418'), 'drips': ('#7ae04a', '#c8ff7a')}),
    ('I', 'Arcane', 'Violet magic: purple to magenta letters, a glowing cyan second outline. Mystic and bright.',
     {'g': {'bands': ['#f6d8ff', '#d68aff', '#a650f0', '#7a2ed0'], 'hi': '#ffffff', 'lo': '#3e147a'},
      's': {'bands': ['#e8fcff', '#a8f0ff', '#62d4f4'], 'hi': '#ffffff', 'lo': '#2a6a9a'},
      'side': SIDE('#2c0e5a', '#160632', '#1e4a6e', '#0e2840'), 'outline2': '#5ae8ff', 'sparkle': '#e8fcff'}),
    ('J', 'Oak and iron', 'Carved wooden letters with wood grain, an iron DUNGEON: rustic, like a tavern sign.',
     {'g': {'bands': ['#e8b878', '#c88c4e', '#a86a36', '#844e26'], 'hi': '#f6d4a0', 'lo': '#4e2c14', 'tex': 'grain', 'amt': 0.16},
      's': {'bands': ['#c8ccd4', '#9ea4b0', '#787e8c'], 'hi': '#eef0f4', 'lo': '#40444e'},
      'side': SIDE('#3e2210', '#221208', '#2e3038', '#1a1c22')}),
    ('K', 'Retro 8-bit', 'Flat colours like a 1980s game: no gradient, white and yellow letters with a hard red shadow down to the right.',
     {'g': {'bands': ['#ffe040'], 'flat': True},
      's': {'bands': ['#ffffff'], 'flat': True},
      'shadow': ('#d82838', 3, 3), 'outline': '#000000'}),
    ('L', 'Obsidian and gold', 'Near-black glassy letters with thin gold edges and a faint purple glow: dark and elegant.',
     {'g': {'bands': ['#4a3e5e', '#34293f', '#241c2e', '#1a1422'], 'hi': '#ffd648', 'lo': '#c88a2a'},
      's': {'bands': ['#5a4e70', '#3e3452', '#2a2238'], 'hi': '#e8e0ff', 'lo': '#8a7aa8'},
      'side': SIDE('#0c0810', '#050307', '#0c0810', '#050307'), 'outline': '#b8862a', 'ink': '#0a0610', 'glow': ('#8a4ae0', 3)}),
]

bg = Image.open(BG).convert('RGB')
CY, CROP = 440, (0, 318, 390, 572)        # logo middle on screen (title.json logo.y) and the crop shown


def tile(st):
    lg = render(st)
    lg = lg.resize((lg.width * 2, lg.height * 2), Image.NEAREST)
    im = bg.copy()
    im.paste(lg, (195 - lg.width // 2, CY - lg.height // 2), lg)
    return im.crop(CROP)


def data_url(im):
    im = im.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


opts = ''
for pick, name, desc, st in STYLES:
    im = tile(st)
    if TILES:
        im.save(os.path.join(TILES, f"{pick}.png"))
    opts += f'''<div class="opt" data-group="style" data-id="{pick}"><div class="ttl"><span class="ltr">{pick}/span><span class="nm">{name}</span></div>
<p>{desc}</p><div class="shots"><img src="{data_url(im)}" alt="Logo style {pick}: {name}" width="390"></div><button class="btn pk" type="button" aria-pressed="false">PICK {pick}</button></div>'''
FONT = base64.b64encode(open(os.path.join(os.path.dirname(__file__), '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = open(os.path.join(os.path.dirname(__file__), 'logo-review.html')).read()
html = html.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('<!--STYLES-->', opts)
open(OUT, 'w').write(html)
print(len(html) // 1024, 'KB')
