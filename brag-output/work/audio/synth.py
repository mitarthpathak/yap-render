"""Instruments and effects for the film, all calculated here. Nothing is sampled."""
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000
rng = np.random.default_rng(11)
TAU = 2 * np.pi
def T(d): return np.arange(int(d * SR)) / SR
def db(x): return 10 ** (x / 20)
NAMES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(name): return 440 * 2 ** ((NAMES[name[:-1]] + 12 * (int(name[-1]) + 1) - 69) / 12)
def ends(x, a=0.0015, r=0.012):
    x = x.copy(); n, m = int(a * SR), int(r * SR); s = np.sin(np.linspace(0, np.pi / 2, n)) ** 2; e = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    if x.ndim == 2: s, e = s[:, None], e[:, None]
    x[:n] *= s; x[-m:] *= e; return x
def norm(x): return x / (np.abs(x).max() + 1e-9)
def filt(x, kind, f, order=2): return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x, axis=0)
def noise(n): return rng.standard_normal(n)
def bump(x, f, q, gain):  # one peaking EQ band
    A = 10 ** (gain / 40); w = TAU * f / SR; al = np.sin(w) / (2 * q); b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]); return signal.lfilter(b / a[0], a / a[0], x, axis=0)

# ---- pitched ----
def marimba(f, vel=1.0, dur=1.4):
    t = T(dur); k = (f / 440) ** -0.35; y = np.sin(TAU * f * t) * np.exp(-t / (0.4 * k)) + 0.05 * np.sin(TAU * 2 * f * t) * np.exp(-t / 0.2)
    if 3.997 * f < 15000: y += 0.26 * vel * np.sin(TAU * 3.997 * f * t) * np.exp(-t / (0.08 * k))
    if 10.0 * f < 15000: y += 0.1 * vel * np.sin(TAU * 10.0 * f * t) * np.exp(-t / (0.026 * k))
    n = filt(noise(len(t)) * np.exp(-t / 0.004), 'low', 2600) * 0.16 * vel; return ends(norm((y + n) * (1 - np.exp(-t / 0.0011)))) * vel
def ep(f, vel=1.0, dur=1.6, hold=None):
    t = T(dur); body = np.sin(TAU * f * t + 1.15 * vel * np.exp(-t / 0.3) * np.sin(TAU * f * t)) * np.exp(-t / (1.0 * (220 / f) ** 0.3)); tine = 0.13 * vel * np.exp(-t / 0.08) * np.sin(TAU * f * t + 0.8 * np.exp(-t / 0.035) * np.sin(TAU * min(14 * f, 9000) * t))
    y = (body + tine) * (1 - np.exp(-t / 0.002))
    if hold: y *= np.where(t < hold, 1, np.exp(-(t - hold) / 0.045))
    return ends(y / 1.15) * vel
def bell(f, vel=1.0, dur=2.6):
    t = T(dur); y = sum(a * np.sin(TAU * f * r * t + p) * np.exp(-t / d) for r, a, d, p in [(1, 1, 1.0, 0), (2.0, 0.42, 0.6, 1), (2.76, 0.2, 0.36, 2), (4.07, 0.13, 0.2, 0.5), (5.4, 0.1, 0.12, 1.4)] if f * r < 16000); return ends(norm(y * (1 - np.exp(-t / 0.0016))), r=0.2) * vel
def bass(f, dur, vel=1.0):
    t = T(dur + 0.07); y = np.sin(TAU * f * t) + 0.42 * np.sin(TAU * 2 * f * t + 0.3) * (0.35 + 0.65 * np.exp(-t / 0.18)) + 0.2 * np.sin(TAU * 3 * f * t) * np.exp(-t / 0.11) + 0.08 * np.sin(TAU * 5 * f * t) * np.exp(-t / 0.05)
    y = np.tanh(1.35 * y) * (1 - np.exp(-t / 0.0035)) * np.exp(-t / (0.35 + dur)) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.018)); return ends(y / 0.95) * vel
