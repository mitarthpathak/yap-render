"""contrast.py image x0 y0 x1 y1 : contrast between the text and the background inside a box (WCAG formula)"""
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float) / 255; x0, y0, x1, y1 = [int(v) for v in sys.argv[2:6]]; p = im[y0:y1, x0:x1].reshape(-1, 3)
lin = np.where(p <= .04045, p / 12.92, ((p + .055) / 1.055) ** 2.4); Y = (lin * [.2126, .7152, .0722]).sum(1); q = np.round(p * 255 / 6).astype(int); k, c = np.unique(q, axis=0, return_counts=True); bg = k[np.argmax(c)]; b = np.abs(q - bg).sum(1) <= 1; far = np.abs(q - bg).sum(1) > 12
kt, ct = np.unique(q[far], axis=0, return_counts=True); face = kt[np.argmax(ct)]; t = np.abs(q - face).sum(1) <= 1; yb, yt = Y[b].mean(), Y[t].mean(); hx = lambda v: '#%02x%02x%02x' % tuple(int(round(z)) for z in v * 255)
print(sys.argv[6] if len(sys.argv) > 6 else '', 'background', hx(p[b].mean(0)), 'letters', hx(p[t].mean(0)), 'contrast %.2f : 1' % ((max(yb, yt) + .05) / (min(yb, yt) + .05)))
