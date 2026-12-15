# Rebuild: pip install fonttools brotli; python3 scripts/art/make-small-font.py src/assets/fonts/press-start-2p.woff2 src/assets/fonts/soldia-small.woff2
# Soldia Small: Press Start 2P's own pixels, proportional (each glyph trimmed to its ink + 1px gap; space 4px).
import sys
from fontTools.ttLib import TTFont
src, out = sys.argv[1], sys.argv[2]
PX = 125
f = TTFont(src); f.flavor = None
g = f['glyf']; hm = f['hmtx']
for t in ('fpgm', 'prep', 'cvt '):
    if t in f: del f[t]
for n in f.getGlyphOrder():
    gl = g[n]
    if hasattr(gl, 'program'):
        from fontTools.ttLib.tables import ttProgram
        gl.program = ttProgram.Program(); gl.program.fromBytecode(b'')
    if gl.isComposite():
        continue
    if gl.numberOfContours == 0:
        if hm[n][0] > 0: hm[n] = (4 * PX, 0)
        continue
    gl.recalcBounds(g)
    dx = -gl.xMin
    gl.coordinates.translate((dx, 0))
    gl.recalcBounds(g)
    hm[n] = (gl.xMax + PX, 0)
# REDRAWN LETTERS (user, session 67: 'I can't even see the W, M'): Press Start 2P's capital W and M are 7 pixels wide with
# 2-pixel stems, so their insides close up into a blob. Redrawn 9 wide (the font is proportional, so wider is fine).
from fontTools.pens.ttGlyphPen import TTGlyphPen
REDRAW = {
    'W': ['XX.....XX', 'XX.....XX', 'XX..X..XX', 'XX..X..XX', 'XX.XXX.XX', '.XXX.XXX.', '.XX...XX.'],
    'M': ['XXX...XXX', 'XXXX.XXXX', 'XX.XXX.XX', 'XX..X..XX', 'XX.....XX', 'XX.....XX', 'XX.....XX'],
}
cmap = f.getBestCmap()
BASE = g[cmap[ord('N')]].yMin  # the other capitals sit 1 pixel above the baseline: the redrawn ones too (they sat 1px low, session 70)
for ch, rows in REDRAW.items():
    name = cmap[ord(ch)]
    pen = TTGlyphPen(None)
    for r, row in enumerate(rows):
        y1 = (len(rows) - r) * PX + BASE; y0 = y1 - PX; x = 0
        while x < len(row):
            if row[x] != 'X': x += 1; continue
            x0 = x
            while x < len(row) and row[x] == 'X': x += 1
            pen.moveTo((x0 * PX, y0)); pen.lineTo((x0 * PX, y1)); pen.lineTo((x * PX, y1)); pen.lineTo((x * PX, y0)); pen.closePath()
    g[name] = pen.glyph()
    hm[name] = ((len(rows[0]) + 1) * PX, 0)
hh = f['hhea']; hh.advanceWidthMax = max(a for a, _ in hm.metrics.values())
f['OS/2'].panose.bProportion = 0
nm = f['name']
for r in nm.names:
    s = r.toUnicode()
    s = s.replace('Press Start 2P', 'Soldia Small').replace('PressStart2P', 'SoldiaSmall')
    r.string = s
nm.setName('Soldia Small: a proportional version of Press Start 2P (spacing changed for Dungeon of Soldia). SIL OFL 1.1.', 10, 3, 1, 0x409)
f.flavor = 'woff2'; f.save(out)
print('ok', out)
