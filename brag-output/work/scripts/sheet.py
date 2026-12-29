"""Contact sheet of consecutive film frames: sheet.py video out.png from to [step] [columns] [width]"""
import subprocess, sys, numpy as np
from PIL import Image, ImageDraw
v, out, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); step = int(sys.argv[5]) if len(sys.argv) > 5 else 1; cols = int(sys.argv[6]) if len(sys.argv) > 6 else 6; w = int(sys.argv[7]) if len(sys.argv) > 7 else 320
h = w * 9 // 16; f0, f1 = round(a * 30), round(b * 30); ids = list(range(f0, f1 + 1, step))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='between(n,{f0},{f1})*not(mod(n-{f0},{step}))',scale={w}:{h}", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); rows = -(-len(fr) // cols); im = Image.new('RGB', (cols * w, rows * h)); d = ImageDraw.Draw(im)
for i, x in enumerate(fr): p = (i % cols * w, i // cols * h); im.paste(Image.fromarray(x), p); d.rectangle([p[0], p[1], p[0] + 44, p[1] + 13], fill='#000'); d.text((p[0] + 3, p[1] + 1), f'{ids[i] / 30:.2f}', fill='#fff')
im.save(out)
