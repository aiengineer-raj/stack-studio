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
// Accessory sizes, canopy geometry and the accessory pieces for the 3D models live in accessories.js (shared with the page).
const ACCESSORIES = require('./accessories.js');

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
  angles: Object.assign({}, ACCESSORIES.ANGLES),
  aviationLamp: ACCESSORIES.LAMP,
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
  // items with a missing number (NaN) are left out and listed, so one bad value never spoils the sheet
  for (const n of (doc.report && doc.report.badItems) || []) out.push('R|bad|' + n);
  if (doc.dd) out.push('R|dd|' + JSON.stringify(doc.dd));
  // the elevation: stack axis x, EL 0 y (sheet mm) and scale, for the model's own elevation view
  if (doc.elev) out.push(['E', f(doc.elev.ax), f(doc.elev.y0), doc.elev.n].join('|'));
  // elevation balloons: target, balloon centre, radius, item numbers (its drawn items carry the tag eb:k)
  for (const b of doc.items) if (b.t === 'BL' && finiteItem(b)) out.push(['B', b.k, f(b.target[0]), f(b.target[1]), f(b.c[0]), f(b.c[1]), f(b.r), b.nums.join(','), b.reg || 'elev'].join('|'));
  // model detail views (after the layout moved and scaled them)
  for (const e of doc.items) if (e.t === 'K' && finiteItem(e))
    out.push(['M', e.name, e.file, e.orient, f(e.p[0]), f(e.p[1]), e.box ? 'box:' + e.box.join(',') : e.det ? 'det:' + f(e.el) + ',' + f(e.det[0]) + ',' + f(e.det[1]) : 'axis:' + f(e.el || 0), f(e.n), Array.isArray(e.rot) ? e.rot.map(f).join(',') : (e.rot || ''), (e.hide || []).join(','), e.hlv ? 'hlv' : ''].join('|'));
  let tag = '';
  for (const e of doc.items) {
    if (!finiteItem(e)) continue;
    if ((e.tag || '') !== tag) { tag = e.tag || ''; out.push('G|' + (tag || '-')); }   // tag of the items that follow
    if (e.t === 'L') out.push(['L', f(e.a[0]), f(e.a[1]), f(e.b[0]), f(e.b[1]), e.w, e.s].join('|'));
    else if (e.t === 'P') out.push(['P', e.closed ? 1 : 0, e.w, e.s, e.pts.map((p) => f(p[0]) + ',' + f(p[1])).join(';')].join('|'));
    else if (e.t === 'F') out.push(['P', 1, 0.18, 'solid', e.pts.map((p) => f(p[0]) + ',' + f(p[1])).join(';')].join('|'));   // filled heads as outlines
    else if (e.t === 'C') out.push(['C', f(e.c[0]), f(e.c[1]), f(e.r), e.w, e.s].join('|'));
    else if (e.t === 'A') out.push(['A', f(e.c[0]), f(e.c[1]), f(e.r), f(e.a0), f(e.a1), e.w, e.s].join('|'));
    else if (e.t === 'D') out.push(['D', e.dir, f(e.p1[0]), f(e.p1[1]), f(e.p2[0]), f(e.p2[1]), f(e.at), e.h, f(e.tp), (e.noExt ? 1 : 0) + (e.sym ? 2 : 0), e.s.replace(/[|\r\n]+/g, ' ')].join('|'));
    else if (e.t === 'T') out.push(['T', f(e.p[0]), f(e.p[1]), e.h, e.a, e.rot || 0, e.u ? 1 : 0, e.s.replace(/[|\r\n]+/g, ' ')].join('|'));
  }
  return out.join('\r\n') + '\r\n';
}

function finiteItem(e) {
  const nums = [];
  const P = (p) => { if (p) nums.push(p[0], p[1]); };
  if (e.t === 'L') { P(e.a); P(e.b); } else if (e.t === 'P' || e.t === 'F') (e.pts || []).forEach(P);
  else if (e.t === 'C') { P(e.c); nums.push(e.r); } else if (e.t === 'A') { P(e.c); nums.push(e.r, e.a0, e.a1); }
  else if (e.t === 'T' || e.t === 'K') P(e.p); else if (e.t === 'BL') { P(e.target); P(e.c); } else if (e.t === 'D') { P(e.p1); P(e.p2); nums.push(e.at); if (e.tp != null) nums.push(e.tp); }
  return nums.every((v) => Number.isFinite(v));
}

function fmt(v, dp) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const d = dp == null ? (Math.abs(n - Math.round(n)) < 1e-6 ? 0 : 1) : dp;
  return n.toFixed(d);
}

class Sheet {
  constructor() { this.items = []; this.groups = []; this.open = null; this.ev = false; this.mreg = null; this.ann = 0; this.btag = null; this.balloons = []; }
  // Items of the main elevation are tagged so the SOLIDWORKS plotter can put the model's own elevation view in their
  // place: 'eg' = geometry (left out when the model view is there), 'ed' = dimension (made between model edges when
  // they can be found), 'eb:k' = balloon k (its leader attached to a model edge). Texts and leaders stay as drawn.
  _push(e) {
    if (this.btag) e.tag = this.btag;
    else if (this.ev && !this.ann) e.tag = 'eg';
    else if (this.mreg && !this.ann) e.tag = 'mg:' + this.mreg;
    this.items.push(e); return e;
  }
  // A detail the plotter may draw as a SOLIDWORKS view of a model file instead: its geometry drawn while mreg is set
  // is tagged mg:<name> (left out when the view is made), its dimensions md:<name> (made on the view's edges when
  // they can be found), its balloons are attached to the view. o: { name, file, orient: plan | elev | face, p (sheet
  // point), el (model elevation, mm, on the stack axis, that lands on p) or box [fx, fy] (that point of the part's
  // outline lands on p), n (scale 1:n), rot [angle, pitch] (deg: a hole off the centre is turned to this angle) }
  modelView(o) { this.items.push(Object.assign({ t: 'K' }, o)); }
  annot(fn) { this.ann++; try { return fn(); } finally { this.ann--; } }
  // Details are drawn anywhere and grouped; the layout (arrange()) then moves each group into a ruled cell.
  group(name) {
    if (this.open) { this.open.i1 = this.items.length; if (this.open.i1 > this.open.i0) this.groups.push(this.open); }
    this.open = name ? { name, i0: this.items.length, i1: null } : null;
  }
  line(a, b, w = LW.med, s = 'solid') { this._push({ t: 'L', a, b, w, s }); }
  poly(pts, closed = false, w = LW.med, s = 'solid') { this._push({ t: 'P', pts, closed, w, s }); }
  rect(x1, y1, x2, y2, w = LW.med, s = 'solid') { this.poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], true, w, s); }
  circle(c, r, w = LW.med, s = 'solid') { this._push({ t: 'C', c, r, w, s }); }
  arc(c, r, a0, a1, w = LW.med, s = 'solid') { this._push({ t: 'A', c, r, a0, a1, w, s }); }
  fill(pts) { this._push({ t: 'F', pts }); }
  text(p, s, h = TXT.label, a = 'L', rot = 0, u = false) { this.ann++; this._push({ t: 'T', p, h, s: String(s), a, rot, u }); this.ann--; }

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
    const tp = opt.tp != null ? opt.tp : b - a >= tl + 3 ? (a + b) / 2 : opt.low ? a - 4 - tl / 2 : b + 4 + tl / 2;
    const e = { t: 'D', dir, p1, p2, at, s: String(text), h, noExt: !!opt.noExt, sym: !!opt.sym, tp };
    if (this.ev && !this.ann && !this.btag) e.tag = 'ed';
    else if (this.mreg && !this.ann && !this.btag) e.tag = 'md:' + this.mreg;
    this.items.push(e);
  }

  // Item balloons (Veda: Ø7 circles, P.No. inside), side by side to the right of c; leader from target to the first.
  balloon(target, c, nums, r = 3.3) {
    nums = (Array.isArray(nums) ? nums : [nums]).filter((v) => v != null);
    if (!nums.length) return;
    if (target && (this.ev || this.mreg) && !this.ann && !this.btag) {   // an elevation or model-detail balloon
      const k = this.balloons.length;
      const rec = { t: 'BL', k, target: target.slice(), c: c.slice(), nums, r, reg: this.ev ? 'elev' : this.mreg };
      this.balloons.push(rec); this.items.push(rec);   // an item, so the layout moves it with its detail
      this.btag = 'eb:' + k;
      try { this.balloon(target, c, nums, r); } finally { this.btag = null; }
      return;
    }
    if (target) {
      const dx = c[0] - target[0], dy = c[1] - target[1], d = Math.hypot(dx, dy) || 1;
      this.line(target, [c[0] - dx / d * r, c[1] - dy / d * r], LW.thin);
      this.fill([[target[0], target[1]], [target[0] + dx / d * 1.6 - dy / d * 0.4, target[1] + dy / d * 1.6 + dx / d * 0.4], [target[0] + dx / d * 1.6 + dy / d * 0.4, target[1] + dy / d * 1.6 - dx / d * 0.4]]);
    }
    nums.forEach((n, i) => { const q = [c[0] + i * 2 * r, c[1]]; this.circle(q, r, LW.thin); this.text([q[0], q[1] - 1.1], String(n), 2.5, 'C'); });
  }

  // Fillet weld symbol: arrow at the joint, reference line, triangle on it with the leg size, "TYP" on the tail.
  weld(target, knee, size) {
    this.ann++; try {
    const side = knee[0] >= target[0] ? 1 : -1, end = [knee[0] + side * 12, knee[1]];
    this.leader(target, knee, [], TXT.label, side);
    this.line(knee, end, LW.thin);
    const tx = knee[0] + side * 5;
    this.poly([[tx - 1.4, knee[1]], [tx - 1.4, knee[1] + 2.4], [tx + 1.4, knee[1]]], false, LW.thin);
    this.text([tx - side * 2.6, knee[1] + 0.6], String(size), 2.2, side > 0 ? 'R' : 'L');
    this.text([end[0] + side * 1, knee[1] - 0.8], 'TYP', 2, side > 0 ? 'L' : 'R');
    } finally { this.ann--; }
  }

  title(p, s, h = TXT.title) { this.text(p, s, h, 'C', 0, true); }

  // Leader: an open arrow at the target, a line to the shoulder, then the text lines (Veda style: text on a short
  // horizontal shoulder). Open arrow heads (two lines) so every back-end draws them the same.
  leader(target, shoulder, lines, h = TXT.label, side = 1, nums) {
    this.ann++; try {
    const dx = shoulder[0] - target[0], dy = shoulder[1] - target[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const a = 2.2, w = 0.7;
    this.line(target, shoulder, LW.thin);
    this.line(target, [target[0] + ux * a - uy * w, target[1] + uy * a + ux * w], LW.thin);
    this.line(target, [target[0] + ux * a + uy * w, target[1] + uy * a - ux * w], LW.thin);
    const width = Math.max(0, ...lines.map((t) => String(t).length)) * h * 0.62;
    if (width > 0) this.line(shoulder, [shoulder[0] + side * width, shoulder[1]], LW.thin);
    lines.forEach((t, i) => this.text([side > 0 ? shoulder[0] + 0.5 : shoulder[0] - 0.5, shoulder[1] + 0.9 - i * (h + 1.6)], t, h, side > 0 ? 'L' : 'R'));
    const ns = (nums || []).filter((v, i, a) => v != null && a.indexOf(v) === i);
    const wb = Math.max(0, ...lines.map((t) => String(t).length)) * h * 0.74;   // generous: text widths differ between fonts
    if (ns.length) this.balloon(null, [side > 0 ? shoulder[0] + wb + 5 : shoulder[0] - wb - 5 - (ns.length - 1) * 6.6, shoulder[1] + 1.8], ns);
    } finally { this.ann--; }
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
    this.ann++; try {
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
    } finally { this.ann--; }
  }

  // Break mark (zig-zag) across a plate edge from p (bottom) to q (top)
  breakMark(p, q) {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    this.poly([[p[0], p[1] - 1.5], [mx - 1, my - 0.8], [mx + 1, my + 0.8], [q[0], q[1] + 1.5]], false, LW.thin);
  }

  // Table: top-left corner (x, y), column widths, rows of cell texts (first row = header), row height.
  table(x, y, widths, rows, rowH = 7, h = TXT.label) {
    this.ann++; try {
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
    } finally { this.ann--; }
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
  S.annot(() => S.circle(c, pcd / 2 * k, LW.thin, 'center'));   // the P.C.D. line stays over a model view
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 2 - (i + 0.5) * 2 * Math.PI / n, p = [c[0] + pcd / 2 * k * Math.cos(a), c[1] + pcd / 2 * k * Math.sin(a)];
    S.circle(p, Math.max(0.6, hole / 2 * k), LW.thin);
    S.annot(() => { S.line([p[0] - 1.6, p[1]], [p[0] + 1.6, p[1]], LW.thin); S.line([p[0], p[1] - 1.6], [p[0], p[1] + 1.6], LW.thin); });
  }
  S.ann++;   // gussets (other parts than the plate) and centre lines stay drawn over a model view of the plate
  for (let i = 0; i < gussetN; i++) {
    const a = Math.PI / 2 - i * 2 * Math.PI / gussetN, ca = Math.cos(a), sa = Math.sin(a), t = Math.max(0.35, gussetT / 2 * k);
    const r0 = gussetIn * k, r1 = od / 2 * k;
    S.poly([[c[0] + r0 * ca - t * sa, c[1] + r0 * sa + t * ca], [c[0] + r1 * ca - t * sa, c[1] + r1 * sa + t * ca],
      [c[0] + r1 * ca + t * sa, c[1] + r1 * sa - t * ca], [c[0] + r0 * ca + t * sa, c[1] + r0 * sa - t * ca]], true, LW.thin);
  }
  const e = od / 2 * k + 4;
  S.line([c[0] - e, c[1]], [c[0] + e, c[1]], LW.thin, 'center');
  S.line([c[0], c[1] - e], [c[0], c[1] + e], LW.thin, 'center');
  S.ann--;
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
    S.annot(() => S.line([xb, y(yb) - 3], [xb, y(yt + topT) + 3], LW.thin, 'center'));
  }
  S.annot(() => S.line([c[0], y(yb) - 4], [c[0], y(yt + topT) + 6], LW.thin, 'center'));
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
  // fillet welds (A26 1071: 8 for 10 THK gussets, i.e. gusset - 2): top plate and base plate to shell and gussets
  if (plateT === b.plateT && topT === b.topT) {          // the chair itself, not the template
    const wsz = Math.max(6, b.gussetT - 2);
    S.weld([x(L.rsH) + 0.3, y(yt)], [xr + 20, y(yt + topT) + 8], wsz);
    S.weld([x(L.rs0) + 0.3, y(yg)], [xr + 20, y(yb) - 8], wsz);
  }
}

function stage2(S, dd, report) {
  const b = dd.base, L = baseLayout(dd);
  const holesNote = (n, hole) => [n + ' NOS. Ø' + fmt(hole) + ' HOLES', 'FOR M' + fmt(b.boltD) + ' X ' + fmt(b.boltL) + ' LG.', 'BOLTS. AT ' + fmt(b.pcd) + ' PCD'];
  report.stage2 = [];

  // --- DETAILS OF BASE PLATE (cell x 345-475, y 1009-1177): plan above, section below, scale 1:20 ---
  {
    S.group('baseplate');
    const k = 1 / 25, c = [405, 1128];
    // plan: the base plate part seen from above, a hole turned to where it is drawn (holes half a pitch off the gussets)
    S.mreg = 'bpplan';
    S.modelView({ name: 'bpplan', file: 'Base plate.SLDPRT', orient: 'plan', p: c, el: 0, n: 25, rot: [90 - 180 / b.boltN, 360 / b.boltN] });
    ringPlan(S, c, k, b.plateOd, b.plateId, b.pcd, b.boltN, b.hole, b.gussetN, b.gussetT, L.rs0);
    S.dim([c[0] - b.plateOd / 2 * k, c[1]], [c[0] + b.plateOd / 2 * k, c[1]], 'h', c[1] - b.plateOd / 2 * k - 5, fmt(b.plateOd) + ' O.D.');
    const hp = [c[0] + b.pcd / 2 * k * Math.cos(Math.PI / 2 - Math.PI / b.boltN), c[1] + b.pcd / 2 * k * Math.sin(Math.PI / 2 - Math.PI / b.boltN)];
    S.leader(hp, [c[0] + 28, c[1] + 40], holesNote(b.boltN, b.hole), TXT.label);
    const gp = [c[0] + b.plateOd / 2 * k * Math.cos(Math.PI / 2 - 3 * 2 * Math.PI / b.gussetN) * 0.92, c[1] + b.plateOd / 2 * k * Math.sin(Math.PI / 2 - 3 * 2 * Math.PI / b.gussetN) * 0.92];
    const gl = [c[0] - b.plateOd / 2 * k * Math.sin(3 * 2 * Math.PI / b.gussetN) * 0.92, c[1] + b.plateOd / 2 * k * Math.cos(3 * 2 * Math.PI / b.gussetN) * 0.92];
    S.leader(gl, [c[0] - 42, c[1] + 22], [b.gussetN + ' NOS. EQUISPACED', 'GUSSET PLATES ' + fmt(b.gussetT) + ' THK'], TXT.label, -1);
    // the chair: the base sub-assembly seen side-on, the base plate's underside (EL -plate) on the drawn line
    S.mreg = 'bpsec';
    S.modelView({ name: 'bpsec', file: 'Base.SLDASM', orient: 'elev', p: [405, 1041], el: -b.plateT, n: 25, hide: ['Foundation bolt', 'Anchor plate', 'nut', 'Washer'] });
    chairSection(S, [405, 1041], k, dd, L, b.plateT, b.topT);
    S.balloon([405 - (b.plateOd + b.plateId) / 4 * k, 1041 + b.plateT * k / 2], [352, 1036], S.pno('base'));
    S.balloon([405 - (b.topOd + L.topId) / 4 * k, 1041 + (b.plateT + b.gussetH + b.topT / 2) * k], [352, 1066], S.pno('top'));
    S.balloon([405 - (L.rs0 + L.out) / 2 * k, 1041 + (b.plateT + b.gussetH * 0.45) * k], [352, 1051], S.pno('gusset'));
    S.mreg = null;
    S.title([405, 1012], 'DETAILS OF BASE PLATE', 4.5);
    report.stage2.push('base plate details');
  }

  // --- DETAILS OF GUSSET (cell x 207-345, y 1009-1081): one base gusset, scale 1:10 ---
  {
    S.group('gusset');
    const k = 1 / 10, x0 = 262, y0 = 1027, wB = L.wBottom, wT = L.wTop, off = wT - wB, h = b.gussetH;
    // outer edge vertical (at the plate edge), inner edge along the shell: top wider than bottom on a flared base
    const pts = [[x0 + Math.max(0, -off) * k, y0], [x0 + (Math.max(0, -off) + wB) * k, y0], [x0 + (Math.max(0, -off) + wB) * k, y0 + h * k], [x0 + (Math.max(0, -off) + wB - wT) * k, y0 + h * k]];
    // the gusset part seen flat, its outer bottom corner on the drawn one
    S.mreg = 'gusset';
    S.modelView({ name: 'gusset', file: 'Gusset.SLDPRT', orient: 'face', p: pts[1], box: [1, 0], n: 10 });
    S.poly(pts, true, LW.med);
    S.text([(pts[0][0] + pts[1][0]) / 2, y0 + h * k / 2 - 1], fmt(b.gussetT) + ' THK', TXT.label, 'C');
    S.dim(pts[3], pts[2], 'h', y0 + h * k + 5, fmt(Math.round(wT)));
    S.dim(pts[0], pts[1], 'h', y0 - 5, fmt(Math.round(wB)));
    if (Math.abs(off) >= 1) S.text([pts[0][0] - 2, y0 - 5 + 0.9], fmt(Math.round(Math.abs(off))), TXT.label, 'R');
    S.dim(pts[1], pts[2], 'v', pts[1][0] + 6, fmt(h));
    S.mreg = null;
    S.text([x0 + 50, y0 + 20], 'QTY :- ' + b.gussetN + ' Nos.', TXT.label, 'L');
    S.balloon(null, [x0 + 76, y0 + 21], S.pno('gusset'));
    S.title([276, 1013], 'DETAILS OF GUSSET', 4.5);
    report.stage2.push('base gusset');
  }

  // --- FOUNDATION BOLT & SQUARE PLATE ASSBLY. (cell x 207-294, y 114-228), scale 1:10 ---
  {
    S.group('fbolt');
    const k = 1 / pickScale(b.boltL, 95), cx = 250, yb = 128, d = b.boltD, Lb = b.boltL, thread = 150, plateUp = 100;   // Veda: 150 thread, plate 100 above the bolt end
    const x1 = cx - d / 2 * k, x2 = cx + d / 2 * k, yt = yb + Lb * k, ybreakA = yb + (Lb * 0.55) * k, ybreakB = ybreakA + 3;
    S.line([x1, yb], [x1, ybreakA], LW.med); S.line([x2, yb], [x2, ybreakA], LW.med);
    S.line([x1, ybreakB], [x1, yt], LW.med); S.line([x2, ybreakB], [x2, yt], LW.med);
    S.line([x1, yb], [x2, yb], LW.med); S.line([x1, yt], [x2, yt], LW.med);
    S.arc([cx - d / 4 * k, ybreakA], d / 4 * k, 180, 360, LW.thin); S.arc([cx + d / 4 * k, ybreakA], d / 4 * k, 0, 180, LW.thin);
    S.arc([cx - d / 4 * k, ybreakB], d / 4 * k, 180, 360, LW.thin); S.arc([cx + d / 4 * k, ybreakB], d / 4 * k, 0, 180, LW.thin);
    S.line([x1, yt - thread * k], [x2, yt - thread * k], LW.thin);
    S.line([cx, yb - 3], [cx, yt + 3], LW.thin, 'center');
    const ps = b.anchorSide * k, py = yb + plateUp * k;
    S.balloon([x2, yb + Lb * k * 0.3], [cx + 12, yb + Lb * k * 0.3 + 6], S.pno('rod'));
    S.balloon([cx + ps / 2, py + b.anchorT * k / 2], [cx + 18, py - 8], S.pno('sq'));
    S.balloon([x2, yt - 15], [cx + 9, yt - 28], [S.pno('locknut'), S.pno('nut'), S.pno('washer')]);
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
    S.group('template');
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
    S.group('flange');
    // the lowest flange ring, drawn in proportion (and, in SOLIDWORKS, the ring part itself seen from above);
    // the schedule below gives every joint's sizes, so the dimensions carry the schedule's symbols
    const f0 = dd.flanges.slice().sort((p, q) => p.el - q.el)[0];
    const c = [690, 1128], R = 27, kf = 2 * R / f0.od, r = f0.id / 2 * kf, rp = f0.pcd / 2 * kf, n = f0.n;
    S.mreg = 'flplan';
    S.modelView({ name: 'flplan', file: 'Flange EL ' + f0.el.toFixed(3) + '.SLDPRT', orient: 'plan', p: c, el: f0.el * 1000, n: 1 / kf, rot: [90 - 180 / n, 360 / n] });
    S.circle(c, R, LW.med); S.circle(c, r, LW.med); S.annot(() => S.circle(c, rp, LW.thin, 'center'));
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 - (i + 0.5) * 2 * Math.PI / n;
      S.circle([c[0] + rp * Math.cos(a), c[1] + rp * Math.sin(a)], Math.max(0.5, f0.hole / 2 * kf), LW.thin);
    }
    S.annot(() => { S.line([c[0] - R - 4, c[1]], [c[0] + R + 4, c[1]], LW.thin, 'center'); S.line([c[0], c[1] - R - 4], [c[0], c[1] + R + 4], LW.thin, 'center'); });
    S.dim([c[0], c[1] - R], [c[0], c[1] + R], 'v', c[0] - R - 9, 'FLG. OD.', { sym: true, tp: c[1] + R * 0.6 });
    S.dim([c[0], c[1] - r], [c[0], c[1] + r], 'v', c[0] - R - 3, 'FLG. ID.', { sym: true, tp: c[1] - R * 0.6 });
    S.mreg = null;
    const hp = [c[0] + rp * Math.cos(Math.PI / 2 - Math.PI / n), c[1] + rp * Math.sin(Math.PI / 2 - Math.PI / n)];
    S.leader(hp, [c[0] - 22, c[1] + R + 9], ["'N' HOLES Ø'D2' FOR BOLTS", "AT 'D1' PCD."], TXT.label);
    S.title([c[0], c[1] - R - 9], 'FLANGE DETAILS', 4.5);
    const rows = [['P.NO.', 'EL (M)', 'FLG. OD', 'FLG. ID', 'THK', "PCD 'D1'", 'BOLT', "HOLE 'D2'", "'N'", 'QTY.']];
    dd.flanges.slice().sort((p, q) => p.el - q.el).forEach((f) => rows.push([String(S.pno('flange:' + f.el.toFixed(3)) || ''), fmt(f.el, 1), fmt(f.od), fmt(f.id), fmt(f.t), fmt(f.pcd), 'M' + fmt(f.bolt), fmt(f.hole), fmt(f.n), '2']));
    S.table(606, 1082, [9, 11, 14, 13, 8, 14, 13, 16, 8, 10], rows, 6.5, 2.2);
    S.text([606, 1082 - rows.length * 6.5 - 5], 'BOLTS, NUTS, WASHERS:', TXT.label, 'L');
    S.balloon(null, [650, 1082 - rows.length * 6.5 - 4.1], [S.pno('fbolt'), S.pno('fnut'), S.pno('fwasher')]);
    report.stage2.push('flange details and schedule (one row per joint, 2 rings)');
  }

  // --- DEVELOPMENT OF CONICAL SHELL with tables (cell x 457-682, y 910-1009) ---
  const cones = dd.zones.filter((z) => Math.abs(z.idBottom - z.idTop) > 0.5).sort((p, q) => p.elBottom - q.elBottom);
  if (cones.length) {
    S.group('cone');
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
      const v = variants.get(key) || { w, qty: 0, el: f.el, side };
      if (side > 0 && v.side < 0) { v.el = f.el; v.side = side; }   // a gusset standing up is drawn: prefer one
      v.qty += f.n; variants.set(key, v);
    }
  }
  report.flangeGussets = [...variants.values()];
  {
    const k = 1 / 4;
    const slots = [[556, 1108], [492, 1032], [556, 1032]];          // drawing origins (the layout moves each detail into a cell)
    [...variants.values()].forEach((v, i) => {
      S.group('fgusset' + i);
      const [x0, y0] = slots[i % 3], w = v.w * k, h = GH * k, tw = GTOP * k, ch = GCH * k, cl = GCLR * k;
      // as modelled: shell side on the right (full height, 20 flat at the top, 10x45 chamfer at the root clear of the
      // shell-to-ring weld), ring edge on the left (10 high), sloping edge between; in SOLIDWORKS the gusset part itself
      S.mreg = 'fg' + i;
      S.modelView({ name: 'fg' + i, file: 'Flange gusset EL ' + v.el.toFixed(3) + (v.side > 0 ? ' above' : ' below') + '.SLDPRT', orient: v.side > 0 ? 'face-' : 'faceflip', p: [x0, y0], box: [0, 0], n: 1 / k });
      S.poly([[x0 + w - ch, y0], [x0 + w, y0 + ch], [x0 + w, y0 + h], [x0 + w - tw, y0 + h], [x0, y0 + ch], [x0, y0]], true, LW.med);
      S.annot(() => S.text([x0 + w * 0.55, y0 + h * 0.35], fmt(GT) + ' THK', TXT.label, 'C'));
      S.dim([x0, y0 + ch / 2], [x0 + w, y0 + h / 2], 'h', y0 - 5, fmt(v.w));
      S.dim([x0 + w / 2, y0], [x0 + w - tw / 2, y0 + h], 'v', x0 + w + 6, fmt(GH));
      S.dim([x0 + w - tw, y0 + h], [x0 + w, y0 + h], 'h', y0 + h + 4, fmt(GTOP));
      S.mreg = null;
      S.leader([x0 + w - ch / 2, y0 + ch / 2], [x0 + w + 4, y0 + ch + 10], [fmt(GCH) + 'x45°', 'CHAM.'], TXT.label, 1);
      S.text([x0 + w / 2, y0 - 11], 'QTY :- ' + v.qty + ' Nos.', TXT.label, 'C');
      S.balloon(null, [x0 + w / 2 + 14, y0 - 10], S.pno('fg:' + v.w));
      S.title([x0 + w / 2, y0 - 17], 'DETAILS OF GUSSET', 3.5);
      S.title([x0 + w / 2, y0 - 22], 'FOR FLANGE', 3.5);
    });
    report.stage2.push('flange gussets: ' + [...variants.values()].map((v) => v.qty + ' x ' + v.w).join(', '));
  }

  // --- TYP. DETAIL AT 'E' (flange joint), cell x 475-541, y 1093-1177: the lowest joint to scale (in SOLIDWORKS a
  //     detail view of the model elevation around it), shell on the left, rings and gussets to the right ---
  if (dd.flanges.length) {
    S.group('detailE');
    const f0 = dd.flanges.slice().sort((p, q) => p.el - q.el)[0];
    const T = f0.t, rsB = outerRAt(dd.zones, f0.el, -1), rsT = outerRAt(dd.zones, f0.el, 1), ro = f0.od / 2;
    const zB = dd.zones.find((z) => Math.abs(z.elTop - f0.el) < 1e-6) || dd.zones[0], zT = dd.zones.find((z) => Math.abs(z.elBottom - f0.el) < 1e-6) || zB;
    const r0 = Math.min(rsB - zB.t, rsT - zT.t) - 40, r1 = ro + 30, hh = T + GH + 30;   // region shown: shell to ring edge, gussets
    const rDet = Math.max((r1 - r0) / 2, hh) * 1.05, nE = [2, 2.5, 3, 4, 5, 7.5, 10, 15, 20].find((v) => 2 * rDet / v <= 62) || 25, k = 1 / nE;
    const rm = (r0 + r1) / 2, cx = 508, cy = 1135;
    const X = (rr) => cx + (rr - rm) * k, Y = (v) => cy + v * k;                        // v: mm above the joint
    S.mreg = 'detE';
    S.modelView({ name: 'detE', file: '', orient: 'detail', p: [cx, cy], el: f0.el * 1000, n: nE, det: [rm, rDet] });
    // shell walls (below and above), rings (each T thick, meeting at the joint), gusset outline, bolt centre line
    S.rect(X(rsB - zB.t), Y(-hh), X(rsB), Y(-T), LW.med); S.rect(X(rsT - zT.t), Y(T), X(rsT), Y(hh), LW.med);
    S.rect(X(rsB - zB.t), Y(-T), X(ro), Y(0), LW.med); S.rect(X(rsT - zT.t), Y(0), X(ro), Y(T), LW.med);
    for (const sg of [-1, 1]) {                                                          // flange gussets (in the model)
      const rs = sg < 0 ? rsB : rsT;
      S.poly([[X(rs + GCH), Y(sg * T)], [X(ro - GCLR), Y(sg * T)], [X(ro - GCLR), Y(sg * (T + GCH))], [X(rs + GTOP), Y(sg * (T + GH))], [X(rs), Y(sg * (T + GH))], [X(rs), Y(sg * (T + GCH))]], true, LW.thin);
    }
    S.annot(() => S.line([X(f0.pcd / 2), Y(-T - 6)], [X(f0.pcd / 2), Y(T + 6)], LW.thin, 'center'));
    S.dim([X(ro), Y(0)], [X(ro), Y(T)], 'v', X(ro) + 6, 'T/2', { sym: true });
    S.dim([X(ro), Y(-T)], [X(ro), Y(T)], 'v', X(ro) + 12, 'T THK', { sym: true });
    S.mreg = null;
    S.leader([X(rsB - zB.t / 2), Y(0)], [X(rsB) - 14, Y(0) + 20], ['CERAMIC', 'TAPE'], TXT.label, -1, [S.pno('tape')]);
    S.text([X(rsB - zB.t) - 3, Y(-hh) + 3], 'CHIMNEY', TXT.label, 'R'); S.text([X(rsB - zB.t) - 3, Y(-hh) - 0.5], 'INSIDE', TXT.label, 'R');
    S.title([cx, cy - 38], "TYP.DETAIL AT 'E'", 4);
    S.text([cx, cy - 43], 'SCALE 1:' + fmt(nE), 2.5, 'C');
    report.stage2.push("typical detail at 'E' (lowest joint, EL " + fmt(f0.el, 1) + ', 1:' + nE + ')');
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
    S.group('weldLess');
    const cx = plate(45, 55, 60, 10, 2);
    S.angleMark([cx, 56.5], 18, 58, 122, '60-70°', 9);
    S.dim([cx - 1, 55], [cx + 1, 55], 'h', 50, '2');
    S.dim([cx + 20, 55], [cx + 20, 56.5], 'v', cx + 26, '2', { low: true });
    S.title([cx, 36], 'WELDING DETAIL OF 10mm LESS', 4); S.title([cx, 29], 'THICK PLATES', 4);
  }
  {
    S.group('weldAbove');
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
    S.group('weldUnequal');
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
    S.group('buttribs');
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
  S.group(null);
  report.pendingStage2 = ['flange gussets in the 3D model and BOM (stage 4)', 'weld symbols on the base plate section'];
}

