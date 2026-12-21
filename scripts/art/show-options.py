# Draws an enemy's design OPTIONS side by side (with the Knight for size) so they can be looked at.
# usage: python3 scripts/art/show-options.py docs/proposals/art-redraw/batch3-options/<id>.json out.png [zoom=6]
# Option file: {"id", "name", "options": [{"label": "A", "idea": "...", "parts": {name: {x, y, w, h, anchor, art: {palette, rows}}}}]}
# Character pixels: the feet stand on y = 0, the middle is x = 0 (parts are drawn in the order listed: first = back).
import json, sys
from PIL import Image, ImageDraw
src = json.load(open(sys.argv[1])); S = int(sys.argv[3]) if len(sys.argv) > 3 else 6
heroes = json.load(open('src/data/heroes.json'))
knight = next(h for h in (heroes if isinstance(heroes, list) else heroes.values()) if isinstance(h, dict) and h.get('id') == 'knight')
def box(parts):
    x0 = min(p['x'] - p['w'] / 2 for p in parts.values()); x1 = max(p['x'] + p['w'] / 2 for p in parts.values())
    y0 = min(p['y'] - p['h'] / 2 for p in parts.values())
    return int(x0 // 1), int(-(-x1 // 1)), int(y0 // 1)
def render(parts, scale):
    x0, x1, y0 = box(parts)
    img = Image.new('RGBA', ((x1 - x0) * scale, (-y0) * scale), (0, 0, 0, 0))
    for p in parts.values():
        rows, pal = p['art']['rows'], p['art']['palette']
        assert len(rows) == p['h'] and all(len(r) == p['w'] for r in rows), ('size mismatch', p['w'], p['h'], len(rows), {len(r) for r in rows})
        L, T = round(p['x'] - p['w'] / 2 - x0), round(p['y'] - p['h'] / 2 - y0)
        for y, r in enumerate(rows):
            for x, c in enumerate(r):
                if c == '.': continue
                col = pal[int(c, 36)].replace('0x', '').replace('#', '')
                img.paste(tuple(int(col[i:i + 2], 16) for i in (0, 2, 4)) + (255,), ((L + x) * scale, (T + y) * scale, (L + x + 1) * scale, (T + y + 1) * scale))
    return img
zoom = src.get('zoom', 3)  # how the game will draw it (3x normal, 2x fodder); the Knight is 3x
k = render(knight['parts'], S)
pics = [(o['label'], render(o['parts'], round(S * zoom / 3))) for o in src['options']]
W = k.width + sum(p.width for _, p in pics) + 30 * (len(pics) + 1); H = max([k.height] + [p.height for _, p in pics]) + 40
out = Image.new('RGB', (W, H), (59, 53, 64)); d = ImageDraw.Draw(out)
x = 15; out.paste(k, (x, H - 10 - k.height), k); x += k.width + 30
for label, p in pics:
    out.paste(p, (x, H - 10 - p.height), p); d.text((x, 4), label, fill=(255, 210, 122)); x += p.width + 30
out.save(sys.argv[2]); print('wrote', sys.argv[2], out.size)
