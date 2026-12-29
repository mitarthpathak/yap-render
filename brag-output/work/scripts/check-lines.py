"""check-lines.py chunk.mkv ... : looks for a thin straight line that crosses the picture in a single frame (a software-rendering slip)"""
import subprocess, sys, os, numpy as np
W, H, COLS = 1920, 1080, 40; xs = np.linspace(24, W - 25, COLS).astype(int); rng = np.random.default_rng(1)
def columns(p):   # only 40 narrow columns are kept, 4 pixels wide each, so this stays light
    raw = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '1', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE); out = []
    while len(b := raw.stdout.read(W * H * 3)) == W * H * 3: f = np.frombuffer(b, np.uint8).reshape(H, W, 3); out.append(np.stack([f[:, x:x + 4].mean(1) for x in xs]))
    return np.stack(out)
found = 0
for p in sys.argv[1:]:
    f = columns(p).sum(-1); n = len(f)   # frames, columns, rows
    for t in range(1, n - 1):
        a, b = f[t] - f[t - 1], f[t] - f[t + 1]; hit = (np.abs(a) > 2.2) & (np.abs(b) > 2.2) & (np.sign(a) == np.sign(b))
        pts = [(xs[c], y0) for c in range(COLS) for y0 in np.where(hit[c, 1:] & ~hit[c, :-1])[0] + 1]
        if len(pts) < 14: continue
        P = np.array(pts, float); best = 0
        for _ in range(300):
            i, j = rng.integers(0, len(P), 2)
            if abs(P[i, 0] - P[j, 0]) < 300: continue
            k = (P[j, 1] - P[i, 1]) / (P[j, 0] - P[i, 0])
            if abs(k) > 0.25: continue
            on = np.abs(P[:, 1] - P[i, 1] - k * (P[:, 0] - P[i, 0])) < 1.6; c = len(set(P[on, 0]))
            if c > best: best, line = c, (P[i, 1] - k * P[i, 0], k)
        if best >= 0.4 * COLS: found += 1; print(f'{os.path.basename(p)} frame {t}: a line in {best} of {COLS} columns, from y {line[0]:.0f} to {line[0] + line[1] * W:.0f}')
print('files', len(sys.argv) - 1, 'lines found', found)
