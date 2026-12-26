# The hero page scenes -> src/assets/scenes/<hero>.png (130 x 200, shown at 3x). Usage: python3 scripts/art/hero-scenes/make.py [hero ...]
import os, sys, importlib
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); sys.dont_write_bytecode = True
out = os.path.join(here, '../../../src/assets/scenes'); os.makedirs(out, exist_ok=True)
for id in sys.argv[1:] or [f[:-3] for f in sorted(os.listdir(here)) if f.endswith('.py') and f not in ('kit.py', 'make.py')]:
    importlib.import_module(id).draw(os.path.join(out, id + '.png')); print(id)
