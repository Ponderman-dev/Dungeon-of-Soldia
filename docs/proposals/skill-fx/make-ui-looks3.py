# UI UPGRADE, ROUND 4 (session 69): the user liked looks 1 (GOLD LINE) and 2 (COLOUR BLOCKS) of round 3 and asked to
# 'improvise these options': 4 MIXES of the two (layout of 1 or 2  x  gold only or one colour per button).
# Reuses make-ui-looks2.py (its markup + build()) and adds ui-looks3.css (the v* variant classes).
# Pick + note in the page's db, collection `uiLooks3` (doc 'look' {pick 'A'-'D', text}; doc 'general' {text}).
# Usage: python3 make-ui-looks3.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('looks2', os.path.join(HERE, 'make-ui-looks2.py')); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
def v(fn, base, cls): return lambda: fn().replace(f' {base}">', f' {base} {cls}">', 1)
LOOKS = [
 ('A', 'Colour Badges', 'look 1, with the colours of look 2', 'The calm layout of Gold Line (thin strip, badges on a dotted line), but every badge is filled with its OWN COLOUR and the main button is the red one. The gold line stays as the trim.', 'As look 1: the dotted line draws, badges pop in. The red button breathes.', v(r.L1_camp, 'L1', 'vA'), v(r.L1_squad, 'L1', 'vA')),
 ('B', 'Gold Line, juicier', 'look 1, with the push of look 2', 'Gold Line stays gold only, but the badges and the main button become RAISED buttons with a dark gold lip, so they look pressable and sink when you push them.', 'The gold button breathes, badges bob one after another, everything sinks deep on a press.', v(r.L1_camp, 'L1', 'vB'), v(r.L1_squad, 'L1', 'vB')),
 ('C', 'Navy Blocks', 'look 2, on the navy and gold of look 1', 'The dashboard and the colour blocks of look 2, but the grey-green panels become DARK NAVY with a thin gold line, and the numbers are gold. Still one colour per button.', 'As look 2: blocks bounce in, the red button breathes, the boss number wobbles.', v(r.L2_camp, 'L2', 'vC'), v(r.L2_squad, 'L2', 'vC')),
 ('D', 'Gold Dashboard', 'look 2, in gold only', 'The dashboard layout of look 2 (big button, boss number, four blocks), but SQUARE and in two colours only: navy blocks with a gold line, one solid gold main button.', 'As look 2, calmer: no wobble, the gold button breathes.', v(r.L2_camp, 'L2', 'vD'), v(r.L2_squad, 'L2', 'vD')),
]
r.build(LOOKS, ['ui-looks2.css', 'ui-looks3.css'], '1 + 2 MIXED: 4 TAKES', 'You liked look 1 (Gold Line) and look 2 (Colour Blocks). Here are four mixes: A and B keep the <b>layout of 1</b>, C and D keep the <b>layout of 2</b>; A and C use <b>one colour per button</b>, B and D stay <b>gold only</b>. Press the buttons, tap PLAY AGAIN, pick one, or say what to swap in the note.',
        'uiLooks3', 'Soldia UI Looks 3: gold line and colour blocks mixed', 'A review page for the game Dungeon of Soldia showing four mixes of two interface looks, Gold Line and Colour Blocks, on the camp and squad screens. Each mix is an animated phone-size mock-up over the game art. The viewer replays the motion, picks one and leaves a note.',
        'e.g. C, but with the badges of A…', sys.argv[2])