// ======================= STAGE 3: platform and ladder details =======================

// Platform members as the SOLIDWORKS model builds them (StackToSolidWorks.cs, Veda standard A23 1067) and the knee
// braces / cleats / deck plate of Veda drawing A26 1071 (details X, Z, SR. NO. 59, slot details, cheq. plate layout).
const PLT = {
  hexOffset: 231.5, chD: 100, chB: 50, chTw: 5, chTf: 7.5, deckT: 5, radials: 6, toeH: 100, toeT: 6, p32: 42.45, p20: 26.9,
  railH: 1000, midH: 500, endGap: 100,   // part platforms: end post 100 clear of the shell (to confirm)
  plateLess: 10,          // A26 1071: platform 2950, cheq. plate 2940
  holeClear: 70,          // A26 1071: shell 862 OD, plate hole R501
  brace: { angle: 30, end: 30, slot: 25, slotW: 18, cleatW: 75, cleatH: 75, padH: 120, padT: 6, cleatT: 8, hole: 18, edge: 25, bolt: 'M16' }
};

function platformLayout(dd, p) {
  const rs = outerR(dd.zones, p.el), rout = p.od / 2, B = PLT.brace;
  const rh = rs + PLT.hexOffset;
  // knee brace between the hole in the cleat on the shell (detail X) and the hole in the cleat under the ring (detail Z)
  const yU = -(PLT.deckT + PLT.chD) - B.edge, rU = rout - PLT.chB - B.cleatW / 2;
  const rL = rs + B.padT + B.cleatW - B.edge;
  const run = rU - rL, ang = B.angle * Math.PI / 180;
  const yL = yU - run * Math.tan(ang);
  const part = isPart(p), S = part ? p.sweep : 360, n = part ? Math.max(2, Math.ceil(S / 60 - 1e-9) + 1) : PLT.radials;
  const dA = part ? S / (n - 1) : 60;
  return { rs, rout, rh, rin: p.id / 2, rpost: rout - PLT.chB / 2, radialL: rout - PLT.chTw - rs, rU, yU, rL, yL,
    braceL: Math.round(run / Math.cos(ang)), rPlate: (p.od - PLT.plateLess) / 2, rHole: p.id / 2 + PLT.holeClear,
    part, S, n, dA, frameL: 2 * rh * Math.sin(dA / 2 * Math.PI / 180) - PLT.chB, re: p.id / 2 + PLT.endGap };
}

// Part platforms (sweep under 360°), as StackToSolidWorks.cs builds them: centred on the angle p.at from the ladder line
// (clockwise on the plan seen from above, the Veda plan sense), radials at both ends and no more than 60° apart, one
// straight ISMC between each pair of radials, an end post 100 clear of the shell with top and mid rails back
// to the ring posts at each end.
function isPart(p) { return p.sweep != null && p.sweep < 360 - 1e-6; }
function platSpan(p, aL) { const S = isPart(p) ? p.sweep : 360, c = aL + (Number(p.at) || 0); return { S, c, d1: c - S / 2, d2: c + S / 2 }; }
function platRadials(p, aL) {
  if (!isPart(p)) { const a = []; for (let i = 0; i < PLT.radials; i++) a.push((aL + 30 + 60 * i) % 360); return a; }
  const { S, d1 } = platSpan(p, aL), n = Math.max(2, Math.ceil(S / 60 - 1e-9) + 1), a = [];
  for (let i = 0; i < n; i++) a.push(d1 + S * i / (n - 1));
  return a;
}
function inSpan(p, aL, d, margin = 0) {
  if (!isPart(p)) return true;
  const { S, c } = platSpan(p, aL), x = (((d - c) % 360) + 540) % 360 - 180;
  return Math.abs(x) <= S / 2 - margin;
}
// Arc a0 -> a1 (anticlockwise, sheet degrees) less an optional gap [g0, g1] (anticlockwise).
function arcGap(S, c, r, a0, a1, gap, w, st) {
  while (a1 <= a0) a1 += 360;
  if (!gap) { S.arc(c, r, a0, a1, w, st); return; }
  let g0 = gap[0], g1 = gap[1];
  while (g1 < g0) g1 += 360;
  while (g0 > a0) { g0 -= 360; g1 -= 360; }
  let cur = a0;
  for (let i = 0; i < 3; i++, g0 += 360, g1 += 360) {
    if (g1 <= cur) continue;
    if (g0 >= a1) break;
    if (g0 > cur) S.arc(c, r, cur, Math.min(g0, a1), w, st);
    cur = Math.max(cur, g1);
  }
  if (cur < a1) S.arc(c, r, cur, a1, w, st);
}

function ladderRl(dd) {
  let rmax = 0;
  for (let e = dd.ladder.bottom; e <= dd.ladder.top + 1e-9; e += 0.1) rmax = Math.max(rmax, outerR(dd.zones, Math.min(e, dd.totalHeight)));
  return { rmax, Rl: rmax + STD.ladder.standOff };
}

// Ladder opening in a circular deck of radius R: outline in (r along the ladder line, s across it) clipped to the
// circle. Returns the inside polylines and the gap in the circle (angles from the ladder line, degrees) or null.
function ladderOpening(dd, R) {
  const L = STD.ladder, { Rl } = ladderRl(dd), r0 = Rl - L.legL / 2 - 25, rc = Rl + L.hoopLeg, w = L.hoopR;
  if (r0 >= R) return null;
  const pts = [];
  const seg = (a, b, n) => { for (let i = 0; i < n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  seg([r0, -w], [rc, -w], 60);
  for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + Math.PI * i / 90; pts.push([rc + w * Math.cos(a), w * Math.sin(a)]); }
  seg([rc, w], [r0, w], 60); seg([r0, w], [r0, -w], 40); pts.push([r0, -w]);
  const inside = (p) => p[0] * p[0] + p[1] * p[1] < R * R;
  const runs = []; let cur = [], gap = null, exitA = null;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (inside(p)) {
      if (!cur.length && i > 0) {        // re-entry
        const q = pts[i - 1], t = cross(q, p, R); cur.push(t); if (exitA != null) gap = [exitA, Math.atan2(t[1], t[0]) * 180 / Math.PI];
      }
      cur.push(p);
    } else if (cur.length) {
      const q = pts[i - 1], t = cross(q, p, R); cur.push(t); exitA = Math.atan2(t[1], t[0]) * 180 / Math.PI; runs.push(cur); cur = [];
    }
  }
  if (cur.length) runs.push(cur);
  if (runs.length === 2 && gap) { runs[1] = runs[1].concat(runs[0].slice(1)); runs.shift(); }   // join the run that wraps
  return { runs, gap, r0, rc, w, arcInside: rc - w < R && runs.some((r) => r.some((p) => p[0] > rc + 1)) };
  function cross(a, b, Rr) {
    let lo = 0, hi = 1;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2, x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m; if ((x * x + y * y < Rr * Rr) === inside(a)) lo = m; else hi = m; }
    return [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo];
  }
}

