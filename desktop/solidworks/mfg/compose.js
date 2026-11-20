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
    S.text([(xa + xb) / 2, at + 0.9], d.s, h, 'C');
  } else {
    const [ya, yb] = p1[1] < p2[1] ? [p1[1], p2[1]] : [p2[1], p1[1]];
    if (!d.noExt) for (const p of [p1, p2]) { const sg = at >= p[0] ? 1 : -1; S.line([p[0] + sg * gap, p[1]], [at + sg * over, p[1]], LW.dim); }
    S.line([at, ya], [at, yb], LW.dim);
    if (yb - ya > 8) { S.arrow([at, ya], [0, -1]); S.arrow([at, yb], [0, 1]); }
    else { S.arrow([at, ya], [0, 1]); S.arrow([at, yb], [0, -1]); S.line([at, ya - 4], [at, yb + 4], LW.dim); }
    S.text([at - 0.9, (ya + yb) / 2], d.s, h, 'C', 90);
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
    else if (e.t === 'D') out.push(['D', e.dir, f(e.p1[0]), f(e.p1[1]), f(e.p2[0]), f(e.p2[1]), f(e.at), e.h, e.noExt ? 1 : 0, e.s.replace(/[|\r\n]+/g, ' ')].join('|'));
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
    this.items.push({ t: 'D', dir, p1, p2, at, s: String(text), h: opt.h || TXT.dim, noExt: !!opt.noExt });
  }

  title(p, s, h = TXT.title) { this.text(p, s, h, 'C', 0, true); }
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

function pickScale(len, room) {
  for (const n of SCALES) if (len / n <= room) return n;
  return SCALES[SCALES.length - 1];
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
  const y0 = regionBottom + 48 + ped * k;                           // EL 0.000 = underside of base plate = top of pedestal
  const Y = (elMm) => y0 + elMm * k;
  const X = (r) => ax + r * k;

  // centre line
  S.line([ax, Y(-ped) - 6], [ax, Y(H) + 8], LW.thin, 'center');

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

  // base: pedestal, base plate, gussets, top plate, foundation bolts
  const pedHalf = b.plateOd / 2 + 150;
  S.rect(ax - pedHalf * k, Y(-ped), ax + pedHalf * k, Y(0), LW.med);
  for (let i = 0; i < 9; i++) {                                     // concrete marks
    const fx = ax + (-pedHalf + (i + 0.5) * 2 * pedHalf / 9) * k, fy = Y(-ped) + ((i * 37) % 10 + 2) / 14 * ped * k;
    S.poly([[fx, fy], [fx + 0.9, fy], [fx + 0.45, fy + 0.8]], true, LW.thin);
  }
  S.rect(ax - b.plateOd / 2 * k, Y(0), ax + b.plateOd / 2 * k, Y(b.plateT), LW.thick);
  S.rect(ax - b.topOd / 2 * k, Y(b.chair - b.topT), ax + b.topOd / 2 * k, Y(b.chair), LW.thick);
  for (let i = 0; i < b.gussetN; i++) {                              // gussets in view (front half)
    const a = (i + 0.5) * 2 * Math.PI / b.gussetN, sx = Math.sin(a);
    if (Math.cos(a) < 0) continue;
    const xm = ax + (b.pcd / 2) * sx * k;
    S.line([xm, Y(b.plateT)], [xm, Y(b.chair - b.topT)], LW.thin);
  }
  for (const sg of [-1, 1]) {                                        // bolts at the silhouette: hidden below the base plate
    const xb = ax + sg * b.pcd / 2 * k;
    S.line([xb, Y(-b.embed)], [xb, Y(b.chair + b.boltProj)], LW.thin, 'hidden');
    S.rect(xb - 0.85 * b.boltD * k, Y(b.chair), xb + 0.85 * b.boltD * k, Y(b.chair + 0.8 * b.boltD), LW.thin);
  }
  // ground line and level
  S.line([ax - (pedHalf + 900) * k, Y(-ped)], [ax + (pedHalf + 1400) * k, Y(-ped)], LW.thin);
  S.text([ax + (pedHalf + 250) * k, Y(-ped) + 1], 'FFL+0.000', TXT.label, 'L');

  // base dimensions below: I.D., P.C.D., O.D.
  S.dim([X(-b.plateId / 2), Y(0)], [X(b.plateId / 2), Y(0)], 'h', Y(-ped) - 8, 'I.D ' + fmt(b.plateId));
  S.dim([X(-b.pcd / 2), Y(0)], [X(b.pcd / 2), Y(0)], 'h', Y(-ped) - 15, 'P.C.D ' + fmt(b.pcd));
  S.dim([X(-b.plateOd / 2), Y(0)], [X(b.plateOd / 2), Y(0)], 'h', Y(-ped) - 22, 'O.D ' + fmt(b.plateOd));
  S.dim([X(b.plateOd / 2), Y(0)], [X(b.plateOd / 2), Y(b.chair)], 'v', X(b.plateOd / 2) + 6, fmt(b.chair));
  S.dim([X(b.plateOd / 2), Y(-ped)], [X(b.plateOd / 2), Y(0)], 'v', X(b.plateOd / 2) + 6, fmt(ped), { noExt: true });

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
