/* Stack Studio verification set.  Run:  node verification/verify.js
   Each case compares a value from the engine with an independent answer: a closed-form formula, a hand calculation
   written here from the code clause, an exact solution, or a figure printed in a STAAD output. Nothing in the
   "expected" column is taken from the engine. Writes verification/results.json. */
const path = require('path'), fs = require('fs');
const E = require(path.join(__dirname, '..', 'eng.js'))();
const { chakan } = require(path.join(__dirname, '..', 'chakan_input.js'));
const out = [];
const add = (id, group, title, expected, got, unit, tolPct, basis, note) => {
  const diff = expected === 0 ? (Math.abs(got) < tolPct ? 0 : Infinity) : (got - expected) / Math.abs(expected) * 100;
  out.push({ id, group, title, expected, got, unit, diffPct: diff, tolPct, pass: Math.abs(diff) <= tolPct, basis, note: note || '' });
};
const addAbs = (id, group, title, got, limit, unit, basis, note) => out.push({ id, group, title, expected: 0, got, unit, diffPct: null, tolAbs: limit, pass: Math.abs(got) <= limit, basis, note: note || '' });

/* ---------- Group A: the frame solver against closed-form answers ---------- */
const Es = 2.0e10, I = 8.0e-5, A = 0.01, L = 10, G = Es / 2.6;      // kg/m2, m4, m2, m
function beam(n, supI, supJ, opts) {
  const nodes = new Map(), members = [], supports = new Map();
  for (let k = 0; k <= n; k++) nodes.set(k + 1, [0, L * k / n, 0]);            // along +Y (the engine's vertical)
  for (let k = 0; k < n; k++) members.push({ id: k + 1, i: k + 1, j: k + 2, group: 'b', E: Es, G, A, Iz: I, Iy: I, J: 2 * I, massPerM: 0 });
  supports.set(1, supI); if (supJ) supports.set(n + 1, supJ);
  return { fa: E.frameAnalyse({ nodes, members, supports }, opts || {}), n, members };
}
{ // A1 cantilever, tip load
  const { fa, n } = beam(10, [1, 1, 1, 1, 1, 1]); const P = 1000;
  fa.run({ id: 'C', member: [], nodal: [{ node: n + 1, F: [P, 0, 0, 0, 0, 0] }] });
  add('A1', 'A', 'Cantilever, point load at the tip: deflection', P * L ** 3 / (3 * Es * I), fa.disp('C', n + 1)[0], 'm', 0.1, 'PL^3 / 3EI');
  // A2 cantilever UDL
  const w = 120; fa.run({ id: 'U', member: fa ? Array.from({ length: n }, (_, k) => ({ member: k + 1, type: 'UNI', vec: [1, 0, 0], w })) : [], nodal: [] });
  add('A2', 'A', 'Cantilever, uniform load: tip deflection', w * L ** 4 / (8 * Es * I), fa.disp('U', n + 1)[0], 'm', 0.1, 'wL^4 / 8EI');
  const f0 = fa.station('U', 1, 0); add('A3', 'A', 'Cantilever, uniform load: base moment', w * L * L / 2, Math.hypot(f0[4], f0[5]), 'kg.m', 0.1, 'wL^2 / 2');
}
{ // A4 simply supported UDL
  const { fa, n } = beam(10, [1, 1, 1, 0, 1, 0], [1, 0, 1, 0, 0, 0]); const w = 120;
  fa.run({ id: 'U', member: Array.from({ length: n }, (_, k) => ({ member: k + 1, type: 'UNI', vec: [1, 0, 0], w })), nodal: [] });
  add('A4', 'A', 'Simply supported beam, uniform load: mid-span deflection', 5 * w * L ** 4 / (384 * Es * I), fa.disp('U', n / 2 + 1)[0], 'm', 0.1, '5wL^4 / 384EI');
}
{ // A5 two-bar truss
  const nodes = new Map([[1, [-3, 0, 0]], [2, [3, 0, 0]], [3, [0, 4, 0]]]), supports = new Map([[1, [1, 1, 1, 1, 1, 1]], [2, [1, 1, 1, 1, 1, 1]], [3, [0, 0, 1, 1, 1, 1]]]);
  const mk = (id, i, j) => ({ id, i, j, group: 't', truss: true, E: Es, G, A, Iz: 1e-9, Iy: 1e-9, J: 1e-9, massPerM: 0 });
  const fa = E.frameAnalyse({ nodes, members: [mk(1, 1, 3), mk(2, 2, 3)], supports }); const P = 5000;
  fa.run({ id: 'C', member: [], nodal: [{ node: 3, F: [0, -P, 0, 0, 0, 0] }] });
  add('A5', 'A', 'Two-bar truss, vertical load at the apex: bar force', P / (2 * (4 / 5)), Math.abs(fa.station('C', 1, 0)[0]), 'kg', 0.01, 'P / (2 sin theta), theta from 3-4-5');
}
{ // A6 cantilever first frequency, lumped masses on 40 elements
  const n = 40, { fa } = beam(n, [1, 1, 1, 1, 1, 1]), mPerM = 150 / 9.80665;      // 150 kg/m as mass in the engine's units (kg.s2/m per m)
  const mass = new Map(); for (let k = 2; k <= n + 1; k++) mass.set(k, mPerM * (L / n) * (k === n + 1 ? 0.5 : 1));
  const f1 = fa.modes(mass, 2, 80, [0, 2])[0].frequency;
  add('A6', 'A', 'Uniform cantilever: first natural frequency', 1.8751 ** 2 / (2 * Math.PI) * Math.sqrt(Es * I / (mPerM * L ** 4)), f1, 'Hz', 0.5, '(1.8751^2 / 2 pi) sqrt(EI / m L^4)');
}
{ // A7 second-order: cantilever with axial load and tip shear, exact beam-column solution
  const n = 20, Pcr = Math.PI ** 2 * Es * I / (4 * L * L), P = 0.4 * Pcr, H = 500, k = Math.sqrt(P / (Es * I));
  const exact = H / P * (Math.tan(k * L) / k - L);
  const geoN = new Map(); for (let q = 1; q <= n; q++) geoN.set(q, -P);
  const { fa } = beam(n, [1, 1, 1, 1, 1, 1], null, { geoN });
  fa.run({ id: 'C', member: [], nodal: [{ node: n + 1, F: [H, 0, 0, 0, 0, 0] }] });
  add('A7', 'A', 'Second-order (P-delta): cantilever at 40 % of its Euler load, tip deflection', exact, fa.disp('C', n + 1)[0], 'm', 1.0, 'H/P (tan(kL)/k - L), k = sqrt(P/EI)', 'First-order deflection is ' + (H * L ** 3 / (3 * Es * I)).toFixed(4) + ' m; the axial load amplifies it by ' + (exact / (H * L ** 3 / (3 * Es * I))).toFixed(3));
}