function stage3(S, dd, report, opts, elev) {
  report.stage3 = [];
  const plats = dd.platforms || [], B = PLT.brace, aL = opts.angles.ladder;
  // plan convention of the sheet: angle d (Veda orientation, 0° on the left, 90° up) -> sheet direction
  const dir = (d) => [-Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
  const polar = (c, k, d, r, s = 0) => { const u = dir(d), v = [-u[1], u[0]]; return [c[0] + (u[0] * r + v[0] * s) * k, c[1] + (u[1] * r + v[1] * s) * k]; };
  const math = (d) => 180 - d;                                          // sheet math angle of plan direction d
  const radAngles = []; for (let i = 0; i < PLT.radials; i++) radAngles.push((aL + 30 + 60 * i) % 360);
  const ladderAt = (p) => dd.ladder && dd.ladder.top >= p.el - 0.05 && dd.ladder.bottom < p.el && inSpan(p, aL, aL, 5);
  const quarter = Math.abs(((aL % 180) + 180) % 180) < 1e-6;           // ladder on the 0°-180° line: opening dims drawn

  // knee braces on the main elevation (both sides)
  S.ev = !!elev;
  if (elev) for (const p of plats) {
    const Lp = platformLayout(dd, p), el = p.el * 1000;
    for (const sg of [-1, 1]) if (platRadials(p, aL).some((d) => Math.cos((d - aL - (sg < 0 ? 0 : 180)) * Math.PI / 180) > 0.97))
      S.line([elev.ax + sg * Lp.rL * elev.k, elev.Y(el + Lp.yL)], [elev.ax + sg * Lp.rU * elev.k, elev.Y(el + Lp.yU)], LW.thin);
  }
  S.ev = false;
  if (plats.length) {
    const p = plats.reduce((a, q) => (q.el > a.el ? q : a)), Lp = platformLayout(dd, p);
    const n = pickScale(p.od, 125), k = 1 / n, opening = ladderAt(p);
    report.scales.platform = n;

    // one plan and one cheq. plate layout for every platform that differs (width or shell size), top one first
    const planPlats = [];
    for (const q of plats.slice().sort((m, o) => o.el - m.el)) {
      const Lq = platformLayout(dd, q), key = Math.round(q.od) + '|' + Math.round(Lq.rs) + '|' + (ladderAt(q) ? 1 : 0) + '|' + (Lq.part ? Math.round(q.sweep) + '@' + Math.round(Number(q.at) || 0) : 'full');
      const same = planPlats.find((e) => e.key === key);
      if (same) same.also.push(q.el); else planPlats.push({ p: q, key, also: [] });
    }
    for (const PP of planPlats) {
    const p = PP.p, Lp = platformLayout(dd, p), n = pickScale(p.od, 125), k = 1 / n, opening = ladderAt(p);
    const elTxt = [p.el].concat(PP.also).sort((m, o) => o - m).map((e) => '+' + fmt(e * 1000)).join(', ');
    const sp = platSpan(p, aL), rads = platRadials(p, aL), pa0 = math(sp.d2), pa1 = math(sp.d1);   // sheet arc of the part platform
    const gapOf = (op) => (op && op.gap ? [math(aL) + op.gap[0], math(aL) + op.gap[1]] : null);
    const axes = (c, e) => {
      for (const d of [0, 90]) S.line(polar(c, 1, d, -e), polar(c, 1, d, e), LW.thin, 'center');
      for (const d of [0, 90, 180, 270]) { const q = polar(c, 1, d, e + 3.5); S.text([q[0], q[1] - 1.2], d + '°', TXT.label, 'C'); }
    };
    // a direction inside the sweep (or one of the given ones) nearest the side a leader's text sits on
    const toward = (want, list) => {
      const cand = list || Array.from({ length: 37 }, (_, i) => sp.d1 + sp.S * (0.06 + 0.88 * i / 36));
      const dist = (d) => Math.abs((((d - want) % 360) + 540) % 360 - 180);
      return cand.reduce((a, d) => (dist(d) < dist(a) ? d : a));
    };
    function partPlan(c, op) {
      arcGap(S, c, Lp.rout * k, pa0, pa1, gapOf(op), LW.med);
      if (op) for (const run of op.runs) S.poly(run.map((q) => polar(c, k, aL, q[0], q[1])), !op.gap, LW.med);
      S.arc(c, (Lp.rout - PLT.chB) * k, pa0, pa1, LW.thin, 'hidden');                 // ring channel flange
      S.circle(c, Lp.rs * k, LW.thick);                                               // shell
      for (const d of [sp.d1, sp.d2]) S.line(polar(c, k, d, Lp.rin), polar(c, k, d, Lp.rout), LW.med);   // deck ends
      S.poly(rads.map((d) => polar(c, k, d, Lp.rh)), false, LW.thin, 'hidden');      // inner frame, corners on the radials
      rads.forEach((d, i) => {
        const ss = i === 0 ? [0, PLT.chB] : i === rads.length - 1 ? [0, -PLT.chB] : [-PLT.chB / 2, PLT.chB / 2];   // end radials: flanges inwards
        for (const s2 of ss) S.line(polar(c, k, d, Lp.rs + 2, s2), polar(c, k, d, Lp.rout - PLT.chTw, s2), LW.thin, 'hidden');
        S.circle(polar(c, k, d, Lp.rpost), Math.max(0.5, PLT.p32 / 2 * k), LW.med);
      });
      for (const d of [sp.d1, sp.d2]) {                                               // end post and end rails
        S.circle(polar(c, k, d, Lp.re), Math.max(0.5, PLT.p32 / 2 * k), LW.med);
        S.line(polar(c, k, d, Lp.re + PLT.p32 / 2), polar(c, k, d, Lp.rpost - PLT.p32 / 2), LW.med);
      }
      axes(c, Lp.rout * k + 7);
      const r1 = (Lp.rh + Lp.rout) / 2 * k;
      S.angleMark(c, r1, math(rads[1]), math(rads[0]), fmt(Math.round(Lp.dA * 10) / 10) + '°');
      S.dim([c[0] - Lp.rs * k, c[1]], [c[0] + Lp.rs * k, c[1]], 'h', c[1] - 3, 'Ø' + fmt(Math.round(Lp.rs * 2)) + ' OD', { noExt: true });
      S.leader(polar(c, k, toward(150), Lp.rout), [c[0] + Lp.rout * k + 2, c[1] + Lp.rout * k * 0.45], ['R' + fmt(p.od / 2) + ' OUTER'], TXT.label, 1);
      S.leader(polar(c, k, toward(135, rads), (Lp.rh + Lp.rout) / 2 + 60), [c[0] + Lp.rout * k + 2, c[1] + Lp.rout * k * 0.85],
        [Lp.n + ' NOS. ISMC 100 RADIAL', 'ISMC 100 FRAME & RING'], TXT.label, 1, [S.pno('radial:' + p.el.toFixed(3)), S.pno('hex:' + p.el.toFixed(3)), S.pno('ring')]);
      S.leader(polar(c, k, toward(225, rads), Lp.rpost), [c[0] + Lp.rout * k + 2, c[1] - Lp.rout * k * 0.8], [(Lp.n + 2) + ' NOS. 32 NB POSTS', 'END RAILS AT BOTH ENDS'], TXT.label, 1,
        [S.pno('post'), S.pno('endtop:' + p.el.toFixed(3)), S.pno('endmid:' + p.el.toFixed(3))]);
      S.leader(polar(c, k, toward(315), (Lp.rh + Lp.rout) / 2), [c[0] - Lp.rout * k - 2, c[1] - Lp.rout * k * 0.75], ['CHQ. PLATE ' + PLT.deckT + ' THK'], TXT.label, -1, [S.pno('chq:' + p.el.toFixed(3))]);
      if (op) S.leader(polar(c, k, aL, (op.r0 + Lp.rout) / 2), [c[0] - Lp.rout * k - 2, c[1] + Lp.rout * k * 0.8], ['LADDER NO-1'], TXT.label, -1);
      S.text([c[0], c[1] - Lp.rout * k - 20], fmt(p.sweep) + '° PLATFORM CENTRED AT ' + fmt(((sp.c % 360) + 360) % 360) + '°', TXT.label, 'C');
    }
    function partChq(c, R, op) {
      arcGap(S, c, R * k, pa0, pa1, gapOf(op), LW.med);
      if (op) for (const run of op.runs) S.poly(run.map((q) => polar(c, k, aL, q[0], q[1])), !op.gap, LW.med);
      S.arc(c, Lp.rHole * k, pa0, pa1, LW.med);
      for (const d of [sp.d1, sp.d2]) S.line(polar(c, k, d, Lp.rHole), polar(c, k, d, R), LW.med);
      axes(c, R * k + 6);
      const rm = (Lp.rHole + R) / 2;
      for (let i = 1; i < 8; i++) {
        const q = polar(c, k, sp.d1 + sp.S * i / 8, rm + (i % 2 ? 0.18 : -0.18) * (R - Lp.rHole)), rr = 2.6, poly = [];
        for (let j = 0; j < 16; j++) poly.push([q[0] + rr * Math.cos(j * Math.PI / 8), q[1] + rr * Math.sin(j * Math.PI / 8)]);
        S.circle(q, rr, LW.thin); S.hatch(poly, 45, 0.8); S.hatch(poly, -45, 0.8);
      }
      const hq = polar(c, k, toward(135), Lp.rHole);
      S.leader(hq, [hq[0] + 14, hq[1] + 22], ['R' + fmt(Lp.rHole)], TXT.label, 1);
      S.leader(polar(c, k, toward(160), R), [c[0] + R * k + 2, c[1] + R * k * 0.6], ['R' + fmt(R)], TXT.label, 1);
    }
    // --- PLAN FOR PLATFORM AT +EL ---
    {
      S.group('pplan' + planPlats.indexOf(PP));
      const c = [295, 798];
      const op = opening ? ladderOpening(dd, Lp.rout) : null;
      // in SOLIDWORKS: the platform sub-assembly seen from above, turned as the elevation is seen (0 deg on the left),
      // hidden members shown dashed
      const pv = 'pp' + planPlats.indexOf(PP);
      S.mreg = pv;
      S.modelView({ name: pv, file: '@P:' + fmt(p.el, 3), orient: 'plan', p: c, el: p.el * 1000, n, rot: 'elev', hlv: true });
      if (Lp.part) { S.mreg = null; partPlan(c, op); } else {
      if (op && op.gap) S.arc(c, Lp.rout * k, math(aL) + op.gap[1], math(aL) + op.gap[0] + 360, LW.med);
      else S.circle(c, Lp.rout * k, LW.med);
      if (op) for (const run of op.runs) S.poly(run.map((q) => polar(c, k, aL, q[0], q[1])), !op.gap, LW.med);
      S.circle(c, (Lp.rout - PLT.chB) * k, LW.thin, 'hidden');                     // ring channel flange
      S.poly(radAngles.map((d) => polar(c, k, d, Lp.rh)), true, LW.thin, 'hidden');  // hexagon, corners on the radials
      for (const d of radAngles) {
        for (const s of [-PLT.chB / 2, PLT.chB / 2]) S.line(polar(c, k, d, Lp.rs + 2, s), polar(c, k, d, Lp.rout - PLT.chTw, s), LW.thin, 'hidden');
        S.circle(polar(c, k, d, Lp.rpost), Math.max(0.5, PLT.p32 / 2 * k), LW.med);      // handrail post
      }
      const e = Lp.rout * k + 7;
      S.annot(() => { for (const d of [0, 90]) S.line(polar(c, 1, d, -e), polar(c, 1, d, e), LW.thin, 'center'); });
      S.annot(() => S.circle(c, Lp.rs * k, LW.thick));                          // the shell (not part of the platform)
      for (const d of [0, 90, 180, 270]) { const q = polar(c, 1, d, e + 3.5); S.text([q[0], q[1] - 1.2], d + '°', TXT.label, 'C'); }
      // angles between the radials: the two beside the ladder and one more
      const r1 = (Lp.rh + Lp.rout) / 2 * k;
      S.angleMark(c, r1, math(radAngles[0]), math(radAngles[PLT.radials - 1]) + 360, '60°');
      S.angleMark(c, r1, math(radAngles[2]), math(radAngles[1]), '60°');
      // dimensions on the radial nearest to 90°
      const dUp = radAngles.reduce((a, d) => (Math.abs(d - 90) < Math.abs(a - 90) ? d : a));
      if (Math.abs(dUp - 90) < 1e-6) {
        const xa = c[0] + 5;
        S.dim([c[0], c[1] + Lp.rs * k], [c[0], c[1] + (Lp.rout - PLT.chTw) * k], 'v', xa + 4, fmt(Math.round(Lp.radialL)));
        S.dim([c[0], c[1] + Lp.rs * k], [c[0], c[1] + Lp.rh * k], 'v', c[0] - 4, fmt(PLT.hexOffset), { noExt: true });
      }
      S.dim([c[0] - Lp.rs * k, c[1]], [c[0] + Lp.rs * k, c[1]], 'h', c[1] - 3, 'Ø' + fmt(Math.round(Lp.rs * 2)) + ' OD', { noExt: true });
      S.dim([c[0] - Lp.rout * k, c[1]], [c[0] + Lp.rout * k, c[1]], 'h', c[1] - Lp.rout * k - 16, 'Ø' + fmt(p.od));
      S.mreg = null;
      const rq = polar(c, k, (radAngles[4] + radAngles[5]) / 2, (Lp.rh + Lp.rout) / 2);
      S.leader(polar(c, k, radAngles[1], (Lp.rh + Lp.rout) / 2 + 60), [c[0] + Lp.rout * k + 2, c[1] + Lp.rout * k * 0.85],
        [PLT.radials + ' NOS. ISMC 100 RADIAL', 'ISMC 100 HEXAGON & RING'], TXT.label, 1, [S.pno('radial:' + p.el.toFixed(3)), S.pno('hex:' + p.el.toFixed(3)), S.pno('ring')]);
      S.leader(polar(c, k, radAngles[3], Lp.rpost), [c[0] + Lp.rout * k + 2, c[1] - Lp.rout * k * 0.8], [PLT.radials + ' NOS. 32 NB POSTS'], TXT.label, 1, [S.pno('post')]);
      S.leader(rq, [c[0] - Lp.rout * k - 2, c[1] - Lp.rout * k * 0.75], ['CHQ. PLATE ' + PLT.deckT + ' THK'], TXT.label, -1, [S.pno('chq:' + p.el.toFixed(3))]);
      if (op) S.leader(polar(c, k, aL, (op.r0 + Lp.rout) / 2), [c[0] - Lp.rout * k - 2, c[1] + Lp.rout * k * 0.8], ['LADDER NO-1'], TXT.label, -1);
      }
      S.title([c[0], c[1] - Lp.rout * k - 27], 'PLAN FOR PLATFORM' + (Lp.part ? ' (' + fmt(p.sweep) + '°)' : ''), 4.5);
      S.title([c[0], c[1] - Lp.rout * k - 34], 'AT ' + elTxt + ' ELEVATION', 4.5);
      report.stage3.push('plan for platform at +' + fmt(p.el * 1000) + ' (1:' + n + ')' + (plats.length > 1 ? '; the other ' + (plats.length - 1) + ' platform(s) are built the same way and are not drawn separately' : ''));
    }

    // --- CHQ. PLATE CUTTING LAYOUT ---
    {
      S.group('chq' + planPlats.indexOf(PP));
      const c = [462, 798], R = Lp.rPlate;
      const op = opening ? ladderOpening(dd, R) : null;
      if (Lp.part) partChq(c, R, op); else {
      if (op && op.gap) S.arc(c, R * k, math(aL) + op.gap[1], math(aL) + op.gap[0] + 360, LW.med);
      else S.circle(c, R * k, LW.med);
      if (op) for (const run of op.runs) S.poly(run.map((q) => polar(c, k, aL, q[0], q[1])), !op.gap, LW.med);
      S.circle(c, Lp.rHole * k, LW.med);
      const e = R * k + 6;
      for (const d of [0, 90]) S.line(polar(c, 1, d, -e), polar(c, 1, d, e), LW.thin, 'center');
      for (const d of [0, 90, 180, 270]) { const q = polar(c, 1, d, e + 3.5); S.text([q[0], q[1] - 1.2], d + '°', TXT.label, 'C'); }
      // chequer marks (Veda shows the pattern as a few hatched spots)
      const rm = (Lp.rHole + R) / 2;
      for (let i = 1; i < 8; i++) {
        const q = polar(c, k, aL + i * 45, rm + (i % 2 ? 0.18 : -0.18) * (R - Lp.rHole)), rr = 2.6, poly = [];
        for (let j = 0; j < 16; j++) poly.push([q[0] + rr * Math.cos(j * Math.PI / 8), q[1] + rr * Math.sin(j * Math.PI / 8)]);
        S.circle(q, rr, LW.thin); S.hatch(poly, 45, 0.8); S.hatch(poly, -45, 0.8);
      }
      const hq = polar(c, k, aL + 135, Lp.rHole);
      S.leader(hq, [hq[0] + 14, hq[1] + 22], ['R' + fmt(Lp.rHole)], TXT.label, 1);
      const yb = c[1] - R * k;
      S.dim([c[0] - R * k, c[1]], [c[0] + R * k, c[1]], 'h', yb - 18, 'Ø' + fmt(R * 2));
      S.dim([c[0] - R * k, c[1]], [c[0], c[1]], 'h', yb - 12, fmt(R));
      if (op && quarter) {
        const sgx = Math.abs(aL) < 1e-6 ? -1 : 1;
        const pr = polar(c, k, aL, op.r0, 0);
        S.dim(pr, [c[0], c[1]], 'h', c[1] + R * k * 0.55, fmt(Math.round(op.r0)));
        const pw1 = polar(c, k, aL, op.r0, -op.w), pw2 = polar(c, k, aL, op.r0, op.w);
        S.dim(pw1, pw2, 'v', c[0] + sgx * ((op.r0 + R) / 2 * k), fmt(2 * op.w), { noExt: true });
        if (op.arcInside) S.leader(polar(c, k, aL + 0.01, op.rc + op.w), [pr[0] + sgx * 6, c[1] + R * k * 0.8], ['R' + fmt(op.w)], TXT.label, sgx);
      }
      }
      const chqTxt = 'CHQ. PLATE ' + PLT.deckT + ' THK - 1 NO.' + (Lp.part ? ' (' + fmt(p.sweep) + '° SECTOR)' : '');
      S.text([c[0], c[1] - R * k - 25], chqTxt, TXT.label, 'C');
      S.balloon(null, [c[0] + Math.max(23, chqTxt.length * TXT.label * 0.34 + 5), c[1] - R * k - 24], S.pno('chq:' + p.el.toFixed(3)));
      S.title([c[0], c[1] - R * k - 33], 'CHQ. PLATE CUTTING LAYOUT', 4.5);
      if (planPlats.length > 1) S.text([c[0], c[1] - R * k - 39], '(PLATFORM AT ' + elTxt + ')', TXT.label, 'C');
      report.stage3.push('chequered plate cutting layout (plate ' + PLT.plateLess + ' less than the platform OD, hole ' + PLT.holeClear + ' clear of the shell: A26 1071)');
    }
    }

    // --- PLATFORM ELEVATION (section through the platform with the knee braces) ---
    {
      S.group('pelev');
      const ne = pickScale(p.od + 300, 140), ke = 1 / ne, cx = 660, yd = 808, X = (r) => cx + r * ke, Yv = (v) => yd + v * ke;
      const top = Yv(PLT.railH) + 12, bot = Yv(Lp.yL) - 8;
      // in SOLIDWORKS: the platform sub-assembly seen as the elevation is (deck top on the drawn line); the knee braces
      // and their cleats are not in the model and stay drawn
      S.mreg = 'pe';
      S.modelView({ name: 'pe', file: '@P:' + fmt(p.el, 3), orient: 'elev', p: [cx, yd], el: p.el * 1000, n: ne });
      S.annot(() => S.line([cx, bot - 2], [cx, top + 2], LW.thin, 'center'));
      for (const sg of [-1, 1]) {
        S.line([X(sg * Lp.rs), bot], [X(sg * Lp.rs), Yv(-PLT.deckT - PLT.chD)], LW.thin, 'hidden');
        S.line([X(sg * Lp.rs), Yv(0)], [X(sg * Lp.rs), top], LW.thin, 'hidden');
        S.rect(X(sg * (Lp.rout - PLT.chB)), Yv(-PLT.deckT - PLT.chD), X(sg * Lp.rout), Yv(-PLT.deckT), LW.med);   // ring channel
        S.line([X(sg * Lp.rs), Yv(-PLT.deckT - PLT.chD)], [X(sg * (Lp.rout - PLT.chB)), Yv(-PLT.deckT - PLT.chD)], LW.thin);   // radial
        for (const o of [-1, 1]) S.line([X(sg * Lp.rpost) + o * PLT.p32 / 2 * ke, Yv(0)], [X(sg * Lp.rpost) + o * PLT.p32 / 2 * ke, Yv(PLT.railH - PLT.p32 / 2)], LW.thin);
        S.rect(X(sg * Lp.rout), Yv(0), X(sg * (Lp.rout + PLT.toeT)), Yv(PLT.toeH), LW.thin);   // toe flat
        // knee brace (centre line and the angle's edges), cleats: in the model (full platforms)
        const drawnOnly = Lp.part; if (drawnOnly) S.ann++;
        const a = [X(sg * Lp.rL), Yv(Lp.yL)], b2 = [X(sg * Lp.rU), Yv(Lp.yU)], ux = (b2[0] - a[0]), uy = (b2[1] - a[1]), ln = Math.hypot(ux, uy);
        const u = [ux / ln, uy / ln], nn = [-u[1], u[0]], ex = B.end * ke, hw = 37.5 * ke;
        const A0 = [a[0] - u[0] * ex, a[1] - u[1] * ex], A1 = [b2[0] + u[0] * ex, b2[1] + u[1] * ex];
        S.annot(() => S.line(A0, A1, LW.thin, 'center'));
        S.poly([[A0[0] + nn[0] * hw, A0[1] + nn[1] * hw], [A1[0] + nn[0] * hw, A1[1] + nn[1] * hw], [A1[0] - nn[0] * hw, A1[1] - nn[1] * hw], [A0[0] - nn[0] * hw, A0[1] - nn[1] * hw]], true, LW.med);
        S.rect(X(sg * Lp.rs), Yv(Lp.yL - B.cleatH / 2), X(sg * (Lp.rs + B.padT + B.cleatW)), Yv(Lp.yL + B.cleatH / 2), LW.thin);
        S.rect(X(sg * (Lp.rout - PLT.chB - B.cleatW)), Yv(-PLT.deckT - PLT.chD - B.cleatH), X(sg * (Lp.rout - PLT.chB)), Yv(-PLT.deckT - PLT.chD), LW.thin);
        if (drawnOnly) S.ann--;
      }
      S.line([X(-Lp.rout), Yv(0)], [X(Lp.rout), Yv(0)], LW.med); S.line([X(-Lp.rout), Yv(-PLT.deckT)], [X(Lp.rout), Yv(-PLT.deckT)], LW.thin);
      for (const [v, d] of [[PLT.railH - PLT.p32 / 2, PLT.p32], [PLT.midH, PLT.p20]]) for (const o of [-1, 1]) S.line([X(-Lp.rpost), Yv(v + o * d / 2)], [X(Lp.rpost), Yv(v + o * d / 2)], LW.thin);
      // markers X and Z on the right brace
      const mX = [X(Lp.rL), Yv(Lp.yL)], mZ = [X(Lp.rU), Yv(Lp.yU)];
      S.ann++;
      S.circle(mX, 4, LW.thin, 'hidden'); S.text([mX[0] + 5, mX[1] - 6], 'X', 3.2, 'L');
      S.circle(mZ, 4, LW.thin, 'hidden'); S.text([mZ[0] - 6, mZ[1] - 9], 'Z', 3.2, 'R');
      S.angleMark(mX, 10, 0, PLT.brace.angle, PLT.brace.angle + '°');
      const mY = [X(-Lp.rs) - 1.5, Yv(-PLT.deckT - PLT.chD / 2)];
      S.circle(mY, 4, LW.thin, 'hidden'); S.text([mY[0] - 5, mY[1] + 5], 'Y', 3.2, 'R');
      S.line(mX, [mX[0] + 12, mX[1]], LW.thin);
      S.ann--;
      // dimensions
      S.dim([X(-Lp.rs), top - 4], [X(Lp.rs), top - 4], 'h', top + 2, 'Ø' + fmt(Math.round(Lp.rs * 2)) + ' OD', { noExt: true });
      const xl = X(-Lp.rout) - 6;
      S.dim([X(-Lp.rout), Yv(0)], [X(-Lp.rout), Yv(PLT.railH)], 'v', xl - 7, fmt(PLT.railH));
      S.dim([X(-Lp.rout), Yv(0)], [X(-Lp.rout), Yv(PLT.midH)], 'v', xl, fmt(PLT.midH));
      S.dim([X(Lp.rout), Yv(-PLT.deckT - PLT.chD)], [X(Lp.rout), Yv(0)], 'v', X(Lp.rout) + 6, fmt(PLT.deckT + PLT.chD), { low: true });
      S.mreg = null;
      const mb = [(mX[0] + mZ[0]) / 2, (mX[1] + mZ[1]) / 2];
      S.leader(mb, [X(Lp.rout) + 4, Yv(Lp.yL) - 4], ['ISA 75X75X5 KNEE BRACE', fmt(Lp.braceL) + ' C/C HOLES'], TXT.label, 1, [S.pno('brace:' + p.el.toFixed(3))]);
      S.leader([X(Lp.rpost) + PLT.p32 / 2 * ke, Yv(PLT.railH * 0.75)], [X(Lp.rout) + 8, Yv(PLT.railH * 0.85)], ['32 NB POST & TOP RAIL', '20 NB MID RAIL'], TXT.label, 1, [S.pno('post'), S.pno('toprail'), S.pno('midrail')]);
      S.leader([X(Lp.rout + PLT.toeT), Yv(PLT.toeH * 0.5)], [X(Lp.rout) + 8, Yv(PLT.toeH) + 8], ['TOE FLAT 100 X 6'], TXT.label, 1, [S.pno('toe')]);
      S.leader([X(-Lp.rout * 0.6), Yv(0)], [X(-Lp.rout) - 4, Yv(-PLT.chD) - 10], ['CHQ. PLATE 5 THK', 'ISMC 100'], TXT.label, -1, [S.pno('chq:' + p.el.toFixed(3)), S.pno('ring')]);
      S.title([cx, bot - 10], 'PLATFORM ELEVATION', 4.5);
      report.scales.platformElevation = ne;
      report.stage3.push('platform elevation with knee braces ISA 75x75x5 at ' + B.angle + '° (A26 1071), ' + fmt(Lp.braceL) + ' c/c holes');
    }

    // --- DETAIL AT X (brace cleat on the shell), 1:5 ---
    {
      S.group('detX');
      const kk = 1 / 5, xs = 236, yc = 662, t = 8;
      for (const xx of [xs, xs - t * kk]) S.line([xx, yc - 18], [xx, yc + 18], LW.med);
      S.breakMark([xs - t * kk, yc + 18], [xs, yc + 18]);
      S.rect(xs, yc - B.padH / 2 * kk, xs + B.padT * kk, yc + B.padH / 2 * kk, LW.med);
      const c1 = xs + B.padT * kk, c2 = c1 + B.cleatW * kk, hx = c2 - B.edge * kk;
      S.rect(c1, yc - B.cleatH / 2 * kk, c2, yc + B.cleatH / 2 * kk, LW.med);
      S.circle([hx, yc], B.hole / 2 * kk, LW.thin);
      S.line([hx - 3, yc], [hx + 3, yc], LW.thin, 'center'); S.line([hx, yc - 3], [hx, yc + 3], LW.thin, 'center');
      S.dim([xs, yc - B.padH / 2 * kk], [xs, yc + B.padH / 2 * kk], 'v', xs - t * kk - 6, fmt(B.padH));
      S.dim([c2, yc - B.cleatH / 2 * kk], [c2, yc + B.cleatH / 2 * kk], 'v', c2 + 6, fmt(B.cleatH));
      S.dim([hx, yc], [hx, yc - B.cleatH / 2 * kk], 'v', c2 + 12, fmt(B.cleatH / 2), { low: true });
      S.dim([c1, yc - B.cleatH / 2 * kk], [c2, yc - B.cleatH / 2 * kk], 'h', yc - B.padH / 2 * kk - 4, fmt(B.cleatW));
      S.dim([hx, yc], [c2, yc], 'h', yc - B.padH / 2 * kk - 9, fmt(B.edge), { low: true });
      S.leader([hx + 1, yc + 1.5], [c2 + 4, yc + 18], ['HOLE-Ø' + fmt(B.hole)], TXT.label, 1, [S.pno('cleatX')]);
      S.leader([xs + 0.5, yc + B.padH / 2 * kk - 2], [xs - 6, yc + 22], ['PAD ' + fmt(B.padT) + ' THK'], TXT.label, -1, [S.pno('pad')]);
      S.text([xs - t * kk - 2, yc - 22], 'CHIMNEY', TXT.label, 'R');
      S.title([xs + 6, 630], 'DETAIL AT- X', 4.5);
    }

    // --- DETAIL AT Y (radial channel to the shell: cleat centred on the pad, A26 1071), 1:5 ---
    {
      S.group('detY');
      const kk = 1 / 5, xs = 0, yc = 0, t = 8;
      for (const xx of [xs, xs - t * kk]) S.line([xx, yc - 18], [xx, yc + 18], LW.med);
      S.rect(xs, yc - B.padH / 2 * kk, xs + B.padT * kk, yc + B.padH / 2 * kk, LW.med);
      const c1 = xs + B.padT * kk, c2 = c1 + B.cleatW * kk, hx = c2 - B.edge * kk;
      S.rect(c1, yc - B.cleatH / 2 * kk, c2, yc + B.cleatH / 2 * kk, LW.med);
      S.circle([hx, yc], B.hole / 2 * kk, LW.thin);
      S.line([hx - 3, yc], [hx + 3, yc], LW.thin, 'center'); S.line([hx, yc - 3], [hx, yc + 3], LW.thin, 'center');
      S.dim([xs, yc - B.padH / 2 * kk], [xs, yc + B.padH / 2 * kk], 'v', xs - t * kk - 6, fmt(B.padH));
      S.dim([c2, yc - B.cleatH / 2 * kk], [c2, yc + B.cleatH / 2 * kk], 'v', c2 + 6, fmt(B.cleatH) + ' (= =)');
      S.dim([c1, yc - B.cleatH / 2 * kk], [c2, yc - B.cleatH / 2 * kk], 'h', yc - B.padH / 2 * kk - 4, fmt(B.cleatW));
      S.dim([hx, yc], [c2, yc], 'h', yc - B.padH / 2 * kk - 9, fmt(B.edge), { low: true });
      S.leader([hx + 1, yc + 1.5], [c2 + 4, yc + 18], ['HOLE-Ø' + fmt(B.hole)], TXT.label, 1, [S.pno('cleatY')]);
      S.leader([xs + 0.5, yc + B.padH / 2 * kk - 2], [xs - 6, yc + 22], ['PAD ' + fmt(B.padT) + ' THK'], TXT.label, -1, [S.pno('padY')]);
      S.text([xs - t * kk - 2, yc - 22], 'CHIMNEY', TXT.label, 'R');
      S.title([xs + 6, yc - 32], 'DETAIL AT- Y', 4.5);
      S.text([xs + 6, yc - 38], plats.some(isPart) ? 'RADIALS AS PLATFORM PLAN(S)' : 'RADIALS AT 30°, 90°, 150°, 210°, 270°, 330°', TXT.label, 'C');
    }

    // --- DETAIL AT Z (brace cleat under the ring channel), 1:5 ---
    {
      S.group('detZ');
      const kk = 1 / 5, xr = 352, yb = 668, cb = yb, ct = yb + PLT.chD * kk;
      S.line([xr - 160 * kk, ct + PLT.deckT * kk], [xr, ct + PLT.deckT * kk], LW.med);
      S.line([xr - 160 * kk, ct], [xr, ct], LW.thin);
      S.rect(xr - PLT.chB * kk, cb, xr, ct, LW.med);                                   // ring channel (section)
      S.line([xr - PLT.chB * kk, cb + PLT.chTf * kk], [xr - PLT.chTw * kk, cb + PLT.chTf * kk], LW.thin);
      S.line([xr - PLT.chB * kk, ct - PLT.chTf * kk], [xr - PLT.chTw * kk, ct - PLT.chTf * kk], LW.thin);
      S.line([xr - PLT.chTw * kk, cb + PLT.chTf * kk], [xr - PLT.chTw * kk, ct - PLT.chTf * kk], LW.thin);
      const c2 = xr - PLT.chB * kk, c1 = c2 - B.cleatW * kk, hy = cb - B.edge * kk, hx = c2 - B.cleatW / 2 * kk;
      S.rect(c1, cb - B.cleatH * kk, c2, cb, LW.med);
      S.circle([hx, hy], B.hole / 2 * kk, LW.thin);
      S.line([hx - 3, hy], [hx + 3, hy], LW.thin, 'center'); S.line([hx, hy - 3], [hx, hy + 3], LW.thin, 'center');
      S.dim([c1, cb - B.cleatH * kk], [c2, cb - B.cleatH * kk], 'h', cb - B.cleatH * kk - 5, fmt(B.cleatW));
      S.dim([c1, hy], [hx, hy], 'h', cb - B.cleatH * kk - 10, fmt(B.cleatW / 2), { low: true });
      S.dim([c1, cb - B.cleatH * kk], [c1, cb], 'v', c1 - 6, fmt(B.cleatH));
      S.dim([c1, hy], [c1, cb], 'v', c1 - 12, fmt(B.edge), { low: true });
      S.dim([xr, cb], [xr, ct], 'v', xr + 5, fmt(PLT.chD));
      S.leader([hx + 1, hy - 1.5], [c2 + 8, cb - 12], ['HOLE-Ø' + fmt(B.hole), fmt(B.cleatT) + ' THK'], TXT.label, 1, [S.pno('cleatZ')]);
      S.text([xr - 25, ct + PLT.deckT * kk + 2], 'ISMC 100 RING', TXT.label, 'C');
      S.title([xr - 20, 630], 'DETAIL AT- Z', 4.5);
    }

    // --- KNEE BRACE (one per radial), 1:10, with SLOT DETAILS 1:2 ---
    {
      S.group('brace');
      const kk = 1 / 10, x0 = 382, yc = 667, Lc = Lp.braceL, Lb = Lc + 2 * B.end, x1 = x0 + Lb * kk;
      S.rect(x0, yc - 3.75, x1, yc + 3.75, LW.med);
      S.line([x0, yc - 3.75 + 0.5], [x1, yc - 3.75 + 0.5], LW.thin, 'hidden');
      S.line([x0 - 2, yc], [x1 + 2, yc], LW.thin, 'center');
      for (const hx of [x0 + B.end * kk, x1 - B.end * kk]) {
        const r = B.slotW / 2 * kk, h = B.slot / 2 * kk;
        S.rect(hx - h, yc - r, hx + h, yc + r, LW.thin);
      }
      S.dim([x0 + B.end * kk, yc + 3.75], [x1 - B.end * kk, yc + 3.75], 'h', yc + 10, fmt(Lc) + ' C/C HOLES');
      S.dim([x0, yc], [x0 + B.end * kk, yc], 'h', yc - 9, fmt(B.end), { low: true });
      S.dim([x1 - B.end * kk, yc], [x1, yc], 'h', yc - 9, fmt(B.end));
      S.dim([x0, yc - 3.75], [x0, yc + 3.75], 'v', x0 - 5, '75', { low: true });
      // one line per platform: the brace length differs with the shell radius and platform width
      let ty = 650;
      S.text([(x0 + x1) / 2, ty], 'KNEE BRACE ISA 75 X 75 X 5', 3.2, 'C');
      S.balloon(null, [(x0 + x1) / 2 + 30, ty + 1.2], plats.map((q) => S.pno('brace:' + q.el.toFixed(3))).filter((v, i, a) => a.indexOf(v) === i));
      for (const q of plats.slice().sort((m, o) => o.el - m.el)) {
        const Lq = platformLayout(dd, q);
        ty -= 5.5;
        S.text([(x0 + x1) / 2, ty], (plats.length > 1 ? 'AT +' + fmt(q.el * 1000) + ': ' : '') + fmt(Lq.braceL) + ' C/C, ' + fmt(Lq.braceL + 2 * B.end) + ' LG. - QTY :- ' + Lq.n + ' Nos.', TXT.label, 'C');
      }
      S.title([(x0 + x1) / 2, ty - 8], 'DETAIL OF KNEE BRACE', 4.5);
      S.group('slot');
      // slot 25 x 18 (R9 ends), 1:2
      const sc = [x1 + 26, 667], s2 = 1 / 2, r = B.slotW / 2 * s2, h = B.slot / 2 * s2;
      S.line([sc[0] - h, sc[1] + r], [sc[0] + h, sc[1] + r], LW.med); S.line([sc[0] - h, sc[1] - r], [sc[0] + h, sc[1] - r], LW.med);
      S.arc([sc[0] + h, sc[1]], r, -90, 90, LW.med); S.arc([sc[0] - h, sc[1]], r, 90, 270, LW.med);
      S.line([sc[0] - h - r - 3, sc[1]], [sc[0] + h + r + 3, sc[1]], LW.thin, 'center');
      for (const xx of [sc[0] - h, sc[0] + h]) S.line([xx, sc[1] - r - 2], [xx, sc[1] + r + 2], LW.thin, 'center');
      S.dim([sc[0] - h, sc[1] + r], [sc[0] + h, sc[1] + r], 'h', sc[1] + r + 6, fmt(B.slot));
      S.dim([sc[0] + h + r, sc[1] - r], [sc[0] + h + r, sc[1] + r], 'v', sc[0] + h + r + 5, fmt(B.slotW));
      S.leader([sc[0] + h + r * 0.7, sc[1] - r * 0.7], [sc[0] + h + 6, sc[1] - r - 6], ['R' + fmt(B.slotW / 2)], TXT.label, 1);
      S.text([sc[0], sc[1] - r - 15], 'FOR ' + B.bolt + ' BOLTS', TXT.label, 'C');
      S.balloon(null, [sc[0] + 15, sc[1] - r - 14], [S.pno('pbolt'), S.pno('pnut'), S.pno('pwasher')]);
      S.title([sc[0], 640], 'SLOT DETAILS', 4.5);
    }

    // --- DETAIL AT DECK EDGE (ring channel, cheq. plate, toe flat, post), 1:5 ---
    {
      S.group('deckedge');
      const kk = 1 / 5, xr = 600, yd = 670, X = (r) => xr + r * kk, Yv = (v) => yd + v * kk;   // r measured from the deck edge
      S.line([X(-230), Yv(0)], [X(0), Yv(0)], LW.med); S.line([X(-230), Yv(-PLT.deckT)], [X(0), Yv(-PLT.deckT)], LW.med);
      S.breakMark([X(-230), Yv(-PLT.deckT)], [X(-230), Yv(0)]);
      const cb = Yv(-PLT.deckT - PLT.chD), ct = Yv(-PLT.deckT);
      S.poly([[X(0), cb], [X(-PLT.chB), cb], [X(-PLT.chB), cb + PLT.chTf * kk], [X(-PLT.chTw), cb + PLT.chTf * kk], [X(-PLT.chTw), ct - PLT.chTf * kk],
        [X(-PLT.chB), ct - PLT.chTf * kk], [X(-PLT.chB), ct], [X(0), ct]], true, LW.med);
      S.rect(X(0), Yv(0), X(PLT.toeT), Yv(PLT.toeH), LW.med);
      const xp = X(-PLT.chB / 2);
      for (const o of [-1, 1]) S.line([xp + o * PLT.p32 / 2 * kk, Yv(0)], [xp + o * PLT.p32 / 2 * kk, Yv(170)], LW.med);
      S.line([xp - 6, Yv(170)], [xp + 6, Yv(174)], LW.thin);
      S.line([xp, Yv(-10)], [xp, Yv(180)], LW.thin, 'center');
      S.dim([X(PLT.toeT), Yv(0)], [X(PLT.toeT), Yv(PLT.toeH)], 'v', X(PLT.toeT) + 5, fmt(PLT.toeH));
      S.dim([X(0), cb], [X(0), ct], 'v', X(PLT.toeT) + 5, fmt(PLT.chD));
      S.dim([X(-PLT.chB), cb], [X(0), cb], 'h', cb - 5, fmt(PLT.chB));
      S.dim([X(0), Yv(PLT.toeH)], [X(PLT.toeT), Yv(PLT.toeH)], 'h', Yv(PLT.toeH) + 5, fmt(PLT.toeT) + ' THK');
      S.leader([X(-150), Yv(0)], [X(-170), Yv(40)], ['CHQ. PLATE 5 THK'], TXT.label, -1);
      S.leader([X(-PLT.chB), cb + 8], [X(-170), cb], ['ISMC 100 RING'], TXT.label, -1, [S.pno('ring')]);
      S.leader([xp - PLT.p32 / 2 * kk, Yv(120)], [X(-120), Yv(150)], ['32 NB RAILING POST'], TXT.label, -1, [S.pno('post')]);
      S.title([X(-60), 630], 'DETAIL AT DECK EDGE', 4.5);
    }
    report.stage3.push('details X, Z, knee brace, slot, deck edge');
  }

  // --- LADDER & CAGE: plan and view from A (front), 1:10 ---
  if (dd.ladder) {
    S.group('lplan');
    const L = STD.ladder, { rmax, Rl } = ladderRl(dd), kk = 1 / 10, x0 = 236, y0 = 545, xs = (r) => x0 + (r - rmax) * kk, ys = (s) => y0 + s * kk;
    const rc = Rl + L.hoopLeg, LegT = 5;
    // in SOLIDWORKS: the lowest ladder flight seen from above (hoops, stiles, rungs and brackets lie over each other),
    // turned so the ladder stands out to the right as drawn
    S.annot(() => S.arc([xs(0), y0], rmax * kk, -9, 9, LW.thick));                     // shell (not part of the ladder)
    S.mreg = 'lp';
    S.modelView({ name: 'lp', file: '@L:1', orient: 'plan', p: [xs(0), y0], el: 0, n: 10, rot: 'out', hide: ['Ladder bracket'] });
    for (const sg of [-1, 1]) {
      const t0 = sg * L.rungL / 2, t2 = sg * (L.rungL / 2 + L.legL), r1 = Rl - L.legL / 2, r2 = Rl + L.legL / 2;
      S.poly([[xs(r1), ys(t0)], [xs(r2), ys(t0)], [xs(r2), ys(t2)], [xs(r2 - LegT), ys(t2)], [xs(r2 - LegT), ys(sg * (L.rungL / 2 + LegT))], [xs(r1), ys(sg * (L.rungL / 2 + LegT))]], true, LW.med);
      S.annot(() => S.rect(xs(rmax + 1), ys(t0 + sg * (L.legL - LegT)), xs(r1), ys(t2), LW.thin));   // bracket (one drawn: the model's lie over each other at every length)
      S.line([xs(Rl), ys(sg * L.hoopR)], [xs(rc), ys(sg * L.hoopR)], LW.med);       // hoop legs
      S.line([xs(Rl), ys(sg * (L.hoopR - L.flatT))], [xs(rc), ys(sg * (L.hoopR - L.flatT))], LW.thin);
    }
    S.rect(xs(Rl - L.rungOd / 2), ys(-L.rungL / 2), xs(Rl + L.rungOd / 2), ys(L.rungL / 2), LW.thin);   // rung
    S.arc([xs(rc), y0], L.hoopR * kk, -90, 90, LW.med); S.arc([xs(rc), y0], (L.hoopR - L.flatT) * kk, -90, 90, LW.thin);
    for (const a of [-60, 0, 60]) {
      const t = a * Math.PI / 180, r = L.hoopR - L.flatT, p = [xs(rc) + r * kk * Math.cos(t), y0 + r * kk * Math.sin(t)];
      S.line([p[0] - Math.sin(t) * 2.5, p[1] + Math.cos(t) * 2.5], [p[0] + Math.sin(t) * 2.5, p[1] - Math.cos(t) * 2.5], LW.med);
    }
    S.annot(() => S.line([xs(rmax) - 4, y0], [xs(rc + L.hoopR) + 4, y0], LW.thin, 'center'));
    const yt = ys(L.hoopR) + 6;
    S.dim([xs(rmax), y0], [xs(Rl), y0], 'h', yt, fmt(L.standOff));
    S.dim([xs(Rl), y0], [xs(rc), y0], 'h', yt, fmt(L.hoopLeg));
    S.dim([xs(rc + L.hoopR), ys(-L.hoopR)], [xs(rc + L.hoopR), ys(L.hoopR)], 'v', xs(rc + L.hoopR) + 6, fmt(2 * L.hoopR));
    S.dim([xs(Rl), ys(-L.rungL / 2)], [xs(Rl), ys(L.rungL / 2)], 'v', xs(Rl) + 9, fmt(L.rungL));
    S.mreg = null;
    S.leader([xs(rc) + L.hoopR * kk * Math.cos(-0.6), y0 + L.hoopR * kk * Math.sin(-0.6)], [xs(rc + L.hoopR) + 8, ys(-L.hoopR) - 8], ['R' + fmt(L.hoopR) + ' HOOP ISF 50 X 6', 'CAGE VERTICAL ISF 50 X 6 (3 NOS.)'], TXT.label, 1, [S.pno('hoop'), S.pno('vertical')]);
    S.leader([xs(Rl - L.legL / 2 - 30), ys(-L.rungL / 2 - L.legL + 3)], [xs(Rl - L.legL / 2), ys(-L.hoopR) - 8], ['BRACKET ISA 75X75X5 @ ' + fmt(L.bracketPitch)], TXT.label, 1, [S.pno('bracket')]);
    S.leader([xs(Rl + L.legL / 2), ys(L.rungL / 2 + L.legL - 3)], [xs(rmax) - 2, ys(L.hoopR) + 4], ['STILE ISA 75X75X5'], TXT.label, -1, [S.pno('stile')]);
    S.text([xs(rmax) - 2, y0 - 2], 'CHIMNEY', TXT.label, 'R');
    S.title([x0 + 45, 488], 'LADDER & CAGE - PLAN', 4.5);

    S.group('lviewA');
    // view from A (front of the ladder): stiles, rungs at the pitch, one hoop
    const cx = 450, yb = 510, kv = 1 / 10, n = 2, Xv = (s) => cx + s * kv, Yv = (v) => yb + v * kv;
    for (const sg of [-1, 1]) {
      S.rect(Xv(sg * L.rungL / 2), Yv(-100), Xv(sg * (L.rungL / 2 + L.legL)), Yv(n * L.rungPitch + 300), LW.med);
      S.line([Xv(sg * (L.rungL / 2 + LegT)), Yv(-100)], [Xv(sg * (L.rungL / 2 + LegT)), Yv(n * L.rungPitch + 300)], LW.thin);
    }
    for (let i = 0; i <= n; i++) S.rect(Xv(-L.rungL / 2), Yv(i * L.rungPitch - L.rungOd / 2), Xv(L.rungL / 2), Yv(i * L.rungPitch + L.rungOd / 2), LW.thin);
    const yh = n * L.rungPitch + 150;
    S.rect(Xv(-L.hoopR), Yv(yh), Xv(L.hoopR), Yv(yh + L.flatW), LW.med);
    S.line([cx, Yv(-130)], [cx, Yv(n * L.rungPitch + 330)], LW.thin, 'center');
    S.dim([Xv(L.rungL / 2 + L.legL), Yv(0)], [Xv(L.rungL / 2 + L.legL), Yv(L.rungPitch)], 'v', Xv(L.hoopR) + 6, fmt(L.rungPitch) + ' TYP.');
    S.dim([Xv(-L.rungL / 2), Yv(-100)], [Xv(L.rungL / 2), Yv(-100)], 'h', Yv(-100) - 5, fmt(L.rungL));
    S.dim([Xv(-L.hoopR), Yv(yh + L.flatW)], [Xv(L.hoopR), Yv(yh + L.flatW)], 'h', Yv(yh + L.flatW) + 5, fmt(2 * L.hoopR));
    S.dim([Xv(L.hoopR), Yv(yh)], [Xv(L.hoopR), Yv(yh + L.flatW)], 'v', Xv(L.hoopR) + 6, fmt(L.flatW), { low: true });
    S.leader([Xv(-L.rungL / 4), Yv(L.rungPitch)], [Xv(-L.hoopR) - 6, Yv(L.rungPitch * 1.6)], ['RUNG 20 NB', fmt(L.rungL) + ' LG.'], TXT.label, -1, [S.pno('rung')]);
    S.title([cx, 482], "VIEW FROM 'A'", 4.5);
    report.stage3.push('ladder & cage plan and view from A (Veda standard A23 1067)');
  }
  S.group(null);
}

// ======================= STAGE 4: bill of materials and balloons =======================

// Weights as Veda's BOM works them (A26 1071 / A27 1019): plates by the stock rectangle (shell plates L x W x T),
// rings by the annulus, sections by mass per metre, pipes from their OD and wall. Steel 7850 kg/m3.
const RHO = 7.85e-6;                                    // kg/mm3
const KGM = { ismc100: 9.56, isa75x5: 5.7 };           // IS 808 masses per metre (Veda BOM: 95.6 kg / 10 m, 41.01 kg / 6 x 1199)
const pipeKgm = (od, t) => Math.PI * (od - t) * t * RHO * 1000;
KGM.isa50x6 = 4.47;   // IS 808 ISA 50 x 50 x 6 (Veda A27 1008: 619.3 kg / 63 x 2200)
const upTo = (v, step) => Math.ceil(v / step - 1e-9) * step;

function buildBom(dd, opts) {
  const rows = [], b = dd.base, L = baseLayout(dd), notes = [];
  const add = (key, desc, size, mat, qty, wEach, rem) => {
    const id = desc + '|' + size + '|' + mat + '|' + (rem || '');
    let r = rows.find((q) => q.id === id);
    if (!r) { r = { id, desc, size, mat, qty: 0, wt: wEach == null ? null : 0, rem: rem || '', keys: [] }; rows.push(r); }
    r.qty += qty; if (wEach != null) r.wt += wEach * qty;
    r.keys.push(key);
  };
  const grade = (g) => (g ? ' Gr.' + g : '');

  // base and foundation bolts
  add('base', 'BASE PLATE', 'OD ' + fmt(b.plateOd) + ' x ID ' + fmt(b.plateId) + ' x ' + fmt(b.plateT) + ' THK.', 'IS 2062', 1, Math.PI / 4 * (b.plateOd ** 2 - b.plateId ** 2) * b.plateT * RHO);
  add('top', 'TOP PLATE', 'OD ' + fmt(b.topOd) + ' x ID ' + fmt(L.topId) + ' x ' + fmt(b.topT) + ' THK.', 'IS 2062', 1, Math.PI / 4 * (b.topOd ** 2 - L.topId ** 2) * b.topT * RHO);
  const gw = Math.round(Math.max(L.wBottom, L.wTop));
  add('gusset', 'GUSSET PLATE', fmt(b.gussetH) + ' x ' + fmt(gw) + ' x ' + fmt(b.gussetT) + ' THK', 'IS 2062', b.gussetN, b.gussetH * gw * b.gussetT * RHO);
  const rodD = b.boltD + 2, rodL = upTo(b.boltL, 50);
  add('rod', 'ROD', 'Ø' + fmt(rodD) + ' x ' + fmt(rodL) + ' LG.', 'EN8', b.boltN, Math.PI / 4 * rodD * rodD * rodL * RHO);
  add('nut', 'NUT' + grade(b.boltGrade), 'M' + fmt(b.boltD), 'IS 1364', b.boltN, null);
  add('locknut', 'LOCK NUT', 'M' + fmt(b.boltD), 'IS 1364', b.boltN, null);
  add('washer', 'WASHER', 'M' + fmt(b.boltD), 'IS 2016', 2 * b.boltN, null);
  add('sq', 'SQ PLATE', fmt(b.anchorSide) + ' SQ. x ' + fmt(b.anchorT) + ' THK.', 'IS 2062', b.boltN, b.anchorSide ** 2 * b.anchorT * RHO);
  notes.push('foundation rod Ø' + rodD + ' (bolt + 2) x ' + rodL + ' (bolt length ' + fmt(b.boltL) + ' rounded up to 50), EN8: as A26 1071 (Ø42 x 950 for M40)');

  // shell plates: cylinders L x mean circumference, cones the developed sector's L2 x L1 (Veda: stock rectangle)
  for (const z of dd.zones.slice().sort((p, q) => p.elBottom - q.elBottom)) {
    const Hh = (z.elTop - z.elBottom) * 1000, T = z.t;
    let a, c, rem = '';
    if (Math.abs(z.idBottom - z.idTop) < 0.5) { a = Hh; c = Math.PI * (z.idBottom + T); }
    else {
      const Am = Math.max(z.idBottom, z.idTop) + T, Bm = Math.min(z.idBottom, z.idTop) + T, s = Math.hypot(Hh, (Am - Bm) / 2);
      const Rr = s * Am / (Am - Bm), rr = Rr - s, hh = 180 * Am / Rr / 2 * Math.PI / 180;
      a = 2 * Rr * Math.sin(hh); c = Rr - rr * Math.cos(hh); rem = 'SEE DEVELOPMENT';
    }
    add('shell:' + z.index, 'SHELL PLATE', fmt(Math.round(a)) + ' x ' + fmt(Math.round(c)) + ' x ' + fmt(T) + ' THK.', 'IS 2062', 1, Math.round(a) * Math.round(c) * T * RHO, rem);
  }

  // flanges (2 rings a joint), flange gussets, bolts, ceramic tape
  const fl = dd.flanges.slice().sort((p, q) => p.el - q.el);
  let nb = 0, tape = 0;
  const bolt = fl.length ? fl[0].bolt : 0;
  for (const f of fl) {
    add('flange:' + f.el.toFixed(3), 'PLATE', 'OD ' + fmt(f.od) + ' x ID ' + fmt(f.id) + ' x ' + fmt(f.t) + ' THK.', 'IS 2062', 2, Math.PI / 4 * (f.od ** 2 - f.id ** 2) * f.t * RHO);
    for (const side of [-1, 1]) {
      const w = Math.round(f.od / 2 - outerRAt(dd.zones, f.el, side) - 3);
      add('fg:' + w, 'GUSSET PLATE', '150 x ' + fmt(w) + ' x 8 THK', 'IS 2062', f.n, 150 * w * 8 * RHO);
    }
    nb += f.n;
    tape += Math.PI * (f.od + 2 * outerR(dd.zones, f.el)) / 2;
  }
  if (fl.length) {
    const tMax = Math.max(...fl.map((f) => f.t)), bl = upTo(2 * tMax + STD.flangeGap + 1.5 * bolt, 10);
    const g = dd.design.flangeBoltGrade;
    add('fbolt', 'BOLT' + grade(g), 'M' + fmt(bolt) + ' x ' + fmt(bl) + ' LG.', 'IS 1363', nb, null);
    add('fnut', 'NUT' + grade(g), 'M' + fmt(bolt), 'IS 1364', nb, null);
    add('fwasher', 'WASHER', 'M' + fmt(bolt), 'IS 2016', 2 * nb, null);
    add('tape', 'CERAMIC TAPE', '75 x 6 THK x ' + fmt(upTo(tape / 1000, 1)) + ' mtr LG.', 'CERAMIC', 1, null, 'CUT TO SUIT');
    notes.push('flange bolt length = 2 x thickest ring + 3 gap + 1.5 d, rounded up to 10 (rule to confirm; A26 1071 uses M24 x 100)');
  }

  // accessories (stage 5)
  if (opts.accessories !== false) notes.push(...accessoryBom(add, dd, opts));
  if (dd.stair) {   // Veda A27 1008 sheet 2 rows; rails and toe flat on the wound length at the post line / step ends, rounded up to 500
    const L = dd.stair, n = L.n, len = (dr) => { const h = (L.steps[n - 1].z - L.steps[0].z) * 1000, rm = (L.steps[0].od + L.steps[n - 1].od) / 4 + dr, ang = L.sweep * Math.PI / 180;
      return Math.ceil(Math.sqrt(h * h + (ang * rm) ** 2) / 500) * 500; };
    const rail = len(820), toe = len(850);
    add('st1', 'PLATE', '350 X 50 X 6 THK', 'IS 2062', n, 350 * 50 * 6 * RHO);
    add('st2', 'ANGLE', 'ISA 50 X 6 THK X 2200 LG.', 'IS 808', n, KGM.isa50x6 * 2.2, 'CUT TO SUIT');
    add('st3', 'ANGLE', 'ISA 50 X 6 THK X 244 LG.', 'IS 808', 2 * n, KGM.isa50x6 * 0.244);
    add('m16bolt', 'BOLT', 'M16 x 50 LG.', 'IS 1363', 2 * n, null);
    add('pnut', 'NUT', 'M16', 'IS 1364', 2 * n, null);
    add('pwasher', 'WASHER', 'M16', 'IS 2016', 4 * n, null);
    add('st7', 'CHQ. PLATE', '790 x 290 x 5 THK.', 'IS 2062', n, 790 * 290 * 5 * RHO);
    add('st8', 'TOP RAIL', '32 NB x (M) x ' + fmt(rail) + ' LG.', 'IS 1239(M)', 1, pipeKgm(42.4, 3.2) * rail / 1000, 'CUT TO SUIT');
    add('st9', 'MIDDLE RAIL', '25 NB x (M) x ' + fmt(rail) + ' LG.', 'IS 1239(M)', 1, pipeKgm(33.7, 3.2) * rail / 1000, 'CUT TO SUIT');
    add('st10', 'RAIL POST', '40 NB x (M) x 1000 LG.', 'IS 1239(M)', L.posts, pipeKgm(48.3, 3.2));
    add('st11', 'TOE FLAT', '150 x 6 THK x ' + fmt(toe) + ' LG.', 'IS 2062', 1, 150 * 6 * toe * RHO, 'CUT TO SUIT');
    add('st12', 'SUPPORT PLATE', '400 X 245 X 6 THK', 'IS 2062', 2, 400 * 245 * 6 * RHO);
  }
  if (dd.strakes) dd.strakes.pieces.forEach((q, j) => {   // cut length along the shell (welded edge); weight on the mid-width length
    add('strake:' + j, 'FLAT (HELICAL STRAKE)', 'ISF ' + fmt(dd.strakes.width) + ' x ' + fmt(dd.strakes.t) + ' THK x ' + fmt(Math.round(q.lengthAtShell)) + ' LG.', 'IS 2062', dd.strakes.starts,
      dd.strakes.width * dd.strakes.t * q.lengthMid * RHO, 'BEND TO SUIT');
  });

  // platforms (members as the 3D model; knee braces, cleats and deck plate as A26 1071)
  let ringM = 0, topM = 0, midM = 0, toeM = 0;
  for (const p of (dd.platforms || []).slice().sort((m, n) => m.el - n.el)) {
    const Lp = platformLayout(dd, p), e = p.el.toFixed(3);
    const fr = Lp.S / 360, nR = Lp.n, sec = Lp.part ? ' (' + fmt(p.sweep) + '° SECTOR)' : '';
    add('chq:' + e, 'CHQ. PLATE', 'OD ' + fmt(Lp.rPlate * 2) + ' x ID ' + fmt(Lp.rHole * 2) + ' x 5 THK' + sec, 'IS 2062', 1, Math.PI * (Lp.rPlate ** 2 - Lp.rHole ** 2) * 5 * RHO * fr, 'CUT TO SUIT');
    add('radial:' + e, 'CHANNEL', 'ISMC 100 x 50 x ' + fmt(Math.round(Lp.radialL)) + ' LG.', 'IS 808', nR, KGM.ismc100 * Lp.radialL / 1000);
    const hexSide = Lp.part ? Lp.frameL : Lp.rh - PLT.chB;
    add('hex:' + e, 'CHANNEL', 'ISMC 100 x 50 x ' + fmt(Math.round(hexSide)) + ' LG.', 'IS 808', Lp.part ? nR - 1 : 6, KGM.ismc100 * hexSide / 1000);
    const bl = Lp.braceL + 2 * PLT.brace.end;
    add('brace:' + e, 'ANGLE', 'ISA 75 x 75 x 5 THK x ' + fmt(bl) + ' LG.', 'IS 808', nR, KGM.isa75x5 * bl / 1000);
    add('pad', 'PAD PLATE', '120 x 75 x 6 THK', 'IS 2062', nR, 120 * 75 * 6 * RHO);
    add('cleatX', 'FLAT', '75 x 6 THK x 75 LG.', 'IS 2062', nR, 75 * 75 * 6 * RHO);
    add('cleatZ', 'PLATE', '75 x 75 x 8 THK', 'IS 2062', nR, 75 * 75 * 8 * RHO);
    add('padY', 'PAD PLATE', '120 x 75 x 6 THK', 'IS 2062', nR, 120 * 75 * 6 * RHO);
    add('cleatY', 'FLAT', '75 x 6 THK x 75 LG.', 'IS 2062', nR, 75 * 75 * 6 * RHO);
    add('pbolt', 'BOLT', 'M16 x 40 LG.', 'IS 1363', 2 * nR, null);
    add('pnut', 'NUT', 'M16', 'IS 1364', 2 * nR, null);
    add('pwasher', 'WASHER', 'M16', 'IS 2016', 4 * nR, null);
    add('post', 'RAIL POST', '32 NB x (M) x 1000 LG.', 'IS 1239(M)', nR + (Lp.part ? 2 : 0), pipeKgm(PLT.p32, 3.2));
    if (Lp.part) {
      const lt = Math.round(Lp.rpost - Lp.re - PLT.p32), lm = Math.round(Lp.rpost - Lp.re - PLT.p32 / 2 - PLT.p20 / 2);
      add('endtop:' + e, 'END TOP RAIL', '32 NB x (M) x ' + fmt(lt) + ' LG.', 'IS 1239(M)', 2, pipeKgm(PLT.p32, 3.2) * lt / 1000);
      add('endmid:' + e, 'END MID RAIL', '20 NB x (M) x ' + fmt(lm) + ' LG.', 'IS 1239(M)', 2, pipeKgm(PLT.p20, 2.6) * lm / 1000);
    }
    ringM += 2 * Math.PI * (Lp.rout - PLT.chB / 2) * fr; topM += 2 * Math.PI * Lp.rpost * fr; midM += 2 * Math.PI * Lp.rpost * fr; toeM += 2 * Math.PI * Lp.rout * fr;
  }
  if (dd.platforms && dd.platforms.length) {
    const m = (v) => upTo(v / 1000, 1);
    add('ring', 'CHANNEL', 'ISMC 100 x 50 x ' + m(ringM) + ' MTR LG.', 'IS 808', 1, KGM.ismc100 * m(ringM), 'CUT TO SUIT');
    add('toprail', 'TOP RAIL', '32 NB x (M) x ' + m(topM) + ' MTR.', 'IS 1239(M)', 1, pipeKgm(PLT.p32, 3.2) * m(topM), 'CUT TO SUIT');
    add('midrail', 'MIDDLE RAIL', '20 NB x (M) x ' + m(midM) + ' MTR.', 'IS 1239(M)', 1, pipeKgm(PLT.p20, 2.6) * m(midM), 'CUT TO SUIT');
    add('toe', 'TOE FLAT', '100 x 6 THK x ' + m(toeM) + ' MTR.', 'IS 2062', 1, 100 * 6 * RHO * 1000 * m(toeM), 'CUT TO SUIT');
  }

  // cage ladder (Veda standard A23 1067, as the 3D model)
  if (dd.ladder) {
    const S0 = STD.ladder, lb = dd.ladder.bottom * 1000, lt = dd.ladder.top * 1000, { Rl } = ladderRl(dd);
    const stile = upTo(2 * (lt - lb + PLT.railH), 1000);
    add('stile', 'ANGLE', 'ISA 75 x 75 x 5 THK x ' + fmt(stile) + ' LG.', 'IS 808', 1, KGM.isa75x5 * stile / 1000, 'CUT TO SUIT');
    let nr = 0; for (let e = lb + S0.rungPitch; e <= lt - S0.rungPitch / 2 + 1e-6; e += S0.rungPitch) nr++;
    add('rung', 'PIPE', '20 NB x (M) x ' + fmt(S0.rungL) + ' LG.', 'IS 1239(M)', nr, pipeKgm(PLT.p20, 2.6) * S0.rungL / 1000);
    let nbk = 0, bmax = 0;
    for (let e = lb + 150; e <= lt - 150 + 1e-6; e += S0.bracketPitch) { nbk++; bmax = Math.max(bmax, Rl - S0.legL / 2 - outerR(dd.zones, e / 1000)); }
    bmax = upTo(bmax, 5);
    add('bracket', 'ANGLE', 'ISA 75 x 75 x 5 THK x ' + fmt(bmax) + ' LG.', 'IS 808', 2 * nbk, KGM.isa75x5 * bmax / 1000, 'CUT TO SUIT');
    add('lpad', 'PAD PLATE', '100 x 100 x 6 THK', 'IS 2062', 2 * nbk, 100 * 100 * 6 * RHO);           // view from C (A26 1071)
    add('lcleat', 'FLAT', '75 x 6 THK x 75 LG.', 'IS 2062', 2 * nbk, 75 * 75 * 6 * RHO);
    add('lbolt', 'BOLT', 'M16 x 40 LG.', 'IS 1363', 2 * nbk, null);
    add('lnut', 'NUT', 'M16', 'IS 1364', 2 * nbk, null);
    if (opts.aviationLamp) add('cablecleat', 'PIPE', '20 NB x (M) x 50 LG.', 'IS 1239(M)', Math.floor((lt - lb) / 600) + 1, pipeKgm(PLT.p20, 2.6) * 0.05);
    const cageBottom = lb + S0.cageStart;
    if (cageBottom < lt - 100) {
      const nh = Math.ceil((lt - cageBottom) / S0.hoopMax) + 1, hoopL = Math.round(2 * S0.hoopLeg + Math.PI * S0.hoopR);
      add('hoop', 'FLAT', 'ISF 50 x 6 THK x ' + fmt(hoopL) + ' LG.', 'IS 2062', nh, 50 * 6 * hoopL * RHO);
      const vl = upTo(3 * (lt - cageBottom), 1000);
      add('vertical', 'FLAT', 'ISF 50 x 6 THK x ' + fmt(vl) + ' LG.', 'IS 2062', 1, 50 * 6 * vl * RHO, 'CUT TO SUIT');
    }
  }

  rows.forEach((r, i) => { r.pno = i + 1; });
  const map = {};
  for (const r of rows) for (const k of r.keys) map[k] = r.pno;
  const total = rows.reduce((a, r) => a + (r.wt || 0), 0);
  return { rows, map, total, notes };
}

const fmtW = (w) => (w == null ? '--' : w < 10 ? w.toFixed(2) : w < 1000 ? w.toFixed(1) : Math.round(w).toString());

// BOM above the title block (Veda: header at the bottom, P.No. 1 just above it, total weight on top)
function drawBom(S, bom, x, y0, yMax) {
  const widths = [11, 40, 86, 24, 13, 20, 37], W = widths.reduce((a, v) => a + v, 0);
  const n = bom.rows.length + 2, rowH = Math.max(4.2, Math.min(5.5, (yMax - y0) / n)), h = Math.min(2.3, rowH * 0.45);
  const lines = [['P.NO.', 'DESCRIPTION', 'SIZE', 'MATERIAL', 'QTY.', 'WT.', 'REMARKS']]
    .concat(bom.rows.map((r) => [String(r.pno), r.desc, r.size, r.mat, String(r.qty), fmtW(r.wt), r.rem]));
  const top = y0 + lines.length * rowH;
  S.rect(x, y0, x + W, top, LW.med);
  lines.forEach((row, i) => {
    const yb = y0 + i * rowH;
    if (i > 0) S.line([x, yb], [x + W, yb], i === 1 ? LW.med : LW.thin);
    let cx = x;
    row.forEach((t, c) => { if (t) S.text([cx + widths[c] / 2, yb + rowH / 2 - h * 0.4], t, h, 'C'); cx += widths[c]; });
  });
  let cx = x;
  widths.slice(0, -1).forEach((w) => { cx += w; S.line([cx, y0], [cx, top], LW.thin); });
  S.rect(x, top, x + W, top + rowH + 1, LW.med);
  S.text([x + W / 2, top + rowH / 2 - h * 0.4 + 0.5], 'TOTAL WEIGHT =  ' + Math.round(bom.total).toLocaleString('en-IN') + ' KGS.', h + 0.4, 'C');
  return { rowH, W, top };
}

// ======================= STAGE 5: accessories (Veda standard sizes, from A26 1071 Alt1) =======================
const { ACC, canopyGeom } = ACCESSORIES;

function accessoryBom(add, dd, opts) {
  const notes = [], M = ACC.manhole, Sp = ACC.sampling, H = dd.totalHeight * 1000, zb = dd.zones.slice().sort((p, q) => p.elBottom - q.elBottom)[0];
  add('mhcover', 'COVER PLATE', '662 x 562 x 12 THK', 'IS 2062', 1, 662 * 562 * 12 * RHO);
  add('mhside1', 'PLATE', '150 x 400 x 12 THK', 'IS 2062', 2, 150 * 400 * 12 * RHO);
  add('mhside2', 'PLATE', '150 x 662 x 12 THK', 'IS 2062', 2, 150 * 662 * 12 * RHO);
  add('mhflat', 'FLAT', 'ISF 75 x 12 THK x 1324 LG.', 'IS 2062', 1, 75 * 12 * 1324 * RHO, 'CUT TO SUIT');   // SR 32: 2 x 662
  add('mhflat2', 'FLAT', 'ISF 75 x 12 THK x 400 LG.', 'IS 2062', 2, 75 * 12 * 400 * RHO);                      // SR 32A
  add('m16bolt', 'BOLT', 'M16 x 50 LG.', 'IS 1363', 8 + 2 * Sp.n, null);   // manhole 8 + two sampling ports
  add('pnut', 'NUT', 'M16', 'IS 1364', 8 + 2 * Sp.n, null);
  add('pwasher', 'WASHER', 'M16', 'IS 2016', 2 * (8 + 2 * Sp.n), null);
  add('handle', 'PIPE', '20 NB x (M) x ' + ACC.handle.L + ' LG.', 'IS 1239(M)', 1, pipeKgm(PLT.p20, 2.6) * ACC.handle.L / 1000);
  add('sppipe', 'PIPE', '100 NB (H) x ' + Sp.pipeL + ' LG.', 'IS 1239', 2, pipeKgm(Sp.pipeOd, Sp.pipeT) * Sp.pipeL / 1000);
  add('spflange', 'PLATE', 'OD ' + Sp.od + ' x ID ' + Sp.bore + ' x 10 THK', 'IS 2062', 2, Math.PI / 4 * (Sp.od ** 2 - Sp.bore ** 2) * 10 * RHO);
  add('spblind', 'PLATE', 'Ø' + Sp.od + ' x 10 THK', 'IS 2062', 2, Math.PI / 4 * Sp.od ** 2 * 10 * RHO);
  add('spgasket', 'GASKET', 'OD ' + Sp.od + ' x ID ' + Sp.bore + ' x 3 THK', 'NON ASBESTOS', 2, null);
  const dOd = Math.round(Math.max(zb.idBottom, zb.idTop) - ACC.drain.less);
  add('drain', 'DRAIN PLATE', 'OD ' + dOd + ' x 10 THK', 'IS 2062', 1, Math.PI / 4 * dOd ** 2 * 10 * RHO);
  add('nipple', 'BARREL NIPPLE', '40 NB x BSP(M) x 300 LG.', 'IS 1239', 1, null);
  add('socket', 'SOCKET', '1 1/2" BSP(F)', '--', 2, null);
  add('plug', 'PLUG', '1 1/2" BSP(M)', '--', 1, null);
  const Hk = ACC.hook;
  const nHook = Math.max(2, 2 * dd.flanges.length);
  add('hook', 'PLATE', Hk.w + ' x ' + Hk.h + ' x ' + Hk.t + ' THK', 'IS 2062', nHook, Hk.w * Hk.h * Hk.t * RHO);
  add('hookpad', 'PLATE', Hk.padH + ' x ' + Hk.padW + ' x ' + Hk.padT + ' THK', 'IS 2062', nHook, Hk.padH * Hk.padW * Hk.padT * RHO);
  const cg = canopyGeom(dd);
  add('canopy', 'PLATE', 'Ø' + cg.disc + ' x ' + ACC.canopy.t + ' THK', 'IS 2062', 1, Math.PI / 4 * cg.disc ** 2 * ACC.canopy.t * RHO, 'CUT TO SUIT');
  add('canleg', 'FLAT', '75 x 8 THK x ' + cg.legL + ' LG.', 'IS 2062', ACC.canopy.legs, 75 * 8 * cg.legL * RHO);
  // lightning arrester and earthing
  const nI = Math.ceil((H - ACC.insul.first) / ACC.insul.pitch);
  add('la', 'LIGHTENING ARRESTOR', '--', '--', 1, null);
  add('earth', 'EARTH STRIP', '25 x 3 THK x ' + Math.ceil(H / 1000 + 8) + ' MTR LG.', 'G.I.', 1, null, 'CUT TO SUIT');
  add('insul', 'INSULATOR', 'M6 x 30 LG.', '--', nI, null);
  add('m6a', 'BOLT', 'M6 x 12 LG.', 'IS 1363', nI, null);
  add('m6b', 'BOLT', 'M6 x 15 LG.', 'IS 1363', nI, null);
  add('insch', 'CHANNEL', 'ISMC 100 x 50 x 50 LG.', 'IS 808', nI, KGM.ismc100 * 0.05);
  for (const [k, l] of [['la69', 260], ['la70', 380], ['la71', 220], ['la72', 120]]) add(k, 'FLAT', '50 x 6 THK x ' + l + ' LG.', 'IS 2062', 2, 50 * 6 * l * RHO);
  add('m12', 'BOLT & NUT', 'M12 x 40 LG.', 'IS 1363', 8, null);
  // aviation lamp
  if (opts.aviationLamp) {
    add('lamp', 'AVIATION LAMP (SET)', opts.aviationLamp, '--', 1, null);
    add('lampplate', 'PLATE', '100 x 100 x 6 THK', 'IS 2062', 4, 100 * 100 * 6 * RHO);
    add('m10', 'BOLT', 'M10 x 40 LG.', 'IS 1363', 8, null);
    add('m10n', 'NUT', 'M10', 'IS 1364', 8, null);
    add('m10w', 'WASHER', 'M10', 'IS 2016', 16, null);
    add('cable', 'CABLE', 'ARMOURED COPPER 3C x 1.5 mm2 - ' + Math.ceil(H / 1000 + 12) + ' MTR.', '--', 1, null);
    add('gland', 'CABLE GLAND', 'DOUBLE COMPRESSION 3/4" ET', 'BRASS', 5, null);
    add('jbox', 'JUNCTION BOX', '100 x 100 x 75', 'ABS', 2, null);
    add('jbplate', 'PLATE', '150 x 350 x 3 THK', 'IS 2062', 2, 150 * 350 * 3 * RHO);
  }
  // butt ribs at welded (unflanged) joints: 75 x 6 x 250 at 450 round the shell (A26 1071: 6 for a 862 OD joint)
  const flEl = new Set(dd.flanges.map((f) => f.el.toFixed(3)));
  let nr = 0;
  for (const z of dd.zones) if (z.elBottom > 1e-6 && !flEl.has(z.elBottom.toFixed(3))) nr += Math.ceil(Math.PI * 2 * outerR(dd.zones, z.elBottom) / 450 - 0.05);
  if (nr) add('buttrib', 'FLAT', '75 x 6 THK x 250 LG.', 'IS 2062', nr, 75 * 6 * 250 * RHO, 'BUTT RIBS');
  notes.push('accessories: Veda standard sizes copied from A26 1071 Alt1 (manhole 400 x 500, sampling port 100 NB, lifting hooks 6 nos, LA brackets, aviation lamp kit)');
  notes.push('earth strip H + 8 m, cable H + 12 m, drain plate OD = bottom ID - 30, canopy Ø = 2 x top ID at 32° with the rim ' + cg.rim + ' above the top (A26 1071 proportions): rules to confirm');
  return notes;
}

// ---------------- HELICAL STRAKES (as the Veda 600 x 30 m / 700 x 30 m chimney drawings) ----------------
// Layout from the engine (strakeLayout): rails, projection, thickness, pitch, start EL, pieces between flange joints
// (stopped 150 clear of each flange and of the top). Rail k at EL z: a0 + 120 k + 360 (z - from) / pitch degrees from
// the ladder line, clockwise seen from above. On the elevation (seen from 270°) a rail is drawn where it faces the
// viewer or stands out past the shell outline.
// ---------------- SPIRAL LADDER (staircase) as Veda A27 1008 sheet 2 ----------------
// Layout from the engine (stairLayout): steps every rise, climbing at 60° on the development of the bottom shell OD,
// starting at 270°; cantilever steps (bracket 6 THK, ISA 50 x 6 frame 800 long, 300 / 200 wide, 2 legs, chq. plate
// 790 x 290/190 x 5); 40 NB posts on every second step, 32 NB top and 25 NB mid rails, 150 x 6 toe flat.
function stairDetails(S, dd, report, opts, elev) {
  const L = dd.stair, P = S.pno.bind(S), n = L.n;
  S.group(null);   // elevation additions belong to no detail group
  const sx = (deg, r) => -Math.cos(deg * Math.PI / 180) * r, front = (deg) => Math.cos((deg - 270) * Math.PI / 180);
  // --- on the main elevation: steps that face the viewer (or stand out past the shell), the top rail ---
  if (elev) {
    S.ev = true;
    const { ax, Y, k } = elev, x = (r) => ax + r * k;
    let run = [];
    const flush = () => { if (run.length > 1) S.poly(run, false, LW.thin); run = []; };
    L.steps.forEach((st) => {
      const rs = st.od / 2, x0 = sx(st.a, rs), x1 = sx(st.a, rs + 850), vis = front(st.a) > 0 || Math.abs(x1) > rs;
      if (vis) {
        const xa = front(st.a) > 0 ? x0 : Math.sign(x1) * rs;
        S.line([x(xa), Y(st.z * 1000)], [x(x1), Y(st.z * 1000)], LW.thin);
        run.push([x(sx(st.a, rs + 820)), Y(st.z * 1000 + 1000)]);
      } else flush();
    });
    flush();
    // leader from the step standing furthest out in the lower half, text further out on that side
    let sm = L.steps[0];
    for (const st of L.steps.slice(Math.floor(n / 4), Math.ceil(n / 2))) if (Math.abs(sx(st.a, st.od / 2 + 850)) > Math.abs(sx(sm.a, sm.od / 2 + 850))) sm = st;
    const xo = sx(sm.a, sm.od / 2 + 850), sg = xo < 0 ? -1 : 1, q = [x(xo), Y(sm.z * 1000)];
    S.leader(q, [q[0] + sg * 16, q[1] + 6], ['SPIRAL LADDER', '(SEE DETAILS)'], TXT.label, sg, [P('st7'), P('st8')]);
    S.ev = false;
  }
  // --- STEP PLAN VIEW (1:10) ---
  S.group('stairplan');
  {
    const k = 1 / 10, X = (u) => u * k, V = (v) => v * k;
    const quad = (u0, h0, u1, h1) => [[X(u0), V(-h0)], [X(u1), V(-h1)], [X(u1), V(h1)], [X(u0), V(h0)]];
    S.poly(quad(50, 100, 850, 150), true, LW.med);
    S.poly(quad(56, 94, 844, 144), true, LW.thin, 'hidden');
    S.poly([[X(50), V(-125)], [X(0), V(-125)], [X(0), V(125)], [X(50), V(125)]], false, LW.med);   // bracket
    S.arc([X(-800), 0], 800 * k, -12, 12, LW.thin);                                                // shell
    for (const v of [-55, 55]) S.circle([X(25), V(v)], 0.9, LW.thin);
    S.circle([X(820), 0], 24 * k, LW.thin);
    S.line([X(-20), 0], [X(870), 0], LW.thin, 'center');
    const yb = V(-150) - 5;
    S.dim([X(50), V(-150)], [X(100), V(-150)], 'h', yb, '50', { noExt: true });
    S.dim([X(100), V(-150)], [X(800), V(-150)], 'h', yb, '700', { noExt: true });
    S.dim([X(800), V(-150)], [X(850), V(-150)], 'h', yb, '50', { noExt: true });
    S.dim([X(50), V(-150)], [X(850), V(-150)], 'h', yb - 6, '800');
    S.dim([X(0), V(-150)], [X(50), V(-150)], 'h', yb - 6, '50', { noExt: true });
    S.dim([X(850), V(-150)], [X(850), V(150)], 'v', X(850) + 5, '300');
    S.dim([X(50), V(-100)], [X(50), V(100)], 'v', X(50) + 5, '200', { noExt: true });
    S.dim([X(0), V(-125)], [X(0), V(125)], 'v', X(0) - 4, '250', { noExt: true });
    S.dim([X(25), V(-55)], [X(25), V(55)], 'v', X(25) + 3, '110', { noExt: true });
    S.leader([X(450), V(125)], [X(300), V(150) + 10], ['ISA 50 X 6 THK'], TXT.label, -1, [P('st2')]);
    S.leader([X(0), V(-90)], [X(-10), V(-150) - 4], ['BRACKET - 6 THK', '50 W X 350 LG.'], TXT.label, -1, [P('st1')]);
    S.leader([X(820), V(24)], [X(870), V(150) + 10], ['HAND RAILING'], TXT.label, 1, [P('st10')]);
    S.title([X(425), yb - 15], 'STEP PLAN VIEW', 4.5);
  }
  // --- STEP ELEVATION VIEW and STEP SIDE VIEW (1:10) ---
  S.group('stairelev');
  {
    const k = 1 / 10, X = (u) => u * k, Z = (z) => z * k;
    S.rect(X(50), Z(-56), X(850), Z(0), LW.med);
    S.line([X(55), Z(-5)], [X(845), Z(-5)], LW.thin, 'hidden');
    for (const u of [56, 794]) S.rect(X(u), Z(-255), X(u + 50), Z(-11), LW.med);
    S.rect(X(0), Z(-55), X(6), Z(-5), LW.med);
    S.dim([X(50), Z(0)], [X(850), Z(0)], 'h', Z(0) + 8, '800');
    S.dim([X(55), Z(0)], [X(845), Z(0)], 'h', Z(0) + 4, '790', { noExt: true });
    S.dim([X(850), Z(-255)], [X(850), Z(0)], 'v', X(850) + 5, '250');
    S.dim([X(106), Z(-255)], [X(106), Z(-56)], 'v', X(106) + 4, '200', { noExt: true });
    S.leader([X(81), Z(-150)], [X(160), Z(-290)], ['ISA 50 X 6 THK'], TXT.label, 1, [P('st3')]);
    S.leader([X(300), Z(0)], [X(200), Z(0) + 14], ['CHQ. PLATE 5 THK'], TXT.label, -1, [P('st7')]);
    S.title([X(450), Z(-255) - 12], 'STEP ELEVATION VIEW', 4.5);
    // side view (across the step at the shell end)
    const x0 = X(1000), W = (v) => x0 + (v + 145) * k;
    S.rect(W(-145), Z(-50), W(145), Z(0), LW.med);
    S.rect(W(-145), Z(-255), W(-95), Z(-11), LW.thin);
    for (const v of [-55, 55]) S.line([W(v), Z(-50)], [W(v), Z(0)], LW.thin, 'center');
    S.dim([W(-145), Z(0)], [W(145), Z(0)], 'h', Z(0) + 6, '290');
    S.dim([W(-55), Z(-50)], [W(55), Z(-50)], 'h', Z(-50) - 5, '110', { noExt: true });
    S.dim([W(145), Z(-50)], [W(145), Z(0)], 'v', W(145) + 4, '50', { noExt: true });
    S.leader([W(-55), Z(-25)], [W(-145) - 6, Z(-120)], ['Ø18 HOLES', '2 NOS.'], TXT.label, -1, [P('m16bolt'), P('pnut'), P('pwasher')]);
    S.title([W(0), Z(-255) - 12], 'STEP SIDE VIEW', 4.5);
  }
  // --- CHQ. PLATE VIEW (1:10) ---
  S.group('stairchq');
  {
    const k = 1 / 10, X = (u) => u * k, V = (v) => v * k;
    S.poly([[X(0), V(-145)], [X(790), V(-95)], [X(790), V(95)], [X(0), V(145)]], true, LW.med);
    const c = [X(380), 0], rr = 2.4, poly = [];
    for (let j = 0; j < 16; j++) poly.push([c[0] + rr * Math.cos(j * Math.PI / 8), c[1] + rr * Math.sin(j * Math.PI / 8)]);
    S.circle(c, rr, LW.thin); S.hatch(poly, 45, 0.8); S.hatch(poly, -45, 0.8);
    S.dim([X(0), V(145)], [X(790), V(95)], 'h', V(145) + 5, '790');
    S.dim([X(0), V(-145)], [X(0), V(145)], 'v', X(0) - 5, '290');
    S.dim([X(790), V(-95)], [X(790), V(95)], 'v', X(790) + 5, '190');
    S.leader([X(600), V(105)], [X(700), V(145) + 10], ['CHQ. PLATE 790 x 290/190 x 5 THK'], TXT.label, 1, [P('st7')]);
    S.title([X(395), V(-145) - 10], 'CHQ. PLATE VIEW', 4.5);
  }
  // --- DEVELOPMENT OF SPIRAL LADDER: steps on the development of the bottom OD (0 at the start angle's 270°) ---
  S.group('stairdev');
  {
    const W = Math.PI * L.devD, H = (L.topEl - L.bottom) * 1000, kD = Math.min(55 / W, 170 / H);
    const X = (u) => u * kD, Yd = (z) => (z - L.bottom) * 1000 * kD, going = L.riseAdj / Math.tan(L.slope * Math.PI / 180);
    S.rect(0, 0, X(W), Yd(L.topEl), LW.med);
    for (let i = 1; i < 4; i++) S.line([X(W * i / 4), 0], [X(W * i / 4), Yd(L.topEl)], LW.thin);
    const labels = [L.start, L.start + 90, L.start + 180, L.start + 270, L.start + 360].map((a) => fmt(((a % 360) + 360) % 360) + '°');
    labels.forEach((t, i) => S.text([X(W * i / 4), -4], t, TXT.label, 'C'));
    L.steps.forEach((st) => {
      const u = ((((st.a - L.start) % 360) + 360) % 360) / 360 * W, y = Yd(st.z);
      const u2 = Math.min(W, u + going);
      S.line([X(u), y], [X(u2), y], LW.med);
      S.line([X(u), y], [X(u), y - L.riseAdj * kD], LW.thin);
    });
    // shell zone joints across the development
    for (const z of dd.zones) if (z.elBottom > L.bottom + 1e-6 && z.elBottom < L.topEl - 1e-6) S.line([0, Yd(z.elBottom)], [X(W), Yd(z.elBottom)], LW.thin);
    S.dim([0, 0], [X(W), 0], 'h', -9, fmt(Math.round(W)));
    S.dim([X(W), 0], [X(W), Yd(L.topEl)], 'v', X(W) + 6, fmt(Math.round(H)));
    const s1 = L.steps[Math.min(4, n - 1)], u1 = ((((s1.a - L.start) % 360) + 360) % 360) / 360 * W;
    S.dim([X(u1) + 4, Yd(s1.z) - L.riseAdj * kD], [X(u1) + 4, Yd(s1.z)], 'v', X(u1) + 8, fmt(Math.round(L.riseAdj)) + ' TYP.', { noExt: true });
    S.text([X(W) / 2, -16], n + ' STEPS @ ' + fmt(Math.round(L.riseAdj)) + ' RISE, ' + L.slope + '° ON DEVELOPMENT OF Ø' + fmt(Math.round(L.devD)) + ' (BOTTOM OD)', TXT.label, 'C');
    S.text([X(W) / 2, -21], 'START ' + fmt(L.start) + '°, ' + fmt(Math.round(L.sweep)) + '° TO THE TOP STEP, POSTS ON EVERY 2ND STEP (' + L.posts + ' NOS.)', TXT.label, 'C');
    S.title([X(W) / 2, -29], 'DEVELOPMENT OF SPIRAL LADDER', 4.5);
  }
  S.group(null);
  report.stair = { steps: n, rise: L.riseAdj, dA: L.dA, sweep: L.sweep, posts: L.posts };
}

function strakeAngle(St, zM, k) { return St.a0 + 360 * k / St.starts + 360 * (zM - St.from) * 1000 / St.pitch; }
function strakeDetails(S, dd, report, opts, elev) {
  const St = dd.strakes, P = S.pno.bind(S), aL = (opts.angles && opts.angles.ladder) || 0;
  const pcs = St.pieces, zTop = pcs[pcs.length - 1].z1, zBot = pcs[0].z0;
  S.group(null);   // elevation additions belong to no detail group
  const seen = (d) => Math.cos((d - 270) * Math.PI / 180);     // > 0: faces the viewer at 270°
  // runs of a rail drawn in an elevation: x(d, r) in paper, y(zM) in paper
  const railRuns = (x, y, q, kk, r, rOut, step) => {
    const runs = []; let cur = null;
    for (let z = q.z0; z <= q.z1 + 1e-9; z += step) {
      const zz = Math.min(z, q.z1), d = aL + strakeAngle(St, zz, kk), rr = r(zz), xo = -Math.cos(d * Math.PI / 180) * (rr + St.width);
      const vis = seen(d) > 0 || Math.abs(xo) > rr + 1e-6;
      if (vis) { if (!cur) runs.push(cur = []); cur.push([x(xo), y(zz)]); } else cur = null;
    }
    return runs.filter((r2) => r2.length > 1);
  };
  // --- on the main elevation ---
  if (elev) {
    S.ev = true;
    const { ax, Y, k } = elev, step = St.pitch / 1000 / 36;
    pcs.forEach((q, j) => { for (let kk = 0; kk < St.starts; kk++)
      for (const run of railRuns((xx) => ax + xx * k, (zz) => Y(zz * 1000), q, kk, (zz) => outerR(dd.zones, zz), 0, step)) S.poly(run, false, LW.thin); });
    const zl = (pcs[0].z0 + pcs[0].z1) / 2, rl = outerR(dd.zones, zl) + St.width;
    S.balloon([ax - rl * k, Y(zl * 1000)], [ax - rl * k - 12, Y(zl * 1000) + 8], pcs.map((q, j) => P('strake:' + j)));
    S.ev = false;
  }
  // --- HELICAL STRAKES DATA and SECTION N-N ---
  const zN = (pcs[0].z0 + pcs[0].z1) / 2, rN = outerR(dd.zones, zN);
  S.group('strakesec');
  {
    const notes = ['1) NO. OF RAILS - ' + St.starts + ' ; WOUND EQUALLY SPACED', '2) PROJECTION OF STRAKE - ' + fmt(St.width) + ' mm',
      '3) THICKNESS OF STRAKE - ' + fmt(St.t) + ' mm', '4) PITCH OF STRAKE - ' + fmt(St.pitch) + ' mm',
      '5) STOPPED ' + fmt(St.clear || 150) + ' CLEAR OF FLANGES & TOP',
      '6) RAIL 1 AT ' + fmt(Math.round(((St.a0 % 360) + 360) % 360)) + '° FROM LADDER LINE AT EL +' + fmt(Math.round(St.from * 1000))];
    S.text([0, 0], 'HELICAL STRAKES DATA:-', TXT.label + 0.5, 'L');
    notes.forEach((t, i) => S.text([0, -5.5 * (i + 1)], t, TXT.label, 'L'));
    const kS = 46 / (2 * (rN + St.width)), c = [24, -48 - (rN + St.width) * kS];
    const dir = (d) => [-Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];   // plan: 0° left, 90° up
    const pt = (d, r, s2 = 0) => { const u = dir(d); return [c[0] + (u[0] * r - u[1] * s2) * kS, c[1] + (u[1] * r + u[0] * s2) * kS]; };
    S.circle(c, rN * kS, LW.med);
    S.circle(c, (rN - (dd.zones.find((z) => zN >= z.elBottom && zN <= z.elTop) || dd.zones[0]).t) * kS, LW.thin);
    const angs = [];
    for (let kk = 0; kk < St.starts; kk++) {
      const d = aL + strakeAngle(St, zN, kk), th = Math.max(St.t, 0.7 / kS) / 2; angs.push(d);
      S.poly([pt(d, rN, -th), pt(d, rN + St.width, -th), pt(d, rN + St.width, th), pt(d, rN, th)], true, LW.med);
    }
    S.line([c[0] - (rN + St.width) * kS - 3, c[1]], [c[0] + (rN + St.width) * kS + 3, c[1]], LW.thin, 'center');
    S.line([c[0], c[1] - (rN + St.width) * kS - 3], [c[0], c[1] + (rN + St.width) * kS + 3], LW.thin, 'center');
    const m = (d) => 180 - d;
    for (let kk = 0; kk < St.starts; kk++) {
      const a0 = m(angs[(kk + 1) % St.starts]);
      S.angleMark(c, (rN + St.width) * kS + 2.5, a0, a0 + 360 / St.starts, fmt(360 / St.starts) + '°');
    }
    const q0 = pt(angs[0], rN + St.width / 2);
    S.leader(q0, [c[0] + (rN + St.width) * kS + 8, c[1] + (rN + St.width) * kS * 0.7], ['STRAKE ' + fmt(St.width) + ' x ' + fmt(St.t) + ' THK'], TXT.label, 1, pcs.map((q, j) => P('strake:' + j)));
    S.title([c[0], c[1] - (rN + St.width) * kS - 9], 'SECTION N - N', 4.5);
    S.text([c[0], c[1] - (rN + St.width) * kS - 15], '(AT EL +' + fmt(Math.round(zN * 1000)) + ')', TXT.label, 'C');
  }
  // --- VIEW FOR HELICAL STRAKES ---
  S.group('strakeview');
  {
    const z0 = St.from, z1 = zTop + (St.clear || 150) / 1000, rMax = Math.max(...pcs.map((q) => Math.max(q.od0, q.od1) / 2)) + St.width;
    const kV = Math.min(150 / ((z1 - z0) * 1000), 40 / (2 * rMax)), X = (xx) => xx * kV, Yv = (zz) => (zz - z0) * 1000 * kV;
    // shell outline (zones crossing the straked length) and flange joints
    const N = 60;
    for (const sg of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= N; i++) { const zz = z0 + (z1 - z0) * i / N; pts.push([X(sg * outerR(dd.zones, zz)), Yv(zz)]); }
      S.poly(pts, false, LW.med);
    }
    S.line([X(-outerR(dd.zones, z1)), Yv(z1)], [X(outerR(dd.zones, z1)), Yv(z1)], LW.med);
    S.line([0, Yv(z0) - 4], [0, Yv(z1) + 4], LW.thin, 'center');
    for (const f of dd.flanges || []) if (f.el > z0 && f.el < z1) {
      S.rect(X(-f.od / 2), Yv(f.el) - Math.max(0.5, f.t * kV), X(f.od / 2), Yv(f.el) + Math.max(0.5, f.t * kV), LW.med);
    }
    for (const q of pcs) for (let kk = 0; kk < St.starts; kk++)
      for (const run of railRuns(X, Yv, q, kk, (zz) => outerR(dd.zones, zz), 0, St.pitch / 1000 / 48)) S.poly(run, false, LW.med);
    // dimensions: pieces and clearances on the right, pitch and overall on the left
    const xr = X(rMax) + 5;
    let prev = z0;
    pcs.forEach((q, j) => {
      if (q.z0 - prev > 1e-6) S.dim([xr, Yv(prev)], [xr, Yv(q.z0)], 'v', xr + 2, fmt(Math.round((q.z0 - prev) * 1000)), { noExt: true });
      S.dim([xr, Yv(q.z0)], [xr, Yv(q.z1)], 'v', xr + 2, fmt(Math.round((q.z1 - q.z0) * 1000)), { noExt: true });
      prev = q.z1;
    });
    S.dim([xr, Yv(z0)], [xr, Yv(z1)], 'v', xr + 9, fmt(Math.round((z1 - z0) * 1000)));
    const xl = X(-rMax) - 4, pz = Math.min(z0 + St.pitch / 1000, pcs[0].z1);
    S.dim([xl, Yv(z0)], [xl, Yv(z0 + St.pitch / 1000)], 'v', xl - 3, fmt(St.pitch) + ' PITCH', { noExt: true });
    for (const sg of [-1, 1]) {
      const xs = X(sg * (rMax + 2));
      S.line([xs, Yv(zN)], [xs + sg * 4, Yv(zN)], LW.med);
      S.text([xs + sg * 5, Yv(zN) - 1.2], 'N', TXT.label, sg < 0 ? 'R' : 'L');
    }
    S.text([X(-rMax) - 2, Yv(z0) - 3], 'EL +' + fmt(Math.round(z0 * 1000)), TXT.label, 'R');
    const lz = (pcs[0].z0 + pcs[0].z1) / 2;
    S.leader([X(outerR(dd.zones, lz) + St.width / 2), Yv(lz)], [xr + 16, Yv(lz) + 12], ['HELICAL', 'STRAKES'], TXT.label, 1, pcs.map((q, j) => P('strake:' + j)));
    S.title([0, Yv(z0) - 10], 'VIEW FOR HELICAL STRAKES', 4.5);
  }
  // --- DEVELOPMENT OF HELICAL STRAKES (on the shell OD; 0 = ladder line, running clockwise seen from above) ---
  S.group('strakedev');
  {
    const Wmax = Math.max(...pcs.map((q) => Math.PI * (q.od0 + q.od1) / 2)), Htot = pcs.reduce((s2, q) => s2 + (q.z1 - q.z0) * 1000, 0);
    const kD = Math.min(60 / Wmax, 150 / Htot);
    let yb = 0;
    pcs.forEach((q, j) => {
      const W = Math.PI * (q.od0 + q.od1) / 2, h = (q.z1 - q.z0) * 1000, w = W * kD, hh = h * kD;
      S.rect(0, yb, w, yb + hh, LW.med);
      for (let i = 1; i < St.starts; i++) S.line([w * i / St.starts, yb], [w * i / St.starts, yb + hh], LW.thin, 'center');
      for (let kk = 0; kk < St.starts; kk++) {
        // the rail is a straight line on the development: across W for every pitch of height
        let z = q.z0;
        while (z < q.z1 - 1e-9) {
          const a = ((strakeAngle(St, z, kk) % 360) + 360) % 360, u = a / 360 * W;
          const toEdge = (W - u) / W * St.pitch / 1000, z2 = Math.min(q.z1, z + toEdge);
          const u2 = u + (z2 - z) * 1000 / St.pitch * W;
          S.line([u * kD, yb + (z - q.z0) * 1000 * kD], [Math.min(u2, W) * kD, yb + (z2 - q.z0) * 1000 * kD], LW.med);
          z = z2 + 1e-9;
        }
      }
      S.dim([w, yb], [w, yb + hh], 'v', w + 5, fmt(Math.round(h)), { noExt: true });
      if (j === 0) {
        for (let i = 0; i < St.starts; i++) S.dim([w * i / St.starts, yb], [w * (i + 1) / St.starts, yb], 'h', yb - 4, fmt(Math.round(W / St.starts)), { noExt: true });
        S.dim([0, yb], [w, yb], 'h', yb - 9, fmt(Math.round(W)));
      }
      S.balloon([w * 0.5, yb + hh * 0.5], [w + 14, yb + hh * 0.5], [P('strake:' + j)]);
      yb += hh + 6;
    });
    S.text([0, -16], '0° = LADDER LINE, DEVELOPED ON SHELL OD', TXT.label, 'L');
    S.title([Math.max(...pcs.map((q) => Math.PI * (q.od0 + q.od1) / 2)) * kD / 2, -23], 'DEVELOPMENT OF HELICAL STRAKES', 4.5);
  }
  S.group(null);
  report.strakes = { pieces: pcs.length, pitch: St.pitch, width: St.width, t: St.t };
}

