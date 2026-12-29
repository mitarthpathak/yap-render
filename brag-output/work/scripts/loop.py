"""README loop as an animated WebP: loop.py film.mkv out.webp [width] [quality] [fps-step]"""
import subprocess, sys, os, numpy as np
from PIL import Image
v, out = sys.argv[1:3]; w = int(sys.argv[3]) if len(sys.argv) > 3 else 960; q = int(sys.argv[4]) if len(sys.argv) > 4 else 70; step = int(sys.argv[5]) if len(sys.argv) > 5 else 2; h = w * 9 // 16; h -= h % 2
CUTS = [(6, 78), (226, 330), (760, 884)]   # press + words | landing + the whole HOSPITAL sign | the crowd becomes "200 signs"
sel = '+'.join(f'between(n,{a},{b - 1})*not(mod(n-{a},{step}))' for a, b in CUTS)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='{sel}',scale={w}:{h}:flags=lanczos", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
fr = [Image.fromarray(x) for x in np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)]; t = [round((i + 1) * 1000 * step / 30) - round(i * 1000 * step / 30) for i in range(len(fr))]
fr[0].save(out, save_all=True, append_images=fr[1:], duration=t, loop=0, quality=q, method=4, minimize_size=False, kmax=30, kmin=9); print(out, len(fr), 'frames', f'{sum(t) / 1000:.2f} s', f'{os.path.getsize(out) / 1e6:.2f} MB')
