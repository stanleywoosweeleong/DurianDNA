"""Offline QR code for the share box (as in the Wood Vinegar app).

Usage:  python3 tools/make_qr.py https://stanleywoosweeleong.github.io/DurianDNA/ app/index.html

Writes the QR code as an inline SVG into the page, between the markers
<!--QR--> and <!--/QR-->, so it shows with no network. Black on pure white
with a quiet border, so any phone camera can read it. Needs: pip install segno
"""
import re
import sys

import segno

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
URL, PAGE = sys.argv[1], sys.argv[2]
BORDER = 2

q = segno.make(URL, error="m")
rows = [list(r) for r in q.matrix]
n = len(rows) + 2 * BORDER
path = []
for y, row in enumerate(rows):
    x = 0
    while x < len(row):
        if row[x]:
            start = x
            while x < len(row) and row[x]:
                x += 1
            path.append(f"M{start + BORDER} {y + BORDER}h{x - start}v1h{start - x}z")
        else:
            x += 1
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges" role="img" aria-label="QR: {URL}">'
       f'<rect width="{n}" height="{n}" fill="#fff"/><path fill="#000" d="{"".join(path)}"/></svg>')
page = open(PAGE, encoding="utf-8").read()
new, k = re.subn(r"<!--QR-->.*?<!--/QR-->", lambda m: "<!--QR-->" + svg + "<!--/QR-->", page, flags=re.S)
if k != 1:
    raise SystemExit("QR markers not found exactly once in " + PAGE)
open(PAGE, "w", encoding="utf-8").write(new)
print(f"QR {len(rows)}x{len(rows)} modules for {URL}")
