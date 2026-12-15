# UI UPGRADE, ROUND 6 (session 69). User on round 5: 'i want the color blocks tho but less roundy and playful'.
# So: the DASHBOARD layout with one colour per block again, but SQUARE, no wobble, deeper colours: 3 takes.
# Reuses make-ui-looks2.py (markup + build()) + ui-looks3.css (vC = navy panels with a gold line) and adds ui-looks5.css.
# Pick + note in the page's db, collection `uiLooks5` (doc 'look' {pick 'A'-'C', text}; doc 'general' {text}).
# Usage: python3 make-ui-looks5.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('looks2', os.path.join(HERE, 'make-ui-looks2.py')); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
def v(fn, base, cls): return lambda: fn().replace(f' {base}">', f' {base} {cls}">', 1)
LOOKS = [
 ('A', 'Banner colours', 'Colour Blocks, square', 'Square blocks in DEEP colours like old banners (royal blue, ochre, forest green, plum) with a thin gold rim, a crimson main button. Navy panels with a gold line.', 'Blocks drop in (no bounce), the main button breathes slowly, blocks sink on a press.', v(r.L2_camp, 'L2', 'vC sq hd'), v(r.L2_squad, 'L2', 'vC sq hd')),
 ('B', 'Colour bands', 'Colour Blocks, square', 'The calmest: every block is navy, and only a BAND on top carries its colour. The colour tells the buttons apart without shouting.', 'As A.', v(r.L2_camp, 'L2', 'vC sq bd'), v(r.L2_squad, 'L2', 'vC sq bd')),
 ('C', 'Bright, but square', 'Colour Blocks, square', 'The bright colours you saw before, only the shapes change: square corners, a hard dark lip, no gold rim on the blocks.', 'As A.', v(r.L2_camp, 'L2', 'vC sq'), v(r.L2_squad, 'L2', 'vC sq')),
]
r.build(LOOKS, ['ui-looks2.css', 'ui-looks3.css', 'ui-looks5.css'], 'COLOUR BLOCKS, LESS PLAYFUL', 'The colour blocks are back, but <b>square</b> and without the wobble and bounce. Three takes on how strong the colour is: A deep banner colours, B colour only as a band, C the bright colours on square blocks. Press the buttons, tap PLAY AGAIN, pick one, or say what to change in the note.',
        'uiLooks5', 'Soldia UI Looks 5: square colour blocks', 'A review page for the game Dungeon of Soldia showing three takes on a dashboard interface with square colour blocks on navy panels with gold lines, on the camp and squad screens. Each is an animated phone-size mock-up over the game art. The viewer replays the motion, picks one and leaves a note.',
        'e.g. A, but the green darker…', sys.argv[2])
