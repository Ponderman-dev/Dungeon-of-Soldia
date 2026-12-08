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
notes = [(s, e, p) for s, e, p, a in json.load(open(f'{NOTES}/rb10_mel.json'))
         if 62 <= p <= 73 and e - s >= 1.8 * S16 and 4 * BAR <= s < 20 * BAR]     # the lead of bars 4-19
fr, g, lev, cents = fit_filter(mel.mean(1), notes)
lead = Inst(fr, g, lev, cents)      # the song sits ~15 cents under concert pitch: the new notes must too
print('lead filter', [(int(f), round(x, 1)) for f, x in zip(fr, g)], 'level', round(lev, 4), 'tuning cents', round(cents, 1), 'notes', len(notes))
json.dump({'rb10_lead': lead.save()}, open(f'{OUT}/instruments.json', 'w'), indent=1)
# check: one resynthesised note against the same note in the song (harmonics 1-10, dB)
s, e, p = [n for n in notes if n[2] == 66][0]
a = harmonics(mel.mean(1), tune(mel.mean(1), hz(p), s + .3 * (e - s), s + .85 * (e - s)), s + .3 * (e - s), s + .85 * (e - s), 10); y = lead.note(p, e - s)
b = harmonics(y, tune(y, hz(p), .3 * (e - s), .85 * (e - s)), .3 * (e - s), .85 * (e - s), 10)
print('song F#4', (20 * np.log10(a)).round(0)); print('mine F#4', (20 * np.log10(b + 1e-9)).round(0))

SOLO = [  # 8 new bars over Bm | A | G | A (x2): an answer to the song's own tune, in ITS range (D4-E5) with its G# colour
 '0:F#4/3 3:B4/3 6:D5/2 8:C#5/3 11:B4/3 14:A4/2',
 '0:A4/3 3:C#5/3 6:E4/2 8:A4/4 12:G#4/2 14:E4/2',
 '0:G4/3 3:B4/3 6:D5/2 8:E5/3 11:D5/3 14:B4/2',
 '0:C#5/6 6:B4/2 8:A4/3 11:G#4/1 12:E4/2 14:A4/2',
 '0:D5/3 3:D5/1 4:B4/2 6:F#4/2 8:D5/3 11:C#5/3 14:B4/2',
 '0:C#5/3 3:C#5/1 4:A4/2 6:E4/2 8:C#5/3 11:B4/3 14:A4/2',
 '0:B4/3 3:G4/3 6:D4/2 8:G4/3 11:B4/3 14:D5/2',
 '0:E5/4 4:D5/2 6:C#5/2 8:A4/4 12:G#4/2 14:E4/2']
CH = (['B2', 'F#3', 'B3', 'D4'], ['A2', 'E3', 'A3', 'C#4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C#4'])
def arp(ch): return ' '.join(f'{i*2}:{ch[i % len(ch)]}/2' for i in range(8))
ARP = [arp([c[2], c[3], c[1], c[3]]) for c in CH] * 2            # 8th-note chord tones under the tune
PAD = [' '.join(f'0:{n}/16' for n in c[:3]) for c in CH] * 2          # held chord, the song's low-middle warmth (150-400 Hz)
solo = render(lead, SOLO, BPM, 8, vel=0.85); arps = render(lead, ARP, BPM, 8, vel=0.3); pad = render(lead, PAD, BPM, 8, vel=0.6)
back = (drums + bass)[nb(4):nb(12)]                       # the song's own drums + bass, bars 4-11
new = back + np.stack([solo + arps * 0.8 + pad, solo + arps + pad * 0.8], 1)[:len(back)]
ref = orig[nb(4):nb(12)]
print('loudness dB: song bars 4-11', round(db(ref), 1), ' new part', round(db(new), 1), ' peak', round(float(abs(new).max()), 2))
def xf(a, b, n=132):                                       # join on the bar line: 3 ms fade out / in, the length never changes
    w = np.linspace(0, 1, n)[:, None]; a = a.copy(); b = b.copy(); a[-n:] *= 1 - w; b[:n] *= w; return np.concatenate([a, b])
sf.write(f'{OUT}/rb10_newpart.wav', xf(xf(orig[nb(16):nb(20)], new), orig[nb(4):nb(8)]), SR, subtype='FLOAT')     # 4 bars song, 8 new, 4 song
sf.write(f'{OUT}/rb10_ext.wav', xf(orig, new), SR, subtype='FLOAT')                                               # whole song + the new part (loops)