function stage5(S, dd, report, opts, elev) {
  report.stage5 = [];
  const P = S.pno.bind(S), M = ACC.manhole, Sp = ACC.sampling, Hk = ACC.hook;
  const cg = canopyGeom(dd), b = dd.base, zb = dd.zones.slice().sort((p, q) => p.elBottom - q.elBottom)[0];

  // --- on the elevation: canopy, manhole, drain, lifting hooks, flange gussets, sampling port, LA, insulators,
  //     aviation lamp, junction boxes (positions as on A26 1071 Alt1) ---
  if (elev) {
    S.ev = true;
    const { ax, Y, k } = elev, Ht = dd.totalHeight * 1000, x = (r) => ax + r * k;
    const tg = Math.tan(ACC.canopy.angle * Math.PI / 180), topPl = b.gussetH + b.topT;   // top of the top plate above EL 0
    const sx = (deg, r) => -Math.cos(deg * Math.PI / 180) * r;                          // plan angle -> elevation x (view from 270°)
    const yr = Y(Ht + cg.rim), ya = Y(Ht + cg.apex);
    S.poly([[x(-cg.D / 2), yr], [ax, ya], [x(cg.D / 2), yr]], true, LW.med);
    for (const sg of [-1, 1]) S.line([x(sg * cg.rs), Y(Ht - ACC.canopy.legDown)], [x(sg * cg.rs), Y(Ht + cg.rim + (cg.D / 2 - cg.rs) * tg)], LW.thin);
    S.balloon([x(cg.D / 4), (yr + ya) / 2], [x(cg.D / 2) + 6, ya], [P('canopy'), P('canleg')]);
    // manhole (front, 270°): centre 410 above the top plate (A26 1071: 1180 from FFL), section M-M through it
    const yc = topPl + M.centre;
    S.rect(x(-M.fw / 2), Y(yc - M.fh / 2), x(M.fw / 2), Y(yc + M.fh / 2), LW.thin);
    S.rect(x(-M.w / 2), Y(yc - M.h / 2), x(M.w / 2), Y(yc + M.h / 2), LW.thin, 'hidden');
    const rB = outerR(dd.zones, yc / 1000);
    S.annot(() => {                                                   // section mark M-M: an annotation
      for (const sg of [-1, 1]) {
        const xm = x(sg * (rB + 120));
        S.line([xm, Y(yc)], [xm, Y(yc) - 5], LW.thin); S.arrow([xm, Y(yc) - 5], [0, -1], 1.6);
        S.text([xm + sg * 1.5, Y(yc) + 1], 'M', 2.5, sg > 0 ? 'L' : 'R');
      }
      S.line([x(-rB - 120), Y(yc)], [x(rB + 120), Y(yc)], LW.thin, 'center');
    });
    S.balloon([x(M.fw / 2), Y(yc)], [x(rB) + 9, Y(yc) + 10], [P('mhcover')]);
    // drain nozzle at 180° just above the top plate (A26 1071: 137 above it)
    const yd = topPl + ACC.drain.above, rD = outerR(dd.zones, yd / 1000);
    S.rect(x(sx(180, rD)), Y(yd) - 0.6, x(sx(180, rD) + 300), Y(yd) + 0.6, LW.med);
    S.balloon([x(sx(180, rD) + 300), Y(yd)], [x(rD + 300) + 8, Y(yd) + 6], [P('nipple')]);
    // lifting hooks 450 above and below each flanged joint, at 90° / 270° (seen edge-on at the front)
    let firstHook = true;
    for (const f of dd.flanges) for (const sg of [-1, 1]) {
      const yh = f.el * 1000 + sg * ACC.hook.fromJoint;
      if (yh <= topPl || yh >= Ht) continue;
      S.rect(x(-ACC.hook.t / 2) - 0.4, Y(yh) - ACC.hook.h * k / 2, x(ACC.hook.t / 2) + 0.4, Y(yh) + ACC.hook.h * k / 2, LW.med);
      if (firstHook) { S.balloon([x(ACC.hook.t / 2) + 0.4, Y(yh)], [x(outerR(dd.zones, yh / 1000)) + 9, Y(yh) + 4], [P('hook'), P('hookpad')]); firstHook = false; }
    }
    // flange gussets seen on the front half of each joint (one per bolt space, 150 high above and below the rings)
    for (const f of dd.flanges) {
      const y0 = f.el * 1000;
      for (const side of [-1, 1]) {
        const rs = outerRAt(dd.zones, f.el, side), yEdge = y0 + side * (STD.flangeGap / 2 + f.t);
        for (let i = 0; i < f.n; i++) {
          const a = (i + 0.5) * 360 / f.n;
          if (Math.sin(a * Math.PI / 180) > -0.05) continue;                // only the near half (around 270°)
          const xs = sx(a, rs), xo = sx(a, f.od / 2 - 3);
          S.poly([[x(xs), Y(yEdge + side * 150)], [x(xs), Y(yEdge)], [x(xo), Y(yEdge)]], false, LW.thin);
        }
      }
    }
    if (dd.flanges.length) {
      const f = dd.flanges[0], rs = outerRAt(dd.zones, f.el, 1);
      S.balloon([x(rs), Y(f.el * 1000 + STD.flangeGap / 2 + f.t + 75)], [x(f.od / 2) + 8, Y(f.el * 1000) + 12], [P('fg:' + Math.round(f.od / 2 - rs - 3))]);
    }
    // sampling port: 750 above the top platform deck (A26 1071), else 750 below the top
    const plats = (dd.platforms || []).slice().sort((p, q) => q.el - p.el);
    const ysp = plats.length ? plats[0].el * 1000 + ACC.sampling.aboveDeck : Ht - ACC.sampling.aboveDeck;
    if (ysp < Ht) {
      const rS = outerR(dd.zones, ysp / 1000), xsp = x(sx(opts.angles.samplingPort, rS));
      S.circle([xsp, Y(ysp)], Sp.od / 2 * k, LW.thin); S.circle([xsp, Y(ysp)], Sp.bore / 2 * k, LW.thin);
      S.text([xsp + Sp.od / 2 * k + 1, Y(ysp) - 3.5], "'D'", 2.5, 'L');
      S.balloon([xsp + Sp.od / 2 * k, Y(ysp)], [x(rS) + 10, Y(ysp) + 5], [P('sppipe'), P('spflange')]);
    }
    // lightning arrester strip (on its angle) with insulators at 600 then 1500 from the top plate; rod above the top
    const xla = (v) => x(sx(opts.angles.lightningArrester, outerR(dd.zones, Math.min(v, Ht) / 1000) + 40));
    S.poly([[xla(topPl), Y(topPl)], [xla(Ht), Y(Ht)], [xla(Ht), Y(Ht + cg.apex + 300)]], false, LW.thin, 'hidden');
    for (let v = topPl + ACC.insul.first; v < Ht; v += ACC.insul.pitch) S.rect(xla(v) - 0.8, Y(v) - 0.8, xla(v) + 0.8, Y(v) + 0.8, LW.thin);
    S.balloon([xla(Ht), Y(Ht + cg.apex + 300)], [xla(Ht) + 8, Y(Ht + cg.apex + 300) + 4], [P('la'), P('earth')]);
    const vI = topPl + ACC.insul.first + ACC.insul.pitch;
    if (vI < Ht) S.balloon([xla(vI) + 0.8, Y(vI)], [xla(vI) + 8, Y(vI) - 5], [P('insul')]);
    // aviation lamp on its bracket at the top (view from Z), junction boxes JB-1 near the base and JB-2 at the top platform
    if (opts.aviationLamp) {
      const rT = outerR(dd.zones, dd.totalHeight), xl = x(rT + 150);
      S.line([x(rT), Y(Ht - 300)], [xl, Y(Ht - 300)], LW.thin); S.line([xl, Y(Ht - 300)], [xl, Y(Ht + 100)], LW.thin);
      S.circle([xl, Y(Ht + 100) + 1.2], 1.2, LW.thin);
      S.text([xl + 2.2, Y(Ht + 100) + 2.5], 'Z', 2.5, 'L');
      S.balloon([xl, Y(Ht + 100) + 2.4], [xl + 7, Y(Ht + 100) + 9], [P('lamp')]);
      const jbs = [['JB-1', topPl + ACC.jb.jb1], ['JB-2', plats.length ? plats[0].el * 1000 + ACC.jb.jb2 : Ht - 500]];
      for (const [name, v] of jbs) {
        if (v >= Ht) continue;
        const rj = outerR(dd.zones, v / 1000), xj = x(sx(opts.angles.ladder + 30, rj));
        S.rect(xj - 1.5, Y(v) - 1.5, xj + 1.5, Y(v) + 1.5, LW.thin, 'hidden');
        S.text([xj + 2.5, Y(v) - 1], name + ' @ EL ' + fmt(Math.round(v)), 2.2, 'L');
      }
    }
    report.stage5.push('on the elevation: canopy, manhole (M-M), drain, lifting hooks, flange gussets, sampling port, lightning arrester and insulators, aviation lamp, junction boxes');
    S.ev = false;
  }

  // --- DETAILS OF MANHOLE (1:10): front and section ---
  S.group('manhole');
  {
    const k = 1 / 10, c = [0, 0], X = (v) => c[0] + v * k, Yv = (v) => c[1] + v * k;
    // in SOLIDWORKS: the manhole sub-assembly seen from the front (as on the elevation), centred where it is drawn
    S.mreg = 'mh';
    S.modelView({ name: 'mh', file: 'Manhole.SLDASM', orient: 'elev', p: c, box: [0.5, 0.5], n: 10 });
    S.rect(X(-M.fw / 2), Yv(-M.fh / 2), X(M.fw / 2), Yv(M.fh / 2), LW.med);
    S.rect(X(-M.w / 2), Yv(-M.h / 2), X(M.w / 2), Yv(M.h / 2), LW.thin, 'hidden');
    for (const hx of [-M.px, 0, M.px]) for (const hy of [-M.py, 0, M.py]) if (hx || hy) S.circle([X(hx), Yv(hy)], M.hole / 2 * k, LW.thin);
    S.annot(() => { S.line([X(0), Yv(-M.fh / 2) - 3], [X(0), Yv(M.fh / 2) + 3], LW.thin, 'center'); S.line([X(-M.fw / 2) - 3, Yv(0)], [X(M.fw / 2) + 3, Yv(0)], LW.thin, 'center'); });
    S.dim([X(-M.fw / 2), Yv(M.fh / 2)], [X(M.fw / 2), Yv(M.fh / 2)], 'h', Yv(M.fh / 2) + 11, fmt(M.fw));
    S.dim([X(-M.w / 2), Yv(M.h / 2)], [X(M.w / 2), Yv(M.h / 2)], 'h', Yv(M.fh / 2) + 5, M.w + ' I/S');
    S.dim([X(-M.fw / 2), Yv(-M.fh / 2)], [X(-M.fw / 2), Yv(M.fh / 2)], 'v', X(-M.fw / 2) - 11, fmt(M.fh));
    S.dim([X(-M.w / 2), Yv(-M.h / 2)], [X(-M.w / 2), Yv(M.h / 2)], 'v', X(-M.fw / 2) - 5, M.h + ' I/S');
    S.dim([X(-M.px), Yv(-M.fh / 2)], [X(M.px), Yv(-M.fh / 2)], 'h', Yv(-M.fh / 2) - 5, M.px + ' X 2 = ' + 2 * M.px);
    S.dim([X(M.fw / 2), Yv(-M.py)], [X(M.fw / 2), Yv(M.py)], 'v', X(M.fw / 2) + 5, M.py + ' X 2 = ' + 2 * M.py);
    S.leader([X(M.px), Yv(-M.py)], [X(M.fw / 2) + 4, Yv(-M.fh / 2) - 9], ['8 NOS Ø' + M.hole + ' HOLES'], TXT.label, 1, [P('m16bolt'), P('pnut'), P('pwasher')]);
    S.balloon([X(-M.fw / 2 + 40), Yv(M.fh / 2 - 40)], [X(-M.fw / 2) - 4, Yv(M.fh / 2) + 8], [P('mhcover')]);
    S.mreg = null;
    // section beside it: shell, frame plates projecting 150, door 12 THK
    const sx = X(M.fw / 2) + 34;
    S.line([sx, Yv(-M.fh / 2) - 4], [sx, Yv(-M.h / 2)], LW.med); S.line([sx, Yv(M.h / 2)], [sx, Yv(M.fh / 2) + 4], LW.med);
    for (const sg of [-1, 1]) S.rect(sx - M.depth * k, Yv(sg * M.h / 2), sx, Yv(sg * (M.h / 2 + M.t)), LW.med);
    S.rect(sx - M.depth * k - M.t * k, Yv(-M.fh / 2), sx - M.depth * k, Yv(M.fh / 2), LW.med);
    S.dim([sx - M.depth * k, Yv(M.fh / 2)], [sx, Yv(M.fh / 2)], 'h', Yv(M.fh / 2) + 5, fmt(M.depth));
    S.leader([sx - M.depth * k - M.t * k / 2, Yv(-M.fh / 2 + 60)], [sx + 4, Yv(-M.fh / 2) + 2], ['12 THK DOOR'], TXT.label, 1);
    S.leader([sx - M.depth * k / 2, Yv(M.h / 2 + M.t / 2)], [sx + 4, Yv(M.h / 2) + 10], ['150 x 400 / 662 x 12'], TXT.label, 1, [P('mhside1'), P('mhside2')]);
    S.text([sx + 2, Yv(0) + 1], 'CHIMNEY SHELL', TXT.label, 'L');
    S.title([X(0) + 15, Yv(-M.fh / 2) - 19], 'DETAILS OF MANHOLE & DOOR', 4.5);
    S.text([X(0) + 15, Yv(-M.fh / 2) - 25], 'HINGE / LOCKING FLATS ISF 75 x 12 (CUT TO SUIT)', TXT.label, 'C');
    S.balloon(null, [X(0) + 52, Yv(-M.fh / 2) - 24], [P('mhflat')]);
  }

  // --- DETAIL OF HANDLE (1:10) ---
  S.group('handle');
  {
    const k = 1 / 10, A = ACC.handle, x0 = 0, y0 = 0, r = A.R * k;
    S.poly([[x0 + A.leg * k, y0], [x0 + r, y0]], false, LW.med);
    S.arc([x0 + r, y0 + r], r, 180, 270, LW.med);
    S.line([x0, y0 + r], [x0, y0 + A.c * k - r], LW.med);
    S.arc([x0 + r, y0 + A.c * k - r], r, 90, 180, LW.med);
    S.line([x0 + r, y0 + A.c * k], [x0 + A.leg * k, y0 + A.c * k], LW.med);
    S.dim([x0, y0], [x0, y0 + A.c * k], 'v', x0 - 6, fmt(A.c));
    S.dim([x0, y0], [x0 + A.leg * k, y0], 'h', y0 - 5, fmt(A.leg));
    S.leader([x0, y0 + A.c * k / 2], [x0 + 6, y0 + A.c * k / 2 + 10], ['PIPE 20 NB', A.L + ' LG.'], TXT.label, 1, [P('handle')]);
    S.leader([x0 + r * 0.3, y0 + r * 0.3], [x0 + 6, y0 + 12], ['R' + A.R + ' (TYP)'], TXT.label, 1);
    S.title([x0 + 10, y0 - 13], 'DETAIL OF HANDLE', 4.5);
  }

  // --- DETAILS OF SAMPLING PORT / VIEW FROM 'D' (1:5) ---
  S.group('sampling');
  {
    const k = 1 / 5, c = [0, 0];
    S.circle(c, Sp.od / 2 * k, LW.med); S.circle(c, Sp.bore / 2 * k, LW.med); S.circle(c, Sp.pcd / 2 * k, LW.thin, 'center');
    for (let i = 0; i < Sp.n; i++) { const a = Math.PI / 4 + i * Math.PI / 2; S.circle([c[0] + Sp.pcd / 2 * k * Math.cos(a), c[1] + Sp.pcd / 2 * k * Math.sin(a)], Sp.hole / 2 * k, LW.thin); }
    S.line([c[0] - 26, c[1]], [c[0] + 26, c[1]], LW.thin, 'center'); S.line([c[0], c[1] - 26], [c[0], c[1] + 26], LW.thin, 'center');
    S.dim([c[0] - Sp.od / 2 * k, c[1]], [c[0] + Sp.od / 2 * k, c[1]], 'h', c[1] - Sp.od / 2 * k - 10, 'Ø' + Sp.od);
    S.dim([c[0] - Sp.pcd / 2 * k, c[1]], [c[0] + Sp.pcd / 2 * k, c[1]], 'h', c[1] - Sp.od / 2 * k - 4, Sp.pcd + ' P.C.D.');
    const hp = [c[0] - Sp.pcd / 2 * k * 0.707, c[1] + Sp.pcd / 2 * k * 0.707];
    S.leader(hp, [c[0] - 14, c[1] + 30], [Sp.n + ' NOS. Ø' + Sp.hole + ' HOLES', 'FOR M16 x 50 LG. BOLTS'], TXT.label, -1, [P('m16bolt')]);
    // side: blind, gasket, flange, pipe through the shell
    const x0 = c[0] + 40, yc = c[1], ro = Sp.od / 2 * k, rp = Sp.pipeOd / 2 * k;
    S.rect(x0, yc - ro, x0 + Sp.t * k, yc + ro, LW.med);
    S.rect(x0 + Sp.t * k, yc - ro, x0 + (Sp.t + Sp.gasket) * k, yc + ro, LW.thin);
    S.rect(x0 + (Sp.t + Sp.gasket) * k, yc - ro, x0 + (2 * Sp.t + Sp.gasket) * k, yc + ro, LW.med);
    const xp0 = x0 + (2 * Sp.t + Sp.gasket) * k, xp1 = xp0 + Sp.pipeL * k;
    S.rect(xp0, yc - rp, xp1, yc + rp, LW.med);
    const xs = xp0 + Sp.proj * k;
    S.line([xs, yc - ro - 4], [xs, yc - rp], LW.med); S.line([xs, yc + rp], [xs, yc + ro + 4], LW.med);
    S.line([x0 - 3, yc], [xp1 + 3, yc], LW.thin, 'center');
    S.dim([xp0, yc - ro], [xs, yc - ro], 'h', yc - ro - 6, fmt(Sp.proj));
    S.dim([xp0, yc - ro], [xp1, yc - ro], 'h', yc - ro - 12, fmt(Sp.pipeL));
    S.text([xs + 1, yc + ro + 2], 'CHIMNEY', TXT.label, 'L');
    S.leader([x0 + Sp.t * k / 2, yc + ro - 2], [x0 + 6, yc + ro + 8], ['BLIND Ø216 x 10'], TXT.label, 1, [P('spblind'), P('spgasket')]);
    S.leader([(xp0 + xs) / 2 + 10, yc + rp], [(xp0 + xs) / 2 + 14, yc + ro + 17], ['100 NB (H) PIPE'], TXT.label, 1, [P('sppipe'), P('spflange')]);
    S.title([c[0] + 40, c[1] - Sp.od / 2 * k - 20], "VIEW FROM 'D' - DETAILS OF SAMPLING PORT", 4.5);
    report.stage5.push('manhole, door, handle, sampling port (Veda standard)');
  }

  // --- SECTION M-M: manhole and drain nozzle location (plan at the base) ---
  S.group('sectionMM');
  {
    const k = 1 / 25, c = [0, 0], dir = (d) => [-Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
    const L = baseLayout(dd), rs = L.rsH;
    S.circle(c, b.topOd / 2 * k, LW.med); S.circle(c, rs * k, LW.thick); S.circle(c, (rs - zb.t) * k, LW.thin, 'hidden');
    for (let i = 0; i < b.gussetN; i++) {
      const u = dir(i * 360 / b.gussetN);
      S.line([c[0] + u[0] * rs * k, c[1] + u[1] * rs * k], [c[0] + u[0] * b.topOd / 2 * k, c[1] + u[1] * b.topOd / 2 * k], LW.med);
    }
    const e = b.topOd / 2 * k + 6;
    for (const d of [0, 90]) { const u = dir(d); S.line([c[0] - u[0] * e, c[1] - u[1] * e], [c[0] + u[0] * e, c[1] + u[1] * e], LW.thin, 'center'); }
    for (const d of [0, 90, 180, 270]) { const u = dir(d); S.text([c[0] + u[0] * (e + 4), c[1] + u[1] * (e + 4) - 1.2], d + '°', TXT.label, 'C'); }
    const um = dir(opts.angles.manhole), vm = [-um[1], um[0]], w = M.w / 2 * k;
    const p0 = [c[0] + um[0] * rs * k, c[1] + um[1] * rs * k];
    S.poly([[p0[0] + vm[0] * w, p0[1] + vm[1] * w], [p0[0] + vm[0] * w + um[0] * M.depth * k, p0[1] + vm[1] * w + um[1] * M.depth * k],
      [p0[0] - vm[0] * w + um[0] * M.depth * k, p0[1] - vm[1] * w + um[1] * M.depth * k], [p0[0] - vm[0] * w, p0[1] - vm[1] * w]], false, LW.med);
    S.leader([p0[0] + um[0] * M.depth * k, p0[1] + um[1] * M.depth * k], [p0[0] - 30, p0[1] - 10], ['MANHOLE'], TXT.label, -1);
    const ud = dir(180), q0 = [c[0] + ud[0] * rs * k, c[1] + ud[1] * rs * k], q1 = [q0[0] + ud[0] * 300 * k, q0[1] + ud[1] * 300 * k];
    S.rect(Math.min(q0[0], q1[0]), q0[1] - 1, Math.max(q0[0], q1[0]), q0[1] + 1, LW.med);
    S.rect(q1[0], q1[1] - 1.6, q1[0] + ud[0] * 2.5, q1[1] + 1.6, LW.med);
    S.leader([(q0[0] + q1[0]) / 2, q0[1] + 1], [q1[0] + 4, q0[1] + 16], ['DRAIN NOZZLE'], TXT.label, 1, [P('nipple'), P('socket'), P('plug')]);
    S.leader([c[0] + (rs - zb.t) * k * 0.5, c[1] - (rs - zb.t) * k * 0.5], [c[0] + 10, c[1] - b.topOd / 2 * k - 8], ['DRAIN PLATE 10 THK (INSIDE)'], TXT.label, 1, [P('drain')]);
    S.title([c[0], c[1] - b.topOd / 2 * k - 20], 'SECTION M - M', 4.5);
    S.title([c[0], c[1] - b.topOd / 2 * k - 27], 'FOR MANHOLE & DRAIN NOZZLE LOCATION', 4);
  }

  // --- LIFTING HOOK DETAIL (1:5) ---
  S.group('hook');
  {
    const k = 1 / 5, x0 = 0, y0 = 0, w = Hk.w * k, h = Hk.h * k, R = Hk.R * k;
    S.rect(x0 - Hk.padT * k, y0 - (Hk.padH - Hk.h) / 2 * k, x0, y0 + h + (Hk.padH - Hk.h) / 2 * k, LW.med);   // pad on the shell
    const hy = y0 + h - 100 * k, hx = x0 + w - R;
    S.poly([[x0, y0], [hx, hy - R], [hx, hy - R]], false, LW.med);
    S.line([x0, y0 + h], [hx, y0 + h], LW.med);
    S.arc([hx, hy], R, -90, 90, LW.med);
    S.line([hx, hy + R], [hx, y0 + h], LW.med);
    S.circle([hx, hy], Hk.hole / 2 * k, LW.thin);
    S.line([hx - 14, hy], [hx + R + 3, hy], LW.thin, 'center');
    S.dim([x0 - Hk.padT * k, y0 + h + 12], [hx + R, y0 + h + 12], 'h', y0 + h + 22, fmt(Hk.w + Hk.padT));
    S.dim([x0, y0 + h], [hx + R, y0 + h], 'h', y0 + h + 15, fmt(Hk.w));
    S.dim([x0 - Hk.padT * k, y0 - (Hk.padH - Hk.h) / 2 * k], [x0 - Hk.padT * k, y0 + h + (Hk.padH - Hk.h) / 2 * k], 'v', x0 - Hk.padT * k - 12, fmt(Hk.padH));
    S.dim([x0, y0], [x0, y0 + h], 'v', x0 - Hk.padT * k - 6, fmt(Hk.h));
    S.dim([hx + R, hy], [hx + R, y0 + h], 'v', hx + R + 6, '100');
    S.leader([hx + R * 0.7, hy + R * 0.7], [hx + R + 4, hy + R + 12], ['R' + Hk.R], TXT.label, 1);
    S.leader([hx + Hk.hole / 2 * k * 0.7, hy - Hk.hole / 2 * k * 0.7], [hx + R + 4, hy - R - 6], ['Ø' + Hk.hole], TXT.label, 1);
    S.leader([x0 + w * 0.45, y0 + h * 0.4], [x0 + w * 0.6, y0 - 8], [Hk.t + ' THK'], TXT.label, 1, [P('hook')]);
    S.leader([x0 - Hk.padT * k / 2, y0 - 10], [x0 - 14, y0 - 16], ['PAD ' + Hk.padW + ' x ' + Hk.padT + ' THK'], TXT.label, -1, [P('hookpad')]);
    S.title([x0 + w / 2, y0 - 26], 'LIFTING HOOK DETAIL', 4.5);
    S.text([x0 + w / 2, y0 - 32], 'QTY :- ' + Math.max(2, 2 * dd.flanges.length) + ' Nos. (450 ABOVE & BELOW EACH FLANGE JOINT)', 3.2, 'C');
  }

  // --- DETAILS-F (canopy) and CANOPY - DEVELOPMENT OF PLATE ---
  S.group('canopy');
  {
    const k = 1 / 20, x = (r) => r * k, tg = Math.tan(ACC.canopy.angle * Math.PI / 180);
    const yr = cg.rim * k, ya = cg.apex * k;
    // in SOLIDWORKS: the canopy sub-assembly seen as on the elevation, the top of the shell on the drawn line
    S.mreg = 'cn';
    S.modelView({ name: 'cn', file: 'Canopy.SLDASM', orient: 'elev', p: [0, 0], el: dd.totalHeight * 1000, n: 20 });
    S.poly([[x(-cg.D / 2), yr], [0, ya], [x(cg.D / 2), yr]], false, LW.med);
    S.line([x(-cg.D / 2), yr], [x(cg.D / 2), yr], LW.thin, 'hidden');
    for (const sg of [-1, 1]) {
      S.line([x(sg * cg.rs), -ACC.canopy.legDown * k - 15], [x(sg * cg.rs), 0], LW.med);
      S.line([x(sg * (cg.rs - 6)), -ACC.canopy.legDown * k - 15], [x(sg * (cg.rs - 6)), 0], LW.thin, 'hidden');
      S.rect(x(sg * cg.rs), -ACC.canopy.legDown * k, x(sg * (cg.rs + 8)), yr + (cg.D / 2 - cg.rs) * tg * k, LW.thin);
    }
    S.annot(() => S.line([0, -ACC.canopy.legDown * k - 18], [0, ya + 4], LW.thin, 'center'));
    S.annot(() => S.line([x(-cg.rs), 0], [x(cg.rs), 0], LW.med));   // top of the shell (not part of the canopy)
    S.dim([x(-cg.D / 2), yr], [x(cg.D / 2), yr], 'h', yr - 6, fmt(cg.D));
    S.dim([x(cg.D / 2), 0], [x(cg.D / 2), yr], 'v', x(cg.D / 2) + 6, fmt(cg.rim));
    S.dim([x(cg.D / 2), -ACC.canopy.legDown * k], [x(cg.D / 2), 0], 'v', x(cg.D / 2) + 6, fmt(ACC.canopy.legDown), { low: true });
    S.dim([x(-cg.rs), 0], [x(cg.rs), 0], 'h', -5, fmt(cg.id) + ' ID', { noExt: true });
    S.angleMark([x(cg.D / 2), yr], 14, 180 - ACC.canopy.angle, 180, ACC.canopy.angle + '°');
    S.mreg = null;
    S.leader([x(-cg.D / 4), (yr + ya) / 2], [x(-cg.D / 2) - 4, ya], ['SLANT ' + cg.slant, ACC.canopy.t + ' THK'], TXT.label, -1, [P('canopy')]);
    S.leader([x(cg.rs + 4), yr * 0.5], [x(cg.D / 2) + 14, yr + 10], [ACC.canopy.legs + ' NOS. FLAT 75 x 8', cg.legL + ' LG.'], TXT.label, 1, [P('canleg')]);
    S.title([0, -ACC.canopy.legDown * k - 26], "DETAILS-F (CANOPY)", 4.5);
    // development: disc of radius = slant with the sector cut out
    const kd = 1 / 25, cx = x(cg.D / 2) + 85, cy = -10, Rd = cg.slant * kd, a0 = 90 - cg.cut / 2, a1 = 90 + cg.cut / 2;
    S.arc([cx, cy], Rd, a1, a0 + 360, LW.med);
    for (const a of [a0, a1]) S.line([cx, cy], [cx + Rd * Math.cos(a * Math.PI / 180), cy + Rd * Math.sin(a * Math.PI / 180)], LW.med);
    S.angleMark([cx, cy], Rd * 0.55, a0, a1, fmt(cg.cut, 1) + '°');
    S.dim([cx - Rd, cy], [cx + Rd, cy], 'h', cy - Rd - 6, fmt(cg.disc));
    S.text([cx + Rd * 0.35, cy - Rd * 0.25], 'R' + cg.slant, TXT.label, 'C');
    S.title([cx, cy - Rd - 16], 'CANOPY - DEVELOPMENT OF PLATE', 4.5);
    report.stage5.push('canopy Ø' + Math.round(cg.D) + ' at 32°, development Ø' + cg.disc + ' less ' + fmt(cg.cut, 1) + '°');
  }

  // --- ARRGT. FOR LIGHTENING ARRESTOR (plan of the bracket, 1:5) + INSULATORS TYP. ARRANGEMENT ---
  S.group('la');
  {
    const k = 1 / 5, y0 = 0;
    S.arc([-60, y0 - 20], 60, 0, 40, LW.med);                                  // shell (part)
    S.poly([[0, y0], [0, y0 + 50 * k], [150 * k, y0 + 50 * k]], false, LW.med);   // SR 69 bent flat
    S.rect(0, y0 + 50 * k, 400 * k, y0 + 50 * k + 1.2, LW.med);                  // SR 70 flat 380
    S.rect(230 * k, y0 + 35 * k, 450 * k, y0 + 35 * k + 1.2, LW.med);            // SR 71 flat 220
    S.arc([310 * k, y0 + 35 * k], 8.5 * k * 2, 180, 360, LW.thin);              // clamp round the rod
    for (const hx of [60, 105, 270, 350]) S.line([hx * k, y0 + 30 * k], [hx * k, y0 + 58 * k], LW.thin, 'center');
    S.dim([0, y0 + 60 * k], [150 * k, y0 + 60 * k], 'h', y0 + 60 * k + 4, '150');
    S.dim([0, y0], [400 * k, y0], 'h', y0 - 6, '400');
    S.dim([230 * k, y0], [450 * k, y0], 'h', y0 - 12, '220');
    S.leader([60 * k, y0 + 51 * k], [96, y0 + 30], ['Ø14 x 2 HOLES, M12 x 40 LG.'], TXT.label, 1, [P('m12')]);
    S.leader([380 * k, y0 + 51 * k], [96, y0 + 18], ['FLATS 50 x 6 THK'], TXT.label, 1, [P('la69'), P('la70'), P('la71'), P('la72')]);
    S.leader([310 * k, y0 + 33 * k - 3.4], [96, y0 + 6], ['LIGHTENING ARRESTOR'], TXT.label, 1, [P('la')]);
    S.title([40, y0 - 22], 'PLAN - ARRGT. FOR LIGHTENING ARRESTOR', 4.5);
    S.text([40, y0 - 28], 'BRACKETS AT ' + opts.angles.lightningArrester + '°, ONE AT THE TOP AND ONE BELOW', TXT.label, 'C');
  }
  S.group('insulators');
  {
    const x0 = 0, y0 = 0, s = 0.04;                                            // not to scale
    S.rect(x0 - 30, y0, x0 + 30, y0 + 6, LW.med);                              // top plate
    S.line([x0 + 8, y0 + 6], [x0 + 8, y0 + 90], LW.med);                       // shell
    S.line([x0 - 2, y0 - 4], [x0 - 2, y0 + 94], LW.thin);                      // earthing strip
    for (const yy of [y0 + 6 + ACC.insul.first * s, y0 + 6 + (ACC.insul.first + ACC.insul.pitch) * s]) {
      S.poly([[x0 + 8, yy - 3], [x0 + 3, yy - 3], [x0 + 3, yy + 3], [x0 + 8, yy + 3]], false, LW.med);
      S.circle([x0 - 2, yy], 1.2, LW.thin);
    }
    S.dim([x0 - 2, y0 + 6], [x0 - 2, y0 + 6 + ACC.insul.first * s], 'v', x0 - 12, fmt(ACC.insul.first));
    S.dim([x0 - 2, y0 + 6 + ACC.insul.first * s], [x0 - 2, y0 + 6 + (ACC.insul.first + ACC.insul.pitch) * s], 'v', x0 - 12, fmt(ACC.insul.pitch) + ' TYP.');
    S.leader([x0 + 3, y0 + 6 + ACC.insul.first * s], [x0 + 16, y0 + 52], ['INSULATOR ON ISMC 100 x 50 LG.'], TXT.label, 1, [P('insul'), P('insch')]);
    S.leader([x0 - 2, y0 + 80], [x0 + 16, y0 + 86], ['EARTH STRIP 25 x 3 G.I.'], TXT.label, 1, [P('earth')]);
    S.text([x0 + 34, y0 + 2], 'TOP PLATE', TXT.label, 'L');
    S.text([x0 + 10, y0 + 94], 'CHIMNEY SHELL', TXT.label, 'L');
    S.title([x0 + 20, y0 - 10], 'INSULATORS TYP. ARRANGEMENT', 4.5);
    report.stage5.push('lightning arrester brackets and insulators (Veda standard)');
  }

  // --- AVIATION LAMP (VIEW FROM Z) and JUNCTION BOX MOUNTING PLATE ---
  if (opts.aviationLamp) {
    S.group('lamp');
    {
      const k = 1 / 5, x0 = 0, y0 = 0;
      S.rect(x0 - 50 * k, y0 - 50 * k, x0 + 50 * k, y0 + 50 * k, LW.med);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.circle([x0 + sx * 35 * k, y0 + sy * 35 * k], 6 * k, LW.thin);
      S.circle([x0, y0], 12 * k, LW.thin);
      S.dim([x0 - 50 * k, y0 + 50 * k], [x0 + 50 * k, y0 + 50 * k], 'h', y0 + 50 * k + 5, '100 SQ.');
      S.dim([x0 - 35 * k, y0 - 50 * k], [x0 + 35 * k, y0 - 50 * k], 'h', y0 - 50 * k - 5, '70 SQ.');
      S.leader([x0 + 35 * k, y0 + 35 * k], [x0 + 18, y0 + 18], ['Ø12 HOLES 4 NOS.'], TXT.label, 1, [P('lampplate'), P('m10'), P('m10n'), P('m10w')]);
      // lamp on its bracket (elevation)
      const lx = x0 + 60, ly = y0 - 15;
      S.line([lx, ly], [lx, ly + 30], LW.med); S.line([lx, ly + 30], [lx + 16, ly + 30], LW.med);
      S.rect(lx + 10, ly + 30, lx + 22, ly + 31.2, LW.med);
      S.line([lx + 16, ly + 31.2], [lx + 16, ly + 40], LW.med);
      S.circle([lx + 16, ly + 44], 4, LW.med);
      S.leader([lx + 19, ly + 46], [lx + 26, ly + 52], ['AVIATION LAMP (' + opts.aviationLamp + ')'], TXT.label, 1, [P('lamp')]);
      S.title([x0 + 35, y0 - 30], 'VIEW FROM Z - MOUNTING FOR AVIATION LAMP', 4.5);
      S.text([x0 + 35, y0 - 36], 'CABLE 3C x 1.5 mm2 IN GLANDS, 2 JUNCTION BOXES (TOP AND BOTTOM)', TXT.label, 'C');
      S.balloon(null, [x0 + 35 - 18, y0 - 43], [P('cable'), P('gland'), P('jbox'), P('jbplate')]);
    }
    S.group('jbplate');
    {
      const k = 1 / 4, x0 = 0, y0 = 0, J = ACC.jb;
      S.rect(x0, y0, x0 + J.w * k, y0 + J.w * k, LW.med);
      for (const hx of [-35, 35]) S.circle([x0 + (J.w / 2 + hx) * k, y0 + J.w / 2 * k], 4 * k, LW.thin);
      S.line([x0 + J.w / 2 * k, y0 - 3], [x0 + J.w / 2 * k, y0 + J.w * k + 3], LW.thin, 'center');
      S.dim([x0, y0], [x0 + J.w * k, y0], 'h', y0 - 10, String(J.w));
      S.dim([x0 + (J.w / 2 - 35) * k, y0], [x0 + (J.w / 2 + 35) * k, y0], 'h', y0 - 4, '70');
      S.dim([x0 + J.w * k, y0], [x0 + J.w * k, y0 + J.w * k], 'v', x0 + J.w * k + 5, String(J.w));
      const ys = y0 + J.w * k + 14;                                              // bent plate seen from above
      S.poly([[x0, ys + J.d * k], [x0, ys], [x0 + J.w * k, ys], [x0 + J.w * k, ys + J.d * k]], false, LW.med);
      S.dim([x0 + J.w * k, ys], [x0 + J.w * k, ys + J.d * k], 'v', x0 + J.w * k + 5, String(J.d));
      S.leader([x0 + 4, ys], [x0 - 4, ys + 12], ['3 THK'], TXT.label, -1);
      S.leader([x0 + (J.w / 2 - 35) * k, y0 + J.w / 2 * k], [x0 - 4, y0 + J.w * k + 4], ['Ø8 x 2 HOLES'], TXT.label, -1, [P('jbplate')]);
      S.title([x0 + J.w * k / 2, y0 - 19], 'JUNCTION BOX MOUNTING PLATE', 4);
    }
    report.stage5.push('aviation lamp mounting and junction box plate');
  }

  // --- ELEVATION ARRGT. FOR LIGHTENING ARRESTOR (1:20) and DETAILS OF SR. NO. 69 / 70 / 71 / 72 (1:5) ---
  S.group('laElev');
  {
    const k = 1 / 20, Ht = 0, rT = outerR(dd.zones, dd.totalHeight), xs = 0, Yv = (v) => v * k;
    S.line([xs, Yv(-1600)], [xs, Yv(0)], LW.med); S.line([xs - 4, Yv(0)], [xs, Yv(0)], LW.med);
    S.breakMark([xs - 2, Yv(-1600)], [xs + 2, Yv(-1600)]);
    const rx = xs + 400 * k;
    for (const v of [-150, -1150]) S.rect(xs, Yv(v) - 0.6, rx + 1, Yv(v) + 0.6, LW.med);          // SR 70 brackets
    S.line([rx, Yv(-1150 - 100)], [rx, Yv(cg.apex + 300)], LW.med);                                // LA rod
    S.poly([[rx - 1.2, Yv(cg.apex + 300)], [rx, Yv(cg.apex + 300) + 3], [rx + 1.2, Yv(cg.apex + 300)]], false, LW.med);
    S.dim([rx, Yv(-1150)], [rx, Yv(-150)], 'v', rx + 6, '1000');
    S.dim([rx, Yv(0)], [rx, Yv(cg.apex + 300)], 'v', rx + 6, fmt(Math.round(cg.apex + 300)));
    S.dim([xs, Yv(-150)], [xs, Yv(0)], 'v', xs - 5, '150', { low: true });
    S.leader([rx, Yv(cg.apex)], [rx + 14, Yv(cg.apex) + 4], ['LIGHTENING ARRESTOR'], TXT.label, 1, [P('la')]);
    S.leader([xs + 200 * k, Yv(-150)], [rx + 14, Yv(-500)], ['BRACKET SR. NO. 69 - 72'], TXT.label, 1, [P('la69'), P('la70'), P('la71'), P('la72')]);
    S.leader([rx, Yv(-1400)], [rx + 14, Yv(-1500)], ['EARTH STRIP 25 x 3 G.I.', 'TO EARTH PIT'], TXT.label, 1, [P('earth')]);
    S.text([xs - 2, Yv(-800)], 'CHIMNEY', TXT.label, 'R');
    S.text([xs - 2, Yv(0) + 1], 'TOP', TXT.label, 'R');
    S.title([xs + 20, Yv(-1600) - 10], 'ELEVATION ARRGT. FOR', 4.5);
    S.title([xs + 20, Yv(-1600) - 17], 'LIGHTENING ARRESTOR', 4.5);
  }
  S.group('laSR');
  {
    const k = 1 / 5, w = 50 * k;
    const flat = (x0, y0, L, sr, holes) => {
      S.rect(x0, y0, x0 + L * k, y0 + w, LW.med);
      for (const [hx, d] of holes) S.circle([x0 + hx * k, y0 + w / 2], d / 2 * k, LW.thin);
      S.dim([x0, y0 + w], [x0 + L * k, y0 + w], 'h', y0 + w + 4, fmt(L));
      S.text([x0 + L * k + 3, y0 + w / 2 - 1], 'SR. NO. ' + sr + ' - QTY 2', TXT.label, 'L');
      S.balloon(null, [x0 + L * k + 42, y0 + w / 2], P('la' + sr));
    };
    // SR 69: bent flat (150 + 110) fixed to the shell
    S.poly([[0, 0], [0, 110 * k], [-w, 110 * k], [-w, -w + 0], [150 * k, -w], [150 * k, 0]], true, LW.med);
    S.circle([100 * k, -w / 2], 14 / 2 * k, LW.thin);
    S.dim([-w, -w], [150 * k, -w], 'h', -w - 4, '150', { low: true });
    S.dim([-w, -w], [-w, 110 * k], 'v', -w - 4, '110');
    S.text([150 * k + 3, -w / 2 - 1], 'SR. NO. 69 - QTY 2 (260 DEV. LG.)', TXT.label, 'L');
    S.balloon(null, [150 * k + 66, -w / 2], P('la69'));
    flat(0, 40, 380, 70, [[30, 14], [105, 14], [350, 8]]);
    flat(0, 60, 220, 71, [[30, 14], [190, 8]]);
    flat(0, 80, 120, 72, [[30, 8], [90, 8]]);
    S.text([0, 98], 'ALL FLATS 50 x 6 THK, Ø14 / Ø8 HOLES FOR M12 / CLAMP', TXT.label, 'L');
    S.title([40, -w - 16], 'DETAILS OF SR. NO. 69 / 70 / 71 / 72', 4.5);
  }

  // --- DETAIL OF SR. NO. 32 / 32A (manhole door flats, 1:5) ---
  S.group('mhflats');
  {
    const k = 1 / 5, w = 75 * k;
    S.rect(0, 0, 662 * k, w, LW.med);
    for (const hx of [-296, 0, 296]) S.circle([331 * k + hx * k, w / 2], 5 * k, LW.thin);
    S.dim([0, w], [662 * k, w], 'h', w + 5, '662');
    S.dim([331 * k - 296 * k, 0], [331 * k, 0], 'h', -4, '296', { low: true });
    S.dim([331 * k, 0], [331 * k + 296 * k, 0], 'h', -4, '296', { low: true });
    S.dim([662 * k, 0], [662 * k, w], 'v', 662 * k + 4, '75');
    S.leader([331 * k + 296 * k, w / 2], [662 * k + 6, w + 8], ['Ø10 x 3 HOLES'], TXT.label, 1);
    S.text([331 * k, -12], 'SR. NO. 32 - FLAT 75 x 12 THK - QTY 2', TXT.label, 'C');
    S.balloon(null, [331 * k + 40, -11], P('mhflat'));
    const y2 = -42;
    S.rect(0, y2, 400 * k, y2 + w, LW.med);
    S.circle([200 * k, y2 + w / 2], 5 * k, LW.thin);
    S.dim([0, y2 + w], [400 * k, y2 + w], 'h', y2 + w + 5, '400');
    S.dim([0, y2], [200 * k, y2], 'h', y2 - 4, '200', { low: true });
    S.leader([200 * k, y2 + w / 2], [400 * k + 6, y2 + w + 6], ['Ø10 HOLE'], TXT.label, 1);
    S.text([200 * k, y2 - 12], 'SR. NO. 32A - FLAT 75 x 12 THK - QTY 2', TXT.label, 'C');
    S.balloon(null, [200 * k + 40, y2 - 11], P('mhflat2'));
    S.title([331 * k, y2 - 22], 'DETAIL OF SR. NO. 32 / 32A', 4.5);
  }

  // --- VIEW FROM 'C': ladder bracket to the shell (A26 1071), 1:5 ---
  if (dd.ladder) {
    S.group('viewC');
    const k = 1 / 5, rs = 70;
    S.arc([-rs, 0], rs, -22, 22, LW.med); S.arc([-rs, 0], rs - 6 * k * 5 / 5, -22, 22, LW.thin);
    S.rect(0, -50 * k, 6 * k, 50 * k, LW.med);                                                   // pad 100 x 100 x 6
    S.rect(6 * k, -3 * k, 6 * k + 75 * k, 3 * k, LW.med);                                        // cleat 75 x 6
    const bx = 6 * k + 75 * k;
    S.poly([[bx - 20 * k, 3 * k], [bx + 250 * k - 75 * k, 3 * k], [bx + 250 * k - 75 * k, 3 * k + 75 * k], [bx + 250 * k - 80 * k, 3 * k + 75 * k], [bx + 250 * k - 80 * k, 3 * k + 5 * k], [bx - 20 * k, 3 * k + 5 * k]], true, LW.med);  // bracket angle
    S.circle([bx - 10 * k, 3 * k + 2.5 * k], 9 * k, LW.thin);
    S.dim([0, -50 * k], [6 * k + 250 * k, -50 * k], 'h', -50 * k - 5, '250');
    S.dim([6 * k, -3 * k], [bx, -3 * k], 'h', -50 * k - 11, '75', { low: true });
    S.leader([3 * k, 40 * k], [-14, 22], ['PAD 100 x 100 x 6 THK'], TXT.label, -1, [P('lpad')]);
    S.leader([bx - 10 * k, 3 * k + 2.5 * k], [bx + 14, 24], ['Ø18 HOLE IN FLAT & FLAT', 'CLEAT FOR BOLTING (M16)'], TXT.label, 1, [P('lcleat'), P('lbolt'), P('lnut')]);
    S.leader([bx + 120 * k, 3 * k + 5 * k], [bx + 30, -6], ['BRACKET ISA 75 x 75 x 5'], TXT.label, 1, [P('bracket')]);
    S.text([-4, -14], 'C/L OF CHIMNEY ->', TXT.label, 'R');
    S.title([30, -32], "VIEW FROM 'C' - LADDER BRACKET", 4.5);
  }

  // --- FOR AVIATION LAMP CABLE SUPPORT DETAILS: 20 NB x 50 LG. cleats on the ladder stile at 600 (1:10) ---
  if (opts.aviationLamp && dd.ladder) {
    S.group('cablesup');
    const k = 1 / 15, L = STD.ladder, x0 = 0, y0 = 0, H = 1500;
    for (const sg of [-1, 1]) S.rect(x0 + sg * L.rungL / 2 * k, y0, x0 + sg * (L.rungL / 2 + 75) * k, y0 + H * k, LW.med);
    for (let v = 150; v < H; v += 300) S.rect(x0 - L.rungL / 2 * k, y0 + v * k - 1.3, x0 + L.rungL / 2 * k, y0 + v * k + 1.3, LW.thin);
    for (const v of [150, 750, 1350]) S.rect(x0 - (L.rungL / 2 + 75) * k - 5, y0 + v * k - 1.3, x0 - (L.rungL / 2 + 75) * k, y0 + v * k + 1.3, LW.med);
    S.dim([x0 - (L.rungL / 2 + 75) * k - 5, y0 + 150 * k], [x0 - (L.rungL / 2 + 75) * k - 5, y0 + 750 * k], 'v', x0 - (L.rungL / 2 + 75) * k - 10, '600 TYP');
    S.dim([x0 - L.rungL / 2 * k, y0 + H * k], [x0 + L.rungL / 2 * k, y0 + H * k], 'h', y0 + H * k + 5, fmt(L.rungL) + ' I/S');
    S.dim([x0 + (L.rungL / 2 + 75) * k, y0 + 150 * k], [x0 + (L.rungL / 2 + 75) * k, y0 + 450 * k], 'v', x0 + (L.rungL / 2 + 75) * k + 6, '300 TYP');
    S.leader([x0 - (L.rungL / 2 + 75) * k - 3, y0 + 750 * k], [x0 - 34, y0 + 40], ['20 NB PIPE', '50 LG.'], TXT.label, -1, [P('cablecleat')]);
    S.title([x0, y0 - 9], 'FOR AVIATION LAMP CABLE', 4.5);
    S.title([x0, y0 - 16], 'SUPPORT DETAILS', 4.5);
  }
  report.stage5.push('LA elevation and SR 69-72, SR 32/32A, view from C, aviation lamp cable supports');
  S.group(null);
}

// ======================= LAYOUT: every detail in a ruled cell (Veda sheet style) =======================

// Extent of one item (sheet mm). Text widths are estimated generously (fonts differ between the preview and SOLIDWORKS).
function itemBox(e) {
  if (!finiteItem(e)) return null;
  const xs = [], ys = [], P = (p) => { xs.push(p[0]); ys.push(p[1]); };
  if (e.t === 'L') { P(e.a); P(e.b); }
  else if (e.t === 'P' || e.t === 'F') e.pts.forEach(P);
  else if (e.t === 'C') { P([e.c[0] - e.r, e.c[1] - e.r]); P([e.c[0] + e.r, e.c[1] + e.r]); }
  else if (e.t === 'A') {
    let a1 = e.a1; while (a1 < e.a0) a1 += 360;
    const at = (a) => [e.c[0] + e.r * Math.cos(a * Math.PI / 180), e.c[1] + e.r * Math.sin(a * Math.PI / 180)];
    P(at(e.a0)); P(at(a1));
    for (let q = Math.ceil(e.a0 / 90) * 90; q < a1; q += 90) P(at(q));
  } else if (e.t === 'T') {
    const w = String(e.s).length * e.h * 0.68, f = e.a === 'C' ? 0.5 : e.a === 'R' ? 1 : 0;
    if (!e.rot) { P([e.p[0] - f * w, e.p[1] - 0.3 * e.h]); P([e.p[0] + (1 - f) * w, e.p[1] + e.h]); }
    else { P([e.p[0] - e.h, e.p[1] - f * w]); P([e.p[0] + 0.3 * e.h, e.p[1] + (1 - f) * w]); }
  } else if (e.t === 'D') { for (const q of expandDim(e)) { const b = itemBox(q); if (b) { P([b[0], b[1]]); P([b[2], b[3]]); } } }
  if (!xs.length) return null;
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function moveItem(e, dx, dy) {
  const m = (p) => [p[0] + dx, p[1] + dy];
  if (e.t === 'L') { e.a = m(e.a); e.b = m(e.b); }
  else if (e.t === 'P' || e.t === 'F') e.pts = e.pts.map(m);
  else if (e.t === 'C' || e.t === 'A') e.c = m(e.c);
  else if (e.t === 'T' || e.t === 'K') e.p = m(e.p);
  else if (e.t === 'BL') { e.target = m(e.target); e.c = m(e.c); }
  else if (e.t === 'D') {
    e.p1 = m(e.p1); e.p2 = m(e.p2);
    if (e.dir === 'h') { e.at += dy; if (e.tp != null) e.tp += dx; } else { e.at += dx; if (e.tp != null) e.tp += dy; }
  }
}

// Shelf packing: each region is filled row by row from the top; a row takes the tallest detail that still fits,
// then the next ones that fit beside it. Spare width is shared out so the cells fill the row; every cell is ruled.
// Shrink one detail about its own centre (geometry, radii and text sizes; text never below 1.8 mm).
function scaleItems(items, i0, i1, c, f) {
  const P = (p) => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f];
  for (let i = i0; i < i1; i++) {
    const e = items[i];
    if (e.t === 'L') { e.a = P(e.a); e.b = P(e.b); }
    else if (e.t === 'P' || e.t === 'F') e.pts = e.pts.map(P);
    else if (e.t === 'C' || e.t === 'A') { e.c = P(e.c); e.r *= f; }
    else if (e.t === 'T') { e.p = P(e.p); e.h = Math.max(1.8, e.h * f); }
    else if (e.t === 'K') { e.p = P(e.p); e.n = e.n / f; }
    else if (e.t === 'BL') { e.target = P(e.target); e.c = P(e.c); e.r *= f; }
    else if (e.t === 'D') {
      e.p1 = P(e.p1); e.p2 = P(e.p2); e.h = Math.max(1.8, e.h * f);
      if (e.dir === 'h') { e.at = c[1] + (e.at - c[1]) * f; if (e.tp != null) e.tp = c[0] + (e.tp - c[0]) * f; }
      else { e.at = c[0] + (e.at - c[0]) * f; if (e.tp != null) e.tp = c[1] + (e.tp - c[1]) * f; }
    }
  }
}

function arrange(S, regions, report) {
  report.detailShrink = 1;
  for (const f of [1, 0.92, 0.85, 0.78, 0.72, 0.66]) {
    if (f < 1) {
      for (const g of S.groups) {
        let b = null;
        for (let i = g.i0; i < g.i1; i++) { const q = itemBox(S.items[i]); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q; }
        if (b && g.name !== 'notes' && g.name !== 'detailE') scaleItems(S.items, g.i0, g.i1, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], f / report.detailShrink);
      }
      report.detailShrink = f;
    }
    if (arrangeOnce(S, regions, report, true)) break;
  }
  arrangeOnce(S, regions, report, false);
}

