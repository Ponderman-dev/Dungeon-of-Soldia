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
# ROUND 12 (user: the copied SOUND is right now; tunes A / B = NO: 'same melody, high annoying, boring, wrong mood';
# asked for 5 different tunes to pick). Each card: 4 real bars, the 8 new bars at 0:07, 4 real bars at 0:21.
T5 = [('run', 'Tune 1: FAST RUN', 'Non-stop quick notes running up and down the chords, like a classic battle riff.'),
      ('heavy', 'Tune 2: LOW AND HEAVY', 'A low, punchy tune that pushes along with the bass. No high notes at all.'),
      ('answer', 'Tune 3: PUNCH AND ANSWER', 'Three quick punches, a gap, then a short answer. Leaves room to breathe.'),
      ('climb', 'Tune 4: CLIMB', 'Long held notes that rise step by step to a peak and come back down. Heroic, slower.'),
      ('gallop', 'Tune 5: GALLOP', 'A galloping da-dada da-dada rhythm on the chord notes. The most driving one.')]
for k, title, note in T5:
    enc('new_rb10_tune_' + k, [EXT + f'/rb10_tune_{k}.wav'])
    add('new_rb10_tune_' + k, title, note + ' 0:00 the real song, 0:07 the NEW tune, 0:21 the real song again.', 'new')
enc('free_rb10', [RB10])
add('free_rb10', 'RPG Battle: Theme 10 (original)', 'The untouched song, to compare.', 'pick')
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 12: <b>5 different new tunes for RPG 10</b>, all played with the copied sound you approved. '
         'None of them reuses the song\'s tune, and none goes high. Each card: real song, the new tune at 0:07, real song at 0:21. '
         'Mark each <b>LOVE / MAYBE / NO</b>. A note like "tune 2 but faster" helps a lot.</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 12').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 12')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'New tunes for RPG 10, made with the copied instruments.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. the new tune is too high…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 12', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
