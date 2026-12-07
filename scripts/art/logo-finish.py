# The logo's pixel-art FINISH (2026-12-07), made with the Pixel Art Studio method (github.com/Gamezxz/pixel-art-studio,
# MIT: see -> critique -> fix, its checklist): hand-picked hue-shifted ramps, the chrome "metal" recipe (bright sky,
# brightest line over a hard dark horizon, reflected light below), one dark night-purple outline, a 3D side (deep
# shadow inside enclosed gaps), two hand-placed glints. Shapes come from logo-design.py.
# Usage:
#   python3 scripts/art/logo-design.py rows.json preview.png shapes.npz
#   python3 scripts/art/logo-finish.py shapes.npz out_dir        -> out_dir/logo_1x.png + logo_rows.json
#   then paste logo_rows.json "rows" into src/data/logo.json ("map" goes in title.json logo.colors.map).
import sys, json
import numpy as np
from PIL import Image

HERE = sys.argv[2].rstrip("/") + "/"
z = np.load(sys.argv[1])
chars, kind, tmap = z["chars"], z["kind"], z["t"]
PAD = 3
h0, w0 = chars.shape
H, W = h0 + PAD * 2 + 5, w0 + PAD * 2


def padded(a, fill):
    out = np.full((H, W), fill, dtype=a.dtype)
    out[PAD:PAD + h0, PAD:PAD + w0] = a
    return out


chars, kind, tmap = padded(chars, "."), padded(kind, "."), padded(tmap, 0.0)
GOLDC, SILVC = set("Gabcdh"), set("Spqrut")
gold = np.isin(chars, list(GOLDC))
silv = np.isin(chars, list(SILVC))
ink = chars == "k"
letter = gold | silv
body = letter | ink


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


# ---- palette (hand-picked, hue-shifted: highlights warm toward cream, shadows cool toward red-purple),
# index 0 = darkest .. 5 = lightest. One shared dark for outline + seams.
GOLD = ["#5e1e26", "#a3401c", "#d9771c", "#f5ad2e", "#ffd85e", "#fff4c8"]
SILV = ["#2c2450", "#56497f", "#8a80b6", "#c2bbe0", "#e9e5f7", "#ffffff"]
DARK = "#1c1226"
SIDE_G = ["#3e1420", "#7c2c20"]                   # 3D side: lowest row, face
SIDE_S = ["#1e1836", "#3a3064"]


def chrome(t, R):
    """Metal recipe: bright sky top -> rich mid, a 1-2 px brightest line right above a hard dark horizon, then the
    lower half climbs back up (reflected light). Band widths deliberately uneven (no banding)."""
    out = np.empty(t.shape, dtype=object)
    for edge, ri in [(0.00, 4), (0.14, 4), (0.30, 3), (0.45, 5), (0.50, 1), (0.56, 2), (0.80, 3)]:
        out[t >= edge] = R[ri]
    out[t < 0.14] = R[4]
    return out


img = np.zeros((H, W, 4), np.uint8)


def put(mask, col):
    c = col.lstrip("#")
    img[mask, 0], img[mask, 1], img[mask, 2] = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
    img[mask, 3] = 255


# ---- 3D side: the body pushed straight down 4 px; lowest row darker
DEPTH = 4
side = np.zeros_like(body); sidek = np.zeros((H, W), dtype="<U1")
mk = np.where(gold, "g", np.where(silv, "s", np.where(kind == "s", "s", "g")))
for d in range(1, DEPTH + 1):
    s_ = sh(body, 0, d)
    k_ = sh(mk, 0, d, "g")
    new = s_ & ~body & ~side
    sidek[new] = k_[new]
    side |= new
last = side & ~sh(side, 0, -1)
# which empty/side px can reach the outside (flood fill); the side inside enclosed gaps becomes deep shadow
from collections import deque
outside = np.zeros_like(body); q = deque()
for y in range(H):
    for x in (0, W - 1):
        if not body[y, x]: outside[y, x] = True; q.append((y, x))
