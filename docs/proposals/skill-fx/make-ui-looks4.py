# UI UPGRADE, ROUND 5 (session 69). User on round 4: the DOTTED LINE joining the badges / hero tiles 'feels misleading'
# (reads as a path), and one colour per button 'looks more playful and less adventuric'. So: navy + gold only, no
# joining line, 4 takes = layout 1 (badges) or 2 (dashboard)  x  main button GOLD or deep CRIMSON.
# Reuses make-ui-looks2.py (markup + build()) + ui-looks3.css (vB / vD) and adds ui-looks4.css.
# Pick + note in the page's db, collection `uiLooks4` (doc 'look' {pick 'A'-'D', text}; doc 'general' {text}).
# Usage: python3 make-ui-looks4.py <shots dir> <out.html>
import sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('looks2', os.path.join(HERE, 'make-ui-looks2.py')); r = importlib.util.module_from_spec(spec); spec.loader.exec_module(r)
def v(fn, base, cls): return lambda: fn().replace(f' {base}">', f' {base} {cls}">', 1)
LOOKS = [
 ('A', 'Gold badges', 'Gold Line (layout 1)', 'Navy and gold only. The four menus are raised gold-rimmed badges standing on their own (no joining line), the main button is solid gold.', 'Badges pop in and bob, the gold button breathes, everything sinks on a press.', v(r.L1_camp, 'L1', 'vB nd'), v(r.L1_squad, 'L1', 'vB nd')),
 ('B', 'Gold badges, crimson button', 'Gold Line (layout 1)', 'The same, but the main button is deep CRIMSON with a gold rim, so the one action that starts a run stands apart from everything else.', 'As A.', v(r.L1_camp, 'L1', 'vB nd cr'), v(r.L1_squad, 'L1', 'vB nd cr')),
 ('C', 'Gold dashboard', 'Colour Blocks layout (layout 2), in gold', 'The dashboard: big main button, the next boss as a big number, four square navy blocks with a gold line. Gold main button.', 'Blocks drop in, the gold button breathes.', v(r.L2_camp, 'L2', 'vD'), v(r.L2_squad, 'L2', 'vD')),
 ('D', 'Gold dashboard, crimson button', 'Colour Blocks layout (layout 2), in gold', 'The same dashboard with the deep CRIMSON main button.', 'As C.', v(r.L2_camp, 'L2', 'vD cr'), v(r.L2_squad, 'L2', 'vD cr')),
]
r.build(LOOKS, ['ui-looks2.css', 'ui-looks3.css', 'ui-looks4.css'], 'NAVY AND GOLD: 4 TAKES', 'Your notes are in: <b>no joining dotted line</b> (it looked like a path), and <b>no rainbow buttons</b> (too playful). Everything here is navy and gold. A and B use the <b>badges</b>, C and D the <b>dashboard</b>; B and D try a deep <b>crimson</b> main button instead of gold. Press the buttons, tap PLAY AGAIN, pick one, or say what to change in the note.',
        'uiLooks4', 'Soldia UI Looks 4: navy and gold', 'A review page for the game Dungeon of Soldia showing four navy and gold interface looks on the camp and squad screens, with badge or dashboard layouts and a gold or crimson main button. Each is an animated phone-size mock-up over the game art. The viewer replays the motion, picks one and leaves a note.',
        'e.g. B, but the badges bigger…', sys.argv[2])
