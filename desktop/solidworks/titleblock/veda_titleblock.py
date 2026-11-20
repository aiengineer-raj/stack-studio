"""Veda title block (sheet format) - one geometry used for the preview and for SOLIDWORKS.

Layout follows the title block on Veda's existing drawings (e.g. A26 1011/ST/001): alteration table on the left,
project / client / consultant / unit / title, company block with the Veda logo, projection symbol, weight,
scale, drawn / checked / approved with dates, sheet size, drawing number and alteration number.
All sizes in mm. Origin = bottom-left corner of the alteration table; the block sits on the bottom border,
its right edge on the right border. Fields are filled from sheet properties ($PRPSHEET) set by Stack Studio.
"""
import json, sys

W_ALT, W_TB, H = 143.0, 175.0, 55.0
X0 = W_ALT                      # left edge of the title block proper
LBL, VAL_END = X0 + 19.0, X0 + 105.0
R = X0 + W_TB                   # right edge
c1, c2, c3 = VAL_END + 14.6, VAL_END + 33.6, VAL_END + 46.6   # right-block column lines
lines, texts, rects = [], [], []

def L(x1, y1, x2, y2, w=0.35): lines.append([x1, y1, x2, y2, w])
def T(x, y, h, s, align='L', prop=None): texts.append({'x': x, 'y': y, 'h': h, 't': s, 'a': align, 'p': prop})

# outer frame of the whole block
L(0, 0, R, 0, 0.5); L(0, H, R, H, 0.5); L(0, 0, 0, H, 0.5); L(R, 0, R, H, 0.5); L(X0, 0, X0, H, 0.5)
# alteration table
L(0, H - 5.5, X0, H - 5.5); L(0, H - 12.3, X0, H - 12.3)
for x in (11.7, 105.3, 120.0, 131.7): L(x, 0, x, H - 5.5)
T(X0 / 2, H - 4.0, 2.2, 'FOR ALTERATION DETAILS, REFER FIRST SHEET OF THE DRAWING', 'C')
T(5.85, H - 8.3, 1.8, 'ALT.', 'C'); T(5.85, H - 11.3, 1.8, 'No.', 'C'); T(58.5, H - 9.7, 2.0, 'ALTERATION', 'C'); T(112.65, H - 9.7, 2.0, 'DATE', 'C')
T(125.85, H - 8.3, 1.8, 'MADE', 'C'); T(125.85, H - 11.3, 1.8, 'BY', 'C'); T(137.35, H - 8.3, 1.8, 'CHKD', 'C'); T(137.35, H - 11.3, 1.8, 'BY', 'C')
for i in range(4):
    y = H - 12.3 - 6.3 * (i + 1)
    L(0, y, X0, y, 0.18)
    for x, key in ((5.85, 'AltNo%d' % (i + 1)), (58.5, 'AltText%d' % (i + 1)), (112.65, 'AltDate%d' % (i + 1)), (125.85, 'AltBy%d' % (i + 1)), (137.35, 'AltChk%d' % (i + 1))):
        T(x, y + 2.0, 2.2, '', 'C', key)
# left part of title block
rows = [H, H - 5.5, H - 11.2, H - 16.9, H - 22.4]
for y in rows[1:]: L(X0, y, VAL_END, y)
L(LBL, H - 22.4, LBL, H)
for (lab, key), y in zip((('PROJECT NO.', 'ProjectNo'), ('CLIENT', 'Client'), ('CONSULTANT', 'Consultant'), ('UNIT', 'Unit')), rows[:4]):
    T(X0 + 1.0, y - 4.0, 2.0, lab); T(LBL + 2.0, y - 4.3, 3.0, '', 'L', key)
