# NEW PARTS FOR THE LOVED BATTLE SONGS, played with the IMITATED instruments (imitate.py) on the song's OWN drum + bass
# layers (Demucs stems). Usage: python3 make-extensions.py <stems dir> <notes dir> <out dir>
#   stems dir: 6s/rb10_{drums,bass,other,guitar,piano,vocals}.wav + the original rb10.wav; notes dir: rb10_mel.json
#   (basic-pitch notes of the melody layer: [start s, end s, midi, amp]).
import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from imitate import *
STEMS, NOTES, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
def stem(n, k): return sf.read(f'{STEMS}/6s/{n}_{k}.wav')[0]

# ---------- RPG 10: 140 bpm, 36 bars, Bm | A | G | A all the way ----------
BPM = 140; BAR = 240 / BPM; S16 = BAR / 16; nb = lambda b: int(round(b * BAR * SR))
orig = sf.read(f'{STEMS}/rb10.wav')[0]
drums, bass = stem('rb10', 'drums'), stem('rb10', 'bass')
mel = sum(stem('rb10', k) for k in ['other', 'guitar', 'piano', 'vocals'])
# BACKING = everything that is not the melody layer. NOT drums + bass stems alone: Demucs leaves the drums' top end
# (hats, snare fizz: 8-20 dB of everything above 1.2 kHz) in what no stem took, and the replay came out MUTED (user).
import scipy.signal as ss
backing = orig - ss.sosfiltfilt(ss.butter(4, 150, 'highpass', fs=SR, output='sos'), mel, axis=0)   # below 150 Hz the 'melody' stems hold leaked BASS: keep it
# For NEW notes the backing must not carry the old tune's ghost (try 3's new part: ghost D4 / tenor D3 against new G#4 =
# 'out of key', user): drums + bass stems + only the TOP (> 1.5 kHz) of what no stem took + the leaked bass.
rest = orig - drums - bass - mel
clean = drums + bass + ss.sosfiltfilt(ss.butter(4, 1500, 'highpass', fs=SR, output='sos'), rest, axis=0) + ss.sosfiltfilt(ss.butter(4, 150, 'lowpass', fs=SR, output='sos'), mel, axis=0)
# THE SONG'S OWN MELODY LAYER, bars 4-7 (read off the layer's spectrum per 16th step). It is only TWO voices:
#  LEAD = one pulse line that answers itself: a low B3 for a beat, then the high note for a beat (call and response);
#  TENOR = a soft, near-sine voice (like the bass) in long notes: three dotted hits on the chord note, then a walk-down.
# (Round 11's first try put buzzy pulse chords + 8th-note arps under a busy tune: none of that is in the song.)
# TIMING (try 4, user: 'one note is janky'): measured every 13 ms, the answer phrase is NOT on the 16th grid: E4 holds 8-9.6,
# A4 enters at 9.5 (half a step late), G#4 11-12.3, E4 12.1-13.9, D4 comes EARLY at 14.75 and rings over the bar line.
PHR = lambda a, b, c, d, e: f'8:{a}/1.6 9.5:{b}/1.4 11:{c}/1.3 12.1:{d}/1.8 14.75:{e}/1.6'
LEAD0 = ['0:B3/4 4:F#4/4 8:B3/4 12:F#4/4', '0:B3/4 4:A4/4 ' + PHR('E4', 'A4', 'G#4', 'E4', 'D4')] * 2
TEN0 = ['0:F#3/3 4:F#3/3 8:F#3/3 12:A3/3 15:G#3/1', '0:E3/3 4:E3/3 8:E3/3 12:C#3/4', '0:D3/3 4:D3/3 8:D3/3 12:B2/3 15:C#3/1', '0:E3/3 4:E3/3 8:E3/3 12:D3/4']
m = mel.mean(1); off = 4 * BAR
fr, g, lev, cents, h1 = fit_filter(m, [(a + off, b + off, p) for a, b, p in steps(LEAD0, BPM)])
g = g + np.interp(np.log(fr), np.log([1200, 5000]), [0, 6])    # the cover test came out 4-8 dB dull above 1.2 kHz: tilt back up
tab, tlev, tc = fit_table(m, [(a + off, b + off, p) for a, b, p in steps(TEN0, BPM) if b - a > 0.25])
g = g + np.where(fr > 600, 1.5, 0.0); GAIN = 10 ** (1.5 / 20)   # full-mix cover test: still 1.5 dB quiet, 3 dB quiet at 600-5000 Hz
lead = Inst(fr, g, lev * GAIN, cents, h1=h1); soft = Inst([100, 9000], [0, 0], tlev * GAIN, tc, table=tab)
print('lead filter', [(int(f), round(float(x), 1)) for f, x in zip(fr, g)], 'level', round(lev, 4), 'cents', round(cents, 1), 'h1', round(h1, 1))
print('soft voice harmonics dB', tab.round(1), 'level', round(tlev, 4))
json.dump({'rb10_lead': lead.save(), 'rb10_soft': soft.save()}, open(f'{OUT}/instruments.json', 'w'), indent=1)
def bands(x):
    X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
    return [round(float(10 * np.log10(X[(f >= a) & (f < c)].sum() / len(x) ** 2 * 2 + 1e-20)), 1) for a, c in [(0, 150), (150, 300), (300, 600), (600, 1200), (1200, 2500), (2500, 5000), (5000, 10000)]]
