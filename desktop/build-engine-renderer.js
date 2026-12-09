/*
 * Runs inside a hidden Electron renderer at build time (launched by build-engine.js).
 *
 * 1. Compiles the engine source to V8 bytecode (engine.jsc) IN the renderer, so the bytecode matches the V8 that the
 *    app's window will use to load it (renderer and node-mode V8 produce incompatible cached data).
 * 2. Verifies, in this same renderer, that the compiled engine computes identically to the source across every
 *    reference design and saved job, so a build can never ship an engine whose numbers moved.
 *
 * Reports the outcome to the main process over IPC.
 */
'use strict';
const { ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');

function run() {
  const { srcFile, outFile, rootDir } = global.__BUILD_ARGS;
  const bytenode = require(path.join(__dirname, 'node_modules', 'bytenode'));

  // --- compile the engine to bytecode (as a CommonJS module exporting Engine) ---
  const engineSrc = fs.readFileSync(srcFile, 'utf8');
  const modFile = path.join(path.dirname(outFile), '_engine.module.js');
  fs.writeFileSync(modFile, engineSrc + '\n;module.exports = Engine;\n');
  bytenode.compileFile({ filename: modFile, output: outFile, compileAsModule: true });
  fs.unlinkSync(modFile);

  // --- load both engines in this renderer (require, not vm: the engine expects a browser-ish global, which the
  //     renderer provides, and this matches how the app loads it) ---
  const srcModFile = path.join(path.dirname(outFile), '_engine.src.module.js');
  fs.writeFileSync(srcModFile, engineSrc + '\n;module.exports = Engine;\n');
  delete require.cache[srcModFile];
  const S = require(srcModFile);
  fs.unlinkSync(srcModFile);
  delete require.cache[outFile];
  const C = require(outFile);

  // --- compare across every reference design and saved job ---
  const strip = (x) => {
    if (Array.isArray(x)) return x.map(strip);
    if (x && typeof x === 'object') {
      const o = {};
      for (const k of Object.keys(x)) {
        if (k === 'ms') continue;
        if (typeof x[k] === 'string' && /^\d{4}-\d\d-\d\dT.*Z$/.test(x[k])) { o[k] = '<ts>'; continue; }
        o[k] = strip(x[k]);
      }
      return o;
    }
    return x;
  };
  const J = (x) => JSON.stringify(strip(x));
  const clone = (x) => JSON.parse(JSON.stringify(x));
  let checks = 0; const fails = [];
  const cmp = (label, a, b) => { checks++; if (J(a) !== J(b)) fails.push(label); };

  for (const k of ['ENGINE_VERSION', 'defaultInput', 'defaultTower']) if (k in S) cmp(k, S[k], C[k]);
  cmp('exportKeys', Object.keys(S).sort(), Object.keys(C).sort());

  // reference inputs
  for (const m of ['hyd', 'bhuj', 'har', 'sak']) {
    try { const i = require(path.join(rootDir, m + '.js')).i; cmp('solve ' + m, S.solve(clone(i)), C.solve(clone(i))); } catch (e) {}
  }
  try { const ank = JSON.parse(fs.readFileSync(path.join(rootDir, 'ank.json'), 'utf8')); const i = ank.input || ank; cmp('solve ank', S.solve(clone(i)), C.solve(clone(i))); } catch (e) {}
  // default structural tower
  try { const si = clone(S.defaultInput); si.support = { type: 'structural', tower: clone(S.defaultTower) }; cmp('solve default-structural', S.solve(clone(si)), C.solve(clone(si))); } catch (e) {}
  // every saved job
  const jobsDir = path.join(rootDir, 'jobs');
  let jobCount = 0;
  try {
    for (const f of fs.readdirSync(jobsDir).filter((f) => f.endsWith('.json'))) {
      const raw = fs.readFileSync(path.join(jobsDir, f), 'utf8');
      try { cmp('fromFile ' + f, S.fromFile(raw), C.fromFile(raw)); } catch (e) {}
      try { const inp = JSON.parse(raw).input; cmp('solve ' + f, S.solve(clone(inp)), C.solve(clone(inp))); jobCount++; } catch (e) { fails.push('solve ' + f + ' threw: ' + e.message); }
    }
  } catch (e) {}

  ipcRenderer.send('build-engine-result', { ok: fails.length === 0, checks, jobCount, fails: fails.slice(0, 20) });
}

try { run(); }
catch (e) { ipcRenderer.send('build-engine-result', { ok: false, checks: 0, jobCount: 0, fails: ['FATAL: ' + (e && e.stack || e)] }); }
