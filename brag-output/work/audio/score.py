"""The film's soundtrack: 120 BPM, D major, every hit placed on its moment in the picture."""
import json, sys, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, 'audio')
from synth import *
END = 45.0; N = int((END + 3) * SR); B = 0.5; S16 = 0.125
nz = lambda x, seed: (lambda s: s - np.floor(s))(np.sin(x * 127.1 + seed * 311.7) * 43758.5453)   # same scatter as the film

class Bus:
    def __init__(self): self.dry = np.zeros((N, 2)); self.room = np.zeros((N, 2)); self.hall = np.zeros((N, 2))
    def put(self, t, x, g=0.0, pan=0.0, room=-14, hall=-60):
        if x.ndim == 1: a = (np.clip(pan, -1, 1) + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.19
        elif pan: x = x * np.array([min(1, 1 - pan), min(1, 1 + pan)])
        i = int(round(t * SR)); x = x * db(g); j = max(0, -i); m = min(len(x) - j, N - i - j)
        if m <= 0: return
        s = slice(i + j, i + j + m); self.dry[s] += x[j:j + m]
        if room > -50: self.room[s] += x[j:j + m] * db(room)
        if hall > -50: self.hall[s] += x[j:j + m] * db(hall)
class Music:
    def __init__(self): self.drums, self.bass, self.keys, self.pads = Bus(), Bus(), Bus(), Bus(); self.kicks = []
M1, M2, X = Music(), Music(), Bus()

CH = {'D': ['D3', 'A3', 'C#4', 'E4', 'F#4'], 'Bm': ['B2', 'F#3', 'A3', 'D4', 'E4'], 'G': ['G2', 'D3', 'B3', 'F#4', 'A4'], 'Em': ['E3', 'G3', 'B3', 'D4', 'F#4'], 'A': ['A2', 'E3', 'G3', 'B3', 'D4'], 'A13': ['A2', 'G3', 'B3', 'D4', 'F#4'], 'D/F#': ['F#2', 'D3', 'A3', 'E4', 'F#4'], 'D6': ['D3', 'A3', 'B3', 'E4', 'F#4']}
ROOT = {'D': 'D2', 'Bm': 'B1', 'G': 'G1', 'Em': 'E2', 'A': 'A1', 'A13': 'A1', 'D/F#': 'F#1', 'D6': 'D2'}
RIFF = [(0, 'F#5', .9), (3, 'A5', .74), (6, 'B5', .85), (8, 'A5', .58), (11, 'F#5', .74), (14, 'E5', .64), (16, 'D5', .9), (19, 'E5', .6), (22, 'F#5', .8), (24, 'A5', .7), (27, 'E5', .7), (30, 'F#5', .55)]
RIFF2 = [(0, 'A5', .9), (2, 'B5', .6), (3, 'D6', .8), (6, 'B5', .8), (8, 'A5', .7), (11, 'F#5', .72), (14, 'A5', .62), (16, 'E5', .9), (19, 'F#5', .62), (22, 'A5', .85), (24, 'B5', .7), (27, 'F#5', .74), (30, 'E5', .55)]
swing = lambda k: 0.010 if k % 2 else 0.0
hum = lambda a=0.05: 1 + rng.uniform(-a, a)

def chord(m, t, name, dur, g=-15, stab=True, bright=8, padg=-19, hall=-13, pl=1.0):
    notes = [hz(x) for x in CH[name]]
    if stab:
        for i, f in enumerate(notes):
            m.keys.put(t + i * 0.004, ep(f, 0.62 * hum(), min(dur + 0.6, 2.4), hold=dur * 0.9), g - 2, (i - 2) * 0.22, room=-12, hall=-17)
            if i: m.keys.put(t + i * 0.004, pluck(f, 0.7 * hum(), min(dur + 0.4, 1.6), hold=dur * 0.8, bright=pl), g - 1.5, (i - 2.5) * 0.16, room=-13, hall=-16)
    if padg > -50: m.pads.put(t - 0.02, pad(notes[1:], dur, bright, attack=0.09, release=0.35), padg, 0, room=-60, hall=hall)
def bassline(m, t, name, steps, g=-9.5):
    for s, d, o, v in steps: m.bass.put(t + s * S16, bass(hz(ROOT[name]) * o, d * S16, v * hum(0.03)), g - 3.5, 0, room=-60)
TRES = [(0, 2.2, 1, 1), (3, 1.4, 1, .72), (6, 1.5, 2, .8)]
def drums(m, t, steps16, k=(), c=(), h=(), oh=(), sh=True, g=0, snaps=False):
    for s in range(steps16):
        b = s % 16; at = t + s * S16
        if b in k: v = 1 if b in (0, 8) else .8; m.drums.put(at, kick(v), -9.5 + g, 0, room=-30); m.kicks.append((at, v))
        if b in c: (m.drums.put(at, clap(hum()), -9.5 + g, 0.02, room=-9, hall=-20), m.drums.put(at, snap(.8), -14 + g, -0.1, room=-10))
        if snaps and b in snaps: m.drums.put(at, snap(hum()), -13.5 + g, 0.12, room=-6, hall=-17)
        if b in h: m.drums.put(at + swing(s), hat(hum(.12)), -18.5 + g, 0.28, room=-22)
        if b in oh: m.drums.put(at, hat(hum(), 0.075), -18.5 + g, 0.24, room=-18)
        if sh: m.drums.put(at + swing(s), shaker((1 if b % 4 == 2 else .62 if b % 2 == 0 else .45) * hum(.1)), -19.5 + g, -0.32, room=-20)
def riff(m, t, bars, notes=RIFF, g=-13.5, start=0, octave=False, inst=marimba, stop=None):
    for rep in range(int(np.ceil(bars / 2))):
        for s, n, v in notes:
            q = s + rep * 32
            if q < start or q >= bars * 16 or (stop is not None and q >= stop): continue
            at = t + q * S16 + swing(s); m.keys.put(at, inst(hz(n), v * hum()), g, 0.25 * np.sin(q), room=-11, hall=-17)
            if octave: m.keys.put(at, bell(hz(n) * 2, v * .5, 1.2), g - 9, -0.25 * np.sin(q), room=-20, hall=-12)

# ================= 0-8 s: a tap, a voice, letters =================
X.put(0.335, thud(1, 92.5), -9, 0, room=-16); X.put(0.33, tick(1500), -17, 0, room=-14)
for i in range(19): d = abs(i - 9) * 0.016; X.put(0.5 + d, marimba(hz(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6', 'B6'][abs(i - 9)]), .5, .5), -25, (i - 9) / 12, room=-10, hall=-18)
X.put(0.46, whoosh(0.34, 500, 4200, .35), -23, 0, hall=-18)
W = [0.5, 0.74, 1.0, 1.22]; wordof = [0] * 5 + [1] * 2 + [2] * 3 + [3] * 9; scale = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6']
for i, w in enumerate(wordof):
    k = i - [0, 5, 7, 10][w]; at = W[w] + k * (0.062 if w == 3 else 0.05) - 0.03 + 0.533; X.put(at, marimba(hz(scale[i]), .45, .6), -25 if at < 1.95 else -21, (i - 9) / 11, room=-10, hall=-19); X.put(at, thud(.6, hz(['D3', 'E3', 'F#3', 'A3'][i % 4])), -27, (i - 9) / 11, room=-14)
M1.pads.put(0.0, pad([hz('D3'), hz('A3'), hz('D4')], 2.3, 4, attack=0.6, release=0.6), -31, 0, room=-60, hall=-14)
chord(M1, 2.5, 'D', 1.35, -17, padg=-23); bassline(M1, 2.5, 'D', [(0, 3, 1, .9), (6, 1.6, 2, .7), (8, 2, 1, .8)], -12)
for s, n, v in [(0, 'D5', .8), (2, 'F#5', .7), (4, 'A5', .8), (6, 'B5', .8), (8, 'A5', .7), (10, 'F#5', .7)]: M1.keys.put(2.5 + s * S16, marimba(hz(n), v), -14, .25 * np.sin(s), room=-10, hall=-17)
for at in (3.0, 3.5): M1.drums.put(at, snap(), -14, .1, room=-6, hall=-16)
drums(M1, 2.5, 11, sh=True, g=-2)
for at, n, p in [(3.96, 'A4', -.45), (4.01, 'B4', -.38), (4.20, 'D5', .05), (4.25, 'E5', .1), (4.30, 'F#5', .15), (4.46, 'A5', .6)]: X.put(at, boing(hz(n), 1), -14.5, p, room=-12, hall=-22); X.put(at, pop(hz(n) * 1.5), -20, p, room=-12)
arc = whoosh(1.05, 260, 2600, .55, 1.0); arc *= np.stack([np.linspace(1, .35, len(arc)), np.linspace(.35, 1, len(arc))], 1); X.put(4.66, arc, -14, 0, hall=-17)
for k, n in enumerate(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6']): X.put(5.07 + .085 * k, flip(), -22, -.5 + k * .06, room=-12); X.put(5.07 + .085 * k, marimba(hz(n), .7, .8), -19, -.5 + k * .06, room=-10, hall=-16)
for k in range(5): X.put(4.72 + (4 - k) * .07 + .86, tom(hz(['F#3', 'E3', 'D3', 'B2', 'A2'][k]), 1, .1), -17, .25 + .1 * k, room=-10)
chord(M1, 5.5, 'G', 1.0, -15, padg=-20); chord(M1, 6.5, 'A13', 1.35, -15, padg=-19); bassline(M1, 5.5, 'G', [(0, 3, 2, .95), (6, 1.5, 2, .7)], -11); bassline(M1, 6.5, 'A13', [(0, 3, 2, .95), (6, 3, 2, .8)], -11)
for at, n, v in [(6.0, 'B5', .8), (6.25, 'A5', .7), (6.5, 'F#5', .8), (6.875, 'E5', .6), (7.0, 'F#5', .75), (7.25, 'A5', .85)]: M1.keys.put(at, marimba(hz(n), v), -14, .2 * np.sin(at * 9), room=-10, hall=-16)
for at in (6.0, 7.0): M1.drums.put(at, snap(), -13.5, .1, room=-6, hall=-16)
for at in (5.5, 6.5): M1.drums.put(at, kick(.8), -10, 0); M1.kicks.append((at, .8))
drums(M1, 5.5, 16, sh=True, g=-1)
X.put(6.35, riser(1.57, 300, 8500), -15, 0, hall=-16)
for i, at in enumerate(np.arange(7.5, 7.9, 1 / 16)): M1.drums.put(at, tom(hz(['D3', 'E3', 'F#3', 'A3', 'B3', 'D4', 'E4'][min(6, i)]), .55 + .06 * i, .09), -15, -.3 + .1 * i, room=-10)
for c, n in enumerate(['D5', 'F#5', 'A5', 'B5', 'D6', 'F#6', 'A6', 'B6']): X.put(7.5 + .024 * c, marimba(hz(n), .7, .7), -18, -.6 + .15 * c, room=-10, hall=-15)
X.put(7.6, glide(980, 190, .38), -22, .1, hall=-14)

# ================= 8-14 s: two signs =================
def slam(t, g=0, size=1.0): X.put(t, boom(1, 36.71, 1.2 * size), -6.5 + g, 0, room=-40); X.put(t, crash(2.0, 1), -19 + g, 0, hall=-14); X.put(t, clap(1), -14 + g, 0, room=-8, hall=-12)
slam(8.0, 1.0); X.put(8.0, thud(1, 73.4), -9, .05, room=-10); X.put(7.98, whoosh(.7, 350, 3000, .25, 1.1), -19, 0, hall=-16)
K1 = (0, 6, 8); drums(M1, 8.0, 46, k=K1, c=(4, 12), h=(0, 4, 8, 12), oh=(2, 6, 10, 14))
for t, n in [(8, 'D'), (9, 'Bm'), (10, 'G'), (11, 'Bm'), (12, 'G'), (13, 'A13')]:
    chord(M1, t, n, .62 if t != 13 else .7, -14.5, padg=-21); bassline(M1, t, n, TRES if t != 13 else [(0, 2.2, 1, 1), (3, 1.4, 1, .75)])
    M1.keys.put(t + .75, ep(hz(CH[n][3]), .4, .5, hold=.12), -17, .3, room=-12); M1.keys.put(t + .75, ep(hz(CH[n][4]), .4, .5, hold=.12), -17, -.3, room=-12)
riff(M1, 8.0, 3, start=0, stop=46)
X.put(8.41, pop(520), -15.5, .1, room=-12); X.put(10.72, sweep(.3, lambda k: 600 + 3800 * k, .8, lambda k: k ** 2), -24, 0); X.put(10.98, whoosh(.75, 220, 2400, .2, 1.1), -15, 0, hall=-15); X.put(11.0, boom(1, 46.25, 1.0), -9.5, 0); X.put(11.0, crash(1.6), -23, 0, hall=-14); X.put(11.1, tick(1900), -21, .15, room=-12); X.put(11.2, tom(92.5, 1, .22), -12, 0, room=-9, hall=-18)
rev = crash(1.2)[::-1]; X.put(12.82, rev, -21, 0, hall=-16)

# ================= 14-17.7 s: namaste =================
M1.drums.put(14.0, tabla('dha'), -8.5, -.05, room=-9, hall=-16); X.put(14.0, boom(.9, 36.71, .9), -11, 0); X.put(14.02, rim(), -17, -.3, room=-8); X.put(14.03, thud(1, 146.8), -14, .2, room=-9); X.put(13.98, whoosh(.7, 260, 2600, .25, 1.1), -17, 0, hall=-15)
for i, (n, at) in enumerate([('D2', 14.0), ('A2', 14.0), ('D3', 14.5), ('D3', 15.0), ('D2', 15.5), ('A2', 16.0), ('D3', 16.5), ('D3', 17.0), ('D2', 17.4)]): M1.pads.put(at, tanpura(hz(n), 3.2)[:int((18.0 - at) * SR)], -21 if n != 'D2' else -20, (-.35, .35, -.15, .15)[i % 4], room=-20, hall=-15)
for i, n in enumerate(['D4', 'A4', 'D5', 'F#5', 'A5']): M1.keys.put(14.0 + i * .022, santoor(hz(n), .8), -16, -.3 + i * .15, room=-12, hall=-13)
for k, bol in enumerate(['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhin', 'na'] * 2):
    at = 14 + k * .25
    if 0 < k < 15: M1.drums.put(at + (.006 if k % 2 else 0), tabla(bol, (.72 if k < 4 else .95) * hum(.06)), -12.5 if k < 4 else -10, (-.18 if bol in ('ge', 'ka') else .14), room=-10, hall=-20)
for at, v in [(15.125, .5), (15.625, .55), (16.125, .5), (16.375, .6), (16.875, .5), (17.125, .6)]: M1.drums.put(at, tabla('ti', v), -14, .22, room=-11)
for i, at in enumerate(np.arange(17.25, 17.7, 1 / 16)): M1.drums.put(at, tabla('na' if i % 2 else 'dhin', .5 + .07 * i), -12, .1 * (-1) ** i, room=-10)
SAN = [(15.0, 'F#5', .8), (15.0625, 'F#5', .5), (15.125, 'F#5', .6), (15.25, 'A5', .8), (15.5, 'B5', .85), (15.625, 'A5', .6), (15.75, 'F#5', .7), (16.0, 'D6', .9), (16.0625, 'D6', .5), (16.125, 'D6', .6), (16.1875, 'D6', .5), (16.25, 'C#6', .75), (16.375, 'B5', .7), (16.5, 'A5', .85), (16.75, 'F#5', .7), (17.0, 'E5', .8), (17.125, 'F#5', .7), (17.25, 'A5', .8), (17.375, 'B5', .8), (17.5, 'D6', .9), (17.625, 'E6', .95)]
for at, n, v in SAN: M1.keys.put(at, santoor(hz(n), v), -14.5, .2 * np.sin(at * 7), room=-12, hall=-13)
bassline(M1, 15.0, 'D', [(0, 3, 1, .8), (8, 3, 1, .8), (14, 1.6, 2, .7), (16, 4, 1, .85)], -13); X.put(14.81, pop(500), -18, 0, room=-12)
for at, g in [(14.32, -23), (14.62, -27), (14.95, -31)]: X.put(at, rim(), g, .3, room=-8)

# ================= 17.7-23 s: the phone =================
fly = whoosh(1.15, 200, 2600, .32, 1.1); X.put(17.62, fly, -11.5, 0, hall=-14); X.put(17.7, glide(320, 90, .5), -17, 0, hall=-18)
drums(M1, 18.0, 32, k=K1, c=(4, 12), h=(0, 4, 8, 12), oh=(2, 6, 10, 14))
for t, n, d in [(18, 'G', .62), (19, 'A', .62), (20, 'A13', .4), (20.5, 'D', .95), (21.5, 'Bm', .42)]: chord(M1, t, n, d, -14.5, padg=-21); bassline(M1, t, n, TRES if d > .5 else [(0, 2, 1, 1), (3, .8, 1, .7)])
riff(M1, 18.0, 2, notes=RIFF2, stop=32)
for k in range(6): X.put(18.92 + .028 * k, pop(420 + 70 * k, 1, 1.6, .035), -22, -.1 + .12 * k, room=-12)
for k in range(9): X.put(19.2 + .1 * k, keyclick(), -8.5, .36, room=-13)
X.put(20.37, thud(1, 123.5), -12, .45, room=-13); X.put(20.37, tick(1700), -13, .45, room=-12); X.put(20.48, whoosh(.6, 300, 3000, .22), -17, .3, hall=-16); X.put(20.5, boom(1, 36.71, .8), -12, 0); X.put(20.63, pop(440, 1, 2, .07), -12, .3, room=-10, hall=-20)
X.put(21.72, sweep(.42, lambda k: 500 + 5200 * k ** 2, .8, lambda k: k ** 2), -17, .2, hall=-18)
for k in range(9): X.put(21.9 + .022 * k, pop(520 + 85 * k, 1, 1.7, .03), -21, [-.2, .7, .1, .8, 0, .6, -.1, .5, .3][k], room=-11)
for t, n in [(22.0, 'Em'), (22.5, 'A13')]: chord(M1, t, n, .47, -14.5, padg=-17, bright=11); bassline(M1, t, n, [(0, 1.4, 1, 1), (2, 1.2, 1, .8)], -10)
for i, at in enumerate(np.arange(22.0, 22.86, S16)): M1.drums.put(at, snap(.4 + .08 * i), -15, .1, room=-7, hall=-17); M1.drums.put(at, tom(hz(['B2', 'D3', 'E3', 'F#3', 'A3', 'B3', 'D4'][min(6, i)]), .4 + .08 * i, .1), -17, -.1, room=-11)
X.put(21.95, riser(.98, 300, 7000), -16, 0, hall=-16); X.put(22.2, whoosh(.85, 180, 2200, .72, 1.1), -13, .15, hall=-15)
for i, n in enumerate(['A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6']): M1.keys.put(22.0 + i * S16, marimba(hz(n), .55 + .05 * i), -14, -.3 + .08 * i, room=-10, hall=-15)

# ================= 23-25 s: too fast? slow it down (this part of the music is played at half speed later) =================
X.put(23.0, thud(1, 73.4), -8, .2, room=-10); X.put(23.0, boom(.9, 36.71, .8), -11, 0); X.put(23.0, crash(1.2), -25, 0, hall=-14)
drums(M1, 23.0, 16, k=(0, 4, 8, 12), c=(4, 12), h=range(0, 16), oh=(2, 6, 10, 14)); chord(M1, 23.0, 'D', .6, -14, padg=-20); chord(M1, 24.0, 'G', .9, -14, padg=-19); bassline(M1, 23.0, 'D', TRES); bassline(M1, 24.0, 'G', TRES)
for s, n in enumerate(['A5', 'B5', 'D6', 'B5', 'A5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'D6', 'B5', 'A5', 'B5', 'D6', 'F#6']): M1.keys.put(23.0 + s * S16, marimba(hz(n), .72), -14.5, .3 * np.sin(s), room=-11, hall=-17)
for i in range(5): X.put(23.04 + .04 * i, pop(hz(['D5', 'E5', 'F#5', 'A5', 'B5'][i]), 1, 1.4, .035), -20, -.6 + .09 * i, room=-11)
X.put(23.585, thud(1, 110), -10, -.45, room=-12); X.put(23.585, tick(1300), -12, -.45, room=-10); X.put(23.62, glide(300, 62, .55), -14, 0, hall=-16)

# ================= 25-30 s: two hundred signs =================
slam(25.0, 1.5); X.put(24.98, whoosh(1.0, 260, 3400, .2, 1.2), -15, 0, hall=-15)
TWO = ['.#######.', '#########', '.......##', '.......##', '.......##', '.########', '########.', '##.......', '##.......', '##.......', '##.......', '#########', '#########']; ZERO = ['.#######.', '#########'] + ['##.....##'] * 9 + ['#########', '.#######.']; P = 1.32
cells = [((q - 1) * 11 * P + (c - 4) * P, -(12 - r) * P, q == 1 and r == 12 and c == 4) for q, d in enumerate([TWO, ZERO, ZERO]) for r, row in enumerate(d) for c, ch in enumerate(row) if ch == '#']; penta = ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6', 'B6', 'D7']
people = [(x, z) for x, z, h in cells if not h]; pops = []
for i, (x, z) in enumerate(people): d = np.hypot(x, z); pops.append((25.05 + d * .045 + nz(i, 3) * .1 + .05, d, x))
assert len(pops) == 199
for i, (at, d, x) in enumerate(sorted(pops)):
    n = penta[min(15, int(d / 25 * 13) + i % 3)]; X.put(at, pop(hz(n), 1, 1.5, .03), -26 + 3 * np.exp(-d / 5), np.clip(x / 16, -.8, .8), room=-12, hall=-20)
    if i % 3 == 0: X.put(at, marimba(hz(n), .6, .7), -23, np.clip(x / 16, -.8, .8), room=-11, hall=-15)
four = (0, 4, 8, 12); drums(M2, 25.0, 36, k=four, c=(4, 12), h=range(0, 16), oh=(2, 6, 10, 14), g=.6)
for t, n in [(25, 'D'), (26, 'Bm'), (27, 'G'), (28, 'D/F#'), (29, 'A13')]:
    chord(M2, t, n, .95 if t < 29 else .72, -14, padg=-17, bright=12); M2.pads.put(t, pad([hz(x) for x in CH[n][2:]], .95 if t < 29 else .7, 18, .9, attack=.08, release=.3, vowel=AH), -17, 0, room=-60, hall=-9); bassline(M2, t, n, TRES if t < 29 else [(0, 2, 1, 1), (3, 1.4, 1, .8)], -8.5)
riff(M2, 25.0, 3, notes=RIFF2, g=-12.5, octave=True, stop=37)
X.put(26.45, whoosh(1.6, 240, 3600, .55, 1.0), -17, 0, hall=-15); X.put(28.0, boom(1, 46.25, .9), -11, 0); X.put(28.0, crash(1.8), -22, 0, hall=-12)
for i, n in enumerate(['D6', 'F#6', 'A6']): X.put(28.0 + .03 * i, bell(hz(n), .8), -19, -.3 + .3 * i, room=-20, hall=-9)
X.put(27.63, pop(500), -15, 0, room=-11)
for k in range(6): X.put(27.86 + .07 * k, pop(620 + 60 * k, 1, 1.5, .03), -21, -.35 + .14 * k, room=-11)
for i, at in enumerate(np.arange(29.5, 29.98, 1 / 16)): M2.drums.put(at, tom(hz(['B3', 'A3', 'F#3', 'E3', 'D3', 'B2', 'A2', 'A2'][min(7, i)]), .85 - .04 * i, .1), -14, .4 - .1 * i, room=-9)
for i in range(24): X.put(29.66 + .018 * i, marimba(hz(penta[max(0, 15 - i * 2 // 3)]), .55, .4), -21, .8 * np.sin(i * 2.4), room=-11, hall=-17)
dive = whoosh(1.05, 180, 3000, .5, 1.1); X.put(29.7, dive, -12, 0, hall=-14); X.put(29.72, glide(900, 80, .75), -19, 0, hall=-14)

# ================= 30-36 s: the camera reads letters =================
X.put(30.06, boom(1, 36.71, 1.5), -7, 0, hall=-26); X.put(30.06, crash(1.6), -24, 0, hall=-12)
for t, n, d in [(30.5, 'Bm', 1.45), (32.0, 'G', 1.45), (33.5, 'Em', 1.45), (35.0, 'A13', .95)]: chord(M2, t, n, d, -17, padg=-20, bright=6); bassline(M2, t, n, [(s, .8, 1, .9 if s % 4 == 0 else .55) for s in range(0, int(d * 8), 2)], -11)
drums(M2, 30.5, 44, h=(), oh=(), sh=True, g=-1)
for at in (30.5, 31.5, 32.0, 33.0, 33.5, 34.5, 35.0): M2.drums.put(at, kick(.85), -9, 0); M2.kicks.append((at, .85))
for at in (31.0, 32.5, 34.0, 35.5): M2.drums.put(at, rim(), -15.5, .15, room=-7, hall=-16); M2.drums.put(at, snap(.7), -17, -.1, room=-7, hall=-18)
for s in range(0, 44, 1):
    if s % 8 in (3, 6): M2.keys.put(30.5 + s * S16, marimba(hz(['F#4', 'B4', 'A4', 'E4'][(s // 8) % 4]), .5, .5), -19, -.35 if s % 2 else .35, room=-10, hall=-14)
for i in range(3): X.put(30.77 + .07 * i, thud(.8, hz(['B2', 'D3', 'F#3'][i])), -17, -.6 + .15 * i, room=-11)
for f in range(21): X.put(30.97 + .024 * f, tick(2300 + 95 * f), -26, .2 + .35 * np.sin(f * 1.9), room=-10, hall=-18)
for k in range(2): X.put(31.18 + .11 * k, ends(np.sin(TAU * hz('A6') * T(.05)) * np.exp(-T(.05) / .03)), -26, .45, room=-11, hall=-18)
for at, lo, hi in [(32.0, 'D5', 'A5'), (33.5, 'F#5', 'B5'), (35.0, 'A5', 'D6')]:
    X.put(at, bell(hz(lo), 1, 2.0), -13.5, -.35, room=-18, hall=-10); X.put(at + .055, bell(hz(hi), .8, 1.8), -16.5, -.2, room=-18, hall=-10); X.put(at + .02, thud(1, 98), -11.5, -.45, room=-11); X.put(at, marimba(hz(lo), .9), -14, -.4, room=-10, hall=-15)
    for q in (.25, .5, .75): X.put(at + q, bell(hz(hi), .5, 1.0), -21 - 12 * q, .5 * (-1) ** int(q * 4), room=-20, hall=-12)
    for k in range(2): X.put(at - .16 + .08 * k, ends(np.sin(TAU * hz('A6') * T(.04)) * np.exp(-T(.04) / .025)), -29, .45, room=-11)
X.put(34.9, riser(1.08, 320, 8200), -15.5, 0, hall=-16)

# ================= 36-45 s: the name =================
X.put(35.9, whoosh(.55, 220, 2400, .3, 1.0), -14, -.15, hall=-20); X.put(36.0, boom(.9, 36.71, .8), -11, 0)
for i, (at, n) in enumerate([(36.45, 'A4'), (36.5, 'D5'), (36.55, 'F#5')]): X.put(at, marimba(hz(n), .7), -14.5, -.6 + .1 * i, room=-9, hall=-16); X.put(at, thud(1, hz(['A2', 'B2', 'D3'][i])), -11, -.5 + .1 * i, room=-10)
X.put(36.75, marimba(hz('A5'), .7), -15, -.12, room=-9, hall=-16); X.put(36.75, thud(1, 110), -13, -.12, room=-10); X.put(36.75, bell(hz('A5'), .6, 1.2), -19, -.12, hall=-10)
for i, n in enumerate(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6']): at = 37.0 + S16 * i; X.put(at, marimba(hz(n), .75), -13.5 - (3 if at < 37.4 else 0), .15 + .11 * i, room=-9, hall=-16); X.put(at, thud(.9, hz(['A2', 'B2', 'D3', 'E3', 'F#3', 'A3'][i])), -13, .1 + .1 * i, room=-10)
chord(M2, 36.5, 'D6', 1.45, -15, padg=-17, bright=7, pl=.5); bassline(M2, 36.5, 'D', [(0, 5, 1, 1), (8, 3, 1, .85)], -7); M2.drums.put(36.5, kick(1), -9, 0); M2.kicks.append((36.5, 1))
for k, at in enumerate(np.arange(37.75, 37.99, 1 / 16)): M2.drums.put(at, snap(.5 + .12 * k), -15, .1, room=-7, hall=-15)
drums(M2, 38.0, 40, k=(0, 6, 8), snaps=(4, 12), oh=(2, 6, 10, 14), g=-1)
for t, n, d in [(38.0, 'G', .95), (39.0, 'A', .45), (39.5, 'D/F#', .95), (40.5, 'G', .45), (41.0, 'A13', .42), (41.5, 'Bm', .95), (42.5, 'A13', .45)]: chord(M2, t, n, d, -14.5, padg=-18, bright=10); bassline(M2, t, n, TRES if d > .5 else [(0, 2, 1, 1), (3, .9, 1, .7)], -9.5)
bars = sorted([-.340, -.290, -.390, -.434, -.507, .356, .401, .446, .513, -.065, .117, .162, -.109], key=abs)
for i, cx in enumerate(bars): X.put(38.0 + abs(cx) * .55 + .02, marimba(hz(penta[5 + min(9, int(abs(cx) * 17))]), .75, .8), -18, np.clip(cx * 1.6, -.8, .8), room=-10, hall=-14)
for i in range(16):
    k = i / 15; y = [.31, .16, .11, .12, .2, .27, .29, .27, .22, .14, .07, 0, -.06, -.12, -.18, -.22][i]; X.put(38.5 + 1.0 * k ** .85, bell(hz(penta[int(np.clip(round((y + .24) / .53 * 10), 0, 10)) + 5]), .7, 1.1), -20, .5 * np.sin(k * 5), room=-20, hall=-9)
X.put(38.45, sweep(1.1, lambda k: 900 * 3.2 ** np.sin(np.pi * k), .5, lambda k: np.sin(np.pi * k) ** .8), -21, .1, hall=-11)
X.put(39.5, bell(hz('D6'), 1, 3), -13.5, .1, hall=-7); X.put(39.52, bell(hz('A6'), .7, 2.6), -18, -.1, hall=-7); X.put(39.5, boom(.8, 46.25, 1.0), -11.5, 0)
for i, n in enumerate(['D5', 'F#5', 'A5', 'D6', 'E6', 'F#6', 'A6']): X.put(39.53 + .045 * i, bell(hz(n), .5, 1.4), -21, -.5 + .16 * i, room=-22, hall=-9)
riff(M2, 40.0, 1.5, notes=RIFF, g=-14.5, stop=22); riff(M2, 42.0, .5, notes=RIFF2, g=-14.5)
X.put(40.5, pop(470, 1, 2, .06), -14, -.1, room=-11); X.put(40.81, pop(700, 1, 1.6, .035), -19, .3, room=-11)
X.put(41.06, glide(1100, 240, .42), -21, .4, hall=-15); X.put(41.5, thud(1, 92.5), -8, .4, room=-10, hall=-20)
for n, g in [('D4', -14), ('A4', -15), ('E5', -17)]: X.put(41.5, marimba(hz(n), 1), g, .4, room=-9, hall=-14)
for i, n in enumerate(['B5', 'A5', 'F#5', 'E5', 'D5', 'B4', 'A4']): X.put(41.56 + .035 * i, marimba(hz(n), .5, .5), -21, .35 - .13 * i, room=-10, hall=-15)
X.put(42.1, pop(560, 1, 1.9, .06), -13, .45, room=-11, hall=-19); X.put(42.12, bell(hz('A6'), .5, .9), -24, .45, hall=-10)
# last chord, left to ring
chord(M2, 43.0, 'D6', 1.5, -12.5, padg=-17, bright=9, hall=-9); M2.drums.put(43.0, kick(1), -7.5, 0); M2.kicks.append((43.0, 1)); M2.drums.put(43.0, clap(.8), -15, 0, room=-7, hall=-11); M2.bass.put(43.0, bass(hz('D2'), 1.3, 1), -9.5, 0)
for at, n, v in [(43.0, 'A5', 1), (43.25, 'D6', .85), (43.5, 'F#6', .9)]: M2.keys.put(at, marimba(hz(n), v, 1.8), -12.5, .2, room=-9, hall=-10); M2.keys.put(at, bell(hz(n), .7, 2.0), -18, -.2, hall=-8)

# ================= voices =================
def voice(path, t, g):
    a, sr = sf.read(path); a = signal.resample_poly(a, SR, sr); a = filt(a, 'high', 95); a = bump(a, 260, .9, -1.5); a = bump(a, 3200, .9, 2.0)
    e = np.sqrt(np.maximum(0, uniform_filter1d(a ** 2, int(.03 * SR)))); a = a * np.minimum(1, (.1 / np.maximum(e, 1e-4)) ** .38); a = a / np.abs(a).max() * .9; a = deess(a, .045); a = a / np.abs(a).max(); return int(t * SR), a * db(g)
VO = np.zeros((N, 2)); room = impulse(.45, .32, .22, .008, 5); hall = impulse(2.6, 2.1, 1.1, .022, 8); active = np.zeros(N)
for path, t, g, (a0, a1), depth in [('voice/en_hf_beta.wav', 0.0, -5.0, (.44, 1.98), 9), ('voice/hi_hf_beta.wav', 13.7, -4.5, (14.08, 15.08), 7.5), ('voice/name_Yapandrender_1.0.wav', 36.0, -2.6, (36.34, 37.5), 12)]:
    i, a = voice(path, t, g); VO[i:i + len(a)] += a[:, None] * .92; s = np.arange(N) / SR; active = np.maximum(active, depth * np.clip(np.minimum((s - a0) / .06, (a1 - s) / .22) + 0, 0, 1))
VO += reverb(VO, room) * db(-15) + reverb(VO, hall) * db(-23)
json.dump({'voice': [[.5, 1.8], [14.16, 14.95], [36.48, 37.45]]}, open('build/voice-times.json', 'w'))

# ================= mix =================
def finish(m):
    t = np.arange(N) / SR; duck = np.ones(N)
    for at, v in m.kicks: i = int(at * SR); n = int(.34 * SR); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .5 * v * np.exp(-np.arange(n) / SR / .1))
    duck = uniform_filter1d(duck, 96)[:, None]; soft = 1 - (1 - duck) * .75; dry = m.drums.dry + m.bass.dry * duck + m.keys.dry * (1 - (1 - duck) * .35) + m.pads.dry * soft
    return dry + reverb(m.drums.room + m.keys.room, room) * 1.6 + reverb((m.drums.hall + m.keys.hall + m.pads.hall) * soft, hall) * 1.5
a, b = finish(M1), finish(M2); t = np.arange(N) / SR
# 17.75-19 s: the music comes out of the phone's own small speaker, then opens up.
small = filt(filt(a, 'high', 480, 3), 'low', 3300, 3); small = np.tanh(small * 2.2) / 2.2 * 1.25; small[:, 1] = small[:, 0] = small.mean(1); k = np.clip((t - 17.78) / .1, 0, 1) * np.clip((18.98 - t) / .3, 0, 1); k = (k * k * (3 - 2 * k))[:, None]; a = a * (1 - k) + small * k
# 23.6-25 s: half speed, like a tape, then back up to speed for the crowd.
rate = np.ones(N); sl = (t >= 23.6) & (t < 25); q = t[sl]; rate[sl] = np.where(q < 23.78, 1 - .5 * np.clip((q - 23.6) / .18, 0, 1), np.where(q > 24.72, .5 + 1.3 * np.clip((q - 24.72) / .28, 0, 1) ** 1.4, .5)); pos = np.cumsum(rate) - rate[0]; i0 = int(23.0 * SR); i1 = int(25.0 * SR); src = pos[i0:i1] - pos[i0] + i0
w = np.stack([np.interp(src, np.arange(N), a[:, s]) for s in (0, 1)], 1); a[i0:i1] = w; cut = np.clip((25.0 - t) / .02, 0, 1)[:, None]; a *= cut
music = a + b; fx = X.dry + reverb(X.room, room) * 1.6 + reverb(X.hall, hall) * 1.5; d = db(-uniform_filter1d(active, 2400))[:, None]; lift = np.interp(t, [0, 7.4, 8.0, 13.9, 14.1, 17.7, 19, 24.9, 25, 29.9, 30.6, 35.9, 36.2, 37.9, 38, 45], [-2.5, -2, 0, 0, -.8, -.8, 0, 0, 1.2, 1.2, -1.5, -1, -1, 0, .3, .3]); music = music * db(lift)[:, None]
mix = music * d + fx * (1 - (1 - d) * .85) + VO
mix = filt(mix, 'high', 27); mix = bump(mix, 300, .8, -1.5); mix = bump(mix, 2600, .6, 1.5); mix = shelf(mix, 6000, 2.0)
mix, gr = compress(mix, -19, 1.6); mix *= db(float(sys.argv[1]) if len(sys.argv) > 1 else 1.7); mix = np.tanh(mix * .92) / .92; mix, lim = limiter(mix, .84)
fade = np.clip((END - t) / .45, 0, 1)[:, None] ** 1.5; mix = (mix * fade)[:int(END * SR)]; mix[:96] *= np.linspace(0, 1, 96)[:, None]
sf.write('build/mix.wav', mix.astype(np.float32), SR, subtype='FLOAT'); sf.write('build/voice-only.wav', VO[:int(END * SR)].astype(np.float32), SR, subtype='FLOAT'); sf.write('build/fx-only.wav', (fx * (1 - (1 - d) * .85))[:int(END * SR)].astype(np.float32), SR, subtype='FLOAT'); sf.write('build/bed-only.wav', (music * d + fx * (1 - (1 - d) * .85))[:int(END * SR)].astype(np.float32), SR, subtype='FLOAT')
print('peak', round(float(np.abs(mix).max()), 3), 'compressor most', round(float(gr.min()), 1), 'dB, limiter most', round(20 * np.log10(lim.min()), 1), 'dB')
