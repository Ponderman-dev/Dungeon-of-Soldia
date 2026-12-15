# UI UPGRADE, ROUND 7 (session 69). User on round 6: 'too desaturate, and following too much the shape of the other UI
# options' (the square blocks looked like the gold takes). Asked: colours 'bright, a bit richer'; shape 'show me all
# three'. So: the dashboard with richer bright colours, 3 BUTTON SHAPES: A cut corners, B slightly rounded, C banners.
# Reuses make-ui-looks2.py (markup + build()) + ui-looks3.css (vC) + ui-looks5.css (sq) and adds ui-looks6.css.
# Pick + note in the page's db, collection `uiLooks6` (doc 'look' {pick 'A'-'C', text}; doc 'general' {text}).
# Usage: python3 make-ui-looks6.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('looks2', os.path.join(HERE, 'make-ui-looks2.py')); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
def v(fn, base, cls): return lambda: fn().replace(f' {base}">', f' {base} {cls}">', 1)
LOOKS = [
 ('A', 'Cut corners', 'Colour Blocks, own shape', 'Every button has its corners cut off in pixel steps, like a gem or a metal plate. Not round, not a plain square.', 'Blocks drop in, the main button breathes slowly, buttons sink on a press.', v(r.L2_camp, 'L2', 'vC sq rc ct'), v(r.L2_squad, 'L2', 'vC sq rc ct')),
 ('B', 'Slightly rounded', 'Colour Blocks, own shape', 'The first colour blocks, but with small corners only and a hard lip. Soft, without the candy look.', 'As A.', v(r.L2_camp, 'L2', 'vC sq rc sr'), v(r.L2_squad, 'L2', 'vC sq rc sr')),
 ('C', 'Banners and shields', 'Colour Blocks, own shape', 'The four menus hang as BANNERS with a forked bottom, the hero tiles are small SHIELDS. The other buttons have cut corners.', 'As A.', v(r.L2_camp, 'L2', 'vC sq rc ct bn'), v(r.L2_squad, 'L2', 'vC sq rc ct bn')),
]
r.build(LOOKS, ['ui-looks2.css', 'ui-looks3.css', 'ui-looks5.css', 'ui-looks6.css'], 'COLOUR BLOCKS: 3 SHAPES', 'The colours are bright again (a little richer than the first blocks). What changes between the three is the <b>shape</b> of the buttons: A cut corners, B slightly rounded, C banners and shields. Press the buttons, tap PLAY AGAIN, pick one, or say what to change in the note.',
        'uiLooks6', 'Soldia UI Looks 6: colour blocks in three shapes', 'A review page for the game Dungeon of Soldia showing a colourful dashboard interface in three button shapes (cut corners, slightly rounded, banners and shields) on the camp and squad screens. Each is an animated phone-size mock-up over the game art. The viewer replays the motion, picks one and leaves a note.',
        'e.g. A, with the banners of C…', sys.argv[2])
