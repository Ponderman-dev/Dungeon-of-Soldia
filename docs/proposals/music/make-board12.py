# MUSIC BOARD ROUND 22 (user gave up on writing a melody: 'let's just find a new song'). NEW battle candidates by the
# SAME composer as the loved RPG 8 / 10 (Pixel-boy, CC0), none shown before: the full Ninja Adventure pack tracks 19-37
# (the Superpowers copy only had 1-18) + the top-down-shooter / western / prehistoric Superpowers packs.
# Picked by measuring (I cannot hear): energetic, no slow start, mostly minor. RPG 8 and 10 at the end to compare.
# Usage: python3 make-board12.py <superpowers-asset-packs dir> <Ninja Adventure Musics dir> <out dir>
import sys, os, re, subprocess, json, base64
SP, NJ, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
AF = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def enc(oid, src):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', AF, '-ar', '44100', '-ac', '1', '-b:a', '64k',
                    os.path.join(OUT, 'm', oid + '.mp3')], check=True)
opts = []
def add(oid, title, desc):
    opts.append({'id': oid.replace('_', ':', 1), 'file': 'm/' + oid + '.mp3', 'screen': 'battle', 'tag': 'new', 'title': title,
                 'desc': desc, 'by': 'Pixel-boy', 'lic': 'CC0', 'licText': 'free, no credit needed'})
CARDS = [
 ('nj34', NJ + '/34  - Fight.ogg', 'Ninja Adventure: Fight (the long one)', 'A fight song, 1:36 long. Starts at full energy.'),
 ('nj24', NJ + '/24 - Final Area.ogg', 'Ninja Adventure: Final Area', 'Minor key, busy, about a minute.'),
 ('nj28', NJ + '/28 - Tension.ogg', 'Ninja Adventure: Tension', 'Short and very busy (27 seconds, would loop often).'),
 ('nj21', NJ + '/21 - Dungeon.ogg', 'Ninja Adventure: Dungeon', 'A minute long, steady, fewer notes.'),
 ('nj37', NJ + '/37 - Dark Forest.ogg', 'Ninja Adventure: Dark Forest', 'The longest one (2:34), fast.'),
 ('nj35', NJ + '/35 - Adventure.ogg', 'Ninja Adventure: Adventure', '1:36, medium fast. Might be too cheerful.'),
 ('nj19', NJ + '/19 - Ascension.ogg', 'Ninja Adventure: Ascension', 'Minor key, 44 seconds.'),
 ('nj26', NJ + '/26 - Lost Village.ogg', 'Ninja Adventure: Lost Village', 'Minor key, same home note as RPG 10 (B minor), 36 seconds.'),
 ('nj30', NJ + '/30 - Ruins.ogg', 'Ninja Adventure: Ruins', 'Minor key, slower beat, 48 seconds.'),
 ('tds1', SP + '/top-down-shooter/music/theme-1.ogg', 'Top-Down Shooter: Theme 1', 'Minor key, 123 bpm (close to RPG 8), 38 seconds.'),
 ('tds3', SP + '/top-down-shooter/music/theme-3.ogg', 'Top-Down Shooter: Theme 3', 'Minor key, 25 seconds.'),
 ('wst3', SP + '/western-fps-2d/musics/theme-3.ogg', 'Western: Theme 3', 'The fastest and busiest of the lot, 54 seconds.'),
 ('wst7', SP + '/western-fps-2d/musics/theme-7.ogg', 'Western: Theme 7', 'Minor key, a minute long, fewer notes.'),
 ('pre1', SP + '/prehistoric-platformer/music/theme-1.ogg', 'Prehistoric: Theme 1', 'Minor key, deep sound, 48 seconds.'),
 ('pre5', SP + '/prehistoric-platformer/music/theme-5.ogg', 'Prehistoric: Theme 5', 'Minor key, fast, 39 seconds.'),
 ('rb8', SP + '/rpg-battle-system/music/theme-8.ogg', 'RPG Battle: Theme 8 (in the game now)', 'To compare.'),
 ('rb10', SP + '/rpg-battle-system/music/theme-10.ogg', 'RPG Battle: Theme 10 (in the game now)', 'To compare.'),
]
for oid, f, title, desc in CARDS:
    enc('free_' + oid, f); add('free_' + oid, title, desc)
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 22: <b>new songs to pick from</b>, all by the same composer as Theme 8 and 10, none heard before. '
         'Mark each one (use the letters). The last two are the songs in the game now, to compare.</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 22').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 22')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'New songs by the composer of Theme 8 and 10.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. B is close but too slow…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 22', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
