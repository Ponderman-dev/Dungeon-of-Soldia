# MUSIC BOARD ROUND 23 (round 22 = all 15 NO, 'try find new artist'). FIVE NEW ARTISTS, none shown before:
# Abstraction / Tallbeard 'Three Red Hearts' (CC0; full pack in public repos, e.g. DickyDicky7/TokenTale-The-Elemental-Saga
# game_asset_s/three-red-hearts-prepare-to-dev-download, has _LICENSE.txt), and from Tuxemon/Tuxemon mods/tuxemon/music
# (licences in its ATTRIBUTIONS.md): AVGVSTA 'Generic 8-bit JRPG Soundtrack' (CC BY 3.0), Yubatake 'JRPG Collection'
# (CC BY 3.0), Ove Melaa (CC BY 3.0), HydroGene (CC0). CC BY = a credit line is needed if picked.
# Usage: python3 make-board13.py <Three Red Hearts dir> <tuxemon music dir> <out dir>
import sys, os, re, subprocess, json, base64
TRH, TUX, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
AF = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def enc(oid, src):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-t', '120', '-i', src, '-af', AF, '-ar', '44100', '-ac', '1', '-b:a', '64k',
                    os.path.join(OUT, 'm', oid + '.mp3')], check=True)
opts = []
WHO = {'ab': ('Abstraction', 'CC0', 'free, no credit needed'), 'av': ('AVGVSTA', 'CC BY 3.0', 'free, needs a credit line'),
       'yu': ('Yubatake', 'CC BY 3.0', 'free, needs a credit line'), 'ov': ('Ove Melaa', 'CC BY 3.0', 'free, needs a credit line'),
       'hy': ('HydroGene', 'CC0', 'free, no credit needed')}
def add(oid, title, desc):
    by, lic, lt = WHO[oid.split('_')[1][:2]]
    opts.append({'id': oid.replace('_', ':', 1), 'file': 'm/' + oid + '.mp3', 'screen': 'battle', 'tag': 'new', 'title': by + ': ' + title,
                 'desc': desc, 'by': by, 'lic': lic, 'licText': lt})
T3 = TRH + '/Three Red Hearts - '; J = TUX + '/JRPG-OSTR2/'; O = TUX + '/OveMelaaFullScores/Retro Scores/Ove Melaa - '
CARDS = [
 ('ab_pixelwar1', T3 + 'Pixel War 1.ogg', 'Pixel War 1', 'Chiptune, minor key, very busy, starts at full energy. 53 seconds.'),
 ('ab_pixelwar2', T3 + 'Pixel War 2.ogg', 'Pixel War 2', 'The sister track of Pixel War 1.'),
 ('ab_outoftime', T3 + 'Out of Time.ogg', 'Out of Time', 'Chiptune, minor key, very busy. A minute.'),
 ('ab_penultimate', T3 + 'Penultimate.ogg', 'Penultimate', 'Chiptune, minor key, fast (about 144 bpm). A minute.'),
 ('ab_threered', T3 + 'Three Red Hearts.ogg', 'Three Red Hearts', 'Chiptune, minor key, fast and busy. 45 seconds.'),
 ('ab_connected', T3 + 'Connected.ogg', 'Connected', 'Chiptune, minor key, fast. 1:36.'),
 ('ab_penguins', T3 + 'Penguins vs Rabbits.ogg', 'Penguins vs Rabbits', 'Chiptune, minor key, the busiest of this artist. A minute.'),
 ('av_danger', J + '13 - Danger.ogg', 'Danger', 'Old 8-bit console RPG sound, minor key. 31 seconds.'),
 ('av_barbarian', J + '14 - Barbarian King.ogg', 'Barbarian King', 'Old 8-bit console RPG sound. 1:12.'),
 ('av_empire', J + '10 - The Empire.ogg', 'The Empire', 'Old 8-bit console RPG sound, minor key, slower. 46 seconds.'),
 ('av_emperor', TUX + '/Enter_the_Emperor.ogg', 'Enter the Emperor', 'Old 8-bit console RPG sound, minor key. 28 seconds.'),
 ('av_dungeon', J + '15 - Dungeon.ogg', 'Dungeon', 'Old 8-bit console RPG sound, fast. 28 seconds.'),
 ('yu_battle', TUX + '/JRPGCollection/ogg/JRPG_battle_loop.ogg', 'JRPG battle', '16-bit RPG battle song, minor key, fast and very busy. 1:33.'),
 ('yu_dungeon', TUX + '/JRPGCollection/ogg/JRPG_dungeon_loop.ogg', 'JRPG dungeon', '16-bit RPG dungeon song, minor key, slower beat. First 2 minutes.'),
 ('ov_highstakes', O + 'High Stakes,Low Chances.mp3', 'High Stakes, Low Chances', 'Retro synth, minor key. 1:46.'),
 ('ov_ninja', O + 'Super Ninja Assasin.mp3', 'Super Ninja Assassin', 'Retro synth, minor key, the fastest here. 42 seconds.'),
 ('ov_power', O + 'Power Of Thy YES.mp3', 'Power Of Thy YES', 'Retro synth, minor key, bright sound. 1:09.'),
 ('hy_jester', TUX + '/Jester Theme.mp3', 'Jester Theme', '8-bit, minor key, busy. A minute.'),
]
for oid, f, title, desc in CARDS:
    enc('free_' + oid, f); add('free_' + oid, title, desc)
src9 = open(os.path.join(HERE, 'make-board9.py')).read()
page = src9[src9.index('# ---------- page ----------'):src9.index('# ARRANGER')]
ns = {'os': os, 're': re, 'json': json, 'HERE': HERE}; exec(page, ns); T = ns['T']
INTRO = ('<p class="lede">Round 23: <b>five new artists</b>, none heard before. Each title starts with the artist name. '
         'Even one "this artist is close" helps: I can then bring more from that artist. Use the letters.</p>')
T = re.sub(r'<p class="lede">.*?</p>', lambda m: INTRO, T, count=1, flags=re.S)
T = T.replace('Soldia Music Board · Round 9', 'Soldia Music Board · Round 23').replace('Soldia Music Board · Round 2', 'Soldia Music Board · Round 23')
T = re.sub(r'const SCREENS = \[.*?\n\];', lambda m: "const SCREENS = [\n  ['battle', 'Battle floors', 'Five new artists.'],\n];", T, count=1, flags=re.S)
T = T.replace('placeholder="e.g. Battle suite but without the speed-up…"', 'placeholder="e.g. B is close but too slow…"')
T = T.replace('<head>', '<head>\n<meta charset="utf-8">', 1) if '<head>' in T else '<meta charset="utf-8">\n' + T
FONT = base64.b64encode(open(os.path.join(HERE, '../../../src/assets/fonts/press-start-2p.woff2'), 'rb').read()).decode()
html = T.replace('/*FONT*/', 'data:font/woff2;base64,' + FONT).replace('/*OPTS*/', json.dumps(opts))
for must in ['Round 23', "['battle'", 'id="seek"', 'blobUrl(o).then']: assert must in html, must
open(os.path.join(OUT, 'index.html'), 'w').write('<!DOCTYPE html>\n' + html)
print(len(opts), 'options,', len(html) // 1024, 'KB page')
