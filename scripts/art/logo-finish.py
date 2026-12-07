# The logo's pixel-art FINISH. v2 (2026-12-07, user: "simplify the shining gradient"): each letter face is just
# two flat tones (light top half, mid bottom half) with a 1 px bright line on top edges and a 1 px shade on bottom
# edges, a 3D side pushed down, one coloured dark outline, optional glints. Pixel Art Studio rules kept
# (hue-shifted ramps, one outline style, no orphan pixels, small colour budget). Shapes come from logo-design.py.
# STYLES = the colour variations (also shown on the review page, docs/proposals/skill-fx/make-logo-review.py).
# Usage:
#   python3 scripts/art/logo-design.py rows.json preview.png shapes.npz
#   python3 scripts/art/logo-finish.py shapes.npz out_dir [style id, default A]  -> out_dir/logo_1x.png + logo_rows.json
#   then paste logo_rows.json "rows" into src/data/logo.json ("map" + "ink" go in title.json logo.colors).
import sys, json
from collections import deque
import numpy as np
from PIL import Image

# Each ramp: [darkest (bottom edge of the 3D side), side face, bottom-edge shade, mid, light, top-edge highlight]
# (hue-shifted: shadows cooler/redder, highlights warmer). 'big' = SOLDIA, 'small' = DUNGEON + OF.
GOLD = ["#5e1e26", "#8a3420", "#b85a1c", "#f0a22a", "#ffd24e", "#fff4c8"]
SILV = ["#1e1836", "#3a3064", "#6a5f9a", "#b4acd8", "#e4e0f4", "#ffffff"]
STYLES = [
    ('A', 'Gold and silver', 'Today\'s colours with the simple two-tone shine: gold SOLDIA, silver DUNGEON.',
     {'big': GOLD, 'small': SILV, 'glints': True}),
    ('A+', 'Gold and silver + banner', 'A with DUNGEON on a red cloth banner (logo ideas round, user picked I): in the game.',
     {'big': GOLD, 'small': SILV, 'glints': True, 'banner': True}),
    ('B', 'All gold', 'Everything gold, DUNGEON a paler gold so it still reads as the smaller line.',
     {'big': GOLD, 'small': ["#4e1a22", "#7c2e1e", "#a8601e", "#e8b44a", "#fbe08a", "#fff8dc"], 'glints': True}),
    ('C', 'Knight steel', 'Cool blue steel letters, gold DUNGEON on top. Calm and heroic, like polished armour.',
     {'big': ["#141a36", "#28325a", "#4a5a8a", "#8c9cc4", "#d0daf0", "#ffffff"], 'small': GOLD, 'glints': True}),
    ('D', 'Bloodstone', 'Deep crimson letters with pale bone DUNGEON: dark and dangerous.',
     {'big': ["#24060e", "#4a0c18", "#7a1426", "#c42a3a", "#f0605a", "#ffc8b4"],
      'small': ["#33261a", "#5a4430", "#8a6e4c", "#d8c6a2", "#f4ead2", "#ffffff"]}),
    ('E', 'Frost', 'Ice blue to white, a deep navy side. Cold and clean.',
     {'big': ["#0e1840", "#1c2e6a", "#2c5ab0", "#58b4f0", "#bcecff", "#ffffff"],
      'small': ["#16224a", "#2a3e70", "#5a7cb0", "#c4e2f6", "#eef8ff", "#ffffff"], 'glints': True}),
    ('F', 'Emerald', 'Green gem letters with gold DUNGEON: treasure-like, matches the forest.',
     {'big': ["#08220e", "#123e1c", "#1e6e34", "#3cb44a", "#8ae86a", "#eaffc8"], 'small': GOLD, 'glints': True}),
    ('G', 'Arcane', 'Violet magic letters with cyan DUNGEON. Mystic and bright.',
     {'big': ["#160632", "#2c0e5a", "#5a22a8", "#9a4ee8", "#d496ff", "#fae8ff"],
      'small': ["#0e2840", "#1e4a6e", "#2a7aa8", "#6ad6f4", "#c4f6ff", "#ffffff"]}),
    ('H', 'Bronze', 'Warm copper-bronze letters with silver DUNGEON: older, earthier metal.',
     {'big': ["#2a120e", "#4e2216", "#7c3c22", "#c06a36", "#e8a066", "#ffe0bc"], 'small': SILV}),
    ('I', 'Ivory and gold', 'Pale ivory-stone letters with a gold DUNGEON: soft, bright and classy.',
     {'big': ["#2a1e2a", "#4e3c48", "#8c7a7e", "#d8cbbc", "#f6eedc", "#ffffff"], 'small': GOLD, 'glints': True}),
    ('J', 'Flat retro', 'No shine at all: one flat colour per word with a hard bright top line, like an 8-bit game.',
     {'big': ["#5e1e26", "#a3401c", "#f0a22a", "#f0a22a", "#f0a22a", "#fff4c8"],
      'small': ["#1e1836", "#3a3064", "#e4e0f4", "#e4e0f4", "#e4e0f4", "#ffffff"]}),
]
DARK = "#1c1226"
DEPTH = 3