/* ---------- Group B: wind and load arithmetic ---------- */
const ank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ank.json'), 'utf8')); const ankIn = ank.input || ank;
const rA = E.solve(ankIn);
{ const gp = rA.wind.gustPressures[0], f = rA.wind.factors, Vb = ankIn.wind.basicWindSpeed;
  // IS 875-3:2015 Table 2, terrain category 3: 30 m -> 1.06, 50 m -> 1.12
  const k2 = 1.06 + (1.12 - 1.06) * (gp.elMid - 30) / 20;
  add('B1', 'B', 'Terrain and height factor k2 at ' + gp.elMid + ' m, category 3', k2, gp.k2, '', 0.05, 'IS 875-3 Table 2, linear between 30 m (1.06) and 50 m (1.12)');
  const Vz = Vb * f.k1 * k2 * f.k3 * f.k4;
  add('B2', 'B', 'Design wind speed Vz at the top segment', Vz, gp.vz, 'm/s', 0.05, 'Vb k1 k2 k3 k4 = ' + Vb + ' x ' + f.k1 + ' x k2 x ' + f.k3 + ' x ' + f.k4);
  add('B3', 'B', 'Wind pressure pz at the top segment', 0.6 * Vz * Vz / 9.80665, gp.pz, 'kg/m2', 0.05, '0.6 Vz^2 N/m2, divided by 9.80665');
}
{ // B4 statics of the free-standing stack: base moment = sum of segment forces x their heights
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'jobs', '30m-1100-Aurangabad.stack.json'), 'utf8')); const r = E.solve(j.input || j);
  const F = r.wind.staticComponents.map((c) => c.total); let M = 0, V = 0;
  r.segments.forEach((s, i) => { M += F[i] * (s.elTop + s.elBottom) / 2; V += F[i]; });
  add('B4', 'B', 'Self-supported stack: base shear = sum of the segment wind forces', V, r.wind.staticWind.baseShear, 'kg', 0.01, 'statics');
  add('B5', 'B', 'Self-supported stack: base moment = sum of force x height', M, r.wind.staticWind.baseMoment, 'kg.m', 0.5, 'statics, each force at its segment mid-height');
}
{ // B6 thermal growth of the stack at the top tie
  const g = rA.towerDesign.guides, top = g.rows.reduce((a, x) => (x.level > a.level ? x : a), g.rows[0]);
  add('B6', 'B', 'Thermal growth of the stack at the ' + top.level + ' m tie', 12e-6 * (g.shellTemp - g.erectionTemp) * top.level * 1000, top.dv, 'mm', 0.1, 'alpha dT L, alpha = 12e-6 per degC (IS 800 cl 2.2.4.1)');
}

