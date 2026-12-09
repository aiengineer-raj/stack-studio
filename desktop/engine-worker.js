/*
 * Background analysis thread. Runs the compiled engine (engine.jsc) in a worker_threads thread so a full solve
 * does not freeze the window. The preload starts it; the page talks to it through window.stackEngine.
 *
 * It runs exactly what the page's solve() wrapper runs (base-parts weight iteration, then the converged solve) and
 * sends the result back as plain data - a tower result's helper functions (modes.dofOf/nodeOf, tower.staadFile)
 * cannot cross a thread boundary, so they are turned into plain data here and rebuilt on the page (reviveResult).
 */
'use strict';
const path = require('path');
const { parentPort } = require('worker_threads');
require('bytenode');
const Engine = require(path.join(__dirname, 'engine.jsc'));

function packSolve(r) {
  if (r && r.tower) {
    if (typeof r.tower.staadFile === 'function') {
      try { r.tower.__staad = r.tower.staadFile(); }
      catch (e) { r.tower.__staadError = String((e && e.message) || e); }
      delete r.tower.staadFile;
    }
    const ms = r.tower.modes;
    if (ms && typeof ms.dofOf === 'function') {
      const n = ms.Md ? ms.Md.length : 0, dof = new Array(n), node = new Array(n);
      for (let a = 0; a < n; a++) { dof[a] = ms.dofOf(a); node[a] = ms.nodeOf(a); }
      delete ms.dofOf; delete ms.nodeOf; ms.__dof = dof; ms.__node = node;
    }
  }
  return r;
}

parentPort.on('message', (msg) => {
  if (!msg || msg.type !== 'solve') return;
  const id = msg.id;
  try {
    Engine.setProgress((stage, frac) => parentPort.postMessage({ type: 'progress', id, stage, frac }));
    const input = msg.input;
    const resolution = Engine.resolveBasePartsWeight(input);
    let r;
    if (resolution.converged) {
      r = Engine.solve(Object.assign({}, input, {
        assumptions: Object.assign({}, input.assumptions, { assumedBasePartsKg: resolution.resolved })
      }));
    } else {
      r = Engine.solve(input);
    }
    Engine.setProgress(null);
    parentPort.postMessage({ type: 'done', id, result: packSolve(r), resolution });
  } catch (e) {
    Engine.setProgress(null);
    parentPort.postMessage({ type: 'error', id, message: String((e && e.message) || e) });
  }
});