def layer(leadline, ten): n = len(ten); return render(lead, leadline, BPM, n) + render(soft, ten, BPM, n)
cover = layer(LEAD0, TEN0)          # COVER TEST: the song's own 4 bars replayed by the copied instruments
print('bands dB  song layer', bands(m[nb(4):nb(8)])); print('bands dB  my cover  ', bands(cover))
# NEW PARTS (try 4). Rules learnt: keep the song's own phrase RHYTHM; long notes = chord notes; under the last beat of the
# A bars the tenor plays C#3 / D3, so no G# there (G#4 on D3 is a tritone: that was the sour note of try 3).
UP = lambda row: ' '.join(t.split(':')[0] + ':' + (lambda n: n[:-1] + str(int(n[-1]) + 1))(t.split(':')[1].split('/')[0]) + '/' + t.split('/')[1] if not t.split(':')[1].startswith('B3') else t for t in row.split())
NEW_A = [UP(r) for r in LEAD0] * 2            # A = the song's own tune, answers one octave UP (cannot be out of key)
NEW = [  # B = new answers on the same rhythm
 '0:B3/4 4:B4/4 8:B3/4 12:D5/4',
 '0:B3/4 4:C#5/4 ' + PHR('A4', 'C#5', 'B4', 'A4', 'F#4'),
 '0:B3/4 4:D5/4 8:B3/4 12:B4/4',
 '0:B3/4 4:C#5/4 ' + PHR('A4', 'C#5', 'B4', 'A4', 'F#4'),
 '0:B3/4 4:D5/4 8:B3/4 12:F#5/4',
 '0:B3/4 4:E5/4 ' + PHR('C#5', 'E5', 'D5', 'C#5', 'A4'),
 '0:B3/4 4:D5/4 8:B3/4 12:B4/4',
 '0:B3/4 4:C#5/4 ' + PHR('E5', 'C#5', 'B4', 'A4', 'F#4')]
