# Generates the favicon set. Run: python tools/make-favicon.py  (needs Pillow). Paths are relative to the repo.
import os, struct, io
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PAL = {'.': None, 'B': (58, 84, 150, 255), 'N': (11, 14, 30, 255), 'R': (214, 64, 16, 255), 'O': (255, 138, 28, 255),
       'Y': (255, 208, 64, 255), 'W': (255, 244, 190, 255), 'S': (196, 206, 224, 255), 'G': (184, 134, 11, 255)}
# Hand-drawn LEFT halves; the right half mirrors them (a crest is symmetric).
H16 = ["..BBBBBB", ".BNNNNNN", "BNNNNNNO", "BNNNNNOO", "BNNNNROO", "BNNNROYY", "BNNNROYY", "BNNNRYWW",
       "BNNNNRYW", "BNNNNNRO", "BNNYYYYY", "BNNNNNNS", "BNNNNNNS", "BNNNNNNS", ".BNNNNNN", "..BBBBBB"]
H32 = ["...BBBBBBBBBBBBB", ".BBBNNNNNNNNNNNN", "BNNNNNNNNNNNNNNN", "BNNNNNNNNNNNNNNO", "BNNNNNNNNNNNNNOO",
       "BNNNNNNNNNNNNNOO", "BNNNNNNNNNNNNOOO", "BNNNNNNNNNNNOOOO", "BNNNNNNNNNNROOOO", "BNNNNNNNNNRROOYO",
       "BNNNNNNNNRROOOYY", "BNNNNNNNRROOOYYY", "BNNNNNNRROOOYYYY", "BNNNNNNRROOYYYYY", "BNNNNNNRROOYYWWW",
       "BNNNNNNRROOYYWWW", "BNNNNNNNRROYYYWW", "BNNNNNNNNRROYYYY", "BNNNNNNNNNRROOOY", "BNNNNNNNNNNRROOO",
       "BNNNNNNNNNNNNRRR", "BNNNNNNNNYYYYYYY", "BNNNNNNNNGGGGGGG", "BNNNNNNNNNNNNNSW", "BNNNNNNNNNNNNNSW",
       "BNNNNNNNNNNNNNSW", "BNNNNNNNNNNNNNSW", "BNNNNNNNNNNNNNNS", "BNNNNNNNNNNNNNNS", "BNNNNNNNNNNNNNNN",
       ".BBBNNNNNNNNNNNN", "...BBBBBBBBBBBBB"]
def build(half):
    n = len(half)
    assert n == len(half[0]) * 2, n
    rows = []
    for r in half:
        assert len(r) == n // 2, r
        rows.append(r + r[::-1])
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if PAL[c]: im.putpixel((x, y), PAL[c])
    return im, rows
i16, _ = build(H16)
i32, rows32 = build(H32)
i64 = i32.resize((64, 64), Image.NEAREST)
def up(im, s): return im.resize((s, s), Image.NEAREST)
out = lambda n: os.path.join(ROOT, n)
i32.save(out('favicon-32.png'))
up(i64, 180).save(out('apple-touch-icon.png'))
up(i64, 512).save(out('icon-512.png'))
# ICO with PNG entries: 16 and 32 hand-drawn, 48 nearest from 32
ents = [i16, i32, up(i32, 48)]
blobs = []
for im in ents:
    b = io.BytesIO(); im.save(b, 'PNG'); blobs.append(b.getvalue())
data = struct.pack('<HHH', 0, 1, len(ents)); off = 6 + 16 * len(ents); body = b''
for im, b in zip(ents, blobs):
    w = im.width
    data += struct.pack('<BBBBHHII', w, w, 0, 0, 1, 32, len(b), off); off += len(b); body += b
open(out('favicon.ico'), 'wb').write(data + body)
# SVG: merged horizontal runs of pixel rects
rects = []
for y, r in enumerate(rows32):
    x = 0
    while x < 32:
        c = r[x]; e = x
        while e < 32 and r[e] == c: e += 1
        if PAL[c]:
            p = PAL[c]; rects.append('<rect x="%d" y="%d" width="%d" height="1" fill="#%02x%02x%02x"/>' % (x, y, e - x, p[0], p[1], p[2]))
        x = e
open(out('favicon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">' + ''.join(rects) + '</svg>\n')
print('ok')
