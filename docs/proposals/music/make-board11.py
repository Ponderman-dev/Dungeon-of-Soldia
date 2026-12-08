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
# ROUND 13 (user on round 12's 5 tunes: 'kills the mood and the music; new tunes must COMPLEMENT the song, follow its
# tuning'): the song plays on untouched, one quiet extra voice is added. 0:00 song alone, 0:07 song + voice, 0:21 song alone.
T3 = [('harmony', 'A: HARMONY under the tune', 'A second voice shadows the song\'s own tune a little lower, moving exactly with it.'),
      ('pickup', 'B: LEAD-IN notes', 'Two or three short notes in the gaps that walk up into the song\'s next note.'),
      ('both', 'C: both together', 'The harmony and the lead-in notes at once, a bit quieter.')]
for k, title, note in T3:
    enc('new_rb10_with_' + k, [EXT + f'/rb10_with_{k}.wav'])
    add('new_rb10_with_' + k, title, note + ' The real song never stops: 0:00 song alone, 0:07 song + the added voice, 0:21 song alone.', 'new')
enc('free_rb10', [RB10])
add('free_rb10', 'RPG Battle: Theme 10 (original)', 'The untouched song, to compare.', 'pick')
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 13: <b>adding to RPG 10 instead of replacing it</b>. The real song keeps playing the whole '
         'time, with its own tune. From 0:07 to 0:21 one quiet extra voice joins in, tuned to the song and built from the '
         'song\'s own notes. Does it lift the song or get in the way? Mark each <b>LOVE / MAYBE / NO</b>.</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 13').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 13')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'An extra voice that plays along with RPG 10.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. the new tune is too high…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 13', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