# the banner behind DUNGEON (red cloth, a swallowtail notch on its right end): face ramp + the darker tails ramp
BANNER = ["#24060e", "#6a1020", "#b02234", "#e04a4a", "#ff8a7a"]
BANNER_TAIL = ["#14040a", "#3e0a16", "#6a1020", "#8a1a2a", "#a02634"]


def finish(chars, kind, tmap, st, pad=3, lid=None):
    """lid (letter ids from logo-design.py: 7 = the i dot, 9-15 = DUNGEON) places the glint and the banner."""
    padx = 26 if st.get("banner") else pad
    pad = 8 if st.get("banner") else pad
    h0, w0 = chars.shape
    H, W = h0 + pad * 2 + DEPTH + 1, w0 + padx * 2

    def padded(a, fill):
        out = np.full((H, W), fill, dtype=a.dtype)
        out[pad:pad + h0, padx:padx + w0] = a
        return out

    chars, kind, tmap = padded(chars, "."), padded(kind, "."), padded(tmap, 0.0)
    lid = padded(lid, -1) if lid is not None else None
    big = np.isin(chars, list("Gabcdh"))
    small = np.isin(chars, list("Spqrut"))
    ink = chars == "k"
    body = big | small | ink

    def sh(m, dx, dy, fill=False):
        out = np.full_like(m, fill)
        ys = slice(max(dy, 0), H + min(dy, 0)); yd = slice(max(-dy, 0), H + min(-dy, 0))
        xs = slice(max(dx, 0), W + min(dx, 0)); xd = slice(max(-dx, 0), W + min(-dx, 0))
        out[ys, xs] = m[yd, xd]
        return out

    def runs(m, n=3):
        out = np.zeros_like(m)
        for y in range(H):
            x = 0
            while x < W:
                if m[y, x]:
                    e = x
                    while e < W and m[y, e]: e += 1
                    if e - x >= n: out[y, x:e] = True
                    x = e
                else:
                    x += 1
        return out

    img = np.zeros((H, W, 4), np.uint8)

    def put(mask, col):
        c = col.lstrip("#")
        img[mask, 0], img[mask, 1], img[mask, 2] = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
        img[mask, 3] = 255

    # 3D side: the body pushed straight down; lowest row darker; inside enclosed gaps = deep shadow
    side = np.zeros_like(body); sidek = np.zeros((H, W), dtype="<U1")
    mk = np.where(big, "b", np.where(small, "s", np.where(kind == "s", "s", "b")))
    for d in range(1, DEPTH + 1):
        s_, k_ = sh(body, 0, d), sh(mk, 0, d, "b")
        new = s_ & ~body & ~side
        sidek[new] = k_[new]; side |= new
    last = side & ~sh(side, 0, -1)
    outside = np.zeros_like(body); q = deque()
    for y in range(H):
        for x in range(W):
            if (y in (0, H - 1) or x in (0, W - 1)) and not body[y, x]:
                outside[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < H and 0 <= xx < W and not body[yy, xx] and not outside[yy, xx]:
                outside[yy, xx] = True; q.append((yy, xx))
    for k, R in (("b", st["big"]), ("s", st["small"])):
        put(side & (sidek == k), R[1]); put(last & (sidek == k), R[0])
    put(side & ~outside, DARK)
    put(~outside & ~body & ~side, DARK)       # tiny closed holes (a counter's bottom the side does not reach)

    # outline: 1 px coloured dark around everything + the ink seams
    allshape = body | side
    ring = np.zeros_like(allshape)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            ring |= sh(allshape, dx, dy)
    put(ring & ~allshape, DARK)
    put(ink, DARK)

    # faces: two flat tones (light top half, mid bottom half), bright top edge, shade bottom edge
    for m, R in ((big, st["big"]), (small, st["small"])):
        put(m & (tmap < 0.5), R[4]); put(m & (tmap >= 0.5), R[3])
        put(runs(m & ~sh(m, 0, 1)), R[5])
        put(runs(m & ~sh(m, 0, -1)), R[2])

    if st.get("glints"):          # two hand-placed 4-point stars: the S's top-left corner and the i dot
        def glint(x, y):
            for dx, dy, c in ((0, 0, "#ffffff"), (1, 0, st["big"][5]), (-1, 0, st["big"][5]), (0, 1, st["big"][5]),
                              (0, -1, st["big"][5]), (2, 0, st["big"][5]), (-2, 0, st["big"][5]), (0, 2, st["big"][5]), (0, -2, st["big"][5])):
                m = np.zeros_like(body); m[y + dy, x + dx] = True; put(m, c)
        ys, xs = np.nonzero(big)
        ty, tx = min(zip(ys, xs), key=lambda p: p[0] + p[1])
        glint(tx + 3, ty + 2)
        if lid is not None and (lid == 7).any():
            dys, dxs = np.nonzero((lid == 7) & big); dy0, dx0 = dys.min(), dxs.min()
        else:
            gx = W * 0.75                 # the i dot: the topmost gold px near 75% across
            dy0, dx0 = min((y, x) for y, x in zip(ys, xs) if abs(x - gx) < 7)
        glint(dx0 + 2, dy0 + 2)

    if st.get("banner"):              # drawn on its own layer, the letters go on top
        YY, XX = np.mgrid[0:H, 0:W]; PX, PY = XX + 0.5, YY + 0.5
        def poly(pts):
            m = np.zeros((H, W), bool)
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
                cond = ((y1 <= PY) & (PY < y2)) | ((y2 <= PY) & (PY < y1))
                m ^= cond & (PX < x1 + (PY - y1) * (x2 - x1) / ((y2 - y1) or 1e-9))
            return m
        rect = lambda x0, y0, x1, y1: (XX >= x0) & (XX <= x1) & (YY >= y0) & (YY <= y1)
        letters = img.copy()
        img[:] = 0
        def obj(m, R):
            r = np.zeros_like(m)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1): r |= sh(m, dx, dy)
            put(r & ~m, DARK); put(m, R[2]); put(m & ~sh(m, 1, 0), R[3]); put(m & ~sh(m, -1, 0), R[1])
            put(m & ~sh(m, 0, -1), R[1]); put(m & ~sh(m, 0, 1), R[4])
        dys, dxs = np.nonzero(np.isin(lid, list(range(9, 16))) & small)
        dx0, dy0, dx1, dy1 = dxs.min(), dys.min(), dxs.max(), dys.max()
        # no hanging tails (user: they made it lopsided): the band runs the whole logo width, from the S's left edge
        # to just past the a, a swallowtail notch at both ends (the S sits in front of its left part)
        bx0 = np.nonzero(((lid == 0) & big).any(0))[0].min() - 2
        bx1 = dx1 + 6
        cy = (dy0 + dy1) / 2 + 0.5
        band = rect(bx0, dy0 - 5, bx1, dy1 + 4) & ~poly([(bx1 + 1, dy0 - 5), (bx1 + 1, dy1 + 5), (bx1 - 3.5, cy)]) \
            & ~poly([(bx0, dy0 - 5), (bx0, dy1 + 5), (bx0 + 4.5, cy)])
        BR = st.get("banner_ramp", BANNER)
        obj(band, BR)
        put(band & ((YY == dy0 - 3) | (YY == dy1 + 2)) & (XX % 2 == 0), BR[1])     # stitching
        m = letters[:, :, 3] > 0
        img[m] = letters[m]
    return img, ink