L(X0, H - 34.2, VAL_END, H - 34.2)
T(X0 + 2.5, H - 29.5, 2.0, 'TITLE'); T(X0 + 12.0, H - 27.3, 3.5, '', 'L', 'Title'); T(X0 + 12.0, H - 32.0, 3.5, '', 'L', 'Title2')
# company block with logo (logo placed by the SOLIDWORKS builder in the box below)
T(X0 + 1.5, H - 39.8, 4.0, 'VEDA ENGINEERING PVT.LTD.')
T(X0 + 1.5, H - 44.2, 1.9, '201/202, ROHAN TOWER')
T(X0 + 1.5, H - 47.9, 1.9, 'PUNE-MUMBAI ROAD, DAPODI, PUNE-411012')
T(X0 + 1.5, H - 51.6, 1.9, 'TEL.020-27145313 FAX :020-27145315')
logo = [VAL_END - 18.5, 2.0, VAL_END - 1.5, H - 36.2]          # x1, y1, x2, y2 (square-ish box)
# right block
L(VAL_END, 0, VAL_END, H)
L(VAL_END, H - 11.2, R, H - 11.2)
L(c3, H, c3, H - 11.2)
L(VAL_END, H - 16.9, R, H - 16.9); L(VAL_END, H - 22.4, R, H - 22.4); L(VAL_END, H - 28.0, R, H - 28.0)
L(VAL_END, H - 34.2, R, H - 34.2)
L(c1, H - 11.2, c1, H - 34.2); L(c2, H - 11.2, c2, H - 34.2); L(c3, H - 11.2, c3, H - 34.2)
T((c3 + R) / 2, H - 3.8, 1.8, 'Wt. IN kg (APPROX)', 'C'); T((c3 + R) / 2, H - 9.0, 2.5, '', 'C', 'Weight')
# projection symbol (as drawn on Veda drawings)
cx, cy = VAL_END + 7.5, H - 5.6
symbol = {'circles': [[cx, cy, 2.8], [cx, cy, 1.6]], 'lines': [[cx - 4.2, cy, cx + 4.2, cy, 0.18], [cx, cy - 4.2, cx, cy + 4.2, 0.18],
          [VAL_END + 17.5, cy - 1.6, VAL_END + 30.0, cy - 2.8, 0.35], [VAL_END + 17.5, cy + 1.6, VAL_END + 30.0, cy + 2.8, 0.35],
          [VAL_END + 17.5, cy - 1.6, VAL_END + 17.5, cy + 1.6, 0.35], [VAL_END + 30.0, cy - 2.8, VAL_END + 30.0, cy + 2.8, 0.35],
          [VAL_END + 15.0, cy, VAL_END + 33.0, cy, 0.18]]}
for c in symbol['circles']: pass
T(VAL_END + 7.3, H - 15.2, 2.0, 'SCALE', 'C'); T(VAL_END + 7.3, H - 21.0, 2.5, '', 'C', 'Scale')
for (lab, by, dt), y in zip((('DRAWN', 'DrawnBy', 'DrawnDate'), ('CHECKED', 'CheckedBy', 'CheckedDate'), ('APPROVED', 'ApprovedBy', 'ApprovedDate')), (H - 11.2, H - 16.9, H - 22.4)):
    T(c1 + 1.5, y - 4.0, 2.0, lab); T(c2 + 1.5, y - 4.0, 2.0, '', 'L', by); T(c3 + 1.5, y - 4.0, 2.0, '', 'L', dt)
T(VAL_END + 7.3, H - 26.5, 2.0, 'SHEET SIZE', 'C'); T(VAL_END + 7.3, H - 32.6, 3.0, '', 'C', 'SheetSize')
T(VAL_END + 1.0, H - 38.2, 2.0, 'DRG. No.'); T((VAL_END + c3) / 2, H - 47.0, 3.5, '', 'C', 'DrawingNo')
L(c3, 0, c3, H - 34.2); L(c3, H - 40.5, R, H - 40.5)
T((c3 + R) / 2, H - 38.2, 2.0, 'ALT. No.', 'C'); T((c3 + R) / 2, H - 48.5, 4.5, '', 'C', 'AltNo')

spec = {'width': R, 'height': H, 'lines': lines, 'texts': texts, 'logo': logo, 'symbol': symbol}

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'titleblock.json'
    json.dump(spec, open(out, 'w'), indent=1)
    # plain-text copy read by the SOLIDWORKS builder (VedaTitleBlock.cs); mm, origin = block's bottom-left corner
    f = lambda v: ('%.3f' % v).rstrip('0').rstrip('.')
    rows = ['W|%s|%s' % (f(R), f(H))]
    rows += ['L|' + '|'.join(f(v) for v in l) for l in lines + symbol['lines']]
    rows += ['C|' + '|'.join(f(v) for v in c) for c in symbol['circles']]
    rows += ['T|%s|%s|%s|%s|%s|%s' % (f(t['x']), f(t['y']), f(t['h']), t['a'], t['p'] or '', t['t']) for t in texts]
    rows.append('G|' + '|'.join(f(v) for v in logo))
    open(out.rsplit('.', 1)[0] + '.txt', 'w', newline='\r\n').write('\n'.join(rows) + '\n')
    print(out, len(lines), 'lines', len(texts), 'texts')