function arrangeOnce(S, regions, report, trial) {
  const pad = 4;
  report.badItems = [];
  for (const g of S.groups) {
    let n = 0; for (let i = g.i0; i < g.i1; i++) if (!finiteItem(S.items[i])) n++;
    if (n) report.badItems.push(g.name + ':' + n);
  }
  let loose = 0; for (const e of S.items) if (!finiteItem(e)) loose++;
  if (loose) report.badItems.push('total:' + loose);
  const all = S.groups.map((g) => {
    let b = null;
    for (let i = g.i0; i < g.i1; i++) {
      const q = itemBox(S.items[i]); if (!q) continue;
      b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
    }
    return b && { g, b, w: b[2] - b[0] + 2 * pad, h: b[3] - b[1] + 2 * pad };
  }).filter(Boolean);
  // try a few orders (tallest first, widest first, largest first) and keep the first that places everything
  const orders = [(p, q) => q.h - p.h, (p, q) => q.w - p.w, (p, q) => q.w * q.h - p.w * p.h, (p, q) => (q.h - p.h) || (q.w - p.w)];
  let best = null;
  for (const cmp of orders) {
    const plan = pack(all.slice().sort(cmp));
    const lost = plan.left.reduce((a, it) => a + it.w * it.h, 0);
    if (!best || lost < best.lost) best = Object.assign(plan, { lost });
    if (!lost) break;
  }
  if (trial) return best.lost === 0;
  for (const pl of best.places) for (let i = pl.it.g.i0; i < pl.it.g.i1; i++) moveItem(S.items[i], pl.dx, pl.dy);
  for (const R of regions) S.rect(R.x1, R.y1, R.x2, R.y2, LW.med);
  for (const [a, b] of best.rules) S.line(a, b, LW.med);
  report.unplaced = best.left.map((it) => it.g.name + ' (' + Math.round(it.w) + ' x ' + Math.round(it.h) + ')');

  function pack(items) {
    const left = new Set(items), rules = [], places = [];
    for (const R of regions) {
      const W = R.x2 - R.x1;
      let yTop = R.y2;
      const first = (R.first || []).map((n) => items.find((it) => it.g.name === n && left.has(it))).filter(Boolean);
      const reserved = new Set(regions.filter((q) => q !== R).flatMap((q) => q.first || []));
      while (true) {
        const room = yTop - R.y1;
        const pool = () => first.filter((it) => left.has(it)).concat([...left].filter((it) => !first.includes(it) && !reserved.has(it.g.name)));
        const lead = pool().find((it) => it.h <= room + 1e-6 && it.w <= W + 1e-6);
        if (!lead) break;
        const rowH = lead.h;
        // a row is a set of columns; each column stacks details whose heights add up to no more than the row
        const cols = [];
        let used = 0;
        left.delete(lead); cols.push({ w: lead.w, items: [lead], h: lead.h }); used += lead.w;
        for (const it of pool()) {
          if (!left.has(it) || it.h > rowH + 1e-6) continue;
          // try to stack into an existing column first (keeps rows dense), then open a new column
          let placed = false;
          for (const c of cols) {
            if (c.h + it.h <= rowH + 1e-6 && used - c.w + Math.max(c.w, it.w) <= W + 1e-6) {
              used += Math.max(c.w, it.w) - c.w; c.w = Math.max(c.w, it.w); c.h += it.h; c.items.push(it); left.delete(it); placed = true; break;
            }
          }
          if (!placed && used + it.w <= W + 1e-6) { cols.push({ w: it.w, items: [it], h: it.h }); used += it.w; left.delete(it); }
        }
        const extra = (W - used) / cols.length;
        let x = R.x1;
        cols.forEach((c, j) => {
          const cw = c.w + extra, spare = (rowH - c.h) / c.items.length;
          let y = yTop;
          c.items.forEach((it, m) => {
            const ch = it.h + spare, cx = x + cw / 2, cy = y - ch / 2;
            places.push({ it, dx: cx - (it.b[0] + it.b[2]) / 2, dy: cy - (it.b[1] + it.b[3]) / 2 });
            y -= ch;
            if (m < c.items.length - 1) rules.push([[x, y], [x + cw, y]]);
          });
          x += cw;
          if (j < cols.length - 1) rules.push([[x, yTop], [x, yTop - rowH]]);
        });
        yTop -= rowH;
        if (yTop > R.y1 + 0.5) rules.push([[R.x1, yTop], [R.x2, yTop]]);
      }
    }
    return { left: [...left], rules, places };
  }
}

