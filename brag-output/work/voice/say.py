"""Speaks the film's lines with Kokoro (open source, runs locally) and saves word timings."""
import json, sys, numpy as np, onnxruntime as ort, soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer
tok = Tokenizer()
o = ort.SessionOptions(); o.intra_op_num_threads = 4
s = ort.InferenceSession('voice/model.onnx', o, providers=['CPUExecutionProvider'])
print('in', [(i.name, i.type, i.shape) for i in s.get_inputs()], 'out', [(x.name, x.shape) for x in s.get_outputs()])
def say(text, voice, lang, speed=1.0):
    ph = tok.phonemize(text, lang)
    ids = tok.tokenize(ph)
    st = np.fromfile(f'voice/{voice}.bin', dtype=np.float32).reshape(-1, 1, 256)[len(ids)]
    feed = {}
    for i in s.get_inputs():
        if 'id' in i.name or 'token' in i.name: feed[i.name] = np.array([[0, *ids, 0]], dtype=np.int64)
        elif 'style' in i.name: feed[i.name] = st.astype(np.float16 if 'float16' in i.type else np.float32)
        else: feed[i.name] = np.array([speed], dtype=np.float32)
    out = s.run(None, feed)
    return ph, np.asarray(out[0], dtype=np.float32).reshape(-1), out
jobs = [(v, l, 'Where is the hospital?') for v, l in [('hf_alpha','en-gb'),('hf_beta','en-gb'),('hm_omega','en-gb'),('hm_psi','en-gb'),('af_heart','en-us'),('bf_emma','en-gb')]] + [(v, 'hi', 'नमस्ते!') for v in ('hf_alpha','hf_beta','hm_omega','hm_psi')]
for v, l, t in jobs:
    ph, a, _ = say(t, v, l, 0.95)
    e = np.abs(a) > 0.02; i = np.where(e)[0]
    name = f"voice/{'q' if l != 'hi' else 'n'}_{v}.wav"; sf.write(name, a, 24000)
    print(name, ph, f'{len(a)/24000:.2f}s speech {i[0]/24000:.2f}-{i[-1]/24000:.2f} peak {np.abs(a).max():.2f}')