def table(partials, rolloff, bright):
    x = np.arange(4096) / 4096; return norm(sum(np.sin(TAU * k * x + (k * k * 0.7)) / k ** rolloff * np.exp(-k / bright) for k in range(1, partials + 1)))
def wave(tab, f, t, phase=0.0): return np.interp(np.mod(f * t + phase, 1) * 4096, np.arange(4097), np.append(tab, tab[0]))
def pad(notes, dur, bright=9, rolloff=1.25, attack=0.25, release=0.5, spread=0.006, vowel=None):
    t = T(dur + release); out = np.zeros((len(t), 2)); tab = table(24, rolloff, bright)
    for i, f in enumerate(notes):
        for side in (0, 1):
            for j, det in enumerate((-1, 0.15, 1.1)):
                vib = 1 + 0.0009 * np.sin(TAU * (0.21 + 0.07 * j) * t + i + side * 2); out[:, side] += wave(tab, f * (1 + det * spread * (1 if side else -1) * 0.7) , t * vib, rng.random()) * (0.8 if det == 0.15 else 0.55)
    if vowel: out = sum(filt(out, 'bandpass', [f / 1.12, f * 1.12]) * g for f, g in vowel)
    env = np.clip(t / attack, 0, 1) ** 1.3 * np.where(t < dur, 1, np.cos(np.clip((t - dur) / release, 0, 1) * np.pi / 2) ** 2); return out * env[:, None] / (len(notes) ** 0.6 * 2.2)
AH = [(720, 1.0), (1180, 0.65), (2650, 0.35), (3400, 0.15)]
def santoor(f, vel=1.0, dur=1.6):
    t = T(dur); y = np.zeros(len(t))
    for det in (-0.0011, 0.0012, 0.0003):
        for k in range(1, 15):
            fk = f * k * (1 + det) * np.sqrt(1 + 0.00012 * k * k)
            if fk < 14000: y += np.sin(TAU * fk * t + k * 1.3 + det * 900) / k ** 1.15 * np.exp(-t * (1.5 + 0.55 * k)) * (1 if k != 2 else 1.2)
    y += filt(noise(len(t)) * np.exp(-t / 0.0025), 'high', 1500) * 0.5 * vel; return ends(norm(y * (1 - np.exp(-t / 0.0006)))) * vel
def tanpura(f, dur=3.5):
    t = T(dur); y = np.zeros(len(t))
    for k in range(1, 26):
        if k * f < 7000: y += np.sin(TAU * f * k * t * (1 + 0.00002 * k * k) + k) / k ** 0.75 * np.exp(-t * (0.55 + 0.045 * k)) * (0.35 + 0.65 * np.exp(-((t - 0.05 * k ** 0.8) / (0.35 + 0.02 * k)) ** 2))
    return ends(norm(y * np.clip(t / 0.02, 0, 1)), r=0.4)

# ---- drums ----
def kick(vel=1.0, dur=0.42, low=55, high=130):
    t = T(dur); f = low + high * np.exp(-t / 0.026) + 30 * np.exp(-t / 0.09); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.15); y = np.tanh(1.7 * y) + filt(noise(len(t)) * np.exp(-t / 0.0016), 'high', 1200) * 0.18; return ends(norm(y), a=0.0006, r=0.05) * vel
def clap(vel=1.0):
    t = T(0.34); out = np.zeros((len(t), 2))
    for side in (0, 1):
        for at, g, d in [(0, 0.75, 0.006), (0.0095, 0.7, 0.006), (0.0205, 1, 0.055)]:
            s = np.maximum(0, t - at - side * 0.0009); out[:, side] += noise(len(t)) * np.exp(-s / d) * (t >= at + side * 0.0009) * g
    out = filt(filt(out, 'high', 750), 'low', 6200); out = bump(out, 1500, 1.2, 5); return ends(norm(out)) * vel
def snap(vel=1.0):
    t = T(0.16); y = filt(noise(len(t)), 'bandpass', [1500, 4200]) * np.exp(-t / 0.018) + 0.35 * np.sin(TAU * 1900 * t) * np.exp(-t / 0.012) + 0.2 * np.sin(TAU * 2650 * t) * np.exp(-t / 0.02); return ends(norm(y)) * vel
