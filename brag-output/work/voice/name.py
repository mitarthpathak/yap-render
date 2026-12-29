"""The brand name, spoken once at the end. Same speaker as the other lines."""
import numpy as np, soundfile as sf
src = open('voice/say.py').read().split("jobs = ")[0]; exec(src)
from faster_whisper import WhisperModel
def run(ph, voice, speed):
    ids = tok.tokenize(ph); st = np.fromfile(f'voice/{voice}.bin', dtype=np.float32).reshape(-1,1,256)[len(ids)]
    return np.nan_to_num(np.asarray(s.run(None, {'input_ids': np.array([[0,*ids,0]],dtype=np.int64),'style':st.astype(np.float32),'speed':np.array([speed],dtype=np.float32)})[0],dtype=np.float32).reshape(-1))
w = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
for text in ['Yap and render.', 'Yap, and render.', 'yap and Render!']:
    for sp in (1.0, 0.9):
        ph = tok.phonemize(text, 'en-gb'); a = run(ph, 'hf_beta', sp); k = f"name_{text.replace(' ', '').replace('.', '').replace(',', '_').replace('!', 'X')}_{sp}"
        sf.write(f'voice/{k}.wav', a, 24000)
        x = np.interp(np.arange(0, len(a), 1.5), np.arange(len(a)), a).astype(np.float32); x = np.concatenate([np.zeros(8000, np.float32), x / max(1e-3, np.abs(x).max()) * 0.9, np.zeros(8000, np.float32)])
        seg = list(w.transcribe(x, language='en', beam_size=5, word_timestamps=True)[0])
        e = np.convolve(np.abs(a), np.ones(240) / 240, 'same'); on = np.where(e > 0.012)[0]
        print(f'{k:34s} {ph:22s} len {len(a)/24000:.2f} speech {on[0]/24000:.2f}-{on[-1]/24000:.2f} |', ' | '.join(q.text.strip() for q in seg), ' '.join(f"{z.word.strip()}@{z.start-0.5:.2f}" for q in seg for z in q.words))
