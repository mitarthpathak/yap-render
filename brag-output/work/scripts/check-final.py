"""check-final.py film.mp4 lossless.mkv : is the finished file complete, clean and safe to watch?"""
import subprocess, sys, re, json, numpy as np
mp4, master = sys.argv[1:3]; run = lambda *a: subprocess.run(a, capture_output=True, text=True)
p = json.loads(run('ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', mp4).stdout); v, a = p['streams'][0], p['streams'][1]
print('file', f"{int(p['format']['size']) / 1e6:.2f} MB, {v['width']}x{v['height']} {v['r_frame_rate']} {v['pix_fmt']} {v['color_space']}, {v['nb_read_frames']} frames read, picture {float(v['duration']):.3f} s, sound {float(a['duration']):.3f} s {a['codec_name']} {int(a['bit_rate']) // 1000} kbit/s")
W, H = 192, 108; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255; n = len(f); flat = f.std(axis=(1, 2)).max(1); d = np.abs(np.diff(f, axis=0)).mean((1, 2, 3))
print('blank frames', [round(i / 30, 2) for i in np.where(flat < 0.01)[0]][:10], '| repeated frames', int((d < 1e-6).sum()), '| longest still stretch', max((len(s) for s in ''.join('s' if x < 2e-4 else 'm' for x in d).split('m')), default=0), 'frames')
top = np.argsort(d)[::-1][:8]; print('biggest frame-to-frame changes', ' '.join(f'{(i + 1) / 30:.2f}s:{d[i]:.2f}' for i in sorted(top)))
# flash safety: pairs of opposite brightness changes of 10% or more, over a quarter of the picture, within one second (limit: 3)
lin = np.where(f <= .04045, f / 12.92, ((f + .055) / 1.055) ** 2.4); Y = (lin * [.2126, .7152, .0722]).sum(-1).reshape(n, 9, 12, 16, 12).mean((3, 4)) if False else (lin * [.2126, .7152, .0722]).sum(-1)
Y = Y.reshape(n, 12, 9, 16, 12).mean((2, 4)).reshape(n, -1); red = np.clip(lin[..., 0] - lin[..., 1] - lin[..., 2], 0, 1).reshape(n, 12, 9, 16, 12).mean((2, 4)).reshape(n, -1)
def flashes(Y, need, dark):
    turns = [[] for _ in range(Y.shape[1])]
    for b in range(Y.shape[1]):
        lo = hi = Y[0, b]; way = 0
        for i in range(1, n):
            y = Y[i, b]; lo, hi = min(lo, y), max(hi, y)
            if way >= 0 and hi - y >= need and y < dark: turns[b].append(i); way = -1; lo = hi = y
            elif way <= 0 and y - lo >= need and lo < dark: turns[b].append(i); way = 1; lo = hi = y
    worst = (0, 0)
    for s in range(0, n - 30, 3):
        c = np.sort([sum(s <= t < s + 30 for t in q) for q in turns])[::-1]; worst = max(worst, (int(c[len(c) // 4]), s))
    return worst
for nm, (c, s) in [('brightness', flashes(Y, .1, .8)), ('red', flashes(red, .2, 2))]: print(f'flash safety, {nm}: at most {c // 2} flash(es) in any second over a quarter of the picture (around {s / 30:.1f} s; limit 3)')
o = run('ffmpeg', '-hide_banner', '-i', mp4, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-').stderr; print('sound', ' '.join(' '.join(l.split()) for l in o[o.rfind('Summary'):].splitlines() if re.search(r'I:|LRA:|Peak:', l)))
o = run('ffmpeg', '-hide_banner', '-i', mp4, '-i', master, '-filter_complex', "[0:v]select='gt(n,0)',scale=960:-2:in_color_matrix=bt709:in_range=tv,format=gbrp[a];[1:v]select='gt(n,0)',scale=960:-2,format=gbrp[b];[a][b]ssim", '-an', '-f', 'null', '-').stderr; print('likeness to the lossless render', re.findall(r'All:[0-9.]+ \([0-9.inf]+\)', o))