addA = layer(NEW_A, TEN0 * 2)
add = layer(NEW, TEN0 * 2)
back = clean[nb(4):nb(12)]                       # the song's own drums + bass, bars 4-11
new = back + np.stack([add, add], 1)[:len(back)]; newA = back + np.stack([addA, addA], 1)[:len(back)]
cov = backing[nb(4):nb(8)] + np.stack([cover, cover], 1)[:nb(4)]
ref = orig[nb(4):nb(12)]
print('loudness dB: song bars 4-11', round(db(ref), 1), ' new part', round(db(new), 1), ' peak', round(float(abs(new).max()), 2))
# ROUND 12: FIVE DIFFERENT TUNES (user on A / B: 'same melody with a high annoying tune, boring, too shrill, wrong mood').
# All stay in the song's own range (B3-D5, mostly under C#5), none reuses the song's tune or its B3 call; the song's
# soft tenor (TEN0) stays under them. Checked against the tenor's last beat (C#3 / D3): no G#, no C# on D3.
def run(*rows): return [' '.join(f'{i}:{n}/1' for i, n in enumerate(r.split())) for r in rows]
G_ = lambda a, b, c, d, e, f: f'0:{a}/2 2:{a}/1 3:{a}/1 4:{b}/2 6:{a}/1 7:{a}/1 8:{c}/2 10:{d}/1 11:{d}/1 12:{e}/2 14:{f}/2'      # gallop
TUNES = {
 'run': run('B4 F#4 D4 F#4 B4 F#4 D4 F#4 C#5 B4 F#4 D4 E4 F#4 A4 B4', 'A4 E4 C#4 E4 A4 E4 C#4 E4 B4 A4 E4 C#4 E4 F#4 A4 E4',
            'B4 G4 D4 G4 B4 G4 D4 G4 D5 B4 G4 D4 E4 G4 B4 D5', 'C#5 A4 E4 A4 C#5 A4 E4 A4 B4 A4 F#4 E4 D4 E4 F#4 A4') * 2,
 'heavy': ['0:B3/3 3:D4/3 6:F#4/2 8:E4/3 11:D4/3 14:B3/2', '0:C#4/3 3:E4/3 6:A3/2 8:C#4/3 11:B3/3 14:A3/2',
           '0:B3/3 3:D4/3 6:G4/2 8:F#4/3 11:D4/3 14:B3/2', '0:C#4/3 3:E4/3 6:A4/2 8:E4/3 11:D4/3 14:A3/2',
           '0:F#4/3 3:E4/3 6:D4/2 8:B3/3 11:D4/3 14:F#4/2', '0:E4/3 3:C#4/3 6:A3/2 8:E4/3 11:A4/3 14:E4/2',
           '0:D4/3 3:G4/3 6:B4/2 8:A4/3 11:G4/3 14:D4/2', '0:E4/6 6:A4/2 8:F#4/3 11:E4/3 14:D4/2'],
 'answer': ['0:F#4/1 1:F#4/1 2:B4/2 8:A4/2 10:F#4/2 12:E4/3', '0:E4/1 1:E4/1 2:A4/2 8:C#5/2 10:A4/2 12:E4/3',
            '0:D4/1 1:D4/1 2:G4/2 8:B4/2 10:G4/2 12:D4/3', '0:E4/1 1:E4/1 2:A4/2 6:B4/2 8:C#5/3 11:B4/3 14:A4/2',
            '0:F#4/1 1:F#4/1 2:B4/2 8:D5/2 10:B4/2 12:F#4/3', '0:E4/1 1:E4/1 2:A4/2 8:C#5/2 10:A4/2 12:E4/3',
            '0:D4/1 1:D4/1 2:G4/2 8:B4/2 10:D5/2 12:B4/3', '0:C#5/3 3:B4/3 6:A4/2 8:F#4/3 11:E4/3 14:D4/2'],
 'climb': ['0:B3/6 6:D4/2 8:F#4/8', '0:E4/6 6:F#4/2 8:A4/8', '0:G4/6 6:A4/2 8:B4/8', '0:C#5/8 8:B4/4 12:A4/4',
           '0:D5/6 6:C#5/2 8:B4/8', '0:A4/6 6:B4/2 8:C#5/4 12:A4/4', '0:B4/6 6:A4/2 8:G4/8', '0:E4/6 6:F#4/2 8:A4/4 12:F#4/4'],
 'gallop': [G_('F#4', 'B4', 'D5', 'F#4', 'B4', 'A4'), G_('E4', 'A4', 'C#5', 'E4', 'A4', 'F#4'), G_('D4', 'G4', 'B4', 'D4', 'G4', 'B4'),
            '0:E4/2 2:E4/1 3:E4/1 4:A4/2 6:E4/1 7:E4/1 8:B4/2 10:A4/1 11:A4/1 12:F#4/2 14:E4/2',
            G_('F#4', 'B4', 'D5', 'F#4', 'B4', 'A4'), G_('E4', 'A4', 'C#5', 'E4', 'A4', 'F#4'), G_('D4', 'G4', 'B4', 'D4', 'G4', 'B4'),
            '0:E4/2 2:E4/1 3:E4/1 4:A4/2 6:E4/1 7:E4/1 8:C#5/2 10:B4/1 11:B4/1 12:A4/2 14:F#4/2'],
}
def xf(a, b, n=132):                                       # join on the bar line: 3 ms fade out / in, the length never changes
    w = np.linspace(0, 1, n)[:, None]; a = a.copy(); b = b.copy(); a[-n:] *= 1 - w; b[:n] *= w; return np.concatenate([a, b])
