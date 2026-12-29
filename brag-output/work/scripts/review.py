"""review.py out.png "17.9 18.2 ..." [columns] [tile width] : frames straight out of the finished chunks"""
import subprocess, os, sys
from PIL import Image, ImageDraw
out, ts = sys.argv[1], [float(x) for x in sys.argv[2].split()]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 2; w = int(sys.argv[4]) if len(sys.argv) > 4 else 960; h = w * 9 // 16; tiles = []
for t in ts:
    f = round(t * 30); p = f'build/full/chunk-{f // 30:03d}.mkv'
    if not os.path.exists(p): print('missing', t); continue
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'select=eq(n\\,{f % 30}),scale={w}:{h}:flags=lanczos', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    im = Image.frombytes('RGB', (w, h), raw); d = ImageDraw.Draw(im); d.rectangle([0, 0, 44, 14], fill='#000'); d.text((4, 2), f'{t:.2f}', fill='#fff'); tiles.append(im)
s = Image.new('RGB', (cols * w, h * -(-len(tiles) // cols)))
for i, t in enumerate(tiles): s.paste(t, (w * (i % cols), h * (i // cols)))
s.save(out)
