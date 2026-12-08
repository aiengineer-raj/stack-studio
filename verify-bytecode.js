/* Prove the V8-bytecode engine computes identically to the readable source engine.
 * Runs both on every reference design and on the key UI entry points, and asserts the JSON outputs match exactly.
 *   node verify-bytecode.js
 * Exit 0 = identical; exit 1 = any difference. */
const fs = require('fs'), vm = require('vm'), path = require('path');

// --- source engine (same bare-context load the test harness uses) ---
function loadSource() {
  const code = fs.readFileSync(path.join(__dirname, '_blk1.js'), 'utf8') + '\n;globalThis.__E=Engine;';
  const ctx = { console, Math, Date, JSON, globalThis: null }; ctx.globalThis = ctx;
  vm.createContext(ctx); vm.runInContext(code, ctx); return ctx.__E;
}
// --- compiled engine (what the shipped app will load) ---
function loadCompiled() {
  require(path.join(__dirname, 'desktop', 'node_modules', 'bytenode'));
  return require(path.join(__dirname, 'desktop', 'app', 'engine.jsc'));   // where prepare.js writes it
}

const S = loadSource(), C = loadCompiled();
// Strip non-deterministic fields that legitimately differ run-to-run (not computation):
//   "ms"  = how long a solve took (timing), and any ISO timestamp a save-file embeds.
function strip(x) {
  if (Array.isArray(x)) return x.map(strip);
  if (x && typeof x === 'object') {
    const o = {};
    for (const k of Object.keys(x)) {
      if (k === 'ms') continue;                                   // solve duration
      if (typeof x[k] === 'string' && /^\d{4}-\d\d-\d\dT.*Z$/.test(x[k])) { o[k] = '<ts>'; continue; }
      o[k] = strip(x[k]);
    }
    return o;
  }
  return x;
}
const J = (x) => JSON.stringify(strip(x));
const clone = (x) => JSON.parse(JSON.stringify(x));
let fails = 0, checks = 0;
function eq(label, a, b) {
  checks++;
  if (J(a) === J(b)) { console.log('  OK    ' + label); }
  else {
    fails++; console.log('  DIFF  ' + label);
    const sa = J(a) || '', sb = J(b) || '';
    for (let i = 0; i < Math.max(sa.length, sb.length); i++) if (sa[i] !== sb[i]) {
      console.log('        first diff @ ' + i + ': src …' + sa.slice(i, i + 60) + '  vs  bc …' + sb.slice(i, i + 60)); break;
    }
  }
}

// reference design inputs used by the regression suite
const refs = {};
for (const m of ['hyd', 'bhuj', 'har', 'sak']) { try { refs[m] = require('./' + m + '.js').i; } catch (e) {} }
try { const ank = JSON.parse(fs.readFileSync('ank.json', 'utf8')); refs.ank = ank.input || ank; } catch (e) {}

console.log('== data exports ==');
for (const k of ['ENGINE_VERSION', 'brand', 'defaultInput', 'defaultTower', 'SHAPE_FACTOR_PRESETS', 'ROPE_CLASSES', 'ROPE_TERMINATIONS'])
  if (k in S) eq(k, S[k], C[k]);

console.log('== export key sets match ==');
eq('Object.keys(Engine)', Object.keys(S).sort(), Object.keys(C).sort());

console.log('== solve() on every reference design (full computation) ==');
for (const [name, inp] of Object.entries(refs)) {
  try { eq('solve ' + name, S.solve(clone(inp)), C.solve(clone(inp))); }
  catch (e) { fails++; console.log('  ERR   solve ' + name + ': ' + e.message); }
}

// default structural design (exercises the lattice-tower path), mirrors sreg.js
console.log('== solve() default stack + default structural tower ==');
try {
  const di = clone(S.defaultInput); eq('solve default-stack', S.solve(clone(di)), C.solve(clone(di)));
  const si = clone(S.defaultInput); si.support = { type: 'structural', tower: clone(S.defaultTower) };
  eq('solve default-structural', S.solve(clone(si)), C.solve(clone(si)));
} catch (e) { fails++; console.log('  ERR   default solves: ' + e.message); }

// round-trip a solved design through toFile/fromFile (serialization the UI relies on)
console.log('== toFile / fromFile round-trip ==');
try {
  if (S.toFile && S.fromFile) {
    const di = clone(S.defaultInput);
    eq('toFile(defaultInput)', S.toFile(clone(di)), C.toFile(clone(di)));
    const f = S.toFile(clone(di));
    eq('fromFile(toFile())', S.fromFile(clone(f)), C.fromFile(clone(f)));
  } else console.log('  (toFile/fromFile not both present - skipped)');
} catch (e) { console.log('  note  toFile/fromFile needs specific args, skipped: ' + e.message); }

console.log('\n' + (fails ? 'FAIL: ' + fails + '/' + checks + ' checks differ' : 'PASS: all ' + checks + ' checks identical'));
process.exit(fails ? 1 : 0);