function compose(dd, options) {
  const opts = Object.assign({}, DEFAULT_OPTS, options || {});
  opts.angles = Object.assign({}, DEFAULT_OPTS.angles, (options || {}).angles || {});
  const S = new Sheet();
  const report = { assumed: [], scales: {}, notes: [] };
  const bom = buildBom(dd, opts);
  S.pno = (k) => bom.map[k];
  report.bom = { rows: bom.rows.length, total: Math.round(bom.total), rules: bom.notes };
  const H = dd.totalHeight * 1000, zones = dd.zones.slice().sort((a, b) => a.elBottom - b.elBottom);
  const b = dd.base;
  report.assumed.push('Orientation: ladder ' + opts.angles.ladder + '°, lightning arrester ' + opts.angles.lightningArrester + '°, sampling port ' +
    opts.angles.samplingPort + '°, manhole ' + opts.angles.manhole + '° (Veda usual values; not yet design inputs)');

  // ---------------- ELEVATION (left column) ----------------
  const ped = (dd.baseElevation || 0) * 1000;                      // pedestal height above finished floor
  const above = 1200;                                               // room above the top for the canopy (stage 5) and the top dimension
  const regionBottom = 397, regionTop = 1035;                       // left column between the details below and the plan above
  const n = pickScale(H + ped + above, regionTop - regionBottom - 70);
  const k = 1 / n;
  report.scales.elevation = n;
  const ax = 118;                                                   // stack axis
  const y0 = regionBottom + 48 + (ped + dd.base.plateT) * k;      // EL 0.000 = shell base = top of base plate
  const Y = (elMm) => y0 + elMm * k;
  const X = (r) => ax + r * k;

  // centre line
  S.line([ax, Y(-ped - dd.base.plateT) - 6], [ax, Y(H) + 8], LW.thin, 'center');

  // shell: outer surface solid, inner surface hidden, zone joints (the elevation proper: tagged for the model view)
  S.ev = true;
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
  S.ev = false;                                                      // the concrete pedestal is not in the model
  S.rect(ax - pedHalf * k, Y(yPed), ax + pedHalf * k, Y(-bp), LW.med);
  for (let i = 0; i < 9; i++) {                                     // concrete marks
    const fx = ax + (-pedHalf + (i + 0.5) * 2 * pedHalf / 9) * k, fy = Y(yPed) + ((i * 37) % 10 + 2) / 14 * ped * k;
    S.poly([[fx, fy], [fx + 0.9, fy], [fx + 0.45, fy + 0.8]], true, LW.thin);
  }
  S.ev = true;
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
  S.annot(() => S.line([ax - (pedHalf + 900) * k, Y(yPed)], [ax + (pedHalf + 1400) * k, Y(yPed)], LW.thin));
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
    const eb = z.elBottom + (z.elTop - z.elBottom) * 0.55;
    S.balloon([X(outerR(zones, eb)), Y(eb * 1000)], [X(rMax) + 4.5, Y(eb * 1000) + 5], S.pno('shell:' + z.index));
  }
  S.dim([X(rTop), Y(0)], [X(rTop), Y(H)], 'v', xAll, fmt(H), { noExt: true });
  S.line([X(rTop) + 1, Y(H)], [xAll + 2, Y(H)], LW.dim);
  S.line([X(b.plateOd / 2) + 1, Y(0)], [xAll + 2, Y(0)], LW.dim);

  // top: shell diameter
  const idT = zones[zones.length - 1].idTop;                        // on the inner edge: the model dimension is the I.D.
  S.dim([X(-idT / 2), Y(H)], [X(idT / 2), Y(H)], 'h', Y(H) + 10, 'Ø' + fmt(idT));

  // ---- platforms (Veda standard A23 1067 members, as modelled) ----
  const P = STD.platform;
  const sideL = -1;                                                  // ladder side in this view (0° is drawn on the left)
  for (const p of dd.platforms) {
    const el = p.el * 1000, rs = outerR(zones, p.el), ro = p.od / 2;
    const yd = Y(el);
    // reach of the platform each side of the axis in this view (ladder line on the left); a part platform covers
    // only what its sweep projects to
    let xl = -ro, xr = ro;
    if (isPart(p)) {
      const sp = platSpan(p, opts.angles.ladder), aL0 = opts.angles.ladder;
      xl = Infinity; xr = -Infinity;
      for (let i = 0; i <= 90; i++) {
        const d = sp.d1 + sp.S * i / 90, cs = -Math.cos((d - aL0) * Math.PI / 180);
        for (const r of [p.id / 2, ro]) { xl = Math.min(xl, r * cs); xr = Math.max(xr, r * cs); }
      }
    }
    for (const sg of [-1, 1]) {
      const reach = sg < 0 ? -xl : xr;
      if (reach <= rs + 1) continue;
      S.rect(ax + sg * rs * k, yd - (P.deckT + P.chD) * k, ax + sg * reach * k, yd, LW.med);   // deck + ring channel
      S.line([ax + sg * reach * k, yd], [ax + sg * reach * k, yd + P.railH * k], LW.med);          // post at the outer edge
      S.line([ax + sg * reach * k, yd + P.toeH * k], [ax + sg * Math.max(rs, reach - 60) * k, yd + P.toeH * k], LW.thin);
    }
    S.line([X(xl), yd + P.railH * k], [X(xr), yd + P.railH * k], LW.med);                 // top rail
    S.line([X(xl), yd + P.midH * k], [X(xr), yd + P.midH * k], LW.thin);                  // mid rail
    // level tag and dimensions
    S.line([X(-ro) - 2, yd], [X(-ro) - 30, yd], LW.thin);
    S.text([X(-ro) - 30, yd + 0.8], '+EL ' + fmt(p.el, 1) + 'M', TXT.label, 'L', 0, true);
    const xD = Math.max(xr, rs);
    S.dim([X(xD), yd], [X(xD), yd + P.railH * k], 'v', X(xD) + 6, fmt(P.railH));
    S.dim([X(xD), yd], [X(xD), yd + P.midH * k], 'v', X(xD) + 3, fmt(P.midH), { noExt: true });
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

  S.ev = false;
  S.title([ax + 12, regionBottom + 8], 'ELEVATION');
  const elevAt = { ax, y0: Y(0), n };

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
  if (opts.angles.samplingPort2 != null) mark(opts.angles.samplingPort2, 'SAMPLING PORT ' + opts.angles.samplingPort2 + '°', 14);
  for (const d of [90, 270]) { const p0 = at(d, rOd), p1 = at(d, rOd + 5); S.rect(Math.min(p0[0], p1[0]) - 0.4, Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]) + 0.4, Math.max(p0[1], p1[1]), LW.med); }
  { const p1 = at(90, rOd + 5); S.leader(p1, [p1[0] - 14, p1[1] + 6], ['LIFTING HOOK'], TXT.label, -1); }
  if (dd.stair) mark(dd.stair.start, 'SPIRAL LADDER START ' + fmt(dd.stair.start) + '°', 34);
  S.title([pc[0], pc[1] - rOd - 36], 'PLAN');

  stage2(S, dd, report);
  stage3(S, dd, report, opts, { ax, Y, k });
  if (opts.accessories !== false) stage5(S, dd, report, opts, { ax, Y, k });
  if (dd.strakes) strakeDetails(S, dd, report, opts, { ax, Y, k });
  if (dd.stair) stairDetails(S, dd, report, opts, { ax, Y, k });

  // ---------------- NOTES, DESIGN DATA, DATA FOR FOUNDATION DESIGN (bottom middle) ----------------
  S.group('notes');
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
    '9. LOCATION AT SAMPLING POINTS ' + opts.angles.samplingPort + '° AND ' + opts.angles.samplingPort2 + '° (2 NOS, AT THE TOP PLATFORM).',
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
  S.group(null);
  report.notes = notes;

  // ---------------- BILL OF MATERIALS (above the title block) ----------------
  const bw = 231, xB = SHEET.w - SHEET.margin - bw;
  const tb = drawBom(S, bom, xB, SHEET.margin + 55, 760);
  // left column: plan (top) and elevation boxes; details packed into the rest of the sheet
  const m = SHEET.margin, xL = 205, yE = 390, yP = 1058, Wt = SHEET.w - m, Ht = SHEET.h - m;
  S.rect(m, yP, xL, Ht, LW.med); S.rect(m, yE, xL, yP, LW.med);
  const yBom = tb.top + tb.rowH + 1, ySplit = Math.max(yE, yBom);
  const regions = [
    { x1: xL, y1: ySplit, x2: Wt, y2: Ht },                                   // top: most details
    { x1: xL, y1: m, x2: Wt - 318, y2: ySplit, first: ['notes'] },           // bottom middle, left of the title block: notes first
    { x1: Wt - 318, y1: SHEET.margin + 55, x2: xB, y2: ySplit },              // over the title block, beside the BOM
    { x1: m, y1: m, x2: xL, y2: yE }                                          // under the elevation
  ];
  if (yBom < yE - 20) regions.push({ x1: xB, y1: yBom, x2: Wt, y2: yE });     // over a short BOM
  arrange(S, regions, report);

  return { sheet: { w: SHEET.w, h: SHEET.h, margin: SHEET.margin, size: 'A0', scale: n }, items: S.items, report, dd, elev: elevAt, balloons: S.balloons };
}

// Left edge used for the far-left dimension lines of the elevation
function regionLeft() { return 24; }

const accessoryParts = (dd, options) => ACCESSORIES.accessoryParts(dd, options);
module.exports = { compose, expandDim, toText, STD, SHEET, pickScale, outerR, accessoryParts };