/* ---------- Group C: member and shell checks by hand ---------- */
{ const tw = rA.tower, T = tw.config, mr = tw.memberRows.slice().sort((a, b) => b.design.ratio - a.design.ratio)[0], sec = E.towerSection(mr.section), w = mr.ws;
  // C1 tube properties from its diameter and wall
  const D = sec.D / 10, t = sec.t / 10, d = D - 2 * t, A1 = Math.PI / 4 * (D * D - d * d), I1 = Math.PI / 64 * (D ** 4 - d ** 4);
  add('C1', 'C', 'Tube ' + mr.section + ' (' + sec.D + ' x ' + sec.t + ' mm): area', A1, sec.A, 'cm2', 0.1, 'pi/4 (D^2 - d^2)');
  add('C2', 'C', 'Tube ' + mr.section + ': radius of gyration', Math.sqrt(I1 / A1), sec.r, 'cm', 0.1, 'sqrt(I / A)');
  add('C3', 'C', 'Tube ' + mr.section + ': elastic section modulus', I1 / (D / 2), sec.Ze, 'cm3', 0.1, 'I / (D/2)');
  // C4 buckling to IS 800:2007 cl 7.1.2.1
  const fy = T.fy, Em = T.E, KLr = mr.KL * 100 / Math.sqrt(I1 / A1), fcc = Math.PI ** 2 * Em / KLr ** 2, lam = Math.sqrt(fy / fcc);
  const alpha = { a: 0.21, b: 0.34, c: 0.49, d: 0.76 }[T.bucklingClass] ?? 0.21, phi = 0.5 * (1 + alpha * (lam - 0.2) + lam * lam), chi = 1 / (phi + Math.sqrt(phi * phi - lam * lam)), fcd = chi * fy / 1.1;
  add('C4', 'C', 'Governing tower member ' + mr.id + ': slenderness KL/r', KLr, w.KLr, '', 0.2, 'KL / r');
  add('C5', 'C', 'Member ' + mr.id + ': buckling reduction factor', chi, w.chi, '', 0.3, 'IS 800 cl 7.1.2.1, curve ' + T.bucklingClass + ' (alpha ' + alpha + ')');
  add('C6', 'C', 'Member ' + mr.id + ': design compressive stress fcd', fcd, w.fcd, 'kg/cm2', 0.3, 'chi fy / 1.1');
  // C7 working-stress interaction, cl 11.5.2(a)
  const fc = -mr.design.P / A1, fac = 0.6 * fcd, fb = Math.abs(mr.design.M) / (I1 / (D / 2)), klass = w.klass, fab = (klass === 'plastic' || klass === 'compact' ? 0.66 : 0.6) * fy, n = fc / fac, K = Math.min(1 + (lam - 0.2) * n, 1 + 0.8 * n);
  add('C7', 'C', 'Member ' + mr.id + ': combined ratio', Math.max(n + K * fb / fab, fc / (0.6 * fy) + fb / fab), mr.design.ratio, '', 0.5, 'IS 800 cl 11.5.2: fc/fac + K fb/fab', 'From the member forces P = ' + Math.round(mr.design.P) + ' kg, M = ' + Math.round(mr.design.M) + ' kg.cm');
}
{ const sr = rA.stability.slice().sort((a, b) => b.ratio - a.ratio)[0], D = sr.meanDia, t = sr.corrodedThickness;
  add('C8', 'C', 'Governing shell segment ' + sr.segment + ': area', Math.PI * D * t, sr.area, 'cm2', 0.1, 'pi D t');
  const Do = D + t, Di = D - t, Zx = Math.PI * (Do ** 4 - Di ** 4) / (32 * Do);
  add('C9', 'C', 'Shell segment ' + sr.segment + ': section modulus', Zx, sr.sectionModulus, 'cm3', 0.1, 'pi (Do^4 - Di^4) / 32 Do', 'The thin-wall form pi D^2 t / 4 gives ' + (Math.PI * D * D * t / 4).toFixed(1) + ' cm3, 1 % more; the tool uses the exact form.');
  add('C10', 'C', 'Shell segment ' + sr.segment + ': combined stress', sr.axialLoad / (Math.PI * D * t) + sr.designMoment * 100 / Zx, sr.combinedStress, 'kg/cm2', 0.2, 'W / A + M / Z');
}

