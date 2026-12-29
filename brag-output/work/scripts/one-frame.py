"""one-frame.py out.png chunk:frame ... : what exists in one frame only, amplified 24 times (finds rendering slips by eye)"""
import subprocess, sys, numpy as np
from PIL import Image, ImageDraw
W, H = 1920, 1080; tiles = []
for a in sys.argv[2:]:
    c, t = map(int, a.split(':')); raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'build/full/chunk-{c:03d}.mkv', '-vf', f"select='between(n,{t - 1},{t + 1})'", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(3, H, W, 3).astype(float); a, b = f[1] - f[0], f[1] - f[2]; d = np.where(np.sign(a) == np.sign(b), np.minimum(np.abs(a), np.abs(b)), 0).max(-1)
    im = Image.fromarray(np.clip(d * 24, 0, 255).astype('uint8')).resize((960, 540), Image.BOX).convert('RGB'); ImageDraw.Draw(im).text((6, 6), f'{c + t / 30:.2f} s, x24', fill='#ff0'); tiles.append(im)
s = Image.new('RGB', (1920, 540 * -(-len(tiles) // 2))); [s.paste(im, (960 * (i % 2), 540 * (i // 2))) for i, im in enumerate(tiles)]; s.save(sys.argv[1])