sf.write(f'{OUT}/rb10_newpart.wav', xf(xf(orig[nb(16):nb(20)], new), orig[nb(4):nb(8)]), SR, subtype='FLOAT')     # 4 bars song, 8 new, 4 song
sf.write(f'{OUT}/rb10_newpartA.wav', xf(xf(orig[nb(16):nb(20)], newA), orig[nb(4):nb(8)]), SR, subtype='FLOAT')
sf.write(f'{OUT}/rb10_cover.wav', xf(orig[nb(4):nb(8)], cov), SR, subtype='FLOAT')                   # the real 4 bars, then my replay of them
sf.write(f'{OUT}/rb10_ext.wav', xf(xf(orig, newA), new), SR, subtype='FLOAT')                                               # whole song + the new part (loops)
for k, t in TUNES.items():
    y = layer(t, TEN0 * 2); part = back + np.stack([y, y], 1)[:len(back)]
    print('tune', k, 'loudness dB', round(db(part), 1), 'peak', round(float(abs(part).max()), 2))
    sf.write(f'{OUT}/rb10_tune_{k}.wav', xf(xf(orig[nb(16):nb(20)], part), orig[nb(4):nb(8)]), SR, subtype='FLOAT')

# ROUND 13: COMPLEMENT, DON'T REPLACE (user on round 12: 'wtf, kills the mood and the music ... new tunes must COMPLEMENT
# the song, not random tunes brute-forced in; and follow the song's tuning'). The song's own tune now keeps playing
# UNTOUCHED (backing = the original audio itself, no stems); only ONE quiet extra voice is added on the copied lead,
# tuned to the song (15 cents flat), built FROM the song's tune:
#   harmony = a shadow a third below the song's answers, on exactly their timing;
#   pickup  = two short lead-in notes in the gaps (under the low B3 call) that walk up INTO the song's next note.
HARM = ['4:D4/4 12:D4/4', '4:F#4/4 ' + PHR('C#4', 'F#4', 'E4', 'C#4', 'B3')] * 4
PICK = ['2:D4/1 3:E4/1 10:D4/1 11:E4/1', '2:F#4/1 3:G#4/1'] * 2 + ['1:B3/1 2:D4/1 3:E4/1 9:B3/1 10:D4/1 11:E4/1', '1:E4/1 2:F#4/1 3:G#4/1'] * 2
real = np.concatenate([orig[nb(4):nb(8)]] * 2)                 # the song's own bars 4-7, twice, tune and all
for k, lines, vel in (('harmony', [HARM], 0.6), ('pickup', [PICK], 0.7), ('both', [HARM, PICK], 0.55)):
    y = sum(render(lead, l, BPM, 8, vel=vel) for l in lines); part = real + np.stack([y, y], 1)[:len(real)]
    print('complement', k, 'loudness dB', round(db(part), 1), '(song alone', round(db(real), 1), ')')
    sf.write(f'{OUT}/rb10_with_{k}.wav', xf(xf(orig[nb(4):nb(8)], part), orig[nb(8):nb(12)]), SR, subtype='FLOAT')

# ROUND 14: user: 'A (harmony) is perfect, I love it; lead-in notes not good; harmony does not need to be on every bar'.
# THE EXTENDED SONG = the song twice: pass 1 untouched, pass 2 with the harmony ONLY on the main theme (bars 4-11).
# Bar 11 has its own tune (E4 D4 E4 D4 E4 D4 D4, timing from an/track.py's 13 ms lead tracker): its third-below shadow.
HARM8 = HARM[:7] + ['0.1:C#4/3.9 4.1:B3/4 8.2:C#4/1.5 10:B3/0.9 11.3:C#4/0.7 12.7:B3/2.1 15:B3/1.6']
y = render(lead, HARM8, BPM, 8, vel=0.6); pass2 = orig.copy(); pass2[nb(4):nb(12)] += np.stack([y, y], 1)[:nb(12) - nb(4)]
print('pass 2 bars 4-11 loudness dB', round(db(pass2[nb(4):nb(12)]), 1), 'peak', round(float(abs(pass2).max()), 2))
sf.write(f'{OUT}/rb10_harm_full.wav', np.concatenate([orig, pass2]), SR, subtype='FLOAT')      # 72 bars, 123.4 s, loops