for x in range(W):
    for y in (0, H - 1):
        if not body[y, x] and not outside[y, x]: outside[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= yy < H and 0 <= xx < W and not body[yy, xx] and not outside[yy, xx]:
            outside[yy, xx] = True; q.append((yy, xx))
inner_side = side & ~outside
for k, S in (("g", SIDE_G), ("s", SIDE_S)):
    put(side & (sidek == k), S[1]); put(last & (sidek == k), S[0])
put(inner_side, DARK)

# ---- outline: one rule, 1 px coloured dark outside everything + the ink seams between letters
allshape = body | side
ring = np.zeros_like(allshape)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        ring |= sh(allshape, dx, dy)
put(ring & ~allshape, DARK)
put(ink, DARK)

# ---- faces: chrome recipe per metal, a 1 px specular line on top edges, darkest shade on bottom edges
for m, R in ((gold, GOLD), (silv, SILV)):
    cols = chrome(tmap, R)
    for c in set(cols[m]):
        put(m & (cols == c), c)
    put(runs(m & ~sh(m, 0, 1)), R[-1])           # lit top edges
    put(runs(m & ~sh(m, 0, -1)), R[2])           # bottom edges one step down (not the darkest: no pillow)

# ---- two hand-placed glints (4-point star: centre white, arms cream), on the S's top-left corner and the i dot
def glint(x, y):
    for dx, dy, c in ((0, 0, "#ffffff"), (1, 0, GOLD[5]), (-1, 0, GOLD[5]), (0, 1, GOLD[5]), (0, -1, GOLD[5]),
                      (2, 0, GOLD[5]), (-2, 0, GOLD[5]), (0, 2, GOLD[5]), (0, -2, GOLD[5])):
        m = np.zeros_like(body); m[y + dy, x + dx] = True; put(m, c)


ys, xs = np.nonzero(gold)
top_left = min(zip(ys, xs), key=lambda p: p[0] + p[1])           # the S's top-left corner
glint(top_left[1] + 3, top_left[0] + 2)
gx = (W * 0.73)                                                   # the i dot: the topmost gold px near 73% across
cand = [(y, x) for y, x in zip(ys, xs) if abs(x - gx) < 8]
dy0, dx0 = min(cand)
glint(dx0 + 2, dy0 + 2)
Image.fromarray(img, "RGBA").save(HERE + "logo_1x.png")
# ---- the game's rows: one letter per colour; the outer outline is left to titleArt.logoLayer (same colour)
cols = {}
for y in range(H):
    for x in range(W):
        if img[y, x, 3]:
            cols.setdefault("#%02x%02x%02x" % tuple(img[y, x, :3]), None)
letters = iter("ABCDEFGHIJMNOPQRSTUVWXYZ")
cmap = {c: ("k" if c == DARK else next(letters)) for c in cols}
filled = img[:, :, 3] > 0
outer = np.zeros_like(filled)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        outer |= sh(~filled, dx, dy)
rows_px = []
for y in range(H):
    rows_px.append("".join("." if not filled[y, x] or (outer[y, x] and "#%02x%02x%02x" % tuple(img[y, x, :3]) == DARK and not ink[y, x])
                           else cmap["#%02x%02x%02x" % tuple(img[y, x, :3])] for x in range(W)))
ys = [i for i, r in enumerate(rows_px) if r.strip(".")]
xs = [i for i in range(W) if any(r[i] != "." for r in rows_px)]
rows_px = [r[xs[0]:xs[-1] + 1] for r in rows_px[ys[0]:ys[-1] + 1]]
json.dump({"rows": rows_px, "ink": DARK, "map": {v: "0x" + k[1:] for k, v in cmap.items() if v != "k"}}, open(HERE + "logo_rows.json", "w"))
print(len(rows_px[0]), "x", len(rows_px), "colours", len(cmap))
