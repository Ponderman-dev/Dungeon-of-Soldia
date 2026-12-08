# MUSIC BOARD ROUND 11 (session 66; user: 'edit the battle floor music, actually imitate the sounds'; answers: imitate
# RPG 8 + RPG 10, extend the two songs AND new songs in the same sound). STEP 1 = a sound-copy test on RPG 10 (try 2 adds new:rb10_cover = the song's own 4 bars replayed):
# 8 NEW bars (new tune + chords played by the measured 25% pulse lead, imitate.py) on the song's own drum + bass layers.
# Options: new:rb10_part (4 song bars, the 8 new bars, 4 song bars), new:rb10_ext (whole song + the new part, then the
# start again), free:rb10 (the original, to compare). Page section reused from make-board9.py like round 10.
# Usage: python3 make-board11.py <sources dir> <extensions out dir (make-extensions.py)> <out dir>
import sys, os, re, subprocess, json, base64, glob
SRC, EXT, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
RB10 = SRC + '/superpowers-asset-packs/rpg-battle-system/music/theme-10.ogg'
AF = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def enc(oid, ins, fc=None):
    dst = os.path.join(OUT, 'm', oid + '.mp3'); cmd = ['ffmpeg', '-v', 'error', '-y']
    for i in ins: cmd += ['-i', i]
    cmd += (['-filter_complex', fc + ',' + AF] if fc else ['-af', AF]) + ['-ar', '44100', '-ac', '1', '-b:a', '64k', dst]
    subprocess.run(cmd, check=True)
opts = []
def add(oid, title, desc, tag):
    opts.append({'id': oid.replace('_', ':', 1), 'file': 'm/' + oid + '.mp3', 'screen': 'battle', 'tag': tag, 'title': title,
                 'desc': desc, 'by': 'Pixel-boy' + (' + new part' if tag == 'new' else ''), 'lic': 'CC0', 'licText': 'free, no credit needed'})
enc('new_rb10_cover', [EXT + '/rb10_cover.wav'])
add('new_rb10_cover', 'COPY TEST (try 4)', 'The SAME 4 bars twice. 0:00 the real song. 0:07 my replay with copied instruments. '
    'Fixed: the janky note (the notes of the fast phrase now start and end exactly when the real ones do).', 'new')
enc('new_rb10_partA', [EXT + '/rb10_newpartA.wav'])
add('new_rb10_partA', 'NEW part A: the tune one octave up', '0:00 the real song, 0:07 the new part, 0:21 the real song. The song\'s own tune, '
    'but the answers jump one octave higher. Same notes as the song, so it cannot be out of key.', 'new')
enc('new_rb10_part', [EXT + '/rb10_newpart.wav'])
add('new_rb10_part', 'NEW part B: new notes (try 4)', '0:00 the real song, 0:07 the new part, 0:21 the real song. New notes on the song\'s '
    'own rhythm. Fixed: the sour notes of the last try are gone, and the old tune no longer leaks underneath.', 'new')
enc('new_rb10_ext', [EXT + '/rb10_ext.wav', RB10], '[1]atrim=0:13.714[b];[0][b]concat=n=2:v=0:a=1')
add('new_rb10_ext', 'RPG 10 + both new parts', 'As it would play in the game: the real song, part A at 1:02, part B at 1:15, '
    'then the song starts again at 1:29.', 'new')
enc('free_rb10', [RB10])
add('free_rb10', 'RPG Battle: Theme 10 (original)', 'The untouched song, to compare.', 'pick')
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 11, try 4: <b>copying the sound of RPG 10</b>. Card 1 plays <b>the same 4 bars twice</b>: the real '
         'song, then my copy. Cards 2 and 3 are <b>two new parts</b> between real bars. Mark each <b>LOVE / MAYBE / NO</b> and '
         'leave a note (which second sounds wrong, too high, boring...).</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 11').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 11')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'Sound test: a new part for RPG 10, made with copied instruments.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. the new tune is too high…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 11', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