def hat(vel=1.0, d=0.032):
    t = T(max(0.08, d * 6)); y = filt(noise(len(t)), 'high', 7200, 4) * np.exp(-t / d); return ends(norm(y), a=0.0004) * vel
def shaker(vel=1.0):
    t = T(0.11); y = filt(noise(len(t)), 'bandpass', [4800, 9800]) * np.clip(t / 0.018, 0, 1) ** 1.5 * np.exp(-np.maximum(0, t - 0.018) / 0.026); return ends(norm(y)) * vel
def rim(vel=1.0):
    t = T(0.09); y = np.sin(TAU * 1720 * t) * np.exp(-t / 0.012) + 0.6 * np.sin(TAU * 820 * t) * np.exp(-t / 0.016) + 0.25 * filt(noise(len(t)), 'bandpass', [2000, 6000]) * np.exp(-t / 0.004); return ends(norm(y), a=0.0005) * vel
def tom(f, vel=1.0, d=0.2):
    t = T(d * 3.2); fr = f * (1 + 0.55 * np.exp(-t / 0.03)); y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / d) + filt(noise(len(t)) * np.exp(-t / 0.006), 'low', 3000) * 0.2; return ends(norm(np.tanh(1.4 * y))) * vel
def tabla(kind, vel=1.0, sa=293.66):
    t = T(0.7); y = np.zeros(len(t))
    if kind in ('na', 'dha'): y += sum(a * np.sin(TAU * sa * r * t) * np.exp(-t / d) for r, a, d in [(1, 0.18, 0.07), (2, 1, 0.13), (3, 0.62, 0.1), (4, 0.3, 0.06), (5, 0.16, 0.035)]) * 0.8
    if kind in ('tin', 'dhin'): y += sum(a * np.sin(TAU * sa * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.3), (2, 0.3, 0.16), (3, 0.1, 0.07)]) * 0.75
    if kind in ('ge', 'dha', 'dhin'): fr = 73.4 + 36.6 * (1 - np.exp(-t / 0.055)) + 40 * np.exp(-t / 0.008); y += np.tanh(1.5 * np.sin(TAU * np.cumsum(fr) / SR)) * np.exp(-t / 0.2) * 0.95
    if kind in ('ti', 'ka'): y += filt(noise(len(t)), 'bandpass', [380, 1500] if kind == 'ka' else [900, 3200]) * np.exp(-t / 0.013) * 1.4
    y += filt(noise(len(t)) * np.exp(-t / 0.003), 'high', 1800) * 0.12; return ends(np.tanh(y), a=0.0006, r=0.08) * vel

# ---- effects ----
def sweep(dur, freq, width=0.9, amp=None, stereo=0.35):
    """Noise through a moving band. freq, width (octaves) and amp are functions of 0..1."""
    n = int(dur * SR); size, hop = 2048, 512; pad_n = n + size * 2; w = np.hanning(size + 1)[:-1]; f = np.fft.rfftfreq(size, 1 / SR); out = np.zeros((pad_n, 2)); base = noise(pad_n); a = 0
    side = [base, base * (1 - stereo) + noise(pad_n) * stereo]
    while a + size < pad_n:
        k = np.clip((a + size / 2 - size) / n, 0, 1); fc = freq(k); wd = width(k) if callable(width) else width; mask = np.exp(-0.5 * (np.log2(np.maximum(f, 20) / fc) / wd) ** 2) * (f > 30) / np.sqrt(fc * wd / 800)
        for s in (0, 1): out[a:a + size, s] += np.fft.irfft(np.fft.rfft(side[s][a:a + size] * w) * mask) * w
        a += hop
    out = out[size:size + n]; k = np.arange(n) / n; env = np.vectorize(amp)(k[::64]).repeat(64)[:n] if amp else np.sin(np.pi * k) ** 1.5; env = uniform_filter1d(env, 240); return ends(norm(out * env[:, None]), r=0.02)
