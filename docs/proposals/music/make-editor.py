# MELODY EDITOR PAGE (session 66, round 19). Usage: python3 make-editor.py <make-extensions.py out dir> <page out dir>
# Writes index.html (melody-editor.html with editor.json in place of /*DATA*/) + m/ed_{drums,bass,soft,tune}.wav.
# Publish to the music board artifact (publish_files, patch mode: the old board's m/*.mp3 stay, unused).
import sys, os, json, shutil
EXT, OUT = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
html = open(os.path.join(HERE, 'melody-editor.html')).read()
assert '/*DATA*/' in html
open(os.path.join(OUT, 'index.html'), 'w').write(html.replace('/*DATA*/', json.dumps(json.load(open(os.path.join(EXT, 'editor.json'))))))
for f in ('ed_drums.wav', 'ed_bass.wav', 'ed_soft.wav', 'ed_tune.wav'): shutil.copy(os.path.join(EXT, f), os.path.join(OUT, 'm', f))
print('editor page written:', os.path.getsize(os.path.join(OUT, 'index.html')) // 1024, 'KB + 4 wav')