def rows_for_game(img, ink):
    """One letter per colour (k = the dark ink); the outer outline is left to titleArt.logoLayer (same colour)."""
    H, W = img.shape[:2]
    hexat = lambda y, x: "#%02x%02x%02x" % tuple(img[y, x, :3])
    cols = {}
    for y in range(H):
        for x in range(W):
            if img[y, x, 3]: cols.setdefault(hexat(y, x), None)
    letters = iter("ABCDEFGHIJMNOPQRSTUVWXYZ")
    cmap = {c: ("k" if c == DARK else next(letters)) for c in cols}
    filled = img[:, :, 3] > 0
    nf = ~filled
    outer = nf.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            outer |= np.roll(np.roll(nf, dy, 0), dx, 1)
    rows = []
    for y in range(H):
        rows.append("".join("." if not filled[y, x] or (outer[y, x] and hexat(y, x) == DARK and not ink[y, x])
                            else cmap[hexat(y, x)] for x in range(W)))
    ys = [i for i, r in enumerate(rows) if r.strip(".")]
    xs = [i for i in range(W) if any(r[i] != "." for r in rows)]
    rows = [r[xs[0]:xs[-1] + 1] for r in rows[ys[0]:ys[-1] + 1]]
    return {"rows": rows, "ink": DARK, "map": {v: "0x" + k[1:] for k, v in cmap.items() if v != "k"}}


if __name__ == "__main__":
    out = sys.argv[2].rstrip("/") + "/"
    pick = sys.argv[3] if len(sys.argv) > 3 else "A"
    z = np.load(sys.argv[1])
    st = next(s for p, _, _, s in STYLES if p == pick)
    img, ink = finish(z["chars"], z["kind"], z["t"], st, lid=z["lid"] if "lid" in z else None)
    Image.fromarray(img, "RGBA").save(out + "logo_1x.png")
    res = rows_for_game(img, ink)
    json.dump(res, open(out + "logo_rows.json", "w"))
    print(len(res["rows"][0]), "x", len(res["rows"]), "colours", len(res["map"]) + 1)
