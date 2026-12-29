"""Is every hit where its picture moment is? Compares the strongest onset near each event with the event's time."""
import numpy as np, soundfile as sf
from scipy import signal
x, sr = sf.read('build/mix.wav'); m = x.mean(1); hop = 96; f, t, S = signal.stft(m, sr, nperseg=1024, noverlap=1024 - hop, boundary=None, padded=False); L = np.log1p(200 * np.abs(S)); fl = np.maximum(0, L[:, 2:] - L[:, :-2]).sum(0); tt = t[2:]
ev = {'press': .34, 'slice/voice': .5, 'kick out "is"': 3.96, 'kick out "the"': 4.20, 'avatar lands': 8.0, 'strip': 8.41, 'ink': 11.0, 'hindi drop': 14.0, 'phone text': 18.95, 'key 1': 19.2, 'play tap': 20.37, 'caption pill': 20.63, 'tile lands': 23.0, '0.5x': 23.585, 'crowd': 25.0, '200': 28.0, 'dive': 30.06, 'Y': 32.0, 'A': 33.5, 'P': 35.0, 'yap': 36.5, 'render': 37.0, 'bars': 38.0, 'hand': 39.5, 'pill': 40.5, 'lands on name': 41.5, 'welcome': 42.1, 'last chord': 43.0}
print(' '.join(f"{k} {1000 * (tt[(w := np.where(abs(tt - v) < .07)[0])[np.argmax(fl[w])]] - v):+.0f}ms{'' if fl[w].max() > np.median(fl[np.abs(tt - v) < 1]) * 2 else ' (weak)'};" for k, v in ev.items()))
d = np.abs(np.diff(x, axis=0)).max(1); seen = []
for i in np.argsort(d)[::-1]:
    if all(abs(i - j) > 4800 for j in seen): seen.append(i)
    if len(seen) > 7: break
print('biggest jumps', ' '.join(f'{i / sr:.3f}s:{d[i]:.2f}' for i in seen))
v, _ = sf.read('build/voice-only.wav'); b, _ = sf.read('build/bed-only.wav'); sp = signal.butter(4, [300, 5000], 'bandpass', fs=sr, output='sos'); vv, bb = [signal.sosfilt(sp, y.mean(1)) for y in (v, b)]
for a, c in [(.5, 1.8), (14.16, 14.95), (36.48, 37.45)]: print('voice over bed every 0.1 s from', a, ' '.join(f"{10 * np.log10((vv[int(q * sr):int((q + .1) * sr)] ** 2).mean() / (bb[int(q * sr):int((q + .1) * sr)] ** 2).mean()):.0f}" for q in np.arange(a, c, .1)))