# ROUND 15: user: 'we can still do more, like a solo, lead and more melody'. Lesson so far: what is DERIVED FROM THE SONG
# works (harmony = LOVE), free tunes fail (3 rounds NO). So all three ideas are made of the song's own material:
#  theme  = the MAIN TUNE (bars 4-11) comes back quietly over the long-note part (bars 20-27; same Bm A G A chords);
#  harmB  = the third-below harmony on the SECOND tune (bars 12-19; notes from imitate-track.py). In the G bars the
#           third below E is C#, a tritone on G: there E takes B instead. Low B3 calls get no harmony;
#  solo   = the main tune DECORATED (its notes stay on their beats, chord notes fill the held notes), replacing the
#           melody over the clean backing + the song's tenor.
LEAD8 = LEAD0 + LEAD0[:3] + ['0.1:E4/3.9 4.1:D4/4 8.2:E4/1.5 10:D4/0.9 11.3:E4/0.7 12.7:D4/2.1 15:D4/1.6']
THIRD = {'F#4': 'D4', 'E4': 'C#4', 'A4': 'F#4', 'D4': 'B3', 'G#4': 'E4'}
track = json.load(open(f'{NOTES}/rb10_lead_track.json'))            # [start step, end step, midi, level] over the whole song
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
HARMB = []
for b in range(12, 20):
    row = []
    for a, e, m, v in track:
        nm = NAMES[m % 12] + str(m // 12 - 1)
        if not (b * 16 <= a < (b + 1) * 16) or nm not in THIRD: continue
        h = 'B3' if (b % 4 == 2 and nm == 'E4') else THIRD[nm]
        row.append(f'{a - b * 16:.2f}:{h}/{e - a + 0.125:.2f}')
    HARMB.append(' '.join(row))
print('harmony for the second tune:', HARMB)
P0 = PHR('E4', 'A4', 'G#4', 'E4', 'D4')
SOLO = ['0:B3/4 4:F#4/2 6:A4/2 8:B3/4 12:F#4/2 14:E4/2', '0:B3/4 4:A4/2 6:B4/2 ' + P0,
        '0:B3/4 4:F#4/2 6:D4/2 8:B3/4 12:F#4/2 14:A4/2', '0:B3/4 4:A4/2 6:E4/2 ' + P0,
        '0:B3/2 2:D4/2 4:F#4/2 6:A4/2 8:B3/2 10:D4/2 12:F#4/2 14:B4/2', '0:B3/2 2:E4/2 4:A4/2 6:B4/2 ' + P0,
        '0:B3/2 2:D4/2 4:F#4/2 6:B4/2 8:B3/2 10:D4/2 12:F#4/2 14:A4/2', '0:B3/2 2:E4/2 4:A4/4 8.2:E4/1.5 10:D4/0.9 11.3:E4/0.7 12.7:D4/2.1 15:D4/1.6']
def st(y): return np.stack([y, y], 1)
n8 = nb(12) - nb(4)
a1 = orig[nb(20):nb(28)] + st(render(lead, LEAD8, BPM, 8, vel=0.6))[:n8]
a2 = orig[nb(12):nb(20)] + st(render(lead, HARMB, BPM, 8, vel=0.6))[:n8]
a3 = clean[nb(4):nb(12)] + st(layer(SOLO, TEN0 * 2))[:n8]
for k, pre, mid, post in (('theme', orig[nb(16):nb(20)], a1, orig[nb(28):nb(32)]), ('harmB', orig[nb(8):nb(12)], a2, orig[nb(20):nb(24)]),
                          ('solo', orig[nb(16):nb(20)], a3, orig[nb(4):nb(8)])):
    print('more', k, 'loudness dB', round(db(mid), 1)); sf.write(f'{OUT}/rb10_more_{k}.wav', xf(xf(pre, mid), post), SR, subtype='FLOAT')

# ROUND 16: user: 'solo is still not, try make several solos'. FOUR solos, each a different way of soloing ON THE SONG'S
# MATERIAL (clean backing + the song's tenor; range B3-D5; G natural in the G bars, G# elsewhere; nothing sour on the
# tenor's last beat). L1 = default length 1 for 'step:NOTE' tokens.
L1 = lambda rows: [' '.join(t if '/' in t else t + '/1' for t in r.split()) for r in rows]
PH = lambda o, a, b, c, d, e: f'{o}:{a}/1.5 {o + 1.5}:{b}/1.4 {o + 3}:{c}/1.2 {o + 4.1}:{d}/1.8 {o + 6}:{e}/1.8'      # the song's 5-note answer figure, anywhere
AR = lambda o, top, lo, mid: ' '.join(f'{o + i}:{n}/1' for i, n in enumerate([top, lo, mid, top, lo, mid, top, mid]))     # 3+3+2 arpeggio, tune note on top
END = '8:A4/3 11:B4/1 12:A4/2 14.75:D4/1.6'
SOLOS = {
 # 1 MOTIF: the song's own 5-note answer figure, passed around from note to note (twice per bar)
 'motif': [PH(0, 'F#4', 'B4', 'A4', 'F#4', 'E4') + ' ' + PH(8, 'D4', 'F#4', 'E4', 'D4', 'B3'), PH(0, 'E4', 'A4', 'G#4', 'E4', 'C#4') + ' ' + P0,
           PH(0, 'D4', 'G4', 'F#4', 'D4', 'B3') + ' ' + PH(8, 'G4', 'B4', 'A4', 'G4', 'D4'), PH(0, 'E4', 'A4', 'G#4', 'E4', 'C#4') + ' ' + PH(8, 'A4', 'C#5', 'B4', 'A4', 'F#4'),
           PH(0, 'B4', 'D5', 'C#5', 'B4', 'F#4') + ' ' + PH(8, 'F#4', 'B4', 'A4', 'F#4', 'D4'), PH(0, 'A4', 'C#5', 'B4', 'A4', 'E4') + ' ' + P0,
           PH(0, 'G4', 'B4', 'A4', 'G4', 'D4') + ' ' + PH(8, 'B4', 'D5', 'B4', 'G4', 'D4'), PH(0, 'E4', 'A4', 'G#4', 'E4', 'C#4') + ' ' + END],
 # 2 RUNS: quick scale runs that land on the tune's notes exactly where the song plays them
 'runs': L1(['0:B3 1:C#4 2:D4 3:E4 4:F#4/2 6:E4 7:D4 8:B3 9:C#4 10:D4 11:E4 12:F#4/2 14:A4 15:G#4', '0:A4 1:G#4 2:F#4 3:G#4 4:A4/2 6:B4 7:A4 ' + P0,
             '0:B3 1:D4 2:E4 3:D4 4:F#4/2 6:G4 7:A4 8:B4 9:A4 10:G4 11:E4 12:F#4/2 14:E4 15:D4', '0:E4 1:F#4 2:G#4 3:B4 4:A4/2 6:G#4 7:F#4 ' + P0,
             '0:F#4 1:E4 2:D4 3:E4 4:F#4 5:A4 6:B4 7:A4 8:F#4 9:E4 10:D4 11:E4 12:F#4 13:A4 14:B4 15:C#5', '0:C#5 1:B4 2:A4 3:G#4 4:A4/2 6:B4 7:A4 ' + P0,
             '0:B4 1:A4 2:G4 3:F#4 4:G4 5:A4 6:B4 7:D5 8:B4 9:A4 10:G4 11:F#4 12:E4 13:D4 14:E4 15:F#4', '0:A4/2 2:G#4 3:F#4 4:E4/2 6:F#4 7:G#4 ' + END]),
 # 3 ARPEGGIO: broken chords in the bass's 3+3+2 rhythm with the tune's note on top; the song's answer phrase stays
 'arp': [AR(0, 'F#4', 'B3', 'D4') + ' ' + AR(8, 'F#4', 'B3', 'D4'), AR(0, 'A4', 'C#4', 'E4') + ' ' + P0,
         AR(0, 'G4', 'B3', 'D4') + ' ' + AR(8, 'F#4', 'B3', 'D4'), AR(0, 'A4', 'C#4', 'E4') + ' ' + P0,
         AR(0, 'B4', 'D4', 'F#4') + ' ' + AR(8, 'A4', 'D4', 'F#4'), AR(0, 'C#5', 'E4', 'A4') + ' ' + P0,
         AR(0, 'B4', 'D4', 'G4') + ' ' + AR(8, 'D5', 'G4', 'B4'), AR(0, 'C#5', 'E4', 'A4') + ' ' + END],
 # 4 ORNAMENT: the tune itself with quick flicks to the note above and octave pops on the low call
 'ornament': ['0:B3/4 4:F#4/0.5 4.5:G#4/0.5 5:F#4/3 8:B3/4 12:F#4/0.5 12.5:A4/0.5 13:F#4/3', '0:B3/4 4:A4/0.5 4.5:B4/0.5 5:A4/3 ' + P0,
              '0:B3/4 4:F#4/0.5 4.5:G4/0.5 5:F#4/3 8:B3/4 12:F#4/0.5 12.5:G4/0.5 13:F#4/3', '0:B3/4 4:A4/0.5 4.5:B4/0.5 5:A4/3 ' + P0,
              '0:B3/2 2:B4/2 4:F#4/0.5 4.5:G#4/0.5 5:F#4/1 6:A4/2 8:B3/2 10:B4/2 12:F#4/0.5 12.5:A4/0.5 13:F#4/1 14:E4/2', '0:B3/2 2:B4/2 4:A4/0.5 4.5:B4/0.5 5:A4/1 6:C#5/2 ' + P0,
              '0:B3/2 2:B4/2 4:F#4/0.5 4.5:G4/0.5 5:F#4/1 6:D4/2 8:B3/2 10:B4/2 12:F#4/0.5 12.5:G4/0.5 13:F#4/1 14:A4/2',
              '0:B3/2 2:B4/2 4:A4/0.5 4.5:B4/0.5 5:A4/3 8.2:E4/1.5 10:D4/0.9 11.3:E4/0.7 12.7:D4/2.1 15:D4/1.6'],
}
for k, t in SOLOS.items():
    mid = clean[nb(4):nb(12)] + st(layer(t, TEN0 * 2))[:n8]
    print('solo', k, 'loudness dB', round(db(mid), 1)); sf.write(f'{OUT}/rb10_solo_{k}.wav', xf(xf(orig[nb(16):nb(20)], mid), orig[nb(4):nb(8)]), SR, subtype='FLOAT')

# ROUND 17: user on the 4 solos: 'D (ornament) is the only one that is okay, but a bit out of tune, too fast and doesn't
# follow'. Causes on paper: the flicks were 53 ms (too short to hear a pitch = sounds out of tune), the Bm flick went to
# G# (the song plays G# only in the A bars), and the octave pops on the low call were not the song's. D2: flicks are
# full 16ths to a note the song itself uses in that bar (Bm: A, A bars: B, G bars: G), the B3 call is left alone,
# second half moves the flick to the END of the note instead of getting busier. D2H = D2 + the loved third-below harmony.
E11 = '8.2:E4/1.5 10:D4/0.9 11.3:E4/0.7 12.7:D4/2.1 15:D4/1.6'
D2 = ['0:B3/4 4:F#4/1 5:A4/1 6:F#4/2 8:B3/4 12:F#4/1 13:A4/1 14:F#4/2', '0:B3/4 4:A4/1 5:B4/1 6:A4/2 ' + P0,
      '0:B3/4 4:F#4/1 5:G4/1 6:F#4/2 8:B3/4 12:F#4/1 13:G4/1 14:F#4/2', '0:B3/4 4:A4/1 5:B4/1 6:A4/2 ' + P0,
      '0:B3/4 4:F#4/2 6:A4/1 7:F#4/1 8:B3/4 12:F#4/2 14:E4/1 15:F#4/1', '0:B3/4 4:A4/2 6:B4/1 7:A4/1 ' + P0,
      '0:B3/4 4:F#4/2 6:G4/1 7:F#4/1 8:B3/4 12:F#4/2 14:D4/1 15:F#4/1', '0:B3/4 4:A4/4 ' + E11]
for k, extra in (('d2', None), ('d2h', HARM8)):
    y = layer(D2, TEN0 * 2) + (render(lead, extra, BPM, 8, vel=0.5) if extra else 0)
    mid = clean[nb(4):nb(12)] + st(y)[:n8]
    print('solo', k, 'loudness dB', round(db(mid), 1)); sf.write(f'{OUT}/rb10_solo_{k}.wav', xf(xf(orig[nb(16):nb(20)], mid), orig[nb(4):nb(8)]), SR, subtype='FLOAT')

# ROUND 18: MIX-UP. The board letters its cards itself, 'pick' cards FIRST: in round 16 the user's 'D' was the MOTIF solo
# (the answer figure), not the 4th solo (ornament) that round 17 reworked. (make-board11.py now tags every card 'new' so
# the letters follow the order added, and titles carry no numbers of their own.)
# MOTIF solo reworked for 'a bit out of tune, too fast, doesn't follow': ONE figure per bar instead of two, and the first
# half of every bar is the song's own call + answer note (so it follows the tune); the figure sits where the song has
# its own figure (second half), in the A bars it IS the song's phrase; second pass a third higher on Bm / G.
M2 = ['0:B3/4 4:F#4/4 ' + PH(8, 'D4', 'F#4', 'E4', 'D4', 'B3'), '0:B3/4 4:A4/4 ' + P0,
      '0:B3/4 4:F#4/4 ' + PH(8, 'D4', 'G4', 'F#4', 'D4', 'B3'), '0:B3/4 4:A4/4 ' + P0,
      '0:B3/4 4:F#4/4 ' + PH(8, 'F#4', 'B4', 'A4', 'F#4', 'D4'), '0:B3/4 4:A4/4 ' + P0,
      '0:B3/4 4:F#4/4 ' + PH(8, 'G4', 'B4', 'A4', 'G4', 'D4'), '0:B3/4 4:A4/4 ' + E11]
H2 = ['4:D4/4', HARM[1]] * 3 + ['4:D4/4', '4:F#4/4 ' + HARM8[7].split(' ', 2)[2]]     # harmony under the song's own notes only
for k, extra in (('motif2', None), ('motif2h', H2)):
    y = layer(M2, TEN0 * 2) + (render(lead, extra, BPM, 8, vel=0.5) if extra else 0)
    mid = clean[nb(4):nb(12)] + st(y)[:n8]
    print('solo', k, 'loudness dB', round(db(mid), 1)); sf.write(f'{OUT}/rb10_solo_{k}.wav', xf(xf(orig[nb(16):nb(20)], mid), orig[nb(4):nb(8)]), SR, subtype='FLOAT')

# MELODY EDITOR FILES (round 19, user: 'make it on the music editor, I'll try edit the melody'): the 8-bar loop (bars 4-11)
# as exact-length mono WAVs at 0.7 gain (mp3 padding would shift the loop), + the presets and the lead for melody-editor.html.
ED = 0.7
# FOUR LAYERS the page switches on / off (user: 'make a separate section for drum and bass too' = on / off switches):
# drums + bass + soft = the no-tune backing; drums + bass + tune = the real song exactly (tune holds the real soft voice).
hp15 = ss.sosfiltfilt(ss.butter(4, 1500, 'highpass', fs=SR, output='sos'), rest, axis=0)      # the drums' top end the stems lost
lp15 = ss.sosfiltfilt(ss.butter(4, 150, 'lowpass', fs=SR, output='sos'), mel, axis=0)        # bass leaked into the melody stems
for k, y in {'drums': drums + hp15, 'bass': bass + lp15, 'tune': orig - clean}.items():
    sf.write(f'{OUT}/ed_{k}.wav', y[nb(4):nb(12)].mean(1) * ED, SR, subtype='PCM_16')
sf.write(f'{OUT}/ed_soft.wav', render(soft, TEN0 * 2, BPM, 8)[:n8] * ED, SR, subtype='PCM_16')
# THE SONG IS IN 3/4 (user, round 19; measured: every onset sits on a third of the 140 beat, the bass plays 3 even quarters per
# half 'bar'): quarter = 210 bpm, one 3/4 bar = 6 eighths, the 8-bar loop here = 16 bars of 3/4, chords change every 2 bars.
# The editor's grid unit = one eighth (a third of the old beat); the old 16th-step lines land on it almost exactly.
E8 = 60 / BPM / 3
def as_notes(line):
    out = {}
    for a, b, m in steps(line, BPM):
        st = int(round(a / E8 - 0.01)); out[(st, m)] = [st, max(1, int(round(b / E8)) - st), m]
    return sorted(out.values())
# BAR = 3 squares (user's count: each long tune note is one '1-2-3' bar): the loop = 32 bars, a chord lasts 4 bars.
# HEARD (round 20): what the song REALLY plays, per 2 bars and per note name, 0..1 = the strongest of bass / low voice / tune there
# (each layer's chroma, tuned 15 cents flat, scaled to its own loudest note). The studio's default guide draws this, because the
# textbook chord rows were wrong for this song: the bass leans on C# in the G bars and the Bm bars hold no D at all, so the user's
# own by-ear melody (C#5 over Bm and G) fitted the song and Claude's 'corrected' chord-tone copy did not.
import librosa
def heard():
    win = []
    for k in ('bass', 'soft', 'tune'):
        y = sf.read(f'{OUT}/ed_{k}.wav')[0]; C = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=512, tuning=-0.15, bins_per_octave=36); t = np.arange(C.shape[1]) * 512 / SR
        rows = []
        for w in range(16):
            v = C[:, (t >= w * 6 * E8) & (t < (w + 1) * 6 * E8)].mean(1); rows.append(v / v.max())
        win.append(rows)
    return [[round(float(max(win[l][w][pc] for l in range(3))), 2) for pc in range(12)] for w in range(16)]
json.dump({'step': E8, 'perBar': 3, 'bars': 32, 'heard': heard(), 'gain': ED, 'lead': lead.save(), 'chords': (['Bm'] * 4 + ['A'] * 4 + ['G'] * 4 + ['A'] * 4) * 2,
           'presets': {'tune': as_notes(LEAD8), 'harmony': as_notes(HARM8)}}, open(f'{OUT}/editor.json', 'w'))