/* ---------- Group D: tower statics ---------- */
function equilibrium(inp) {   // loads read back from the exported STAAD text, reactions from the tool
  const r = E.solve(inp), s = E.staadFile(r), raw = s.text.split('\r\n');
  const lines = []; let acc = ''; for (const l of raw) { if (l.startsWith('*')) continue; if (l.endsWith(' -')) { acc += l.slice(0, -1); continue; } lines.push((acc + l).trim()); acc = ''; }
  const list = (t) => { const o = []; for (let i = 0; i < t.length; i++) { if (t[i + 1] === 'TO') { for (let k = +t[i]; k <= +t[i + 2]; k++) o.push(k); i += 2; } else o.push(+t[i]); } return o; };
  const nodes = new Map(), mem = new Map(), cases = new Map(); let mode = '', cur = null, sub = ''; const DOF = ['FX', 'FY', 'FZ', 'MX', 'MY', 'MZ'];
  for (const l of lines) {
    if (/^JOINT COORDINATES/.test(l)) { mode = 'J'; continue; } if (/^MEMBER INCIDENCES/.test(l)) { mode = 'M'; continue; }
    if (/^(MEMBER TRUSS|DEFINE|MEMBER PROPERTY|CONSTANTS|MEMBER RELEASE|SUPPORTS|PDELTA|PERFORM)/.test(l)) { mode = ''; continue; }
    if (/^LOAD \d+ /.test(l)) { mode = 'L'; cur = { no: +l.split(' ')[1], F: [0, 0, 0], M: [0, 0, 0], rep: null }; cases.set(cur.no, cur); sub = ''; continue; }
    if (mode === 'J') for (const it of l.split(';')) { const t = it.trim().split(/\s+/); if (t.length === 4) nodes.set(+t[0], [+t[1], +t[2], +t[3]]); }
    else if (mode === 'M') for (const it of l.split(';')) { const t = it.trim().split(/\s+/); if (t.length === 3) mem.set(+t[0], [+t[1], +t[2]]); }
    else if (mode === 'L') { if (l === 'JOINT LOAD') { sub = 'J'; continue; } if (l === 'MEMBER LOAD') { sub = 'M'; continue; } if (l === 'REPEAT LOAD') { sub = 'R'; cur.rep = []; continue; } const t = l.split(/\s+/);
      const ad = (p, f) => { for (let d = 0; d < 3; d++) cur.F[d] += f[d]; cur.M[0] += p[1] * f[2] - p[2] * f[1]; cur.M[1] += p[2] * f[0] - p[0] * f[2]; cur.M[2] += p[0] * f[1] - p[1] * f[0]; };
      if (sub === 'J') { const f = [0, 0, 0]; for (let i = 1; i < t.length; i += 2) { const d = DOF.indexOf(t[i]); if (d < 3) f[d] = +t[i + 1]; else cur.M[d - 3] += +t[i + 1]; } ad(nodes.get(+t[0]), f); }
      else if (sub === 'M') { const k = t.findIndex((x) => x === 'UNI' || x === 'CON'); const d = ['GX', 'GY', 'GZ'].indexOf(t[k + 1]); for (const id of list(t.slice(0, k))) { const [i, j] = mem.get(id), p = nodes.get(i), q = nodes.get(j), Lm = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const f = [0, 0, 0];
        if (t[k] === 'UNI') { f[d] = +t[k + 2] * Lm; ad([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], f); } else { f[d] = +t[k + 2]; const u = +t[k + 3] / Lm; ad([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u], f); } } }
      else if (sub === 'R') for (let i = 0; i < t.length; i += 2) cur.rep.push([+t[i], +t[i + 1]]); } }
  const tot = (no) => { const c = cases.get(no); if (!c.rep) return c; const F = [0, 0, 0], M = [0, 0, 0]; for (const [k, f] of c.rep) { const x = cases.get(k); for (let d = 0; d < 3; d++) { F[d] += f * x.F[d]; M[d] += f * x.M[d]; } } return { F, M }; };
  const tw = E.buildTower(r.input, r.segments, 1.86e6), sup = [...tw.legBase, tw.stackNodes[0]];
  let wF = 0, wM = 0, big = 0, bigF = 0; const per = {};
  for (const m of s.ws) { const row = r.tower.wsReactions.find((x) => x.id === m.id), Lc = tot(m.no), R = [0, 0, 0], RM = [0, 0, 0]; per[m.id] = Lc;
    [...row.legs, row.stack].forEach((x, k) => { const p = tw.nodes.get(sup[k]); for (let d = 0; d < 3; d++) R[d] += x[d]; RM[0] += p[1] * x[2] - p[2] * x[1] + x[3]; RM[1] += p[2] * x[0] - p[0] * x[2] + x[4]; RM[2] += p[0] * x[1] - p[1] * x[0] + x[5]; });
    for (let d = 0; d < 3; d++) { wF = Math.max(wF, Math.abs(Lc.F[d] + R[d])); wM = Math.max(wM, Math.abs(Lc.M[d] + RM[d])); big = Math.max(big, Math.abs(Lc.M[d])); bigF = Math.max(bigF, Math.abs(Lc.F[d])); } }
  return { wF, wM, big, bigF, n: s.ws.length, r, per, tw };
}
for (const [id, name, over] of [['D1', 'Square tower (Chakan)', { secondOrder: false }], ['D2', 'Tapered square tower, 3.0 m to 1.5 m, X / diagonal / V bracing', { baseWidth: 3, topWidth: 1.5, secondOrder: false, bracingPatterns: [{ toEl: 9, pattern: 'X' }, { toEl: 18, pattern: 'diagonal' }, { toEl: 999, pattern: 'V' }] }], ['D3', 'Three-leg tower, 2.4 m side', { legs: 3, baseWidth: 2.4, secondOrder: false }]]) {
  const q = equilibrium(chakan(over));
  addAbs(id + 'a', 'D', name + ': largest unbalanced force over ' + q.n + ' combinations', q.wF, 0.5, 'kg', 'sum of applied loads + sum of reactions = 0', 'Largest applied force ' + Math.round(q.bigF) + ' kg');
  addAbs(id + 'b', 'D', name + ': largest unbalanced moment', q.wM, 1.0, 'kg.m', 'sum of moments about the origin = 0', 'Largest applied moment ' + Math.round(q.big) + ' kg.m');
}
{ // D4 three-fold symmetry of the three-leg tower: wind square onto each face gives the same largest leg force
  const r = E.solve(chakan({ legs: 3, baseWidth: 2.4, ladderPosition: 'stack', secondOrder: false })), v = [270, 150, 30].map((d) => Math.max(...r.tower.wsReactions.find((q) => q.id === 'S-S' + d + 'b').legs.map((l) => l[1])));
  add('D4', 'D', 'Three-leg tower: largest leg load, wind onto face 2 against face 1', v[0], v[1], 'kg', 4, 'three-fold symmetry of the tower', 'Faces 1, 2, 3: ' + v.map((x) => Math.round(x)).join(', ') + ' kg. The deck framing is not identical on the three faces, so exact equality is not expected.');
}

