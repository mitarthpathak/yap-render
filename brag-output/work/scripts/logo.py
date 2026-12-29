"""Traces the project's own logo mark into outlines, one group per separate bar."""
import json, numpy as np
from PIL import Image
im = np.asarray(Image.open('../../public/yap-render-logo-mark.png').convert('RGBA')).astype(np.float32)/255
a = np.pad(im[..., 3], 2)[::1, ::1]
H, W = a.shape; T = 0.5
# Marching squares with linear interpolation; edges are keyed so segments can be chained.
b = a > T
idx = b[:-1,:-1]*1 + b[:-1,1:]*2 + b[1:,1:]*4 + b[1:,:-1]*8
E = {1:[(3,0)],2:[(0,1)],3:[(3,1)],4:[(1,2)],5:[(3,0),(1,2)],6:[(0,2)],7:[(3,2)],8:[(2,3)],9:[(2,0)],10:[(0,1),(2,3)],11:[(2,1)],12:[(1,3)],13:[(1,0)],14:[(0,3)]}
def pt(y, x, e):
    (y0,x0),(y1,x1) = {0:((y,x),(y,x+1)),1:((y,x+1),(y+1,x+1)),2:((y+1,x+1),(y+1,x)),3:((y+1,x),(y,x))}[e]
    v0, v1 = a[y0,x0], a[y1,x1]; k = (T-v0)/(v1-v0)
    return (x0+(x1-x0)*k, y0+(y1-y0)*k)
def key(y, x, e): return {0:('h',y,x),1:('v',y,x+1),2:('h',y+1,x),3:('v',y,x)}[e]
nxt = {}; pos = {}
for y, x in zip(*np.nonzero((idx > 0) & (idx < 15))):
    for s, t in E[int(idx[y,x])]:
        ks, kt = key(y,x,s), key(y,x,t); pos[ks] = pt(y,x,s); pos[kt] = pt(y,x,t); nxt[ks] = kt
loops = []
while nxt:
    k0, k = next(iter(nxt.items())); loop = [k0]; del nxt[k0]
    while k != k0: loop.append(k); k = nxt.pop(k)
    loops.append(np.array([pos[k] for k in loop]))
def area(p): x, y = p.T; return 0.5*np.sum(x*np.roll(y,-1) - y*np.roll(x,-1))
def smooth(p, s=2.2):
    n = len(p); R = 7; w = np.exp(-np.arange(-R,R+1)**2/(2*s*s)); w /= w.sum()
    return sum(w[i+R]*np.roll(p, -i, axis=0) for i in range(-R, R+1))
def resample(p, step=5.0):
    q = np.vstack([p, p[:1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = max(12, int(d[-1]/step)); t = np.linspace(0, d[-1], n, endpoint=False)
    return np.c_[np.interp(t, d, q[:,0]), np.interp(t, d, q[:,1])]
loops = [l for l in loops if abs(area(l)) > 60]
outer = [l for l in loops if area(l) > 0]; inner = [l for l in loops if area(l) < 0]
if sum(area(l) for l in outer) < -sum(area(l) for l in inner): outer, inner = inner, outer
def inside(p, poly):
    x, y = p; c = False; j = len(poly)-1
    for i in range(len(poly)):
        if (poly[i][1] > y) != (poly[j][1] > y) and x < (poly[j][0]-poly[i][0])*(y-poly[i][1])/(poly[j][1]-poly[i][1])+poly[i][0]: c = not c
        j = i
    return c
S = 1/1000; cx, cy = W/2, H/2
f = lambda p: [[round(float((x-cx)*S), 5), round(float((cy-y)*S), 5)] for x, y in resample(smooth(p))]
parts = [{'outer': f(o), 'holes': [f(i) for i in inner if inside(i[0], o)], 'area': abs(float(area(o)))} for o in outer]
parts.sort(key=lambda p: -p['area'])
# The light in the palm: brightest point of the mark.
lum = im[..., :3].sum(-1)*(im[..., 3] > 0.9); yy, xx = np.unravel_index(np.argmax(lum), lum.shape)
ys, xs = np.nonzero(lum > lum.max()*0.97); gy, gx = ys.mean()+2, xs.mean()+2
json.dump({'parts': parts, 'glow': [(gx-cx)*S, (cy-gy)*S], 'size': [W*S, H*S]}, open('build/logo.json', 'w'))
print(len(parts), 'pieces', [(round(p['area']), len(p['outer']), len(p['holes'])) for p in parts], 'glow', round((gx-cx)*S,3), round((cy-gy)*S,3))
