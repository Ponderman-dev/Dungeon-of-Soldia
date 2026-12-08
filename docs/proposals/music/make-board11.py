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
# ROUND 16 (user: 'solo is still not, try make several solos'): 4 solos (make-extensions.py SOLOS). Each: 4 real bars,
# the 8-bar solo at 0:07 (replaces the melody; real drums and bass), 4 real bars at 0:21.
S4 = [('motif', 'SOLO 1: the answer figure', 'Takes the song\'s own little 5-note answer and passes it around, higher and lower, twice per bar.'),
      ('runs', 'SOLO 2: runs', 'Quick runs up and down the scale that land on the tune\'s notes right where the song plays them.'),
      ('arp', 'SOLO 3: broken chords', 'Fast broken chords in the bass\'s rhythm with the tune\'s note on top; the song\'s answer phrase stays.'),
      ('ornament', 'SOLO 4: the tune with flicks', 'The tune itself, with quick flicks to the note above and octave pops. The closest to the original.')]
for k, title, note in S4:
    enc('new_rb10_solo_' + k, [EXT + f'/rb10_solo_{k}.wav'])
    add('new_rb10_solo_' + k, title, note + ' 0:00 real song, 0:07 the solo, 0:21 real song.', 'new')
M3 = [('theme', 'Last round 1: the MAIN TUNE returns', 'Not judged yet. The main tune comes back quietly over the calmer long-note part. 0:07.'),
      ('harmB', 'Last round 2: HARMONY on the second tune', 'Not judged yet. Your kind of harmony under the song\'s second tune. 0:07.')]
for k, title, note in M3:
    enc('new_rb10_more_' + k, [EXT + f'/rb10_more_{k}.wav']); add('new_rb10_more_' + k, title, note, 'pick')
enc('free_rb10', [RB10])
add('free_rb10', 'RPG Battle: Theme 10 (original)', 'The untouched song, to compare.', 'pick')
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 16: <b>4 solos for RPG 10</b>. Each one solos in a different way, and each is built on the '
         'song\'s own tune and chords. The solo starts at 0:07. Mark each <b>LOVE / MAYBE / NO</b>. The last two cards are '
         'from last round and still need your verdict.</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 16').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 16')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'Solos for RPG 10, built from its own tune.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. the new tune is too high…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 16', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
