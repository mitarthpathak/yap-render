"""Shapes every word with HarfBuzz and saves clean outlines for the 3D letters."""
import json, uharfbuzz as hb, pathops
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
F = 'node_modules/@expo-google-fonts/'
FONTS = {'serif': F+'dm-serif-display/400Regular/DMSerifDisplay_400Regular.ttf', 'italic': None, 'sans': F+'dm-sans/700Bold/DMSans_700Bold.ttf', 'semi': F+'dm-sans/600SemiBold/DMSans_600SemiBold.ttf', 'deva': F+'rozha-one/400Regular/RozhaOne_400Regular.ttf'}
import glob; FONTS['italic'] = glob.glob(F+'dm-serif-display/*Italic/*.ttf')[0]
LINES = list(json.load(open('src/copy.json')).items())
class Rec(BasePen):
    def __init__(s, gs): super().__init__(gs); s.c = []
    def _moveTo(s, p): s.c.append(['M', *p])
    def _lineTo(s, p): s.c.append(['L', *p])
    def _curveToOne(s, a, b, c): s.c.append(['C', *a, *b, *c])
    def _qCurveToOne(s, a, b): s.c.append(['Q', *a, *b])
    def _closePath(s): s.c.append(['Z'])
def norm(path, upm):
    r = Rec(None); path.draw(r)
    return [[c[0], *[round(v/upm, 5) for v in c[1:]]] for c in r.c]
out = {}
for key, lines in LINES:
    tt = TTFont(FONTS[key]); gs = tt.getGlyphSet(); upm = tt['head'].unitsPerEm
    face = hb.Face(hb.Blob.from_file_path(FONTS[key])); font = hb.Font(face); font.scale = (upm, upm)
    order = tt.getGlyphOrder()
    out[key] = {'capHeight': getattr(tt['OS/2'], 'sCapHeight', 0)/upm, 'xHeight': getattr(tt['OS/2'], 'sxHeight', 0)/upm, 'lines': {}}
    for text in lines:
        b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font, b, {'kern': True, 'liga': False})
        x = 0; glyphs = []; parts = []
        for info, pos in zip(b.glyph_infos, b.glyph_positions):
            p = pathops.Path(); pen = p.getPen(glyphSet=gs)
            from fontTools.pens.transformPen import TransformPen
            gs[order[info.codepoint]].draw(TransformPen(pen, (1, 0, 0, 1, x + pos.x_offset, pos.y_offset)))
            p.simplify(fix_winding=True, keep_starting_points=False)
            parts.append((info.cluster, p, x)); x += pos.x_advance
        if key == 'deva':
            # One path per syllable, then separate the headline (the rail) from what hangs below it.
            whole = pathops.Path()
            for _, p, _ in parts: whole = pathops.op(whole, p, pathops.PathOp.UNION)
            out[key]['lines'][text] = {'advance': round(x/upm, 5), 'glyphs': [{'c': str(c), 'x': round(px/upm, 5), 'd': norm(p, upm)} for c, p, px in parts], 'whole': norm(whole, upm)}
        else:
            out[key]['lines'][text] = {'advance': round(x/upm, 5), 'words': [text[:c].count(' ') for c, p, px in parts if text[c] != ' '], 'glyphs': [{'c': text[c], 'x': round(px/upm, 5), 'd': norm(p, upm)} for c, p, px in parts if text[c] != ' ']}
# The Hindi word in pieces: the headline bar, what stands on it, and what hangs from it.
def box(x0, y0, x1, y1):
    p = pathops.Path(); q = p.getPen(); q.moveTo((x0, y0)); q.lineTo((x1, y0)); q.lineTo((x1, y1)); q.lineTo((x0, y1)); q.closePath(); return p
tt = TTFont(FONTS['deva']); gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); out['deva']['parts'] = {}
for text in ['नमस्ते']:
    face = hb.Face(hb.Blob.from_file_path(FONTS['deva'])); font = hb.Font(face); font.scale = (1000, 1000); b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font, b, {})
    from fontTools.pens.transformPen import TransformPen
    x = 0; hang = {}; rail = pathops.Path(); CUT = 535
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        p = pathops.Path(); gs[order[info.codepoint]].draw(TransformPen(p.getPen(glyphSet=gs), (1, 0, 0, 1, x + pos.x_offset, pos.y_offset))); p.simplify(fix_winding=True); x += pos.x_advance
        rail = pathops.op(rail, pathops.op(p, box(-500, CUT, 3500, 1500), pathops.PathOp.INTERSECTION), pathops.PathOp.UNION)
        low = pathops.op(p, box(-500, -900, 3500, CUT - 12), pathops.PathOp.INTERSECTION); hang.setdefault(info.cluster, pathops.Path()); hang[info.cluster] = pathops.op(hang[info.cluster], low, pathops.PathOp.UNION)
    out['deva']['parts'][text] = [{'kind': 'rail', 'd': norm(rail, 1000)}] + [{'kind': 'hang', 'd': norm(h, 1000)} for h in hang.values() if h.area > 10]
    print('hanging parts', [(round(h.bounds[0]), round(h.bounds[1]), round(h.bounds[2]), round(h.bounds[3])) for h in hang.values()], 'rail', rail.bounds)
json.dump(out, open('build/glyphs.json', 'w'), ensure_ascii=False)
import os; print(os.path.getsize('build/glyphs.json')//1024, 'KB', {k: len(v['lines']) for k, v in out.items()}, [ (k, round(v['capHeight'],3)) for k, v in out.items()])
d = out['deva']['lines']['नमस्ते']; print([(g['c'], g['x']) for g in d['glyphs']], d['advance'])
ys = {}
for cmd in d['whole']:
    for y in cmd[2::2]: ys[y] = ys.get(y, 0) + 1
print('common heights', sorted(ys.items(), key=lambda a: -a[1])[:8])
