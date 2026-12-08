# IMITATED INSTRUMENTS (session 66; user: 'we need to actually imitate the sounds'). The loved battle songs (Pixel-boy RPG
# Battle Theme 8 / 10, CC0) were split into layers with Demucs (htdemucs_6s: drums / bass / the rest) and MEASURED:
#   lead = a 25% PULSE wave (every 4th harmonic missing), low-passed, DRY (no reverb: -20 dB within 40 ms of note end),
#          flat sustain, no vibrato, ~15 ms attack, ~30 ms release, centre.   bass (RPG 10) = near sine.
# This file = the measuring (fit_filter) + a tiny additive synth that plays notes with the measured tone, and the
# builder of NEW SECTIONS that sit on the song's own drum + bass layers.
# Usage: python3 imitate.py <stems dir> <out dir>      stems dir has 6s/<song>_<stem>.wav (an/sep.py recipe in sound.md)
import sys, os, json, numpy as np, soundfile as sf
SR = 44100
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(name):
    n = NOTE[name[0]]; r = name[1:]
    if r[0] == '#': n += 1; r = r[1:]
    return n + 12 * (int(r) + 1)
def pulse_amp(k, duty=0.25): return abs(np.sin(np.pi * k * duty)) / k

def harmonics(y, f0, t0, t1, kmax):
    """median amplitude of each harmonic of f0 over [t0, t1] (mono y)."""
    seg = y[int(t0 * SR):int(t1 * SR)]; t = np.arange(len(seg)) / SR; w = np.hanning(len(seg))
    return np.array([abs((seg * w * np.exp(-2j * np.pi * k * f0 * t)).sum()) / w.sum() * 2 for k in range(1, kmax + 1)])

def tune(y, f0, t0, t1):
    """the note's real pitch (the songs are not exactly on 440): best of +-35 cents by the first 3 harmonics."""
    c = np.linspace(-35, 35, 36); v = [harmonics(y, f0 * 2 ** (x / 1200), t0, t1, 3).sum() for x in c]
    return f0 * 2 ** (c[int(np.argmax(v))] / 1200)

def fit_filter(y, notes, duty=0.25):
    """notes = [(start s, end s, midi)]: tone filter of the instrument = measured harmonic / ideal pulse harmonic, pooled over
    all notes by absolute frequency. Returns (freqs, gain dB) + the level of the ideal wave (amplitude scale)."""
    pts = []; lev = []; cents = []
    for s, e, m in notes:
        f0 = tune(y, hz(m), s + 0.3 * (e - s), s + 0.85 * (e - s)); kmax = int(9000 / f0); cents.append(1200 * np.log2(f0 / hz(m)))
        h = harmonics(y, f0, s + 0.3 * (e - s), s + 0.85 * (e - s), kmax)
        ideal = np.array([pulse_amp(k, duty) for k in range(1, kmax + 1)])
        ok = ideal > 0.05                     # skip the missing harmonics (4, 8, ...): they only hold other instruments
        scale = np.median(h[:3] / ideal[:3]); lev.append(scale)
        for k in np.where(ok)[0]: pts.append(((k + 1) * f0, 20 * np.log10(h[k] / (ideal[k] * scale) + 1e-9)))
    pts = np.array(pts); edges = np.geomspace(250, 9000, 16); fr = []; g = []
    for a, b in zip(edges[:-1], edges[1:]):
        sel = pts[(pts[:, 0] >= a) & (pts[:, 0] < b)]
        if len(sel) >= 3: fr.append(np.sqrt(a * b)); g.append(float(np.median(sel[:, 1])))
    return np.array(fr), np.array(g), float(np.median(lev)), float(np.median(cents))

class Inst:
    def __init__(self, fr, gdb, level, cents=0.0, duty=0.25, attack=0.015, release=0.03):
        self.cents = cents
        self.fr, self.gdb, self.level, self.duty, self.attack, self.release = np.array(fr), np.array(gdb), level, duty, attack, release
    def note(self, m, dur, vel=1.0):
        f0 = hz(m) * 2 ** (self.cents / 1200); n = int((dur + self.release) * SR); t = np.arange(n) / SR; y = np.zeros(n)
        for k in range(1, int(10000 / f0) + 1):
            a = pulse_amp(k, self.duty)
            if a < 1e-4: continue
            g = 10 ** (np.interp(np.log(k * f0), np.log(self.fr), self.gdb) / 20)
            y += a * g * np.cos(2 * np.pi * k * f0 * t)
        env = np.minimum(1, t / self.attack) * np.minimum(1, np.maximum(0, (dur + self.release - t) / self.release))
        return y * env * self.level * vel
    def save(self): return dict(fr=self.fr.round(1).tolist(), gdb=self.gdb.round(2).tolist(), level=self.level, cents=self.cents, duty=self.duty, attack=self.attack, release=self.release)

def render(inst, line, bpm, bars, vel=1.0):
    """line = one string per bar: 'step:NOTE/len ...' in 16th steps."""
    s16 = 60 / bpm / 4; out = np.zeros(int(bars * 16 * s16 * SR) + SR)
    for b, row in enumerate(line):
        for tok in row.split():
            st, rest = tok.split(':'); nm, ln = rest.split('/')
            y = inst.note(midi(nm), float(ln) * s16 - 0.012, vel); a = int((b * 16 + float(st)) * s16 * SR)
            out[a:a + len(y)] += y
    return out[:int(round(bars * 16 * s16 * SR))]
def db(x): return 10 * np.log10((x ** 2).mean() + 1e-12)
