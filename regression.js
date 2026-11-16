/* Stack Studio regression test against four reference designs.
   Run:  node regression.js            -> compare with saved baseline and with the reports
         node regression.js --update   -> re-save the baseline (do this only after reviewing a change)
   Two checks per metric:
     DRIFT  the tool's value moved >0.5 % from the saved baseline (any code change shows up here)
     BAND   the tool is outside the agreed tolerance of the report value (known gaps are tagged GAP, not failed) */
const fs = require('fs');
const E = require('./harness.js');
const hyd = require('./hyd.js'), bhuj = require('./bhuj.js'), har = require('./har.js'), sak = require('./sak.js');
const clone = (x) => JSON.parse(JSON.stringify(x));
const sec = (r, els) => els.map((e) => r.segments.findIndex((s) => Math.abs(s.elBottom - e) < 1e-6));
const wl = (r, key, els) => { const j = sec(r, els); return r.cases.moment[key][j[j.length - 1]]; };

function dyn(i, extra) {
  const x = clone(i);
  x.assumptions.concreteAllowableKgCm2 = 43; x.assumptions.concreteModularRatio = 12;
  Object.assign(x.assumptions, extra || {});
  return x;
}
const common = (r) => ({
  designMoment: r.summary.designMoment, designShear: r.summary.designShear, G: r.gust.G, f1: r.frequency.f1,
  deflection: r.summary.topDeflectionCm, boltLoad: r.base.boltLoad, basePlateStress: r.base.basePlateStress,
  gussetStress: r.base.gussetStress, embedment: r.base.embedmentBondRequired, totalWeight: r.summary.totalWeight
});

const CASES = [
  { name: 'Hyderabad 30 m x 1000 (STAAD report)', input: () => { const x = dyn(hyd.i, { elasticModulus: 1848844, femSolver: 1 }); x.materials.foundationBoltGrade = '4.8'; return x; },
    base: (r) => wl(r, 'WLS', [0]),
    report: { designMoment: [59272, 'EDITION'], designMomentAtReportG: [59272, 3], designShear: [3768, 5], G: [2.265, 5], f1: [0.969, 2], deflection: [12.98, 3], boltLoad: [9064, 3], basePlateStress: [1551, 8], gussetStress: [264, 'GAP'], embedment: [680, 3] } },
  { name: 'HLL Bhuj 18 m x 400 (Dynastac)', input: () => dyn(bhuj.i, { assumedBasePartsKg: 545 }), baseEls: [0],
    report: { designMoment: [15977, 'GAP'], designMomentAtReportG: [15977, 'GAP'], designShear: [1751, 'GAP'], G: [4.292, 'EDITION'], f1: [1.4587, 7], deflection: [8.97, 3], boltLoad: [7397, 'GAP'], basePlateStress: [1315, 'GAP'], gussetStress: [313.5, 'GAP'], embedment: [722, 'GAP'] } },
  { name: 'Haridwar 41 m x 650 (Dynastac)', input: () => dyn(har.i), baseEls: [0],
    report: { designMoment: [117485, 'EDITION'], designMomentAtReportG: [117485, 'GAP'], designShear: [5511, 3], G: [2.693, 'EDITION'], f1: [0.9835, 'GAP'], deflection: [20.21, 'GAP'], boltLoad: [7834, 'GAP'], basePlateStress: [1304, 9], gussetStress: [258.2, 'GAP'], embedment: [587.4, 'GAP'] } },
  { name: 'Sakshi Agro 30 m x 400 (Dynastac)', input: () => dyn(sak.i), baseEls: [0],
    report: { designMoment: [29751, 'EDITION'], designMomentAtReportG: [29751, 'GAP'], designShear: [1799, 4], G: [2.992, 'EDITION'], f1: [0.828, 'GAP'], deflection: [13.82, 3], boltLoad: [6230, 'GAP'], basePlateStress: [1561, 4], gussetStress: [314, 'GAP'], embedment: [467.2, 'GAP'] } }
];
// anchor plate share per report: Bhuj 40 %, others 50 %  (affects anchor plate checks only)
CASES[1].extraAssump = { anchorPlateLoadShare: 0.4 };
CASES[0].extraAssump = { anchorPlateLoadShare: 0.5 };
CASES[2].extraAssump = { anchorPlateLoadShare: 0.5 };
CASES[3].extraAssump = { anchorPlateLoadShare: 0.5 };

const baselineFile = 'regression.baseline.json';
const baseline = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, 'utf8')) : {};
const update = process.argv.includes('--update');
const out = {}; let fail = 0, gaps = 0, drift = 0;
for (const c of CASES) {
  const x = c.input(); Object.assign(x.assumptions, c.extraAssump || {});
  let r; try { r = E.solve(x); } catch (e) { console.log('CRASH', c.name, e.message); fail++; continue; }
  const m = common(r);
  m.anchorBearing = r.base.anchorPlateBearingStress;
  m.designMomentAtReportG = m.designMoment * c.report.G[0] / m.G;   // design moment rescaled to the report's own gust factor
  out[c.name] = m;
  console.log('\n' + c.name);
  for (const k of Object.keys(m)) {
    const rep = c.report[k]; const b = baseline[c.name]?.[k];
    const dr = b != null && Math.abs(m[k] / b - 1) > 0.005;
    let tag = '';
    let diff = '';
    if (rep) { const d = (m[k] / rep[0] - 1) * 100; diff = d.toFixed(1).padStart(7) + '%';
      if (rep[1] === 'GAP' || rep[1] === 'EDITION') { tag = rep[1]; gaps++; } else if (Math.abs(d) > rep[1]) { tag = 'OUT-OF-BAND'; fail++; } else tag = 'ok'; }
    if (dr) { drift++; tag += ' DRIFT'; }
    console.log('  ' + k.padEnd(16) + m[k].toFixed(2).padStart(12) + (rep ? String(rep[0]).padStart(12) : ''.padStart(12)) + diff.padStart(9) + '  ' + tag);
  }
}
if (update) { fs.writeFileSync(baselineFile, JSON.stringify(out, null, 1)); console.log('\nbaseline saved'); }
else { console.log(`\n${fail} out-of-band, ${drift} drifted from baseline, ${gaps} known gaps tracked`); process.exitCode = fail || (Object.keys(baseline).length && drift) ? 1 : 0; }
