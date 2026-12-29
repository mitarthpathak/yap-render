"""Loudness of the spoken lines in 10 bands, 60 times a second, to drive the sound bars."""
import json, numpy as np, soundfile as sf
out = {}
for key, f, words in [('q', 'voice/en_hf_beta.wav', [0.5, 0.74, 1.0, 1.22]), ('n', 'voice/hi_hf_beta.wav', [0.46])]:
    a, sr = sf.read(f); n = 1024; hop = sr//60; w = np.hanning(n); edges = np.geomspace(110, 7000, 11)
    fr = np.fft.rfftfreq(n, 1/sr); rows = []
    for i in range(int(len(a)/hop)):
        c = i*hop; s = np.zeros(n); lo = max(0, c-n//2); hi = min(len(a), c+n//2); s[lo-(c-n//2):hi-(c-n//2)] = a[lo:hi]; m = np.abs(np.fft.rfft(s*w))**2
        rows.append([float(np.sqrt(m[(fr >= edges[k]) & (fr < edges[k+1])].mean())) for k in range(10)])
    m = np.array(rows); m = m/np.maximum(np.percentile(m, 97, axis=0), 1e-6); m = np.clip(m, 0, 1.15)**0.7
    k = np.array([.2, .6, .2]); m = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, m)
    out[key] = {'rate': 60, 'words': words, 'length': len(a)/sr, 'bands': np.round(m, 3).tolist()}
json.dump(out, open('build/voice.json', 'w')); print({k: (v['length'], len(v['bands'])) for k, v in out.items()})
