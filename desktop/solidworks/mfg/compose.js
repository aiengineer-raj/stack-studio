/*
 * Veda chimney manufacturing drawing — sheet composer (stage 1: sheet, plan, elevation, notes, design data,
 * data for foundation design).
 *
 * Input: Engine.drawingData(result) — the solved design as plain JSON. Output: a list of drawing primitives in
 * sheet millimetres (A0 portrait, origin at the bottom-left corner of the paper), which three back-ends draw the
 * same way: the SOLIDWORKS plotter (VedaMfg.cs), the SVG preview (preview.js) and, later, DXF.
 *
 * Layout and wording follow Veda's issued chimney drawings (A26 1071/CHD/001, A27 1019/CHD/001, A23 1067/CHD/001):
 * plan and elevation in the left column, detail cells in the middle, bill of materials up the right-hand side,
 * notes and data blocks at the bottom middle. Every number written on the sheet comes from the design data;
 * the few Veda standard values used here (ladder, cage and platform members, as in the SOLIDWORKS model) are named
 * where they are used. Values the design does not hold yet (accessory angles) come from opts, with Veda's usual
 * values as defaults, and are listed in report.assumed so the drawing never passes them off as design values.
 *
 * Primitives:
 *   {t:'L', a:[x,y], b:[x,y], w, s}            line; w = line weight (mm), s = 'solid' | 'hidden' | 'center'
 *   {t:'P', pts:[[x,y],...], closed, w, s}     polyline
 *   {t:'C', c:[x,y], r, w, s}                  circle
 *   {t:'A', c:[x,y], r, a0, a1, w, s}          arc, degrees counter-clockwise from +x, a0 -> a1
 *   {t:'F', pts:[[x,y],...]}                   filled polygon (arrow heads, solid marks)
 *   {t:'T', p:[x,y], h, s, a, rot, u}          text; p = baseline anchor, a = 'L'|'C'|'R', rot degrees, u = underline
 */
'use strict';

const SHEET = { w: 841, h: 1189, margin: 10 };          // A0 portrait, frame 10 mm in from the paper edge
const SCALES = [10, 15, 20, 25, 30, 35, 40, 50, 60, 75, 100, 125, 150, 200, 250];
const LW = { thick: 0.5, med: 0.35, thin: 0.18, dim: 0.18 };
const TXT = { dim: 2.5, label: 2.5, note: 3.2, head: 4.5, title: 6 };

// Veda standard members (drawing A23 1067), the same values the SOLIDWORKS model uses (StackToSolidWorks.cs)
const STD = {
  ladder: { standOff: 300, rungL: 450, rungPitch: 300, rungOd: 26.9, legL: 75, bracketPitch: 1500, cageStart: 2400,
    hoopLeg: 425, hoopR: 350, flatW: 50, flatT: 6, hoopMax: 900 },
  platform: { deckT: 5, chD: 100, railH: 1000, midH: 500, toeH: 100, postOd: 42.4 },
  flangeGap: 3                                     // gap between flange rings for the ceramic rope (Veda drawings: "3 GAP")
};

const DEFAULT_OPTS = {
  // Accessory orientation (Veda's usual values, A26 1071 notes 5, 8, 9 and plan); not yet design inputs.
  angles: { ladder: 0, lightningArrester: 120, samplingPort: 250, manhole: 270 },
  aviationLamp: 'LED',
  painting: ['CHIMNEY WILL BE PAINTED WITH HEAT RESISTANT BLACK BITUMINUS', 'PAINT INTRERNALLY (260°) & HEAT RESISTANT 1 COAT PRIMER ZINC SILICAT',
    'AND 1 COAT ALUMINIUM PAINT (50 TO 70) MICRON DFT EXTERNALLY ,(260°).']
};

// Lines, arrow heads and text of a dimension item (preview / DXF). Text sits above a horizontal dimension line and
// left of a vertical one (read from below).
function expandDim(d) {
  const S = new Sheet(), gap = 1, over = 2, { p1, p2, at, h } = d;
  if (d.dir === 'h') {
    const [xa, xb] = p1[0] < p2[0] ? [p1[0], p2[0]] : [p2[0], p1[0]];
    if (!d.noExt) for (const p of [p1, p2]) { const sg = at >= p[1] ? 1 : -1; S.line([p[0], p[1] + sg * gap], [p[0], at + sg * over], LW.dim); }
    S.line([xa, at], [xb, at], LW.dim);
    if (xb - xa > 8) { S.arrow([xa, at], [-1, 0]); S.arrow([xb, at], [1, 0]); }
    else { S.arrow([xa, at], [1, 0]); S.arrow([xb, at], [-1, 0]); S.line([xa - 4, at], [xb + 4, at], LW.dim); }
    S.text([d.tp != null ? d.tp : (xa + xb) / 2, at + 0.9], d.s, h, 'C');
  } else {
    const [ya, yb] = p1[1] < p2[1] ? [p1[1], p2[1]] : [p2[1], p1[1]];
    if (!d.noExt) for (const p of [p1, p2]) { const sg = at >= p[0] ? 1 : -1; S.line([p[0] + sg * gap, p[1]], [at + sg * over, p[1]], LW.dim); }
    S.line([at, ya], [at, yb], LW.dim);
    if (yb - ya > 8) { S.arrow([at, ya], [0, -1]); S.arrow([at, yb], [0, 1]); }
    else { S.arrow([at, ya], [0, 1]); S.arrow([at, yb], [0, -1]); S.line([at, ya - 4], [at, yb + 4], LW.dim); }
    S.text([at - 0.9, d.tp != null ? d.tp : (ya + yb) / 2], d.s, h, 'C', 90);
  }
  return S.items;
}

// Plain-text form read by the SOLIDWORKS plotter (VedaMfg.cs): one item per line, '|' separated, mm.
function toText(doc) {
  const f = (v) => (Math.round(v * 1000) / 1000).toString();
  const out = ['S|' + doc.sheet.w + '|' + doc.sheet.h + '|' + doc.sheet.size + '|' + (doc.sheet.scale || 0)];
  for (const e of doc.items) {
    if (e.t === 'L') out.push(['L', f(e.a[0]), f(e.a[1]), f(e.b[0]), f(e.b[1]), e.w, e.s].join('|'));
    else if (e.t === 'P') out.push(['P', e.closed ? 1 : 0, e.w, e.s, e.pts.map((p) => f(p[0]) + ',' + f(p[1])).join(';')].join('|'));
    else if (e.t === 'C') out.push(['C', f(e.c[0]), f(e.c[1]), f(e.r), e.w, e.s].join('|'));
    else if (e.t === 'A') out.push(['A', f(e.c[0]), f(e.c[1]), f(e.r), f(e.a0), f(e.a1), e.w, e.s].join('|'));
    else if (e.t === 'D') out.push(['D', e.dir, f(e.p1[0]), f(e.p1[1]), f(e.p2[0]), f(e.p2[1]), f(e.at), e.h, f(e.tp), e.noExt ? 1 : 0, e.s.replace(/[|\r\n]+/g, ' ')].join('|'));
    else if (e.t === 'T') out.push(['T', f(e.p[0]), f(e.p[1]), e.h, e.a, e.rot || 0, e.u ? 1 : 0, e.s.replace(/[|\r\n]+/g, ' ')].join('|'));
  }
  return out.join('\r\n') + '\r\n';
}

function fmt(v, dp) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const d = dp == null ? (Math.abs(n - Math.round(n)) < 1e-6 ? 0 : 1) : dp;
  return n.toFixed(d);
}