def whoosh(dur=0.6, lo=300, hi=3200, peak=0.6, width=0.9): return sweep(dur, lambda k: lo * (hi / lo) ** np.exp(-((k - peak) / 0.3) ** 2), width, lambda k: np.exp(-((k - peak) / (0.22 if k < peak else 0.17)) ** 2))
def riser(dur, lo=350, hi=9000): return sweep(dur, lambda k: lo * (hi / lo) ** (k ** 1.3), lambda k: 0.6 + 0.8 * k, lambda k: k ** 2.6)
def crash(dur=2.2, vel=1.0):
    t = T(dur); out = np.stack([noise(len(t)), noise(len(t))], 1); hi = filt(out, 'high', 5200) * np.exp(-t / 0.42)[:, None]; mid = filt(out, 'bandpass', [1800, 6000]) * np.exp(-t / 0.2)[:, None] * 0.5; return ends(norm(hi + mid), a=0.001, r=0.3) * vel
def boom(vel=1.0, f=41, dur=1.3):
    t = T(dur); fr = f + 62 * np.exp(-t / 0.05); y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.42); return ends(norm(np.tanh(1.6 * y)), r=0.3) * vel
def thud(vel=1.0, f=88):
    t = T(0.3); fr = f * (1 + 0.8 * np.exp(-t / 0.018)); y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.07) + filt(noise(len(t)) * np.exp(-t / 0.007), 'low', 2200) * 0.35; return ends(norm(y), a=0.0007) * vel
def pop(f=620, vel=1.0, up=1.9, d=0.05):
    t = T(0.22); fr = f * (1 + (up - 1) * (1 - np.exp(-t / 0.016))); y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / d) * (1 - np.exp(-t / 0.0012)); y += filt(noise(len(t)) * np.exp(-t / 0.0016), 'high', 2500) * 0.1; return ends(norm(y)) * vel
def tick(f=2100, vel=1.0):
    t = T(0.05); y = np.sin(TAU * f * t) * np.exp(-t / 0.0045) + 0.5 * np.sin(TAU * f * 1.73 * t) * np.exp(-t / 0.003) + 0.35 * filt(noise(len(t)) * np.exp(-t / 0.002), 'high', 2000); return ends(norm(y), a=0.0004) * vel
def keyclick(vel=1.0):
    r = rng.uniform(0.9, 1.12); t = T(0.09); y = filt(noise(len(t)), 'bandpass', [1300 * r, 5200 * r]) * np.exp(-t / 0.005) + 0.7 * np.sin(TAU * 240 * r * t) * np.exp(-t / 0.016) + 0.35 * np.roll(filt(noise(len(t)), 'bandpass', [2500, 7000]) * np.exp(-t / 0.004), int(0.028 * SR)); return ends(norm(y), a=0.0005) * vel
def flip(vel=1.0): return ends(norm(sweep(0.09, lambda k: 1800 + 3600 * k, 0.7, lambda k: np.exp(-((k - 0.4) / 0.25) ** 2))[:, 0])) * vel
def boing(f, vel=1.0):
    t = T(0.34); fr = f * (1 + 1.1 * (t / 0.3) ** 0.8) * (1 + 0.025 * np.sin(TAU * 31 * t)); p = TAU * np.cumsum(fr) / SR; y = (np.sin(p) + 0.25 * np.sin(2 * p) + 0.12 * np.sin(3 * p)) * np.exp(-t / 0.1) * (1 - np.exp(-t / 0.002)); return ends(norm(y)) * vel
def glide(f0, f1, dur, vel=1.0):
    t = T(dur); fr = f0 * (f1 / f0) ** (t / dur) ** 0.8; y = np.sin(TAU * np.cumsum(fr) / SR) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7; return ends(y) * vel

