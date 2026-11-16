/* Hyderabad 30 m x 1000: Stack Studio against the STAAD output printed in the report (Annexure 1 / section 11).
   Run: node staad-compare.js   (writes staad-compare-hyderabad.html as well) */
const E = require('./harness.js'); const h = JSON.parse(require('fs').readFileSync(__dirname + '/hyd-case.json', 'utf8'));
// Same path as the app: resolve the base-parts weight first, then solve.
const res = E.resolveBasePartsWeight(h);
const r = E.solve(res.converged ? Object.assign({}, h, { assumptions: Object.assign({}, h.assumptions, { assumedBasePartsKg: res.resolved }) }) : h);
const pct = (a, b) => (b ? (a - b) / b * 100 : NaN);
const f = (x, d = 2) => (x == null || isNaN(x) ? '-' : Number(x).toFixed(d));
const rows = [];   // {group, item, tool, staad, unit}
const add = (group, item, tool, staad, unit, d = 2) => rows.push({ group, item, tool, staad, unit, d });

// 1 Support reactions at the base (STAAD section 11, kg and kg*m)
const last = r.segments.length - 1;
add('Support reactions', 'Dead load (uncorroded) Fy', r.summary.totalWeight, 13103.98, 'kg', 0);
add('Support reactions', 'Wind 3 s static: base moment', r.cases.moment.WLS[last], 54688.19, 'kg*m', 0);
add('Support reactions', 'Wind GEF: base moment', r.cases.moment.WLG[last], 58711.56, 'kg*m', 0);
add('Support reactions', 'Wind 3 s static: base shear', r.cases.shear.WLS[last], 3627.81, 'kg', 0);
add('Support reactions', 'Wind GEF: base shear', r.cases.shear.WLG[last], 3569.52, 'kg', 0);
add('Support reactions', 'Design moment (GEF + duct)', r.summary.designMoment, 59271.56, 'kg*m', 0);

// 2 Deflection and frequency
add('Dynamics', 'Top deflection, wind 3 s (cm)', r.summary.topDeflectionCm, 12.9758, 'cm', 2);
add('Dynamics', 'Natural frequency used in the report', r.frequency.f1, 0.969, 'Hz', 3);
add('Dynamics', 'STAAD Rayleigh freq. (load 9, own mass set)', r.fem.momentAreaF1, 0.93016, 'Hz', 3);

// 3 Modes in the across-wind (Z) direction, STAAD load case 8; modes 2, 4, 6, 8
const z = [
  { T: 1.08594, mp: 55.72, sa: 1.53833, V: 365.04, M: 8641.81 },
  { T: 0.21473, mp: 23.38, sa: 2.49830, V: 248.69, M: 2347.59 },
  { T: 0.08103, mp: 7.93, sa: 2.21393, V: 74.74, M: 464.08 },
  { T: 0.04364, mp: 6.15, sa: 1.65354, V: 43.31, M: 198.53 }
];
const m = r.seismic.spectrum ? r.seismic.spectrum.modes : [];
z.forEach((s, i) => {
  const t = m[i] || {}; const n = i + 1;
  add('Seismic modes (Z)', `Mode ${n}: period`, t.period, s.T, 's', 3);
  add('Seismic modes (Z)', `Mode ${n}: mass participation`, t.massParticipation * 100, s.mp, '%', 1);
  add('Seismic modes (Z)', `Mode ${n}: spectral acceleration`, t.sa, s.sa, 'g', 3);
  add('Seismic modes (Z)', `Mode ${n}: modal base shear`, t.baseShear, s.V, 'kg', 1);
  add('Seismic modes (Z)', `Mode ${n}: modal base moment`, t.baseMoment, s.M, 'kg*m', 0);
});
add('Seismic total (Z)', 'Zero-period (missing mass) shear', r.seismic.spectrum.zpaBaseShear, 42.24, 'kg', 1);
add('Seismic total (Z)', 'SRSS base shear', r.seismic.baseShear, 452.05, 'kg', 1);

let out = '', grp = '';
for (const x of rows) {
  if (x.group !== grp) { grp = x.group; out += `\n${grp}\n`; }
  const d = pct(x.tool, x.staad);
  out += `  ${x.item.padEnd(36)} ${f(x.tool, x.d).padStart(10)} ${f(x.staad, x.d).padStart(10)} ${x.unit.padEnd(5)} ${isNaN(d) ? '' : (d >= 0 ? '+' : '') + f(d, 1) + '%'}\n`;
}
console.log('Hyderabad 30 m x 1000: Stack Studio vs STAAD (report)\n' + out);

const cls = (d) => (isNaN(d) ? '' : Math.abs(d) <= 3 ? 'ok' : Math.abs(d) <= 10 ? 'warn' : 'bad');
let html = `<!doctype html><meta charset=utf-8><title>Hyderabad STAAD comparison</title><style>body{font:14px system-ui;margin:24px;max-width:860px}table{border-collapse:collapse;width:100%}td,th{padding:5px 10px;border-bottom:1px solid #ddd;text-align:right}td:first-child,th:first-child{text-align:left}h3{margin:22px 0 4px}.ok{color:#176b2c}.warn{color:#9a6700}.bad{color:#b42318}</style><h2>Hyderabad 30 m x 1000: Stack Studio vs STAAD</h2><p>STAAD values are read from the report (section 11 and Annexure 1). Green within 3%, amber within 10%.</p>`;
grp = '';
for (const x of rows) {
  if (x.group !== grp) { if (grp) html += '</table>'; grp = x.group; html += `<h3>${grp}</h3><table><tr><th>Item</th><th>Stack Studio</th><th>STAAD</th><th>Unit</th><th>Diff</th></tr>`; }
  const d = pct(x.tool, x.staad);
  html += `<tr><td>${x.item}</td><td>${f(x.tool, x.d)}</td><td>${f(x.staad, x.d)}</td><td>${x.unit}</td><td class="${cls(d)}">${isNaN(d) ? '' : (d >= 0 ? '+' : '') + f(d, 1) + '%'}</td></tr>`;
}
require('fs').writeFileSync('staad-compare-hyderabad.html', html + '</table>');
