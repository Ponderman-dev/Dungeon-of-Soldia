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
# THE SONG'S OWN MELODY LAYER, bars 4-7 (read off the layer's spectrum per 16th step). It is only TWO voices:
#  LEAD = one pulse line that answers itself: a low B3 for a beat, then the high note for a beat (call and response);
#  TENOR = a soft, near-sine voice (like the bass) in long notes: three dotted hits on the chord note, then a walk-down.
# (Round 11's first try put buzzy pulse chords + 8th-note arps under a busy tune: none of that is in the song.)
LEAD0 = ['0:B3/4 4:F#4/4 8:B3/4 12:F#4/4', '0:B3/4 4:A4/4 8:E4/1 9:A4/2 11:G#4/1 12:E4/2 15:D4/1'] * 2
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
NEW = [  # 8 new bars in the song's own manner: the low B3 call stays, the answers are new and climb (D5, E5, F#5)
 '0:B3/4 4:D5/4 8:B3/4 12:C#5/2 14:B4/2',
 '0:B3/4 4:C#5/4 8:A4/1 9:C#5/2 11:B4/1 12:A4/2 15:E4/1',
 '0:B3/4 4:D5/4 8:B3/4 12:E5/2 14:D5/2',
 '0:B3/4 4:C#5/4 8:E5/1 9:C#5/2 11:B4/1 12:A4/2 15:G#4/1',
 '0:B3/4 4:F#5/4 8:B3/4 12:E5/2 14:D5/2',
 '0:B3/4 4:E5/4 8:C#5/1 9:E5/2 11:D5/1 12:C#5/2 15:A4/1',
 '0:B3/4 4:D5/4 8:B3/4 12:B4/2 14:D5/2',
 '0:B3/4 4:C#5/4 8:A4/1 9:C#5/2 11:B4/1 12:G#4/2 15:E4/1']
add = layer(NEW, TEN0 * 2)
back = backing[nb(4):nb(12)]                       # the song's own drums + bass, bars 4-11
new = back + np.stack([add, add], 1)[:len(back)]
cov = backing[nb(4):nb(8)] + np.stack([cover, cover], 1)[:nb(4)]
ref = orig[nb(4):nb(12)]
print('loudness dB: song bars 4-11', round(db(ref), 1), ' new part', round(db(new), 1), ' peak', round(float(abs(new).max()), 2))
def xf(a, b, n=132):                                       # join on the bar line: 3 ms fade out / in, the length never changes
    w = np.linspace(0, 1, n)[:, None]; a = a.copy(); b = b.copy(); a[-n:] *= 1 - w; b[:n] *= w; return np.concatenate([a, b])
sf.write(f'{OUT}/rb10_newpart.wav', xf(xf(orig[nb(16):nb(20)], new), orig[nb(4):nb(8)]), SR, subtype='FLOAT')     # 4 bars song, 8 new, 4 song
sf.write(f'{OUT}/rb10_cover.wav', xf(orig[nb(4):nb(8)], cov), SR, subtype='FLOAT')                   # the real 4 bars, then my replay of them
sf.write(f'{OUT}/rb10_ext.wav', xf(orig, new), SR, subtype='FLOAT')                                               # whole song + the new part (loops)