# ---- space and dynamics ----
def impulse(dur, decay_lo, decay_hi, pre=0.012, seed=3, lowcut=180):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for lo, hi, d in [(lowcut, 600, decay_lo), (600, 2400, (decay_lo + decay_hi) / 2), (2400, 9000, decay_hi)]:
        b = np.stack([r.standard_normal(n), r.standard_normal(n)], 1); out += filt(b, 'bandpass', [lo, hi]) * np.exp(-t * 6.9 / d)[:, None]
    out *= np.clip(t / 0.006, 0, 1)[:, None]; e = np.zeros((n, 2))
    for k in range(7): e[int((0.004 + 0.0055 * k ** 1.25) * SR), k % 2] = 0.55 * 0.78 ** k * (-1 if k % 3 == 2 else 1)
    out = out / np.sqrt((out ** 2).sum(0)) + e * 0.35; return np.concatenate([np.zeros((int(pre * SR), 2)), out])
def reverb(x, ir): return np.stack([signal.fftconvolve(x[:, s], ir[:, s])[:len(x)] for s in (0, 1)], 1)
def limiter(x, ceiling=0.89, look=0.004, release=0.09):
    peak = maximum_filter1d(np.abs(x).max(1), int(look * 2 * SR) | 1); g = np.minimum(1, ceiling / np.maximum(peak, 1e-9)); lg = np.log(g); n = int(release * SR); smooth = -signal.lfilter([1 - np.exp(-1 / n)], [1, -np.exp(-1 / n)], -lg); held = np.minimum(lg, smooth); held = uniform_filter1d(held, int(look * SR) | 1); return x * np.exp(np.minimum(held, 0))[:, None], np.exp(held)
def compress(x, threshold=-20, ratio=2.0, attack=0.012, release=0.16, knee=6):
    p = (filt(x, 'high', 90) ** 2).mean(1); fast = signal.lfilter([1 - np.exp(-1 / (attack * SR))], [1, -np.exp(-1 / (attack * SR))], p); slow = signal.lfilter([1 - np.exp(-1 / (release * SR))], [1, -np.exp(-1 / (release * SR))], p); lev = 10 * np.log10(np.maximum(fast, slow) + 1e-12); o = lev - threshold; g = np.where(o < -knee / 2, 0, np.where(o > knee / 2, o * (1 / ratio - 1), (1 / ratio - 1) * (o + knee / 2) ** 2 / (2 * knee))); return x * db(uniform_filter1d(g, 480))[:, None], g

def pluck(f, vel=1.0, dur=1.2, hold=None, bright=1.0):
    """Soft synth pluck: a full set of harmonics where the high ones die first. Gives the chords their presence."""
    t = T(dur); y = np.zeros((len(t), 2))
    for k in range(1, 40):
        if f * k > 11000: break
        a = k ** -0.92 * np.exp(-t * (1.9 + 0.95 * (k - 1) ** 1.05 / bright))
        for s in (0, 1): y[:, s] += a * np.sin(TAU * f * k * (1 + (0.0014 if s else -0.0014)) * t + k * 2.1 + s * 0.6)
    y *= (1 - np.exp(-t / 0.0013))[:, None]
    if hold: y *= np.where(t < hold, 1, np.exp(-(t - hold) / 0.05))[:, None]
    return ends(norm(y)) * vel
def shelf(x, f, gain):  # high shelf
    A = 10 ** (gain / 40); w = TAU * f / SR; c = np.cos(w); al = np.sin(w) / 2 * np.sqrt(2); q = 2 * np.sqrt(A) * al
    b = np.array([A * ((A + 1) + (A - 1) * c + q), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - q)]); a = np.array([(A + 1) - (A - 1) * c + q, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - q]); return signal.lfilter(b / a[0], a / a[0], x, axis=0)
def deess(a, limit=0.05, f=5200):
    """Turns down only the hiss of s-sounds, only while they last."""
    hi = signal.sosfiltfilt(signal.butter(3, f, 'high', fs=SR, output='sos'), a); e = np.sqrt(np.maximum(0, uniform_filter1d(hi ** 2, int(.006 * SR)))); g = np.minimum(1, limit / np.maximum(e, 1e-5)); return a - hi + hi * uniform_filter1d(g, int(.004 * SR))
