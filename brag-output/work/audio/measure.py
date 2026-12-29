"""Numbers and pictures for a soundtrack nobody can check by ear in here."""
import json, subprocess, re, numpy as np, soundfile as sf, sys
from scipy import signal
from PIL import Image, ImageDraw
path = sys.argv[1] if len(sys.argv) > 1 else 'build/mix.wav'; x, sr = sf.read(path); m = x.mean(1); T = len(x) / sr
o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; print('\n'.join(l.strip() for l in o[o.rfind('Summary'):].splitlines() if re.search(r'I:|LRA:|Peak:', l)))
print('nan', int(np.isnan(x).sum()), 'dc', np.round(x.mean(0), 5), 'clipped', int((np.abs(x) > .999).sum()), 'biggest jump between samples', round(float(np.abs(np.diff(x, axis=0)).max()), 3), 'length', round(T, 3))
sec = [('tap+voice', 0, 2.3), ('sentence', 2.5, 3.9), ('kick-outs', 3.9, 5.5), ('grammar', 5.5, 7.4), ('rise', 7.4, 8), ('two signs', 8, 13.7), ('namaste', 14, 17.7), ('phone small', 17.9, 18.8), ('talk or type', 19, 22), ('step out', 22, 23), ('fast', 23, 23.6), ('slow', 23.7, 24.8), ('crowd', 25, 29.6), ('dive', 29.7, 30.5), ('letters', 30.5, 35.9), ('name', 36, 38), ('logo', 38, 43), ('last chord', 43, 45)]
sos = signal.butter(4, 60, 'high', fs=sr, output='sos'); bands = [(30, 90), (90, 250), (250, 600), (600, 1500), (1500, 4000), (4000, 9000), (9000, 18000)]
print(f"{'part':13s} rms   peak  crest | " + ' '.join(f'{a}-{b}'.rjust(10) for a, b in bands) + ' | width')
for n, a, b in sec:
    s = x[int(a * sr):int(b * sr)]; f, p = signal.welch(s.mean(1), sr, nperseg=8192); tot = p.sum(); r = np.sqrt((s ** 2).mean()); side = np.sqrt(((s[:, 0] - s[:, 1]) ** 2).mean()) / (np.sqrt(((s[:, 0] + s[:, 1]) ** 2).mean()) + 1e-9)
    print(f"{n:13s} {20*np.log10(r+1e-9):5.1f} {20*np.log10(np.abs(s).max()+1e-9):5.1f} {20*np.log10(np.abs(s).max()/(r+1e-9)):5.1f} | " + ' '.join(f"{10*np.log10(p[(f>=l)&(f<h)].sum()/tot+1e-9):10.1f}" for l, h in bands) + f' | {side:.2f}')
v, _ = sf.read('build/voice-only.wav'); b, _ = sf.read('build/bed-only.wav'); sp = signal.butter(4, [300, 5000], 'bandpass', fs=sr, output='sos')
for a, c in json.load(open('build/voice-times.json'))['voice']:
    q = slice(int(a * sr), int(c * sr)); g = lambda y: 10 * np.log10((signal.sosfilt(sp, y[q].mean(1)) ** 2).mean() + 1e-12); print(f'voice at {a}: {g(v) - g(b):.1f} dB above everything else in the speech range')
# picture: waveform, loudness, spectrogram on a log scale
f, t, S = signal.stft(m, sr, nperseg=4096, noverlap=4096 - 1024); D = 20 * np.log10(np.abs(S) + 1e-7); W, H = 1900, 520; fy = np.geomspace(30, 16000, H)[::-1]; ti = np.linspace(0, len(t) - 1, W).astype(int); img = np.clip((D[np.clip(np.round(fy / (sr / 4096)).astype(int), 0, D.shape[0] - 1)][:, ti] + 95) / 75, 0, 1)
rgb = np.stack([np.clip(img * 1.6 - .25, 0, 1), np.clip(img * 1.3 - .35, 0, 1) ** 1.3, np.clip(np.sin(img * np.pi) * .8 + img * .1, 0, 1)], -1); im = Image.new('RGB', (W, H + 230), '#101010'); im.paste(Image.fromarray((rgb * 255).astype(np.uint8)), (0, 230)); d = ImageDraw.Draw(im)
e = np.abs(m)[:len(m) // W * W].reshape(W, -1).max(1); [d.line([(i, 80 - 75 * e[i]), (i, 80 + 75 * e[i])], fill='#5ad') for i in range(W)]
win = int(.4 * sr); hop = len(m) // W; c = np.cumsum(np.r_[0, (signal.sosfilt(sos, x, axis=0) ** 2).sum(1)]); L = [10 * np.log10((c[min(len(c) - 1, i * hop + win // 2)] - c[max(0, i * hop - win // 2)]) / win + 1e-9) for i in range(W)]; d.line([(i, 225 - (np.clip(l, -45, -3) + 45) * 1.5) for i, l in enumerate(L)], fill='#fb5', width=2)
for s in range(0, int(T) + 1): X = s / T * W; d.line([(X, 160 if s % 5 else 0), (X, H + 230)], fill='#444' if s % 5 else '#888'); d.text((X + 2, 164), str(s), fill='#ccc')
for k in (50, 100, 200, 500, 1000, 2000, 5000, 10000): y = 230 + np.interp(np.log(k), np.log(fy[::-1]), np.arange(H)[::-1]); d.text((2, y - 6), str(k), fill='#fff')
im.save('build/sound.png')