class Sheet {
  constructor() { this.items = []; }
  line(a, b, w = LW.med, s = 'solid') { this.items.push({ t: 'L', a, b, w, s }); }
  poly(pts, closed = false, w = LW.med, s = 'solid') { this.items.push({ t: 'P', pts, closed, w, s }); }
  rect(x1, y1, x2, y2, w = LW.med, s = 'solid') { this.poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], true, w, s); }
  circle(c, r, w = LW.med, s = 'solid') { this.items.push({ t: 'C', c, r, w, s }); }
  arc(c, r, a0, a1, w = LW.med, s = 'solid') { this.items.push({ t: 'A', c, r, a0, a1, w, s }); }
  fill(pts) { this.items.push({ t: 'F', pts }); }
  text(p, s, h = TXT.label, a = 'L', rot = 0, u = false) { this.items.push({ t: 'T', p, h, s: String(s), a, rot, u }); }

  arrow(tip, dir, len = 2.5, wid = 0.85) {           // filled arrow head, dir = unit vector pointing at the tip
    const [dx, dy] = dir, bx = tip[0] - dx * len, by = tip[1] - dy * len, nx = -dy * wid / 2, ny = dx * wid / 2;
    this.fill([[tip[0], tip[1]], [bx + nx, by + ny], [bx - nx, by - ny]]);
  }

  // Linear dimension between p1 and p2 measured along x ('h') or y ('v'); the dimension line sits at `at`
  // (y for 'h', x for 'v'). Kept as one item so SOLIDWORKS can make a real dimension of it; expandDim() turns it
  // into lines, arrow heads and text for the preview and DXF.
  dim(p1, p2, dir, at, text, opt = {}) {
    const h = opt.h || TXT.dim, i = dir === 'h' ? 0 : 1, a = Math.min(p1[i], p2[i]), b = Math.max(p1[i], p2[i]);
    const tl = String(text).length * h * 0.62;
    // text along the dimension line: centred, or past the upper/right end when it does not fit between the arrows
    const tp = b - a >= tl + 3 ? (a + b) / 2 : opt.low ? a - 4 - tl / 2 : b + 4 + tl / 2;
    this.items.push({ t: 'D', dir, p1, p2, at, s: String(text), h, noExt: !!opt.noExt, tp });
  }

  title(p, s, h = TXT.title) { this.text(p, s, h, 'C', 0, true); }

  // Leader: an open arrow at the target, a line to the shoulder, then the text lines (Veda style: text on a short
  // horizontal shoulder). Open arrow heads (two lines) so every back-end draws them the same.
  leader(target, shoulder, lines, h = TXT.label, side = 1) {
    const dx = shoulder[0] - target[0], dy = shoulder[1] - target[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const a = 2.2, w = 0.7;
    this.line(target, shoulder, LW.thin);
    this.line(target, [target[0] + ux * a - uy * w, target[1] + uy * a + ux * w], LW.thin);
    this.line(target, [target[0] + ux * a + uy * w, target[1] + uy * a - ux * w], LW.thin);
    const width = Math.max(...lines.map((t) => String(t).length)) * h * 0.62;
    this.line(shoulder, [shoulder[0] + side * width, shoulder[1]], LW.thin);
    lines.forEach((t, i) => this.text([side > 0 ? shoulder[0] + 0.5 : shoulder[0] - 0.5, shoulder[1] + 0.9 - i * (h + 1.6)], t, h, side > 0 ? 'L' : 'R'));
  }

  // Hatch: parallel lines at `deg` degrees, `gap` apart, clipped to a polygon (even-odd), as plain lines so every
  // back-end draws them.
  hatch(poly, deg, gap, w = LW.thin) {
    const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], nrm = [-u[1], u[0]];
    const ds = poly.map((p) => p[0] * nrm[0] + p[1] * nrm[1]);
    const lo = Math.min(...ds), hi = Math.max(...ds);
    for (let d = lo + gap / 2; d < hi; d += gap) {
      const ts = [];
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], dp = ds[i] - d, dq = ds[(i + 1) % poly.length] - d;
        if ((dp > 0) === (dq > 0)) continue;
        const f = dp / (dp - dq), x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
        ts.push(x * u[0] + y * u[1]);
      }
      ts.sort((m, n) => m - n);
      for (let j = 0; j + 1 < ts.length; j += 2)
        this.line([nrm[0] * d + u[0] * ts[j], nrm[1] * d + u[1] * ts[j]], [nrm[0] * d + u[0] * ts[j + 1], nrm[1] * d + u[1] * ts[j + 1]], w);
    }
  }

  // Angle mark: an arc of radius r about c from a0 to a1 degrees with open arrows at both ends and a label.
  angleMark(c, r, a0, a1, label, r0 = 0) {
    this.arc(c, r, a0, a1, LW.thin);
    if (r0 > 0) for (const ang of [a0, a1]) { const t = ang * Math.PI / 180; this.line([c[0] + r0 * Math.cos(t), c[1] + r0 * Math.sin(t)], [c[0] + (r + 1.5) * Math.cos(t), c[1] + (r + 1.5) * Math.sin(t)], LW.thin); }
    for (const [ang, sg] of [[a0, 1], [a1, -1]]) {
      const t = ang * Math.PI / 180, p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], tg = [-Math.sin(t) * sg, Math.cos(t) * sg];
      const nn = [Math.cos(t), Math.sin(t)];
      this.line(p, [p[0] + tg[0] * 2 + nn[0] * 0.6, p[1] + tg[1] * 2 + nn[1] * 0.6], LW.thin);
      this.line(p, [p[0] + tg[0] * 2 - nn[0] * 0.6, p[1] + tg[1] * 2 - nn[1] * 0.6], LW.thin);
    }
    const m = (a0 + a1) / 2 * Math.PI / 180;
    this.text([c[0] + (r + 2) * Math.cos(m), c[1] + (r + 2) * Math.sin(m)], label, TXT.label, 'C');
  }

  // Break mark (zig-zag) across a plate edge from p (bottom) to q (top)
  breakMark(p, q) {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    this.poly([[p[0], p[1] - 1.5], [mx - 1, my - 0.8], [mx + 1, my + 0.8], [q[0], q[1] + 1.5]], false, LW.thin);
  }

  // Table: top-left corner (x, y), column widths, rows of cell texts (first row = header), row height.
  table(x, y, widths, rows, rowH = 7, h = TXT.label) {
    const W = widths.reduce((a, b) => a + b, 0), H = rows.length * rowH;
    this.rect(x, y - H, x + W, y, LW.med);
    for (let r = 1; r < rows.length; r++) this.line([x, y - r * rowH], [x + W, y - r * rowH], r === 1 ? LW.med : LW.thin);
    let cx = x;
    widths.forEach((w, c) => {
      if (c > 0) this.line([cx, y], [cx, y - H], LW.thin);
      rows.forEach((row, r) => { if (row[c] != null && row[c] !== '') this.text([cx + w / 2, y - r * rowH - rowH / 2 - h * 0.4], row[c], h, 'C'); });
      cx += w;
    });
    return H;
  }

}

// Outer radius (mm) of the shell at elevation el (m)
function outerR(zones, el) {
  let best = null;
  for (const z of zones) {
    if (el >= z.elBottom - 1e-9 && el <= z.elTop + 1e-9) {
      const f = (el - z.elBottom) / (z.elTop - z.elBottom);
      const id = z.idBottom + (z.idTop - z.idBottom) * f;
      best = Math.max(best || 0, id / 2 + z.t);
    }
  }
  return best == null ? 0 : best;
}

// Outer radius of the zone just under (side -1) or over (+1) elevation el (m): the shell a flange ring sits on.
function outerRAt(zones, el, side) {
  const z = zones.find((q) => (side < 0 ? Math.abs(q.elTop - el) < 1e-6 : Math.abs(q.elBottom - el) < 1e-6));
  if (!z) return outerR(zones, el);
  return (side < 0 ? z.idTop : z.idBottom) / 2 + z.t;
}

function pickScale(len, room) {
  for (const n of SCALES) if (len / n <= room) return n;
  return SCALES[SCALES.length - 1];
}

// ======================= STAGE 2: shell and base details (middle and lower-left cells) =======================

// Base layout exactly as the SOLIDWORKS model builds it (StackToSolidWorks.cs Layout()).
function baseLayout(dd) {
  const b = dd.base, z0 = dd.zones.slice().sort((p, q) => p.elBottom - q.elBottom)[0];
  const rs0 = outerR(dd.zones, z0.elBottom), rsH = outerR(dd.zones, z0.elBottom + b.gussetH / 1000);
  const topId = Math.max(b.topId, Math.ceil(rsH * 2 + 2));
  const out = Math.min(b.plateOd, b.topOd) / 2;
  return { rs0, rsH, topId, out, wBottom: out - rs0, wTop: out - rsH, boltA0: Math.PI / b.boltN };
}

