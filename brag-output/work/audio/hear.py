import sys, numpy as np, soundfile as sf
from scipy import signal
from faster_whisper import WhisperModel
x, sr = sf.read(sys.argv[1] if len(sys.argv) > 1 else 'build/mix.wav'); m = signal.resample_poly(x.mean(1), 1, 3).astype(np.float32); w = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=3)
for a, b, l in [(0, 2.4, 'en'), (13.6, 15.4, 'hi'), (36.0, 38.0, 'en')]:
    s = np.concatenate([np.zeros(6000, np.float32), m[int(a * 16000):int(b * 16000)], np.zeros(6000, np.float32)]); r = list(w.transcribe(s / np.abs(s).max() * .9, language=l, beam_size=5)[0]); print(a, l, '|', ' '.join(f'{q.text.strip()} (logp {q.avg_logprob:.2f})' for q in r))
