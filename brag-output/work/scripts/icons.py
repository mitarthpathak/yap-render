"""Turns the app's own line icons (lucide) into outlines for solid shapes."""
import json, re, pathops
from fontTools.svgLib.path import parse_path
from fontTools.pens.basePen import BasePen
src = {
  'mic': (['M12 19v3', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z'], 2.0),
}
class Rec(BasePen):
    def __init__(s): super().__init__(None); s.c = []
    def _moveTo(s, p): s.c.append(['M', *p])
    def _lineTo(s, p): s.c.append(['L', *p])
    def _curveToOne(s, a, b, c): s.c.append(['C', *a, *b, *c])
    def _qCurveToOne(s, a, b): s.c.append(['Q', *a, *b])
    def _closePath(s): s.c.append(['Z'])
out = {}
for name, (paths, width) in src.items():
    whole = pathops.Path()
    for d in paths:
        p = pathops.Path(); parse_path(d, p.getPen()); p.stroke(width, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4); p.convertConicsToQuads(0.02); p.simplify(fix_winding=True)
        whole = pathops.op(whole, p, pathops.PathOp.UNION)
    r = Rec(); whole.draw(r)
    # 24 px box to a unit box centred on the origin, y up.
    out[name] = [[c[0], *[round((v-12)/24 if i % 2 == 0 else (12-v)/24, 5) for i, v in enumerate(c[1:])]] for c in r.c]
json.dump(out, open('build/icons.json', 'w')); print({k: len(v) for k, v in out.items()})