// Plan of a bolted ring with gussets (base plate and template): OD/ID circles, PCD, holes, gussets, centre lines.
function ringPlan(S, c, k, od, id, pcd, n, hole, gussetN, gussetT, gussetIn) {
  S.circle(c, od / 2 * k, LW.med);
  S.circle(c, id / 2 * k, LW.med);
  S.circle(c, pcd / 2 * k, LW.thin, 'center');
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 - (i + 0.5) * 2 * Math.PI / n, p = [c[0] + pcd / 2 * k * Math.cos(a), c[1] + pcd / 2 * k * Math.sin(a)];
    S.circle(p, Math.max(0.6, hole / 2 * k), LW.thin);
    S.line([p[0] - 1.6, p[1]], [p[0] + 1.6, p[1]], LW.thin); S.line([p[0], p[1] - 1.6], [p[0], p[1] + 1.6], LW.thin);
  }
  for (let i = 0; i < gussetN; i++) {
    const a = Math.PI / 2 - i * 2 * Math.PI / gussetN, ca = Math.cos(a), sa = Math.sin(a), t = Math.max(0.35, gussetT / 2 * k);
    const r0 = gussetIn * k, r1 = od / 2 * k;
    S.poly([[c[0] + r0 * ca - t * sa, c[1] + r0 * sa + t * ca], [c[0] + r1 * ca - t * sa, c[1] + r1 * sa + t * ca],
      [c[0] + r1 * ca + t * sa, c[1] + r1 * sa - t * ca], [c[0] + r0 * ca + t * sa, c[1] + r0 * sa - t * ca]], true, LW.thin);
  }
  const e = od / 2 * k + 4;
  S.line([c[0] - e, c[1]], [c[0] + e, c[1]], LW.thin, 'center');
  S.line([c[0], c[1] - e], [c[0], c[1] + e], LW.thin, 'center');
}

// Section through the chair (base plate + gussets + top plate, or the template with its thin plates).
function chairSection(S, c, k, dd, L, plateT, topT, label) {
  const b = dd.base, x = (r) => c[0] + r * k, y = (v) => c[1] + v * k;
  const yb = 0, yg = plateT, yt = plateT + b.gussetH;
  S.rect(x(-b.plateOd / 2), y(yb), x(-b.plateId / 2), y(yg), LW.med);
  S.rect(x(b.plateId / 2), y(yb), x(b.plateOd / 2), y(yg), LW.med);
  S.rect(x(-b.topOd / 2), y(yt), x(-L.topId / 2), y(yt + topT), LW.med);
  S.rect(x(L.topId / 2), y(yt), x(b.topOd / 2), y(yt + topT), LW.med);
  for (const sg of [-1, 1]) {
    S.poly([[x(sg * L.rs0), y(yg)], [x(sg * L.out), y(yg)], [x(sg * L.out), y(yt)], [x(sg * L.rsH), y(yt)]], true, LW.thin);   // gusset in section
    S.line([x(sg * L.rs0), y(yg)], [x(sg * L.rsH), y(yt)], LW.thin, 'hidden');      // shell (outside face)
    const xb = x(sg * b.pcd / 2);
    S.line([xb, y(yb) - 3], [xb, y(yt + topT) + 3], LW.thin, 'center');
  }
  S.line([c[0], y(yb) - 4], [c[0], y(yt + topT) + 6], LW.thin, 'center');
  // dimensions: top plate ID above; base ID, PCD, OD below; thicknesses and heights on the right
  const top = y(yt + topT), bot = y(yb);
  S.dim([x(-L.topId / 2), top], [x(L.topId / 2), top], 'h', top + 6, fmt(L.topId) + ' I.D.');
  S.dim([x(-b.plateId / 2), bot], [x(b.plateId / 2), bot], 'h', bot - 6, fmt(b.plateId) + ' I.D.');
  S.dim([x(-b.pcd / 2), bot], [x(b.pcd / 2), bot], 'h', bot - 12, fmt(b.pcd) + ' P.C.D.');
  S.dim([x(-b.plateOd / 2), bot], [x(b.plateOd / 2), bot], 'h', bot - 18, fmt(b.plateOd) + ' O.D.');
  const xr = x(b.plateOd / 2) + 7;
  S.dim([x(b.topOd / 2), y(yt)], [x(b.topOd / 2), y(yt + topT)], 'v', xr, fmt(topT) + ' THK');
  S.dim([x(b.plateOd / 2), y(yg)], [x(b.plateOd / 2), y(yt)], 'v', xr, fmt(b.gussetH));
  S.dim([x(b.plateOd / 2), y(yb)], [x(b.plateOd / 2), y(yg)], 'v', xr, fmt(plateT) + ' THK', { low: true });
  S.dim([x(b.plateOd / 2), y(yb)], [x(b.plateOd / 2), y(yt + topT)], 'v', xr + 7, fmt(plateT + b.gussetH + topT), { noExt: true });
}

