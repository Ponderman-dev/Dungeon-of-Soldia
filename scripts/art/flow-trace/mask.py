# FLOW TRACE (2026-12-13): the title logo traced from the user's Google Flow picture (docs/art-refs/logo-flow.webp).
# Run the 3 steps in a scratch folder that holds src.png (the picture as PNG) and ../bg.png (title screen, logo hidden):
#   python3 mask.py            -> gold_raw.npy (gold letter px found by colour)
#   python3 trace.py 8         -> trace8.npz   (kept pieces -> pixel grid, 1 art px = 8 source px; KEEP = piece ids)
#   python3 render.py 8 1.0    -> logo8.png (+ title8.png preview); then logo-finish.rows_for_game -> data/logo.json rows
import numpy as np
from PIL import Image
im = np.asarray(Image.open('src.png').convert('RGB')).astype(float) / 255
r, g, b = im[..., 0], im[..., 1], im[..., 2]
mx, mn = im.max(2), im.min(2)
v = mx; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
h = np.zeros_like(v)
d = np.maximum(mx - mn, 1e-6)
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
gold = (h >= 12) & (h <= 58) & (s > 0.42) & (v > 0.22)
gold |= (h >= 5) & (h <= 40) & (s > 0.55) & (v > 0.14)          # deep brown shading inside the letters
gold |= (s < 0.35) & (v > 0.93) & (r > 0.9) & (g > 0.85)       # white-hot highlights
np.save('gold_raw.npy', gold)
out = (gold[..., None] * im * 255).astype(np.uint8)
Image.fromarray(out).resize((800, 450)).save('goldmask.png')