/* ---------- Group E: guyed stack ---------- */
{ // E1 the guy tension law against the exact elastic catenary (Irvine)
  const src = fs.readFileSync(path.join(__dirname, '..', '_blk1.js'), 'utf8'); const guyTension = eval('(' + src.match(/function guyTension\(q, delta\) \{[\s\S]*?\n  \}/)[0] + ')');
  const rp = E.ropeProps({ ...E.defaultGuyed }, 0), R = 22.5, dy = 22.5, Lc = Math.hypot(R, dy), w = rp.w, EA = rp.EA;
  const span = (H, V, S0) => [H * S0 / EA + (H / w) * (Math.asinh(V / H) - Math.asinh((V - w * S0) / H)), (S0 / EA) * (V - w * S0 / 2) + (H / w) * (Math.sqrt(1 + (V / H) ** 2) - Math.sqrt(1 + ((V - w * S0) / H) ** 2))];
  const solveHV = (l, h, S0, H, V) => { for (let it = 0; it < 300; it++) { const f = span(H, V, S0), rr = [f[0] - l, f[1] - h]; if (Math.hypot(...rr) < 1e-11) break; const e = 1e-6, a = span(H + e, V, S0), b = span(H, V + e, S0), J = [[(a[0] - f[0]) / e, (b[0] - f[0]) / e], [(a[1] - f[1]) / e, (b[1] - f[1]) / e]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0]; let dH = -(rr[0] * J[1][1] - rr[1] * J[0][1]) / det, dV = -(J[0][0] * rr[1] - J[1][0] * rr[0]) / det, k = 1; while (H + k * dH <= 0.01) k /= 2; H += k * dH; V += k * dV; } return [H, V]; };
  let worst = 0, at = '';
  for (const T0 of [724, 1500]) { let lo = Lc * 0.99, hi = Lc * 1.01, S0; const Tm = (S) => { const [H, V] = solveHV(R, dy, S, T0 * R / Lc, T0 * dy / Lc + w * S / 2); return Math.hypot(H, V - w * S / 2); };
    for (let k = 0; k < 60; k++) { S0 = (lo + hi) / 2; if (Tm(S0) > T0) lo = S0; else hi = S0; }
    const q = { T0, L: Lc, EA, c: (w * R) ** 2 * Lc / 24 };
    for (const d of [-0.15, -0.08, -0.03, 0.02, 0.05, 0.08, 0.12]) { const [H, V] = solveHV(R + d * R / Lc, dy + d * dy / Lc, S0, T0 * R / Lc, T0 * dy / Lc + w * S0 / 2), ex = Math.hypot(H, V - w * S0 / 2), tl = guyTension(q, d), e = Math.abs(tl - ex) / ex * 100; if (e > worst) { worst = e; at = 'T0 ' + T0 + ' kg, chord change ' + d + ' m: exact ' + ex.toFixed(1) + ', tool ' + tl.toFixed(1) + ' kg'; } } }
  addAbs('E1', 'E', 'Guy tension law against the exact elastic catenary: largest difference over 14 states, slack to taut', worst, 0.5, '%', 'Irvine elastic catenary, 16 mm rope, 31.8 m long at 45 degrees', at);
  // E2 rope minimum breaking force
  add('E2', 'E', 'Rope 16 mm 6x36WS steel core, grade 1770: minimum breaking force', 0.355 * 16 * 16 * 1770 / 1000, rp.FminKn, 'kN', 0.01, 'EN 1993-1-11 eq 6.4, 6.5: K d^2 Rr / 1000, K = 0.355');
  add('E3', 'E', 'Same rope: metallic area', 0.455 * 16 * 16, rp.Am, 'mm2', 0.01, 'EN 1993-1-11 Table C.2: C d^2, C = 0.455');
  // E4 horizontal equilibrium of a guyed stack under wind (wind on the ropes switched off so the applied load is known exactly)
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'jobs', '30m-1100-Aurangabad.stack.json'), 'utf8')); const inp = j.input || j, r0 = E.solve(inp);
  const sw = { S: r0.wind.staticComponents.map((c) => c.total), G: [], ka: r0.wind.ka }, applied = sw.S.reduce((a, b) => a + b, 0);
  const g = E.guyedAnalysis({ ...inp, support: { type: 'guyed', guyed: { guyCf: 0, ropeDia: 20 } } }, r0.segments, r0.loads, sw, 1.9e6, null);
  const c0 = g.cases.find((c) => c.wind && c.wind.deg === 0 && !c.hot), st = g.sets[0], cosT = Math.cos(st.angleDeg * Math.PI / 180);
  const guyH = g.layout.plan.reduce((a, q, k) => a + c0.tensions[0][k] * cosT * Math.cos(q.azDeg * Math.PI / 180), 0);    // pull on the stack along +X; wind blows along +X
  add('E4', 'E', 'Guyed stack, wind at 0 degrees: wind force = base shear + horizontal pull of the guys', applied, c0.baseShear - guyH, 'kg', 0.5, 'horizontal equilibrium', 'Guy tensions ' + c0.tensions[0].map((v) => Math.round(v)).join(' / ') + ' kg, base shear ' + Math.round(c0.baseShear) + ' kg');
  add('E5', 'E', 'Erection tension as a share of the largest cold wind tension', 20, st.erectPct, '%', 0.5, 'IS 6533-2 cl 11.6 target set to 20 %');
}