function stage2(S, dd, report) {
  const b = dd.base, L = baseLayout(dd);
  const holesNote = (n, hole) => [n + ' NOS. Ø' + fmt(hole) + ' HOLES', 'FOR M' + fmt(b.boltD) + ' X ' + fmt(b.boltL) + ' LG.', 'BOLTS. AT ' + fmt(b.pcd) + ' PCD'];
  report.stage2 = [];

  // --- DETAILS OF BASE PLATE (cell x 345-475, y 1009-1177): plan above, section below, scale 1:20 ---
  {
    const k = 1 / 25, c = [405, 1128];
    ringPlan(S, c, k, b.plateOd, b.plateId, b.pcd, b.boltN, b.hole, b.gussetN, b.gussetT, L.rs0);
    S.dim([c[0] - b.plateOd / 2 * k, c[1]], [c[0] + b.plateOd / 2 * k, c[1]], 'h', c[1] - b.plateOd / 2 * k - 5, fmt(b.plateOd) + ' O.D.');
    const hp = [c[0] + b.pcd / 2 * k * Math.cos(Math.PI / 2 - Math.PI / b.boltN), c[1] + b.pcd / 2 * k * Math.sin(Math.PI / 2 - Math.PI / b.boltN)];
    S.leader(hp, [c[0] + 28, c[1] + 40], holesNote(b.boltN, b.hole), TXT.label);
    const gp = [c[0] + b.plateOd / 2 * k * Math.cos(Math.PI / 2 - 3 * 2 * Math.PI / b.gussetN) * 0.92, c[1] + b.plateOd / 2 * k * Math.sin(Math.PI / 2 - 3 * 2 * Math.PI / b.gussetN) * 0.92];
    const gl = [c[0] - b.plateOd / 2 * k * Math.sin(3 * 2 * Math.PI / b.gussetN) * 0.92, c[1] + b.plateOd / 2 * k * Math.cos(3 * 2 * Math.PI / b.gussetN) * 0.92];
    S.leader(gl, [c[0] - 42, c[1] + 22], [b.gussetN + ' NOS. EQUISPACED', 'GUSSET PLATES ' + fmt(b.gussetT) + ' THK'], TXT.label, -1);
    chairSection(S, [405, 1041], k, dd, L, b.plateT, b.topT);
    S.title([405, 1012], 'DETAILS OF BASE PLATE', 4.5);
    report.stage2.push('base plate details');
  }

  // --- DETAILS OF GUSSET (cell x 207-345, y 1009-1081): one base gusset, scale 1:10 ---
  {
    const k = 1 / 10, x0 = 262, y0 = 1027, wB = L.wBottom, wT = L.wTop, off = wT - wB, h = b.gussetH;
    // outer edge vertical (at the plate edge), inner edge along the shell: top wider than bottom on a flared base
    const pts = [[x0 + Math.max(0, -off) * k, y0], [x0 + (Math.max(0, -off) + wB) * k, y0], [x0 + (Math.max(0, -off) + wB) * k, y0 + h * k], [x0 + (Math.max(0, -off) + wB - wT) * k, y0 + h * k]];
    S.poly(pts, true, LW.med);
    S.text([(pts[0][0] + pts[1][0]) / 2, y0 + h * k / 2 - 1], fmt(b.gussetT) + ' THK', TXT.label, 'C');
    S.dim(pts[3], pts[2], 'h', y0 + h * k + 5, fmt(Math.round(wT)));
    S.dim(pts[0], pts[1], 'h', y0 - 5, fmt(Math.round(wB)));
    if (Math.abs(off) >= 1) S.text([pts[0][0] - 2, y0 - 5 + 0.9], fmt(Math.round(Math.abs(off))), TXT.label, 'R');
    S.dim(pts[1], pts[2], 'v', pts[1][0] + 6, fmt(h));
    S.text([x0 + 50, y0 + 20], 'QTY :- ' + b.gussetN + ' Nos.', TXT.label, 'L');
    S.title([276, 1013], 'DETAILS OF GUSSET', 4.5);
    report.stage2.push('base gusset');
  }

  // --- FOUNDATION BOLT & SQUARE PLATE ASSBLY. (cell x 207-294, y 114-228), scale 1:10 ---
  {
    const k = 1 / 10, cx = 250, yb = 128, d = b.boltD, Lb = b.boltL, thread = 150, plateUp = 100;   // Veda: 150 thread, plate 100 above the bolt end
    const x1 = cx - d / 2 * k, x2 = cx + d / 2 * k, yt = yb + Lb * k, ybreakA = yb + (Lb * 0.55) * k, ybreakB = ybreakA + 3;
    S.line([x1, yb], [x1, ybreakA], LW.med); S.line([x2, yb], [x2, ybreakA], LW.med);
    S.line([x1, ybreakB], [x1, yt], LW.med); S.line([x2, ybreakB], [x2, yt], LW.med);
    S.line([x1, yb], [x2, yb], LW.med); S.line([x1, yt], [x2, yt], LW.med);
    S.arc([cx - d / 4 * k, ybreakA], d / 4 * k, 180, 360, LW.thin); S.arc([cx + d / 4 * k, ybreakA], d / 4 * k, 0, 180, LW.thin);
    S.arc([cx - d / 4 * k, ybreakB], d / 4 * k, 180, 360, LW.thin); S.arc([cx + d / 4 * k, ybreakB], d / 4 * k, 0, 180, LW.thin);
    S.line([x1, yt - thread * k], [x2, yt - thread * k], LW.thin);
    S.line([cx, yb - 3], [cx, yt + 3], LW.thin, 'center');
    const ps = b.anchorSide * k, py = yb + plateUp * k;
    S.rect(cx - ps / 2, py, cx + ps / 2, py + b.anchorT * k, LW.med);
    S.dim([x1, yt], [x2, yt], 'h', yt + 5, 'M' + fmt(d));
    S.dim([x1, yt - thread * k], [x1, yt], 'v', x1 - 6, fmt(thread));
    S.text([x1 - 2, yt - thread * k / 2], 'THREADING', 2, 'C', 90);
    S.dim([x1, yb], [x1, yt], 'v', x1 - 14, fmt(Lb));
    S.dim([cx + ps / 2, py], [cx + ps / 2, py + b.anchorT * k], 'v', cx + ps / 2 + 9, fmt(b.anchorT) + ' THK');
    S.dim([cx + ps / 2, yb], [cx + ps / 2, py], 'v', cx + ps / 2 + 4, fmt(plateUp));
    S.dim([cx - ps / 2, py], [cx + ps / 2, py], 'h', yb - 5, 'SQ.' + fmt(b.anchorSide));
    S.title([250, 112], 'FOUNDATION BOLT &', 4.5);
    S.title([250, 104], 'SQUARE PLATE ASSBLY.', 4.5);
    report.stage2.push('foundation bolt assembly (thread 150 and plate 100 above the bolt end: Veda standard)');
  }

  // --- PLAN FOR TEMPLATE / DETAILS OF TEMPLATE (cell x 294-390, y 21-312), scale 1:20, plates 5 THK ---
  {
    const k = 1 / 25, tT = 5, c = [342, 262];
    ringPlan(S, c, k, b.plateOd, b.plateId, b.pcd, b.boltN, b.hole, b.gussetN, b.gussetT, L.rs0);
    S.dim([c[0] - b.plateOd / 2 * k, c[1]], [c[0] + b.plateOd / 2 * k, c[1]], 'h', c[1] - b.plateOd / 2 * k - 5, fmt(b.plateOd) + ' O.D.');
    S.title([c[0], c[1] - b.plateOd / 2 * k - 15], 'PLAN FOR TAMPLATE', 4.5);
    const dt = Object.assign({}, dd, { base: Object.assign({}, b, { gussetH: b.chair - 2 * tT }) });
    chairSection(S, [342, 112], k, dt, L, tT, tT);
    S.title([342, 82], 'DETAILS OF TEMPLATE', 4.5);
    report.stage2.push('template (plates 5 THK: Veda standard; same height as the chair)');
  }

  // --- FLANGE DETAILS with schedule (cell x 607-745, y 1009-1177) ---
  if (dd.flanges.length) {
    const c = [690, 1128], R = 27, r = 20, n = 16;
    S.circle(c, R, LW.med); S.circle(c, r, LW.med); S.circle(c, (R + r) / 2, LW.thin, 'center');
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 - (i + 0.5) * 2 * Math.PI / n;
      S.circle([c[0] + (R + r) / 2 * Math.cos(a), c[1] + (R + r) / 2 * Math.sin(a)], 0.8, LW.thin);
    }
    S.line([c[0] - R - 4, c[1]], [c[0] + R + 4, c[1]], LW.thin, 'center'); S.line([c[0], c[1] - R - 4], [c[0], c[1] + R + 4], LW.thin, 'center');
    S.dim([c[0] - R, c[1] - R], [c[0] - R, c[1] + R], 'v', c[0] - R - 9, 'FLG. OD.');
    S.dim([c[0] - r, c[1] - r], [c[0] - r, c[1] + r], 'v', c[0] - R - 3, 'FLG. ID.');
    const hp = [c[0] + (R + r) / 2 * Math.cos(Math.PI / 2 - Math.PI / n), c[1] + (R + r) / 2 * Math.sin(Math.PI / 2 - Math.PI / n)];
    S.leader(hp, [c[0] - 22, c[1] + R + 9], ["'N' HOLES Ø'D2' FOR BOLTS", "AT 'D1' PCD."], TXT.label);
    S.title([c[0], c[1] - R - 9], 'FLANGE DETAILS', 4.5);
    const rows = [['EL (M)', 'FLG. OD', 'FLG. ID', 'THK', "PCD 'D1'", 'BOLT', "HOLE 'D2'", "'N'", 'QTY.']];
    dd.flanges.slice().sort((p, q) => p.el - q.el).forEach((f) => rows.push([fmt(f.el, 1), fmt(f.od), fmt(f.id), fmt(f.t), fmt(f.pcd), 'M' + fmt(f.bolt), fmt(f.hole), fmt(f.n), '2']));
    S.table(611, 1082, [11, 14, 13, 8, 14, 13, 16, 8, 10], rows, 6.5, 2.2);
    report.stage2.push('flange details and schedule (one row per joint, 2 rings)');
  }

  // --- DEVELOPMENT OF CONICAL SHELL with tables (cell x 457-682, y 910-1009) ---
  const cones = dd.zones.filter((z) => Math.abs(z.idBottom - z.idTop) > 0.5).sort((p, q) => p.elBottom - q.elBottom);
  if (cones.length) {
    // sketch of a developed sector and of a cone with the table symbols (not to scale, as on Veda drawings)
    const sx = 500, sy = 965, Ro = 70, Ri = 52, th = 0.5;
    const ang = (a) => [sx + Ro * Math.sin(a), sy - Ro + Ro * Math.cos(a)];
    S.arc([sx, sy - Ro], Ro, 90 - th * 57.3, 90 + th * 57.3, LW.med);
    S.arc([sx, sy - Ro], Ri, 90 - th * 57.3, 90 + th * 57.3, LW.med);
    for (const sg of [-1, 1]) S.line([sx + sg * Ri * Math.sin(th), sy - Ro + Ri * Math.cos(th)], [sx + sg * Ro * Math.sin(th), sy - Ro + Ro * Math.cos(th)], LW.med);
    S.text([sx, sy + 3], 'θ', TXT.label, 'C'); S.text([sx - 14, sy - 10], 'R', TXT.label, 'C'); S.text([sx - 10, sy - 26], 'r', TXT.label, 'C');
    S.text([sx + 40, sy - 12], 'L1, L2, L3, L4: SEE TABLE', TXT.label, 'L');
    const ccx = 640, cy0 = 935, cy1 = 985;
    S.poly([[ccx - 16, cy0], [ccx - 10, cy1], [ccx + 10, cy1], [ccx + 16, cy0]], true, LW.med);
    S.dim([ccx - 10, cy1], [ccx + 10, cy1], 'h', cy1 + 5, 'ØB ( ID )');
    S.dim([ccx - 16, cy0], [ccx + 16, cy0], 'h', cy0 - 5, 'ØA ( ID )');
    S.dim([ccx - 16, cy0], [ccx - 16, cy1], 'v', ccx - 22, 'H');
    S.title([510, 914], 'DEVELOPMENT OF CONICAL SHELL', 4.5);
    // tables: geometry, then developed sizes from mean diameters (Veda's method: R, r, L1..L4, θ, area)
    const t1 = [['ZONE', 'ØA', 'ØB', 'H', 'T']], t2 = [['ZONE', 'R', 'r', 'L1', 'L2', 'L3', 'L4', 'θ°', 'AREA(M²)']];
    for (const z of cones) {
      const A = z.idBottom, B = z.idTop, Hh = (z.elTop - z.elBottom) * 1000, T = z.t;
      const Am = Math.max(A, B) + T, Bm = Math.min(A, B) + T, s = Math.hypot(Hh, (Am - Bm) / 2);
      const Rr = s * Am / (Am - Bm), rr = Rr - s, thd = 180 * Am / Rr, hh = thd / 2 * Math.PI / 180;
      const L2 = 2 * Rr * Math.sin(hh), L3 = Rr * (1 - Math.cos(hh)), L4 = (L2 - 2 * rr * Math.sin(hh)) / 2, L1 = Rr - rr * Math.cos(hh);
      const area = thd / 360 * Math.PI * (Rr * Rr - rr * rr) / 1e6;
      t1.push([String(z.index), fmt(A), fmt(B), fmt(Hh), fmt(T)]);
      t2.push([String(z.index), fmt(Math.round(Rr)), fmt(Math.round(rr)), fmt(L1, 1), fmt(L2, 1), fmt(L3, 1), fmt(L4, 1), fmt(thd, 2), fmt(area, 1)]);
    }
    S.table(462, 905, [10, 13, 13, 13, 8], t1, 6.2, 2.4);
    S.table(526, 905, [10, 15, 15, 16, 16, 12, 12, 12, 17], t2, 6.2, 2.4);
    report.stage2.push('cone development: ' + cones.length + ' cone zones (H = zone length, mean diameters)');
  }

  // --- flange gussets (Veda practice read from A26 1071: one gusset between each pair of bolts on every ring,
  //     150 high x 8 THK, 20 flat at the top, 10x45 chamfer at the root, 3 clear of the ring edge) ---
  const GH = 150, GT = 8, GTOP = 20, GCH = 10, GCLR = 3;
  const variants = new Map();
  for (const f of dd.flanges) {
    for (const side of [-1, 1]) {                                   // ring under (-1) and over (+1) the joint
      const r = outerRAt(dd.zones, f.el, side), w = Math.round(f.od / 2 - r - GCLR);
      const key = String(w);
      const v = variants.get(key) || { w, qty: 0 };
      v.qty += f.n; variants.set(key, v);
    }
  }
  report.flangeGussets = [...variants.values()];
  {
    const k = 1 / 4;
    const slots = [[556, 1108], [492, 1032], [556, 1032]];          // cells right of detail E and below
    [...variants.values()].slice(0, 3).forEach((v, i) => {
      const [x0, y0] = slots[i], w = v.w * k, h = GH * k, tw = GTOP * k, ch = GCH * k, cl = GCLR * k;
      // ring face on the right is the shell side? (Veda sketch: shell on the right, sloping edge outwards)
      const pts = [[x0, y0 + ch], [x0 + ch, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0 + w - tw, y0 + h]];
      S.poly([[x0 + w, y0], [x0 + w, y0 + h], [x0 + w - tw, y0 + h], [x0, y0 + ch + 0], [x0, y0]], true, LW.med);
      S.line([x0, y0 + ch], [x0 + ch, y0], LW.med);
      S.text([x0 + w * 0.55, y0 + h * 0.35], fmt(GT) + ' THK', TXT.label, 'C');
      S.dim([x0, y0], [x0 + w, y0], 'h', y0 - 5, fmt(v.w));
      S.dim([x0 + w, y0], [x0 + w, y0 + h], 'v', x0 + w + 6, fmt(GH));
      S.dim([x0 + w - tw, y0 + h], [x0 + w, y0 + h], 'h', y0 + h + 4, fmt(GTOP));
      S.leader([x0 + ch / 2, y0 + ch / 2], [x0 - 4, y0 + ch + 10], [fmt(GCH) + 'x45°', 'CHAM.'], TXT.label, -1);
      S.text([x0 + w / 2, y0 - 11], 'QTY :- ' + v.qty + ' Nos.', TXT.label, 'C');
      S.title([x0 + w / 2, y0 - 17], 'DETAILS OF GUSSET', 3.5);
      S.title([x0 + w / 2, y0 - 22], 'FOR FLANGE', 3.5);
    });
    if (variants.size > 3) report.stage2.push('more than 3 flange gusset sizes: only 3 drawn');
    report.stage2.push('flange gussets: ' + [...variants.values()].map((v) => v.qty + ' x ' + v.w).join(', '));
  }

  // --- TYP. DETAIL AT 'E' (flange joint), cell x 475-541, y 1093-1177 ---
  {
    const x = 500, y = 1135, t = 4, gap = 1;
    S.line([x - 1.2, y - 32], [x - 1.2, y + 32], LW.med); S.line([x + 1.2, y - 32], [x + 1.2, y + 32], LW.med);   // shell
    for (const sg of [1, -1]) {
      const yr = y + sg * gap / 2, yr2 = yr + sg * t;
      S.rect(x + 1.2, Math.min(yr, yr2), x + 16, Math.max(yr, yr2), LW.med);                         // ring
      S.poly([[x + 1.2, yr2], [x + 1.2, y + sg * 26], [x + 7, yr2]], false, LW.thin);               // gusset
      S.line([x + 10, Math.min(yr, yr2) - 0.8], [x + 10, Math.max(yr, yr2) + 0.8], LW.thin, 'center'); // bolt
    }
    S.dim([x + 16, y + gap / 2], [x + 16, y + gap / 2 + t], 'v', x + 22, 'T/2', {});
    S.dim([x + 16, y - gap / 2 - t], [x + 16, y + gap / 2 + t], 'v', x + 28, 'T THK', {});
    S.leader([x + 1.5, y], [x - 6, y + 22], ['CERAMIC', 'TAPE'], TXT.label, -1);
    S.text([x - 3, y - 26], 'CHIMNEY', TXT.label, 'R'); S.text([x - 3, y - 29.5], 'INSIDE', TXT.label, 'R');
    S.title([508, 1097], "TYP.DETAIL AT 'E'", 4);
    report.stage2.push("typical detail at 'E'");
  }

  // --- welding details (Veda standard), cells: 10 mm and above (x 745-832, y 1009-1177), 10 mm less (x 12-141,
  //     y 21-99), unequal thickness (x 499-595, y 408-474) ---
  const plate = (x0, y0, wdt, th, root) => {          // two plates with a V groove, hatched, bead hatched dense
    const L = [[x0, y0], [x0 + wdt / 2 - root / 2, y0], [x0 + wdt / 2 - root / 2, y0 + 1.5], [x0 + wdt / 2 - th * 0.55, y0 + th], [x0, y0 + th]];
    const R = L.map((p) => [2 * x0 + wdt - p[0], p[1]]);
    S.poly(L, true, LW.med); S.poly(R, true, LW.med);
    S.hatch(L, 45, 2.2); S.hatch(R, 135, 2.2);
    const bead = [[x0 + wdt / 2 - root / 2, y0], [x0 + wdt / 2 + root / 2, y0], [x0 + wdt / 2 + root / 2, y0 + 1.5], [x0 + wdt / 2 + th * 0.55, y0 + th],
      [x0 + wdt / 2 + th * 0.35, y0 + th + 1.6], [x0 + wdt / 2, y0 + th + 2], [x0 + wdt / 2 - th * 0.35, y0 + th + 1.6], [x0 + wdt / 2 - th * 0.55, y0 + th], [x0 + wdt / 2 - root / 2, y0 + 1.5]];
    S.poly(bead, true, LW.thin); S.hatch(bead, 60, 0.45);
    S.breakMark([x0, y0], [x0, y0 + th]); S.breakMark([x0 + wdt, y0], [x0 + wdt, y0 + th]);
    return x0 + wdt / 2;
  };
  {
    const cx = plate(45, 55, 60, 10, 2);
    S.angleMark([cx, 56.5], 18, 58, 122, '60-70°', 9);
    S.dim([cx - 1, 55], [cx + 1, 55], 'h', 50, '2');
    S.dim([cx + 20, 55], [cx + 20, 56.5], 'v', cx + 26, '2', { low: true });
    S.title([cx, 36], 'WELDING DETAIL OF 10mm LESS', 4); S.title([cx, 29], 'THICK PLATES', 4);
  }
  {
    // 10 mm and above: double V, root face 3 in the middle
    const x0 = 755, y0 = 1090, wdt = 68, th = 12, cx = x0 + wdt / 2;
    const L = [[x0, y0], [cx - th * 0.4, y0], [cx - 1, y0 + th / 2 - 1.5], [cx - 1, y0 + th / 2 + 1.5], [cx - th * 0.4, y0 + th], [x0, y0 + th]];
    const R = L.map((p) => [2 * cx - p[0], p[1]]);
    S.poly(L, true, LW.med); S.poly(R, true, LW.med); S.hatch(L, 45, 2.2); S.hatch(R, 135, 2.2);
    for (const sg of [1, -1]) {
      const yb = sg > 0 ? y0 + th / 2 + 1.5 : y0 + th / 2 - 1.5, ye = sg > 0 ? y0 + th : y0, ycap = ye + sg * 1.6;
      const bead = [[cx - 1, yb], [cx + 1, yb], [cx + th * 0.4, ye], [cx, ycap], [cx - th * 0.4, ye]];
      S.poly(bead, true, LW.thin); S.hatch(bead, 60, 0.45);
    }
    S.rect(cx - 1, y0 + th / 2 - 1.5, cx + 1, y0 + th / 2 + 1.5, LW.thin);
    S.breakMark([x0, y0], [x0, y0 + th]); S.breakMark([x0 + wdt, y0], [x0 + wdt, y0 + th]);
    S.angleMark([cx, y0 + th / 2 + 1.5], 18, 58, 122, '60-70°', 7);
    S.dim([cx - 1, y0], [cx + 1, y0], 'h', y0 - 5, '2');
    S.dim([cx + 22, y0 + th / 2 - 1.5], [cx + 22, y0 + th / 2 + 1.5], 'v', cx + 28, '3', { low: true });
    S.title([cx, y0 - 16], 'WELDING DETAIL OF 10mm ABOVE', 3.6); S.title([cx, y0 - 22], 'THICK PLATES', 3.6);
  }
  {
    // unequal thickness: thicker plate tapered 1:4 to the thinner one, single V 60°
    const x0 = 505, y0 = 432, wdt = 80, t1 = 8, t2 = 12, cx = x0 + wdt / 2;
    const L = [[x0, y0], [cx - 1, y0], [cx - 1, y0 + 1.5], [cx - t1 * 0.55, y0 + t1], [x0, y0 + t1]];
    const R = [[cx + 1, y0], [x0 + wdt, y0], [x0 + wdt, y0 + t2], [cx + t1 * 0.55 + (t2 - t1) * 4, y0 + t2], [cx + t1 * 0.55, y0 + t1], [cx + 1, y0 + 1.5]];
    S.poly(L, true, LW.med); S.poly(R, true, LW.med); S.hatch(L, 45, 2.2); S.hatch(R, 135, 2.2);
    const bead = [[cx - 1, y0], [cx + 1, y0], [cx + 1, y0 + 1.5], [cx + t1 * 0.55, y0 + t1], [cx, y0 + t1 + 2], [cx - t1 * 0.55, y0 + t1], [cx - 1, y0 + 1.5]];
    S.poly(bead, true, LW.thin); S.hatch(bead, 60, 0.45);
    S.breakMark([x0, y0], [x0, y0 + t1]); S.breakMark([x0 + wdt, y0], [x0 + wdt, y0 + t2]);
    S.angleMark([cx, y0 + 1.5], 16, 60, 120, '60°', 8);
    S.dim([cx - 1, y0], [cx + 1, y0], 'h', y0 - 5, '2');
    S.text([cx + t1 * 0.55 + (t2 - t1) * 2, y0 + t2 + 2.5], '1:4 TAPER', TXT.label, 'C');
    S.leader([x0 + 8, y0], [x0 - 2, y0 - 10], ['SHELL INSIDE'], TXT.label, -1);
    S.title([cx, y0 - 17], 'WELDING DETAIL OF UNEQUAL THK.', 4); S.title([cx, y0 - 24], 'SHELL TO SHELL', 4);
  }
  report.stage2.push('welding details: 10 mm less, 10 mm and above, unequal thickness');

  // --- BUTT RIBS WELDING DETAIL (cell x 682-832, y 910-1009): 75 x 250 x 6 ribs at 450 typ. ---
  {
    const x0 = 700, y0 = 960, h = 22, k = 1 / 6;
    S.line([x0, y0 - h / 2 - 4], [x0 + 110, y0 - h / 2 - 4], LW.thin, 'hidden');
    S.line([x0, y0 + h / 2 + 4], [x0 + 110, y0 + h / 2 + 4], LW.thin, 'hidden');
    S.line([x0 - 2, y0], [x0 + 112, y0], LW.thin);                                 // the circumferential joint
    const xs = [x0 + 4, x0 + 12, x0 + 32, x0 + 66, x0 + 86, x0 + 104];
    xs.forEach((xi, i) => S.rect(xi, y0 - h / 2, xi + (i === 0 || i === xs.length - 1 ? 1.2 : 75 * k), y0 + h / 2, LW.med));
    S.poly([[x0 + 52, y0 + h / 2 + 6], [x0 + 55, y0 + 2], [x0 + 53, y0 - 2], [x0 + 56, y0 - h / 2 - 6]], false, LW.thin);   // break
    S.dim([xs[1], y0 + h / 2], [xs[1] + 75 * k, y0 + h / 2], 'h', y0 + h / 2 + 9, '75');
    S.dim([xs[3], y0 + h / 2], [xs[4], y0 + h / 2], 'h', y0 + h / 2 + 9, '450 TYP.');
    S.dim([xs[0], y0 + h / 2], [xs[0] + 1.2, y0 + h / 2], 'h', y0 + h / 2 + 15, '6 THK.');
    S.dim([x0 + 112, y0 - h / 2], [x0 + 112, y0 + h / 2], 'v', x0 + 118, '250');
    S.title([757, 930], 'BUTT RIBS WELDING DETAIL', 4);
    const nt = ['BUTTRIB TO BE WELDED TO CIRCUMFERENTIAL JOINT OF SHELL,', 'AFTER GRINDING OF THE WELD JOINT., (BUTTRIB MAY BE TACK',
      'WELDED TO SHELL JOINT & FINAL WELD MAY BE DONE AT', 'CHIMNEY ERECTION, THIS DEPENDS ON THE ERECTION SUITABILITY'];
    nt.forEach((t, i) => S.text([686, 923 - i * 3.6], t, 2.2, 'L', 0, true));
    report.stage2.push('butt ribs welding detail');
  }
  report.pendingStage2 = ['flange gussets in the 3D model and BOM (stage 4)', 'weld symbols on the base plate section'];
}

function compose(dd, options) {
  const opts = Object.assign({}, DEFAULT_OPTS, options || {});
  opts.angles = Object.assign({}, DEFAULT_OPTS.angles, (options || {}).angles || {});
  const S = new Sheet();
  const report = { assumed: [], scales: {}, notes: [] };
  const H = dd.totalHeight * 1000, zones = dd.zones.slice().sort((a, b) => a.elBottom - b.elBottom);
  const b = dd.base;
  report.assumed.push('Orientation: ladder ' + opts.angles.ladder + '°, lightning arrester ' + opts.angles.lightningArrester + '°, sampling port ' +
    opts.angles.samplingPort + '°, manhole ' + opts.angles.manhole + '° (Veda usual values; not yet design inputs)');

  // ---------------- ELEVATION (left column) ----------------
  const ped = (dd.baseElevation || 0) * 1000;                      // pedestal height above finished floor
  const above = 1200;                                               // room above the top for the canopy (stage 5) and the top dimension
  const regionBottom = 395, regionTop = 1035;                       // left column between the details below and the plan above
  const n = pickScale(H + ped + above, regionTop - regionBottom - 70);
  const k = 1 / n;
  report.scales.elevation = n;
  const ax = 118;                                                   // stack axis
  const y0 = regionBottom + 48 + (ped + dd.base.plateT) * k;      // EL 0.000 = shell base = top of base plate
  const Y = (elMm) => y0 + elMm * k;
  const X = (r) => ax + r * k;

  // centre line
  S.line([ax, Y(-ped - dd.base.plateT) - 6], [ax, Y(H) + 8], LW.thin, 'center');

  // shell: outer surface solid, inner surface hidden, zone joints
  for (const z of zones) {
    const yb = Y(z.elBottom * 1000), yt = Y(z.elTop * 1000);
    for (const sg of [-1, 1]) {
      S.line([ax + sg * (z.idBottom / 2 + z.t) * k, yb], [ax + sg * (z.idTop / 2 + z.t) * k, yt], LW.thick);
      S.line([ax + sg * (z.idBottom / 2) * k, yb], [ax + sg * (z.idTop / 2) * k, yt], LW.thin, 'hidden');
    }
  }
  const rTop = outerR(zones, dd.totalHeight);
  S.line([ax - rTop * k, Y(H)], [ax + rTop * k, Y(H)], LW.thick);

  // flanges: two rings with the rope gap between them
  const flEls = new Set();
  for (const f of dd.flanges) {
    flEls.add(f.el.toFixed(3));
    const yj = Y(f.el * 1000), g = STD.flangeGap / 2 * k;
    for (const sg of [-1, 1]) {
      const r0 = outerR(zones, f.el), r1 = f.od / 2;
      S.rect(ax + sg * r0 * k, yj + g, ax + sg * r1 * k, yj + g + f.t * k, LW.med);
      S.rect(ax + sg * r0 * k, yj - g, ax + sg * r1 * k, yj - g - f.t * k, LW.med);
    }
  }
  // welded joints (zone boundaries without a flange)
  for (const z of zones) {
    if (z.elBottom <= 1e-6 || flEls.has(z.elBottom.toFixed(3))) continue;
    const r = outerR(zones, z.elBottom);
    S.line([ax - r * k, Y(z.elBottom * 1000)], [ax + r * k, Y(z.elBottom * 1000)], LW.thin);
  }

  // base, as modelled (StackToSolidWorks.cs BuildBase): base plate under EL 0 (the shell base), gussets from EL 0 up
  // to the top plate, top plate on the gussets; chair height = base plate + gussets + top plate. Pedestal under it.
  const bp = b.plateT, gTop = b.gussetH, tTop = b.gussetH + b.topT, yPed = -bp - ped;
  const boltTop = tTop + b.boltProj, boltBot = boltTop - b.boltL;
  const pedHalf = b.plateOd / 2 + 150;
  S.rect(ax - pedHalf * k, Y(yPed), ax + pedHalf * k, Y(-bp), LW.med);
  for (let i = 0; i < 9; i++) {                                     // concrete marks
    const fx = ax + (-pedHalf + (i + 0.5) * 2 * pedHalf / 9) * k, fy = Y(yPed) + ((i * 37) % 10 + 2) / 14 * ped * k;
    S.poly([[fx, fy], [fx + 0.9, fy], [fx + 0.45, fy + 0.8]], true, LW.thin);
  }
  S.rect(ax - b.plateOd / 2 * k, Y(-bp), ax + b.plateOd / 2 * k, Y(0), LW.thick);
  S.rect(ax - b.topOd / 2 * k, Y(gTop), ax + b.topOd / 2 * k, Y(tTop), LW.thick);
  for (let i = 0; i < b.gussetN; i++) {                              // gussets in view (front half)
    const a = 2 * Math.PI * i / b.gussetN;
    if (Math.cos(a) < -1e-9) continue;
    const xm = ax + Math.min(b.plateOd, b.topOd) / 2 * Math.sin(a) * 0.97 * k;
    S.line([xm, Y(0)], [xm, Y(gTop)], LW.thin);
  }
  for (const sg of [-1, 1]) {                                        // bolts at the silhouette (hidden in the concrete)
    const xb = ax + sg * b.pcd / 2 * Math.cos(Math.PI / b.boltN) * k;
    S.line([xb, Y(boltBot)], [xb, Y(-bp)], LW.thin, 'hidden');
    S.line([xb, Y(tTop)], [xb, Y(boltTop)], LW.thin);
    S.rect(xb - 0.85 * b.boltD * k, Y(tTop), xb + 0.85 * b.boltD * k, Y(tTop + 0.8 * b.boltD), LW.thin);
  }
  // ground line and level
  S.line([ax - (pedHalf + 900) * k, Y(yPed)], [ax + (pedHalf + 1400) * k, Y(yPed)], LW.thin);
  S.text([ax + (pedHalf + 250) * k, Y(yPed) + 1], 'FFL+0.000', TXT.label, 'L');

  // base dimensions below: I.D., P.C.D., O.D.; chair height and pedestal on the right
  S.dim([X(-b.plateId / 2), Y(-bp)], [X(b.plateId / 2), Y(-bp)], 'h', Y(yPed) - 8, 'I.D ' + fmt(b.plateId));
  S.dim([X(-b.pcd / 2), Y(-bp)], [X(b.pcd / 2), Y(-bp)], 'h', Y(yPed) - 15, 'P.C.D ' + fmt(b.pcd));
  S.dim([X(-b.plateOd / 2), Y(-bp)], [X(b.plateOd / 2), Y(-bp)], 'h', Y(yPed) - 22, 'O.D ' + fmt(b.plateOd));
  S.dim([X(b.plateOd / 2), Y(-bp)], [X(b.plateOd / 2), Y(tTop)], 'v', X(b.plateOd / 2) + 6, fmt(b.chair));
  S.dim([X(b.plateOd / 2), Y(yPed)], [X(b.plateOd / 2), Y(-bp)], 'v', X(b.plateOd / 2) + 6, fmt(ped), { noExt: true });

  // right-hand dimension chain: zone lengths, then the overall height
  const rMax = Math.max(...zones.map((z) => Math.max(z.idBottom, z.idTop) / 2 + z.t), b.plateOd / 2);
  const xChain = X(rMax) + 26, xAll = xChain + 9;
  for (const z of zones) {
    const r = outerR(zones, z.elBottom);
    S.dim([X(r), Y(z.elBottom * 1000)], [X(r), Y(z.elTop * 1000)], 'v', xChain, fmt((z.elTop - z.elBottom) * 1000));
    // zone callout (Veda style): "5000 X 6 THK" / "BOTTOM ID 850 x TOP ID 850", reading upwards
    const ym = Y((z.elBottom + z.elTop) * 500), xc = X(rMax) + 12;
    S.text([xc - 0.6, ym], fmt((z.elTop - z.elBottom) * 1000) + ' X ' + fmt(z.t) + ' THK', TXT.label, 'C', 90);
    S.text([xc + 3.4, ym], 'BOTTOM ID ' + fmt(z.idBottom) + ' x TOP ID ' + fmt(z.idTop), TXT.label, 'C', 90);
  }
  S.dim([X(rTop), Y(0)], [X(rTop), Y(H)], 'v', xAll, fmt(H), { noExt: true });
  S.line([X(rTop) + 1, Y(H)], [xAll + 2, Y(H)], LW.dim);
  S.line([X(b.plateOd / 2) + 1, Y(0)], [xAll + 2, Y(0)], LW.dim);

  // top: shell diameter
  S.dim([X(-rTop), Y(H)], [X(rTop), Y(H)], 'h', Y(H) + 10, 'Ø' + fmt(zones[zones.length - 1].idTop));

  // ---- platforms (Veda standard A23 1067 members, as modelled) ----
  const P = STD.platform;
  const sideL = -1;                                                  // ladder side in this view (0° is drawn on the left)
  for (const p of dd.platforms) {
    const el = p.el * 1000, rs = outerR(zones, p.el), ro = p.od / 2;
    const yd = Y(el);
    for (const sg of [-1, 1]) {
      S.rect(ax + sg * rs * k, yd - (P.deckT + P.chD) * k, ax + sg * ro * k, yd, LW.med);   // deck + ring channel
      S.line([ax + sg * ro * k, yd], [ax + sg * ro * k, yd + P.railH * k], LW.med);          // post at the outer edge
      S.line([ax + sg * ro * k, yd + P.toeH * k], [ax + sg * (ro - 60) * k, yd + P.toeH * k], LW.thin);
    }
    S.line([X(-ro), yd + P.railH * k], [X(ro), yd + P.railH * k], LW.med);                 // top rail
    S.line([X(-ro), yd + P.midH * k], [X(ro), yd + P.midH * k], LW.thin);                  // mid rail
    // level tag and dimensions
    S.line([X(-ro) - 2, yd], [X(-ro) - 30, yd], LW.thin);
    S.text([X(-ro) - 30, yd + 0.8], '+EL ' + fmt(p.el, 1) + 'M', TXT.label, 'L', 0, true);
    S.dim([X(ro), yd], [X(ro), yd + P.railH * k], 'v', X(ro) + 6, fmt(P.railH));
    S.dim([X(ro), yd], [X(ro), yd + P.midH * k], 'v', X(ro) + 3, fmt(P.midH), { noExt: true });
    S.dim([X(-ro), Y(0)], [X(-ro), yd], 'v', regionLeft(ax, n) + 4, fmt(el), { noExt: true });
    S.line([X(-ro) - 1, yd], [regionLeft(ax, n) + 2, yd], LW.dim);
  }

  // ---- cage ladder on the 0° line (seen from the side): stiles, rungs, brackets, hoops, verticals ----
  if (dd.ladder) {
    const L = STD.ladder, lb = dd.ladder.bottom * 1000, lt = dd.ladder.top * 1000;
    let rmax = 0;
    for (let e = dd.ladder.bottom; e <= dd.ladder.top + 1e-9; e += 0.1) rmax = Math.max(rmax, outerR(zones, Math.min(e, dd.totalHeight)));
    const Rl = rmax + L.standOff;                                    // rung centre line from the stack axis
    const xs = (r) => ax + sideL * r * k;
    S.line([xs(Rl - L.legL / 2), Y(lb)], [xs(Rl - L.legL / 2), Y(lt + P.railH)], LW.med);
    S.line([xs(Rl + L.legL / 2), Y(lb)], [xs(Rl + L.legL / 2), Y(lt + P.railH)], LW.med);
    let nr = 0;
    for (let e = lb + L.rungPitch; e <= lt - L.rungPitch / 2 + 1e-6; e += L.rungPitch) { S.circle([xs(Rl), Y(e)], Math.max(0.35, L.rungOd / 2 * k), LW.thin); nr++; }
    for (let e = lb + 150; e <= lt - 150 + 1e-6; e += L.bracketPitch) {   // brackets to the shell
      const r0 = outerR(zones, e / 1000);
      S.rect(xs(r0), Y(e) - L.legL / 2 * k, xs(Rl - L.legL / 2), Y(e) + L.legL / 2 * k, LW.thin);
    }
    const cageBottom = lb + L.cageStart, hoops = [];
    if (cageBottom < lt - 100) {
      const nh = Math.ceil((lt - cageBottom) / L.hoopMax);
      for (let i = 0; i <= nh; i++) hoops.push(cageBottom + (lt - L.flatW - cageBottom) * i / nh);
    }
    const rOut = Rl + L.hoopLeg + L.hoopR;
    for (const e of hoops) S.rect(xs(Rl + L.legL / 2), Y(e), xs(rOut), Y(e + L.flatW), LW.thin);
    if (hoops.length) {
      S.line([xs(rOut), Y(hoops[0])], [xs(rOut), Y(hoops[hoops.length - 1] + L.flatW)], LW.thin);
      const r60 = Rl + L.hoopLeg + (L.hoopR - L.flatT) * Math.cos(Math.PI / 3);
      S.line([xs(r60), Y(hoops[0])], [xs(r60), Y(hoops[hoops.length - 1] + L.flatW)], LW.thin);
    }
    // ladder dimensions on the far left: rung pitch run, cage start
    const xd = regionLeft(ax, n);
    S.dim([xs(Rl), Y(lb + L.rungPitch)], [xs(Rl), Y(lb + L.rungPitch * nr)], 'v', xd + 12,
      fmt(L.rungPitch) + ' X ' + (nr - 1) + ' = ' + fmt(L.rungPitch * (nr - 1)), { noExt: false });
    if (hoops.length) S.dim([xs(rOut), Y(lb)], [xs(rOut), Y(cageBottom)], 'v', xd + 20, fmt(L.cageStart));
    S.text([xs(rOut) - 2, Y((lb + lt) / 2)], 'CAGE LADDER', TXT.label, 'C', 90);
  }

  S.title([ax + 12, regionBottom + 8], 'ELEVATION');

  // ---------------- PLAN (top of the left column): orientation ----------------
  const pc = [118, 1118], pk = 1 / 25;
  report.scales.plan = 25;
  const rOd = (zones[zones.length - 1].idTop / 2 + zones[zones.length - 1].t) * pk;
  const at = (deg, r) => [pc[0] - r * Math.cos(deg * Math.PI / 180), pc[1] + r * Math.sin(deg * Math.PI / 180)];
  S.circle(pc, rOd, LW.thick);
  S.circle(pc, zones[zones.length - 1].idTop / 2 * pk, LW.thin, 'hidden');
  for (const d of [0, 90, 180, 270]) {
    S.line(at(d, rOd + 9), at(d + 180, rOd + 9), LW.thin, 'center');
    const q = at(d, rOd + 12.5);
    S.text([q[0], q[1] - 1.2], d + '°', TXT.label, 'C');
  }
  if (dd.ladder) {                                                   // ladder and cage in plan at its angle
    const L = STD.ladder, a = opts.angles.ladder, Rl = rOd / pk + L.standOff;
    const u = [-Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], v = [-u[1], u[0]];
    const P2 = (r, s2) => [pc[0] + (u[0] * r + v[0] * s2) * pk, pc[1] + (u[1] * r + v[1] * s2) * pk];
    S.line(P2(Rl, -L.rungL / 2), P2(Rl, L.rungL / 2), LW.med);
    S.poly([P2(Rl, -L.hoopR), P2(Rl + L.hoopLeg, -L.hoopR)], false, LW.thin);
    S.poly([P2(Rl, L.hoopR), P2(Rl + L.hoopLeg, L.hoopR)], false, LW.thin);
    const cc = P2(Rl + L.hoopLeg, 0), base = Math.atan2(u[1], u[0]) * 180 / Math.PI;
    S.arc(cc, L.hoopR * pk, base - 90, base + 90, LW.thin);
    const tp = P2(Rl + L.hoopLeg + L.hoopR + 120, 0);
    S.text([tp[0] - 2, tp[1] + 5], 'LADDER NO-1', TXT.label, 'R');
  }
  const mark = (deg, label, len) => {
    const p0 = at(deg, rOd), p1 = at(deg, rOd + (len || 16));
    S.line(p0, p1, LW.thin);
    S.text([p1[0] + (p1[0] >= pc[0] ? 1.5 : -1.5), p1[1] - 1], label, TXT.label, p1[0] >= pc[0] ? 'L' : 'R');
  };
  mark(opts.angles.lightningArrester, 'LIGHTNING ARRESTOR *' + opts.angles.lightningArrester + '°');
  mark(opts.angles.manhole, 'MANHOLE ' + opts.angles.manhole + '°', 24);
  mark(opts.angles.samplingPort, 'SAMPLING PORT ' + opts.angles.samplingPort + '°', 14);
  S.title([pc[0], pc[1] - rOd - 36], 'PLAN');

  stage2(S, dd, report);

  // ---------------- NOTES, DESIGN DATA, DATA FOR FOUNDATION DESIGN (bottom middle) ----------------
  const nx = 397;
  let ny = 382;
  const block = (head, lines, step = 6.2) => {
    S.text([nx, ny], head, TXT.head, 'L', 0, true);
    ny -= 8;
    for (const ln of lines) {
      const parts = Array.isArray(ln) ? ln : [ln];
      parts.forEach((s, j) => { S.text([nx + 4 + (j ? 6.5 : 0), ny], s, TXT.note, 'L'); ny -= step; });
    }
    ny -= 5;
  };
  const notes = [
    '1. ALL DIMENSIONS ARE IN MM UNLESS OTHERWISE SPECIFIED.',
    '2. CHIMNEY TYPE :- ' + (dd.selfSupported ? 'SELF SUPPORTED.' : 'STRUCTURE SUPPORTED.'),
    '3. LOCATION OF LIFTING HOOK CAN CHANGE AS PER FREE SPACE AVAILABLE.',
    '4. PLATFORMS TO BE ATTACHED AT SITE TO THE CHIMNEY.',
    '5. LOCATION OF MANHOLE IS ' + opts.angles.manhole + '°',
    ['6. ' + opts.painting[0]].concat(opts.painting.slice(1)),
    '7. SITE WELD SYMBOL INDICATES SITE WELD.',
    '8. * LIGHTENING ARRESTOR TO BE MOUNTED ON ' + opts.angles.lightningArrester + '°',
    '9. LOCATION AT SAMPLING POINT ' + opts.angles.samplingPort + '°.',
    '10. AVIATION LAMP TYPE:- ' + opts.aviationLamp,
    '11. ALL JOINTS ARE WELDED UNLESS OTHERWISE SPECIFIED.',
    '12. CHIMNEY LADDER & PLATFORM RAILING TO BE PAINTED WITH CANARY YELLOW PAINT'
  ];
  block('NOTES:-', notes);
  const D = dd.design;
  block('DESIGN DATA:-', [
    '1. BASIC WIND SPEED = ' + fmt(D.windSpeed, 1) + ' M/SEC',
    '2. DESIGN TEMPERATURE = ' + fmt(D.designTemp) + '° C',
    '3. CORROSION ALLOWANCE = ' + fmt(D.corrosion, 1) + ' MM',
    ['4. DESIGN CODE = ' + D.code, 'REAFFIRMED 1998.'],
    '5. SHELL MATERIAL = ' + D.material
  ]);
  const F = dd.foundation;
  block('DATA FOR FOUNDATION DESIGN:-', [
    '1. DEAD WEIGHT OF CHIMNEY = ' + fmt(Math.round(F.deadWeight)) + ' kg (Approx)',
    '2. SHEAR FORCE AT BASE = ' + fmt(Math.round(F.shear)) + ' kg *',
    '3. BENDING MOMENT AT BASE = ' + fmt(Math.round(F.moment)) + ' kg-m *',
    '* APPLY SUITABLE FACTOR OF SAFETY FOR FOUNDATION DESIGN'
  ]);
  report.notes = notes;

  return { sheet: { w: SHEET.w, h: SHEET.h, margin: SHEET.margin, size: 'A0', scale: n }, items: S.items, report };
}

// Left edge used for the far-left dimension lines of the elevation
function regionLeft() { return 24; }

module.exports = { compose, expandDim, toText, STD, SHEET, pickScale, outerR };