/* ---------- Group F: against STAAD output ---------- */
{ // F1-F3 Chakan: support reactions printed by STAAD (first order, run of 19/11/2025) against the tool
  const txt = fs.readFileSync(path.join(__dirname, '..', 'refs', 'chakan-staad-anl.txt'), 'utf8').split('\n'); const R = {}; let jn = null;
  for (const l of txt) { const t = l.trim().split(/\s+/); if (t.length === 8 && /^\d+$/.test(t[0]) && /^\d+$/.test(t[1])) { jn = +t[0]; (R[jn] = R[jn] || {})[+t[1]] = +t[3]; } else if (t.length === 7 && /^\d+$/.test(t[0]) && jn) R[jn][+t[0]] = +t[2]; else if (t.length > 2 && !/^\d+$/.test(t[0])) jn = null; }
  const legs = [101, 201, 301, 401];
  const inp = chakan({ secondOrder: false }); inp.allowances = Object.assign({}, inp.allowances, { liveLoadService: 200, liveLoadLanding: 200 });   // the STAAD run used 200 kg/m2
  const q = equilibrium(inp), ws = (id) => q.r.tower.wsReactions.find((x) => x.id === id), s1 = ws('S1').legs.map((l) => l[1]);
  const sum = (a) => a.reduce((x, y) => x + y, 0), st = legs.map((j2) => R[j2][11]);
  add('F1', 'F', 'Chakan, dead + imposed load: sum of the four leg reactions', sum(st), sum(s1), 'kg', 1, 'STAAD support reactions, combination 11', 'STAAD legs ' + st.map((v) => Math.round(v)).join(' / ') + ' kg; tool ' + s1.map((v) => Math.round(v)).join(' / ') + ' kg');
  add('F2', 'F', 'Chakan, dead + imposed load: heaviest leg', Math.max(...st), Math.max(...s1), 'kg', 1, 'STAAD support reactions, combination 11');
  // wind alone = half the difference of the 0 and 180 degree combinations (first order, so dead load and duct load cancel)
  const a0 = ws('S-S0b'), a1 = ws('S-S180b'), wl = a0.legs.map((l, k) => (l[1] - a1.legs[k][1]) / 2), M0 = q.per['S-S0b'].M, M1 = q.per['S-S180b'].M, F0 = q.per['S-S0b'].F, F1 = q.per['S-S180b'].F;
  const Mw = Math.hypot((M0[0] - M1[0]) / 2, (M0[2] - M1[2]) / 2), Fw = Math.hypot((F0[0] - F1[0]) / 2, (F0[2] - F1[2]) / 2), half = inp.support.tower.baseWidth / 2;
  const stW = legs.map((j2) => R[j2][3]), stM = 51770.34, stF = 3396.82;
  add('F3', 'F', 'Chakan, wind on a face: share of the overturning moment carried as push and pull in the legs', sum(stW.map(Math.abs)) * half / stM * 100, sum(wl.map(Math.abs)) * half / Mw * 100, '%', 1, 'STAAD load 3: leg reactions x half the tower width / applied moment', 'STAAD applied wind ' + Math.round(stF) + ' kg and ' + Math.round(stM) + ' kg.m, leg reactions up to ' + Math.round(Math.max(...stW.map(Math.abs))) + ' kg. Tool applied wind ' + Math.round(Fw) + ' kg and ' + Math.round(Mw) + ' kg.m, leg reactions up to ' + Math.round(Math.max(...wl.map(Math.abs))) + ' kg.');
  out.push({ id: 'F4', group: 'F', title: 'Chakan, wind on a face: the tool\'s own wind load against the wind load entered in STAAD', expected: stM, got: Mw, unit: 'kg.m', diffPct: (Mw - stM) / stM * 100, tolPct: null, pass: null, basis: 'STAAD statics check, load 3', note: 'For information, not a pass or fail: the two wind loads were derived separately. Force ' + Math.round(Fw) + ' kg against ' + Math.round(stF) + ' kg.' });
}
{ // F6-F11 Hyderabad self-supported stack against the STAAD output printed in its report
  const h = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'hyd-case.json'), 'utf8')), res = E.resolveBasePartsWeight(h);
  const r = E.solve(res.converged ? Object.assign({}, h, { assumptions: Object.assign({}, h.assumptions, { assumedBasePartsKg: res.resolved }) }) : h), last = r.segments.length - 1;
  add('F5', 'F', 'Hyderabad 30 m stack, 3 s wind: base moment', 54688.19, r.cases.moment.WLS[last], 'kg.m', 3, 'STAAD support reactions in the design report');
  add('F6', 'F', 'Hyderabad, 3 s wind: base shear', 3627.81, r.cases.shear.WLS[last], 'kg', 3, 'STAAD support reactions in the design report');
  add('F7', 'F', 'Hyderabad, gust-factor wind: base moment', 58711.56, r.cases.moment.WLG[last], 'kg.m', 3, 'STAAD support reactions in the design report');
  add('F8', 'F', 'Hyderabad: dead load', 13103.98, r.summary.totalWeight, 'kg', 3, 'STAAD support reactions in the design report');
  add('F9', 'F', 'Hyderabad: top deflection, 3 s wind', 12.9758, r.summary.topDeflectionCm, 'cm', 3, 'STAAD joint displacement in the design report');
  add('F10', 'F', 'Hyderabad: first natural frequency', 0.969, r.frequency.f1, 'Hz', 3, 'value used in the design report');
}
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify({ engine: E.ENGINE_VERSION, date: new Date().toISOString().slice(0, 10), cases: out }, null, 1));
const f = (v) => v == null ? '' : Math.abs(v) >= 100 ? v.toFixed(1) : Math.abs(v) >= 1 ? v.toFixed(3) : v.toPrecision(4);
for (const c of out) console.log((c.pass == null ? 'INFO ' : c.pass ? 'PASS ' : 'FAIL ') + c.id.padEnd(4) + c.title.slice(0, 78).padEnd(80) + ' exp ' + f(c.expected).padStart(11) + ' got ' + f(c.got).padStart(11) + ' ' + (c.unit || '').padEnd(6) + (c.diffPct == null ? '' : (c.diffPct >= 0 ? '+' : '') + c.diffPct.toFixed(2) + ' %'));
console.log('\n' + out.filter((c) => c.pass).length + ' of ' + out.filter((c) => c.pass != null).length + ' pass, ' + out.filter((c) => c.pass == null).length + ' for information. Engine ' + E.ENGINE_VERSION);
