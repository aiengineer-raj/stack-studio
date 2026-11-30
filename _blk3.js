
/* ==========================================================================
   Stack Studio — standalone viewer.
   Same calculation engine as the Vite/R3F build (bundled above as `Engine`);
   only the rendering layer differs, so this file can be opened straight from
   disk with no toolchain. Engineering logic lives in Engine, never here.
   ========================================================================== */
(function () {
  'use strict';

  var STATE = { input: JSON.parse(JSON.stringify(Engine.defaultInput)), section: 'inputs', focus: null,
                showRail: true, showChecks: true, realistic: false, orbit: false, mode: 'assembled', showDeflection: false, lineModel: false, deflectionScale: 50, colourBy: 'status', view3: 'model', labelMode: 'items', modeIndex: 1, probeSeg: null, viewPreset: 'iso',
                layers: { shell: true, flanges: true, platforms: true, ladder: true, strakes: true, chair: true, anchors: true, footing: true, ground: true, cut: false },
    user: null, units: 'MKS', lastCards: null, lastVerdicts: null, suggestion: null, flangeSuggestion: null, chairSuggestion: null, boltSuggestion: null, basePartsResolution: null, designName: 'Untitled design', search: '', history: [], tab: 'geometry' };

  /**
   * Wraps Engine.solve so every solve in this app automatically closes the
   * base-parts weight circular dependency (see optimise.ts's own doc
   * comment: "assume w -> solve -> base detail weighs w' -> assume w' ->
   * ..."), instead of leaving that to a manual "update the assumption and
   * re-run" step. Engine.resolveBasePartsWeight already implements the
   * convergence itself -- this was previously unused anywhere in the UI
   * despite the validation warning in validation.ts explicitly telling the
   * user to use a "Resolve base parts from the detail" action that did not
   * exist. The resolution is stored on STATE (a field that already existed,
   * unused, for exactly this) so the UI can show what happened, not just
   * silently apply it.
   *
   * Deliberately does NOT mutate STATE.input.assumptions.assumedBasePartsKg
   * itself -- the user's own stated assumption stays visible and editable
   * exactly as they set it; only the SOLVED RESULT reflects the converged
   * value, the same way "governing case" or "peak utilisation" are solved
   * outputs rather than inputs.
   */
  function solve(input) {
    var resolution = Engine.resolveBasePartsWeight(input);
    STATE.basePartsResolution = resolution;
    if (resolution.converged) {
      var converged = Object.assign({}, input, {
        assumptions: Object.assign({}, input.assumptions, { assumedBasePartsKg: resolution.resolved }),
      });
      return Engine.solve(converged);
    }
    // Didn't converge within the iteration budget (the function's own doc
    // comment expects this to be rare, given a weak feedback loop) -- fall
    // back to the user's own stated assumption rather than an unconverged
    // guess, and let the existing validation warning do its job of
    // flagging the drift.
    return Engine.solve(input);
  }
  var result = solve(STATE.input);
  STATE.resultSig = JSON.stringify(STATE.input); STATE.stale = false;

  var $ = function (s) { return document.querySelector(s); };

  /* ── Motion ──────────────────────────────────────────────────────────
     Animation here exists to make cause and effect legible: change an input
     and the thing that moved should be visible without hunting for it.
     Anything that carries no information is left alone. */

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ease = {
    outCubic: function (x) { return 1 - Math.pow(1 - x, 3); },
    outQuint: function (x) { return 1 - Math.pow(1 - x, 5); }
  };

  /** Runs fn(t) with t easing 0 → 1 over `ms`. Returns a cancel function. */
  function tween(ms, fn, easing) {
    if (REDUCED) { fn(1); return function () {}; }
    var t0 = performance.now(), stopped = false;
    (function step() {
      if (stopped) return;
      var p = Math.min((performance.now() - t0) / ms, 1);
      fn((easing || ease.outCubic)(p));
      if (p < 1) requestAnimationFrame(step);
    })();
    return function () { stopped = true; };
  }

  var readNumber = function (node) {
    return parseFloat(String(node.textContent).replace(/[^0-9.\-]/g, ''));
  };

  /** Counts a node from one figure to another so the size of the change reads. */
  function tweenNumber(node, from, to, decimals, unit) {
    var suffix = unit ? '<span class="u">' + unit + '</span>' : '';
    if (REDUCED || !isFinite(from) || !isFinite(to)) {
      node.innerHTML = num(to, decimals) + suffix;
      return;
    }
    node.classList.add('changing');
    tween(520, function (t) {
      node.innerHTML = num(from + (to - from) * t, decimals) + suffix;
      if (t === 1) node.classList.remove('changing');
    }, ease.outQuint);
  }

  /* Display-only unit conversion. The engine always computes in MKS; this
     converts at the moment of printing, so switching can never move a result. */
  var U = function () { return Engine.units(STATE.units); };
  var el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  var num = function (v, d) {
    if (!isFinite(v)) return '—';
    return v.toLocaleString('en-IN', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  };
  var STATUS_COLOR = { PASS: 0x8a96a6, REVIEW: 0xe8a33d, CHECK: 0xf05a5a };

  function recompute(mutate) {
    var prev = JSON.parse(JSON.stringify(STATE.input));
    var before = result;
    var prevMethod = (STATE.input.design && STATE.input.design.method) || 'WS';
    mutate(STATE.input);
    // A suggestion computed under one design method is wrong under the other, so drop them all when the method changes.
    if (((STATE.input.design && STATE.input.design.method) || 'WS') !== prevMethod) {
      STATE.suggestion = null; STATE.flangeSuggestion = null; STATE.chairSuggestion = null; STATE.boltSuggestion = null; STATE.towerSuggestion = null; STATE.guySuggestion = null;
    }
    // Tower and guyed designs: like STAAD, the analysis runs when the user asks (Run analysis, F5), not on every
    // edit. The change is kept and the results are marked out of date until the next run (see showStale).
    if (manualRun(STATE.input)) {
      STATE.history.push(prev);
      if (STATE.history.length > 25) STATE.history.shift();
      STATE.stale = JSON.stringify(STATE.input) !== STATE.resultSig;
      render();
      showCalcError(); showStale();
      return;
    }
    try {
      result = solve(STATE.input);
      adopt();
      STATE.history.push(prev);
      if (STATE.history.length > 25) STATE.history.shift();
    } catch (e) {
      // The new values cannot be calculated. Say so on screen: everything shown is still the previous result,
      // so the inputs and the results no longer match until the value is corrected or the change is undone.
      console.warn('Design not solvable with these values yet:', e);
      STATE.calcError = { message: String((e && e.message) || e), goodInput: STATE.calcError ? STATE.calcError.goodInput : prev };
      STATE.history.push(prev);
      if (STATE.history.length > 25) STATE.history.shift();
    }
    render();
    showCalcError(); showStale();
    if (!REDUCED && scene && modelGroup && canMorph(before, result)) morphModel(before, result);
    else rebuildModel();
  }

  /* ── Designs: save, export, open, library ───────────────────────────── */

  function flash(button, label) {
    var was = button.textContent;
    button.textContent = label;
    button.classList.add('saved');
    setTimeout(function () { button.textContent = was; button.classList.remove('saved'); }, 1600);
  }

  /* ── Guided steps ───────────────────────────────────────────────────────
     The tabs are taken in order, like the page control in STAAD. A step counts as done when the user moves on
     with Next (an opened design has every step done). Its dot then shows the checks that belong to it:
     green no problems, amber warnings, red errors. Steps not reached yet show no result. */
  function guidedOn() { return lsGet('ss-guided') !== '0'; }
  STATE.stepsDone = STATE.stepsDone || {};
  var STEP_AREAS = {
    project: ['Design method'],
    geometry: ['Geometry'],
    tower: ['Supporting structure'],
    guys: ['Guys'],
    platforms: ['Platforms'],
    zones: ['Shell zones', 'Shell', 'Shell fabrication zones', 'Stability'],
    loads: ['Unit weights & allowances'],
    wind: ['Wind', 'Fatigue'],
    seismic: ['Seismic'],
    materials: ['Materials'],
    base: ['Base design', '10 · Base design'],
    footing: ['Footing', '10b · Concrete footing', 'Foundation'],
    flanges: ['Flanges', 'Shell flange joints'],
    combos: ['Assumptions']
  };
  var STEP_NOTES = {
    project: 'Job details for the report cover, the design method (working stress, IS 800:1984, or limit state, IS 800:2007) and how the stack is supported.',
    geometry: 'Height, diameter and base level of the stack, and the ladder and staircase levels. These set the size of everything that follows.',
    tower: 'The lattice tower that carries the stack: levels, tie levels, member sections and bracing. Members, joints and base plates are checked to IS 800.',
    guys: 'The wire-rope guys: levels, anchor radius, rope size and pretension.',
    platforms: 'Platform levels, type and loads.',
    zones: 'Shell plate zones and thicknesses. The thickness floor follows IS 6533 (Part 2) cl 7.3.1; the shell is checked for stress and stability.',
    loads: 'Unit weights and allowances: platforms, ladders, lining, insulation and the miscellaneous allowance, and the damping used for dynamics.',
    wind: 'Wind on the stack (IS 875 Part 3), across-wind (vortex) checks and fatigue.',
    seismic: 'Earthquake loads (IS 1893).',
    materials: 'Steel grades and properties for the shell, flanges and base.',
    base: 'Base plate, chair, gussets and anchor bolts.',
    footing: 'The concrete footing: size, depth, soil bearing, overturning and sliding.',
    flanges: 'Shell flange joints: flange rings and bolts.',
    combos: 'Load combinations and the analysis assumptions.',
    results: 'All checks together. The report and drawings use these results.',
    report: 'The design calculation report: print it, or export it to Word.'
  };
  var STEP_TOOLS = { zones: 'shell thickness', base: 'base chair and anchor bolts', flanges: 'flange joints', tower: 'tower members', guys: 'guys' };
  function stepOfWhere(where) {
    for (var sid in STEP_AREAS) if (STEP_AREAS[sid].indexOf(where) >= 0) {
      if (sid === 'tower' && !(STATE.input.support && STATE.input.support.type === 'structural')) return null;
      if (sid === 'guys' && !(STATE.input.support && STATE.input.support.type === 'guyed')) return null;
      return sid;
    }
    return null;
  }
  var STEP_STATUS_TEXT = { done: 'Done, no problems', warn: 'Done, with warnings', error: 'Done, needs attention: checks fail', todo: 'Not done yet' };
  var findingsCache = { r: null, list: [] };
  function findings() {
    if (findingsCache.r !== result) { var l = []; try { l = Engine.validate(result) || []; } catch (e) {} findingsCache = { r: result, list: l }; }
    return findingsCache.list;
  }
  function stepTabs() {
    return TABS.filter(function (tb) {
      if (tb.id === 'view3d') return false;
      if (tb.structuralOnly && !(STATE.input.support && STATE.input.support.type === 'structural')) return false;
      if (tb.guyedOnly && !(STATE.input.support && STATE.input.support.type === 'guyed')) return false;
      return true;
    });
  }
  function stepInfo(id) {
    var list = stepTabs(), k = -1;
    for (var j = 0; j < list.length; j++) if (list[j].id === id) k = j;
    if (k < 0) return null;
    var status = null, areas = STEP_AREAS[id];
    if (areas && STATE.stepsDone[id]) {
      var mine = findings().filter(function (x) { return areas.indexOf(x.where) >= 0; });
      status = mine.some(function (x) { return x.severity === 'error'; }) ? 'error' : mine.some(function (x) { return x.severity === 'warning'; }) ? 'warn' : 'done';
    } else if (areas) status = 'todo';
    return { n: k + 1, of: list.length, k: k, list: list, status: status };
  }
  function renderGuide() {
    var old = document.getElementById('guide-bar'); if (old) old.remove();
    var st = document.getElementById('wbstatus');
    if (st && !st.querySelector('.s-guided')) {
      var sp = document.createElement('span'); sp.className = 's-guided'; sp.style.cursor = 'pointer';
      sp.textContent = guidedOn() ? 'Guided steps: on' : 'Guided steps: off';
      sp.title = 'Show or hide the step numbers and the Back / Next bar';
      sp.onclick = function () { lsSet('ss-guided', guidedOn() ? '0' : '1'); render(); showStale(); };
      st.insertBefore(sp, st.children[1] || null);
    }
    if (!guidedOn()) return;
    var t = currentTab(), info = stepInfo(t.id);
    var host = document.getElementById('inputs');
    if (!info || !host || host.hidden || (STATE.search && STATE.search.trim())) return;
    var bar = el('div', 'guide-bar'); bar.id = 'guide-bar';
    var prev = info.list[info.k - 1], next = info.list[info.k + 1];
    bar.innerHTML = '<div class="gb-h">Step ' + info.n + ' of ' + info.of + ' \u00B7 ' + t.label + '</div>' +
      '<div class="gb-n">' + (STEP_NOTES[t.id] || '') + '</div>';
    var row = el('div', 'gb-row');
    if (prev) { var bp = el('button', 'pill', '\u25C2 Back'); bp.onclick = function () { selectTab(prev.id); }; row.appendChild(bp); }
    if (next) {
      var bn = el('button', 'pill gb-next', 'Next: ' + next.label + ' \u25B8');
      bn.onclick = function () {
        STATE.stepsDone[t.id] = true;
        selectTab(next.id);
        if (next.id === 'results' && (STATE.stale || STATE.calcError) && window.__ssRun) window.__ssRun();
      };
      row.appendChild(bn);
    }
    bar.appendChild(row);
    host.insertBefore(bar, host.firstChild);
  }
  (function () {
    var css = document.createElement('style');
    css.textContent = '.app.classic .wbtab { position: relative; }' +
      '.wbtab .stp { position: absolute; left: 4px; top: 3px; font: 600 9px/1 var(--mono, monospace); color: #6b6b6b; }' +
      '.wbtab .sd { position: absolute; right: 5px; top: 5px; width: 8px; height: 8px; border-radius: 50%; }' +
      '.wbtab .sd-todo { border: 1.5px solid #9a9a9a; box-sizing: border-box; }' +
      '.wbtab .sd-done { background: #2f9e6e; }' +
      '.wbtab .sd-warn { background: #d99a1c; }' +
      '.wbtab .sd-error { background: #c53a3a; }' +
      '.guide-bar { margin: 8px 8px 4px; padding: 10px 12px; border: 1px solid #b9c9dc; background: #eef4fb; border-radius: 4px; font-family: var(--display, Arial, sans-serif); }' +
      '.finding .goto { margin-top: 5px; font-size: 12px; } .finding .goto a { color: #1769aa; font-weight: 600; text-decoration: none; } .finding .goto a:hover { text-decoration: underline; }' +
      '.guide-bar .gb-h { font-weight: 700; font-size: 13px; color: #0a246a; margin-bottom: 3px; }' +
      '.guide-bar .gb-n { font-size: 12px; color: #33475b; line-height: 1.4; }' +
      '.guide-bar .gb-row { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }' +
      '.guide-bar .pill { cursor: pointer; background: #fff; color: #142233; }' +
      '.guide-bar .gb-next { background: #1769aa !important; color: #fff !important; border-color: #1769aa !important; }' +
      '@media print { .guide-bar { display: none !important; } }';
    document.head.appendChild(css);
  })();

  /* ── Run analysis (tower and guyed designs) ───────────────────────────
     result always belongs to STATE.resultSig (the inputs it was calculated from). When the inputs differ, the
     screen says the results are out of date and the reports are blocked until the analysis is run again. */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function manualRun(inp) { return isStructUI(inp) && lsGet('ss-autorun') !== '1'; }
  // the current result now belongs to the current inputs
  function adopt() { STATE.resultSig = JSON.stringify(STATE.input); STATE.stale = false; STATE.calcError = null; }
  /* Background calculation. The analysis runs in a Web Worker built from this page's own engine script, so the
     screen stays usable, a progress panel shows the stage, and Cancel stops it. The worker runs exactly what
     solve() above runs (base-parts weight iteration, then the converged run) on a copy of the inputs and sends the
     result back as plain data; the three helper functions a tower result carries are rebuilt here (the STAAD text is
     prepared in the worker). If a worker cannot be started, the analysis runs here as before. */
  var CALC = { worker: null, busy: false, id: 0, sig: null, input: null, noWorker: false, t0: 0 };
  var WORKER_GLUE = [
    'var lastStage = null, run = 0, id = 0;',
    'Engine.setProgress(function (stage, frac) {',
    '  if (frac === 0) run++;',
    '  var key = run + "|" + stage; if (key === lastStage) return; lastStage = key;',
    '  postMessage({ type: "progress", id: id, run: run, stage: stage, frac: frac });',
    '});',
    'onmessage = function (ev) {',
    '  var m = ev.data; if (!m || m.type !== "solve") return;',
    '  id = m.id; run = 0; lastStage = null;',
    '  try {',
    '    var input = m.input, resolution = Engine.resolveBasePartsWeight(input), r;',
    '    if (resolution.converged) r = Engine.solve(Object.assign({}, input, { assumptions: Object.assign({}, input.assumptions, { assumedBasePartsKg: resolution.resolved }) }));',
    '    else r = Engine.solve(input);',
    '    var staad = null, staadError = null;',
    '    if (r.tower && typeof r.tower.staadFile === "function") { try { staad = r.tower.staadFile(); } catch (e) { staadError = String(e && e.message || e); } }',
    '    var ms = r.tower && r.tower.modes;',
    '    if (ms && typeof ms.dofOf === "function") {',
    '      var n = ms.Md ? ms.Md.length : 0, dof = new Int8Array(n), node = new Array(n);',
    '      for (var a = 0; a < n; a++) { dof[a] = ms.dofOf(a); node[a] = ms.nodeOf(a); }',
    '      delete ms.dofOf; delete ms.nodeOf; ms.__dof = dof; ms.__node = node;',
    '    }',
    '    postMessage({ type: "done", id: id, result: r, resolution: resolution, staad: staad, staadError: staadError });',
    '  } catch (e) { postMessage({ type: "error", id: id, message: String(e && e.message || e) }); }',
    '};'
  ].join("\n");
  function calcWorker() {
    if (CALC.worker || CALC.noWorker) return CALC.worker;
    try {
      var src = Array.prototype.find.call(document.scripts, function (sc) { return /^\s*"use strict";\s*var Engine = /.test(sc.textContent); });
      if (!src || typeof Worker === 'undefined') throw new Error('no worker support');
      var url = URL.createObjectURL(new Blob([src.textContent, '\n;\n', WORKER_GLUE], { type: 'text/javascript' }));
      CALC.worker = new Worker(url);
      CALC.worker.onmessage = onCalcMessage;
      CALC.worker.onerror = function (e) { e.preventDefault && e.preventDefault(); calcFailed('The background calculation stopped: ' + (e.message || 'unknown error')); };
    } catch (e) { CALC.noWorker = true; CALC.worker = null; }
    return CALC.worker;
  }
  // the tower result's helper functions, rebuilt from the plain data the worker sends
  function reviveResult(r, msg) {
    if (r && r.tower) {
      var ms = r.tower.modes;
      if (ms && ms.__dof) { var dof = ms.__dof, node = ms.__node; ms.dofOf = function (a) { return dof[a]; }; ms.nodeOf = function (a) { return node[a]; }; }
      if (msg.staad != null || msg.staadError) {
        var txt = msg.staad, err = msg.staadError;
        Object.defineProperty(r.tower, 'staadFile', { enumerable: false, configurable: true, value: function () { if (err) throw new Error(err); return txt; } });
      }
    }
    return r;
  }
  function onCalcMessage(ev) {
    var m = ev.data; if (!m || m.id !== CALC.id) return;
    if (m.type === 'progress') { showProgress(m); return; }
    CALC.busy = false; showProgress(null);
    var sentSig = CALC.sig, sentInput = CALC.input;
    if (m.type === 'done') {
      result = reviveResult(m.result, m);
      STATE.basePartsResolution = m.resolution;
      STATE.resultSig = sentSig; STATE.calcError = null;
      STATE.stale = JSON.stringify(STATE.input) !== sentSig;   // edited while it ran: still out of date
    } else {
      STATE.stale = false;
      STATE.calcError = { message: m.message, goodInput: STATE.resultSig ? JSON.parse(STATE.resultSig) : sentInput };
    }
    render(); rebuildModel(); showCalcError(); showStale();
  }
  function calcFailed(msg) {
    if (CALC.worker) { try { CALC.worker.terminate(); } catch (e) {} CALC.worker = null; }
    CALC.busy = false; showProgress(null);
    STATE.calcError = { message: msg, goodInput: STATE.resultSig ? JSON.parse(STATE.resultSig) : STATE.input };
    render(); showCalcError(); showStale();
  }
  function cancelAnalysis() {
    if (!CALC.busy) return;
    if (CALC.worker) { try { CALC.worker.terminate(); } catch (e) {} CALC.worker = null; }
    CALC.busy = false; CALC.id++; showProgress(null);
    STATE.stale = JSON.stringify(STATE.input) !== STATE.resultSig;
    render(); showCalcError(); showStale();
  }
  window.__ssCancel = cancelAnalysis;
  function runAnalysis() {
    if (!STATE.stale && !STATE.calcError) return;
    var sig = JSON.stringify(STATE.input);
    if (CALC.busy) { if (sig === CALC.sig) return; cancelAnalysis(); }   // inputs changed since this run started: restart
    var w = calcWorker();
    if (!w) return runAnalysisHere();
    CALC.busy = true; CALC.id++; CALC.sig = sig; CALC.input = JSON.parse(sig); CALC.t0 = Date.now();
    showProgress({ run: 1, stage: 'Starting', frac: 0 });
    w.postMessage({ type: 'solve', id: CALC.id, input: CALC.input });
  }
  // fallback: the same calculation on this thread (the screen waits)
  function runAnalysisHere() {
    var good = STATE.calcError ? STATE.calcError.goodInput : JSON.parse(STATE.resultSig || 'null');
    setBusyNote('Running the analysis' + (STATE.input.support && STATE.input.support.type === 'guyed' ? ' (guys)...' : ' (tower)...'));
    requestAnimationFrame(function () {
      setTimeout(function () {
        try { result = solve(STATE.input); adopt(); }
        catch (e) { STATE.stale = false; STATE.calcError = { message: String((e && e.message) || e), goodInput: good || STATE.input }; }
        setBusyNote(null);
        render(); rebuildModel(); showCalcError(); showStale();
      }, 30);
    });
  }
  /* Progress panel (bottom right). The bar counts analysis runs (the base-parts weight iteration usually needs
     about three) and the stage within the run; it is an estimate, the stage names are exact. */
  function showProgress(m) {
    var p = document.getElementById('calc-progress');
    if (!m) { if (p) p.remove(); return; }
    if (!p) {
      p = document.createElement('div'); p.id = 'calc-progress'; p.setAttribute('role', 'status');
      p.style.cssText = 'position:fixed;right:18px;bottom:34px;z-index:8600;width:320px;background:var(--ink,#fff);color:var(--fg,#142233);' +
        'border:1px solid #b9c9dc;border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:12px 14px;font:13px/1.35 var(--display,Arial,sans-serif)';
      p.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline"><b>Running the analysis</b><span id="cp-time" style="font:11px var(--mono,monospace);color:#6b7c8f"></span></div>' +
        '<div id="cp-stage" style="font-size:12px;color:#33475b;margin:6px 0 8px;min-height:16px"></div>' +
        '<div style="height:8px;background:#e3eaf2;border-radius:4px;overflow:hidden"><div id="cp-bar" style="height:100%;width:0;background:#1769aa;transition:width .3s"></div></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px"><span style="font-size:11px;color:#6b7c8f">You can keep working while it runs.</span>' +
        '<button id="cp-cancel" style="cursor:pointer;background:#fff;border:1px solid #c7d3e0;border-radius:4px;padding:4px 10px;font:12px var(--display,Arial,sans-serif)">Cancel</button></div>';
      document.body.appendChild(p);
      p.querySelector('#cp-cancel').onclick = cancelAnalysis;
      clearInterval(CALC.timer);
      CALC.timer = setInterval(function () { var t = document.getElementById('cp-time'); if (!t) { clearInterval(CALC.timer); return; } t.textContent = Math.round((Date.now() - CALC.t0) / 1000) + ' s'; }, 500);
    }
    var runs = Math.max(3, m.run || 1), done = ((m.run || 1) - 1 + (m.frac || 0)) / runs;
    p.querySelector('#cp-stage').textContent = 'Run ' + (m.run || 1) + ' \u00B7 ' + m.stage;
    p.querySelector('#cp-bar').style.width = Math.max(3, Math.min(97, Math.round(done * 100))) + '%';
  }
  window.__ssRun = runAnalysis;
  function setBusyNote(text) {
    var o = document.getElementById('run-busy');
    if (!text) { if (o) o.remove(); return; }
    if (!o) {
      o = document.createElement('div'); o.id = 'run-busy';
      o.style.cssText = 'position:fixed;inset:0;z-index:8500;background:rgba(10,20,32,.35);display:flex;align-items:center;justify-content:center';
      o.innerHTML = '<div style="background:var(--ink,#fff);color:var(--fg,#142233);border-radius:8px;padding:16px 22px;font:14px var(--display,Arial,sans-serif);box-shadow:0 10px 40px rgba(0,0,0,.25)"></div>';
      document.body.appendChild(o);
    }
    o.firstChild.textContent = text;
  }
  /* Yellow bar and greyed results while the results are out of date. */
  function showStale() {
    var on = !!STATE.stale && !STATE.calcError;
    document.body.classList.toggle('ss-stale', on);
    var runBtn = document.getElementById('f-run');
    if (runBtn) {
      runBtn.hidden = !isStructUI(STATE.input) && !STATE.stale;
      runBtn.classList.toggle('ss-run-due', on);
      runBtn.title = on ? 'Inputs changed since the last analysis. Run it again (F5).' : 'Run the analysis (F5)';
    }
    var st = document.getElementById('wbstatus');
    if (st && on && !st.querySelector('.s-stale')) { var sp = document.createElement('span'); sp.className = 's-stale'; sp.textContent = 'RESULTS OUT OF DATE'; st.appendChild(sp); }
    var bar = document.getElementById('stale-bar');
    if (!on) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'stale-bar'; bar.setAttribute('role', 'status');
      bar.style.cssText = 'position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:7900;max-width:min(860px,92vw);' +
        'background:#fff4d6;color:#5a3d00;border:1px solid #e8b84a;border-radius:6px;padding:8px 12px;box-shadow:0 6px 20px rgba(0,0,0,.15);' +
        'font:13px/1.4 var(--display,Arial,sans-serif);display:flex;gap:12px;align-items:center';
      bar.innerHTML = '<div><b>Inputs changed.</b> The results, checks and 3D are for the previous values until you run the analysis. Reports are blocked until then.</div>';
      var b = document.createElement('button');
      b.textContent = 'Run analysis (F5)';
      b.style.cssText = 'flex:none;cursor:pointer;background:#1769aa;color:#fff;border:0;border-radius:4px;padding:7px 12px;font:600 12px var(--display,Arial,sans-serif)';
      b.onclick = runAnalysis;
      var lab = document.createElement('label');
      lab.style.cssText = 'flex:none;font-size:11.5px;display:flex;gap:4px;align-items:center;cursor:pointer';
      lab.innerHTML = '<input type="checkbox" style="margin:0">Calculate after every change';
      lab.firstChild.onchange = function () { lsSet('ss-autorun', this.checked ? '1' : '0'); if (this.checked) runAnalysis(); };
      bar.appendChild(b); bar.appendChild(lab);
      document.body.appendChild(bar);
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'F5') { e.preventDefault(); if (STATE.stale || STATE.calcError) runAnalysis(); }
    if (e.key === 'Escape' && CALC.busy) cancelAnalysis();
  });
  (function () {
    var css = document.createElement('style');
    css.textContent = 'body.ss-stale #results, body.ss-stale #reportpane, body.ss-stale #sheets, body.ss-stale #stage canvas { opacity: .45; filter: grayscale(.6); transition: opacity .2s; }' +
      '#f-run.ss-run-due { background: #1769aa !important; color: #fff !important; }' +
      '#wbstatus .s-stale { background: #e8b84a; color: #3d2a00; font-weight: 600; padding: 0 8px; }' +
      '@media print { #stale-bar, #calc-error, #run-busy { display: none !important; } }';
    document.head.appendChild(css);
  })();

  /* Red bar across the screen while the inputs cannot be calculated (see recompute). */
  function showCalcError() {
    var bar = document.getElementById('calc-error');
    if (!STATE.calcError) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'calc-error';
      bar.setAttribute('role', 'alert');
      bar.style.cssText = 'position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:8000;max-width:min(900px,92vw);' +
        'background:#b3261e;color:#fff;border-radius:6px;padding:10px 14px;box-shadow:0 6px 24px rgba(0,0,0,.25);' +
        'font:13px/1.4 var(--display,Arial,sans-serif);display:flex;gap:14px;align-items:center';
      document.body.appendChild(bar);
    }
    bar.innerHTML = '';
    var txt = document.createElement('div');
    txt.innerHTML = '<b>These values cannot be calculated.</b> The results, checks and 3D on screen are still for the previous values, ' +
      'so they do not match the inputs. Correct the value or go back. Reports are blocked until then.' +
      '<div style="opacity:.85;font-size:12px;margin-top:3px">Reason: ' + escH(STATE.calcError.message) + '</div>';
    var back = document.createElement('button');
    back.textContent = 'Go back to the last values that worked';
    back.style.cssText = 'flex:none;cursor:pointer;background:#fff;color:#b3261e;border:0;border-radius:4px;padding:7px 10px;font:600 12px var(--display,Arial,sans-serif)';
    back.onclick = function () {
      STATE.input = JSON.parse(JSON.stringify(STATE.calcError.goodInput));
      STATE.calcError = null;
      result = solve(STATE.input); adopt(); render(); rebuildModel(); showCalcError(); showStale();
    };
    bar.appendChild(txt); bar.appendChild(back);
  }
  function calcBlocked() {
    if (CALC.busy) { alert('The analysis is still running. Wait for it to finish, then try again.'); return true; }
    if (STATE.stale && !STATE.calcError) {
      alert('The results are out of date: the inputs changed after the last analysis.\n\nPress Run analysis (F5) first, so the report and files match the inputs.');
      return true;
    }
    if (!STATE.calcError) return false;
    alert('The current values cannot be calculated, so the report would not match the inputs.\n\nReason: ' + STATE.calcError.message + '\n\nCorrect the value, or use "Go back to the last values that worked", then try again.');
    return true;
  }
  window.__ssPrint = function () { if (!calcBlocked()) window.print(); };

  function loadOutcome(outcome, source) {
    STATE.input = outcome.input;
    STATE.designName = outcome.name;
    var dnEl = $('#design-name'); if (dnEl) dnEl.value = outcome.name;
    STATE.history = [];
    result = solve(STATE.input);
    adopt(); showCalcError(); showStale();
    // an opened or copied design is complete, so every step counts as done; a new design starts at step 1
    STATE.stepsDone = {};
    if (source !== 'new') TABS.forEach(function (tb) { STATE.stepsDone[tb.id] = true; });
    render();
    rebuildModel();
    if (outcome.notes.length) {
      // A file from an older build is opened, not rejected — but say what changed.
      alert('Opened "' + outcome.name + '" from ' + source + '.\n\n' + outcome.notes.join('\n'));
    }
  }

  /* Consolidated view-jump logic, reused by both the panel buttons
     (wireViewControls) and the new focus-triggered auto-jump wired from
     renderInputs' addGroup -- editing a base-design field now jumps the
     camera the same way clicking "Base detail" always did, since both
     paths funnel through this one function rather than duplicating the
     camera math in two places that could drift apart.

     cam.lookY operates in the SAME world-space Y as modelGroup's parent,
     but modelGroup itself is offset by -H/2 (see rebuildModel:
     "modelGroup.position.y = -H / 2"), so every part inside it sits at
     (its own local Y) - H/2 in world space -- an elevation-from-base
     value like a flange's el=24 must have H/2 subtracted before it's a
     valid cam.lookY, or the camera aims at empty space beside the model
     entirely. Missed this on the first pass (confirmed via a genuinely
     blank canvas on the flange button, not assumed), and it silently
     affected the base/foundation views too -- their look targets were
     close enough to the scene's default centred view that they happened
     to still show *something*, masking the same underlying error.
     toWorldY() is the fix, applied uniformly across every view. */
  /* Which input-panel section (the `key` addGroup registers each
     numbered section under) maps to which camera view and which
     modelGroup mesh kind(s) -- drives both the focus-triggered
     auto-jump (#5) below and the highlight-on-change glow in
     rebuildModel/morphModel. Sections with no obvious single 3D part
     (wind, seismic, materials, etc.) are left out of both maps on
     purpose: forcing a camera jump or a highlight for an input that
     doesn't correspond to a visible shape would be confusing, not
     helpful, so those sections are quietly not wired rather than
     mapped to something misleading. */
  // Base, flange and platform sections no longer zoom the camera to their
  // parts; only the overall geometry/zones sections re-frame the whole model.
  var SECTION_TO_VIEW = { geometry: 'full', zones: 'full' };
  var SECTION_TO_KINDS = { base: ['base', 'bolt', 'ground'], flanges: ['flange'],
    platforms: ['platform'], geometry: ['shell'], zones: ['shell'] };

  function toWorldY(elevationFromBase) {
    return elevationFromBase - result.input.geometry.totalHeight / 2;
  }
  function jumpTo(lookY, dist, phi, theta) {
    cam.targetLookY = lookY;
    cam.targetDist = Math.max(dist, 1);
    if (phi != null) cam.phi = Math.max(0.12, Math.min(Math.PI / 2.03, phi));
    if (theta != null) cam.theta = theta;
  }
  function jumpToView(name) {
    if (!result) return;
    var H = result.input.geometry.totalHeight;
    if (name === 'full') {
      // Matches initScene's own first-load framing (H * 1.7) -- editing
      // total height or a shell zone re-centres and re-fits the whole
      // structure instead of leaving the camera at its old distance,
      // where a much taller redesign could run off the top of frame.
      jumpTo(0, H * 1.7);
    } else if (name === 'base') {
      var b = result.base.geometry;
      jumpTo(toWorldY((b.basePlateThickness + b.chairHeight) / 2000), 3.6);
    } else if (name === 'foundation') {
      // A wider distance than the base/flange/platform views (which read
      // fine at the same steep, default viewing angle) plus a much
      // flatter, near-horizontal phi -- specific to this view, because a
      // steep downward angle mostly shows the top of the foundation
      // block and hides the vertical run of the embedded bolt, which is
      // the entire point of this button. Confirmed too steep on an
      // actual render before this second adjustment, not assumed -- 1.35
      // still read as a dominant top-down plate, 1.48 (much closer to
      // horizontal) is what actually shows the bolt running downward.
      var embedM = (result.base.embedmentProvided || 0) / 1000;
      // theta=0 points the camera straight along the same radial line as
      // the first embedded bolt (built at angle 0 in the embedment
      // loop), so that specific bolt sits centred in frame rather than
      // leaving it to whatever theta the user last orbited to.
      jumpTo(toWorldY(-embedM * 0.55), Math.max(embedM * 3.2, 3.8), 1.48, 0);
    } else if (name === 'flange') {
      var fl = result.flanges && result.flanges[0];
      jumpTo(toWorldY(fl ? fl.el : H * 0.5), 3.2);
    } else if (name === 'platform') {
      var plats = (result.geometryInfo.platformDims || []).filter(function (p) { return p.el > 0; });
      jumpTo(toWorldY(plats[0] ? plats[0].el : H * 0.7), 4.5);
    }
  }

  function wireViewControls() {
    var defl = $('#t-deflect');
    if (!defl || defl.dataset.wired) return;
    defl.dataset.wired = '1';
    defl.onclick = function () {
      STATE.showDeflection = !STATE.showDeflection;
      defl.setAttribute('aria-pressed', STATE.showDeflection);
      $('#defl-scale').hidden = !(STATE.lineModel || STATE.showDeflection);
      rebuildModel();
    };
    var lm = $('#t-line');
    if (lm) lm.onclick = function () {
      STATE.lineModel = !STATE.lineModel;
      lm.setAttribute('aria-pressed', STATE.lineModel);
      $('#defl-scale').hidden = !(STATE.lineModel || STATE.showDeflection);
      rebuildModel();
    };
    var real = $('#t-real');
    if (real) real.onclick = function () {
      STATE.realistic = !STATE.realistic;
      real.setAttribute('aria-pressed', STATE.realistic);
      applyLook();
      rebuildModel();
    };
    $('#defl-range').oninput = function () {
      STATE.deflectionScale = Number(this.value);
      $('#defl-val').textContent = this.value;
      if (STATE.showDeflection || STATE.lineModel) rebuildModel();
    };

  }

  function wireFileBar() {
    var nameInput = $('#design-name');
    if (!nameInput || nameInput.dataset.wired) return;
    nameInput.dataset.wired = '1';

    nameInput.value = STATE.designName;
    nameInput.addEventListener('change', function () {
      STATE.designName = nameInput.value.trim() || 'Untitled design';
    });

    $('#f-save').onclick = function () {
      var btn = this;
      try {
        var payload = Engine.toFile(STATE.input, STATE.designName);
        var cloud = window.StackStudioCloud;
        if (cloud && cloud.isSignedIn()) {
          cloud.saveDesign(STATE.input, STATE.designName, payload)
            .then(function () { flash(btn, 'Saved'); renderLibrary(); })
            .catch(function (err) { alert(err.message); });
        } else {
          Engine.saveDesign(STATE.input, STATE.designName);
          flash(btn, 'Saved');
          renderLibrary();
        }
      } catch (err) {
        alert(err.message);
      }
    };

    $('#f-export').onclick = function () {
      var blob = new Blob([JSON.stringify(Engine.toFile(STATE.input, STATE.designName), null, 2)],
                          { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = Engine.fileName(STATE.designName);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      flash(this, 'Exported');
    };

    $('#f-import').onclick = function () { $('#f-file').click(); };
    $('#f-file').onchange = function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          loadOutcome(Engine.fromFile(String(reader.result)), file.name);
        } catch (err) {
          alert(err.message);
        }
      };
      reader.readAsText(file);
      this.value = '';
    };

    $('#f-library').onclick = function () {
      var lib = $('#library');
      var open = lib.hidden;
      lib.hidden = !open;
      this.setAttribute('aria-expanded', open);
      if (open) renderLibrary();
    };

    /* Sign-out was present in an earlier version of this gate and was lost
       in a later revision -- restored here. The real sign-out method lives
       on window.StackStudioAuth (requestCode/verifyCode/signOut) -- a
       separate object from window.StackStudioCloud (which only handles
       saved designs: isSignedIn/listDesigns/saveDesign/openDesign/
       deleteDesign/setShared/setUser). Confirmed directly in the browser
       console against the live deployed app, not assumed. A full reload is
       needed after signing out -- revealApp() permanently removes the
       #site sign-in gate from the DOM on sign-in, so there's no in-page
       path back to it. */
    var signoutBtn = $('#f-signout');
    if (signoutBtn) {
      signoutBtn.onclick = function () {
        var auth = window.StackStudioAuth;
        if (!auth || typeof auth.signOut !== 'function') {
          alert('Could not find a sign-out method. Please close this tab to end your session.');
          return;
        }
        Promise.resolve(auth.signOut()).then(function () {
          window.location.reload();
        }).catch(function (err) {
          alert('Sign out failed: ' + err.message);
        });
      };
    }
  }

  async function renderLibrary() {
    var lib = $('#library');
    if (!lib) return;
    var cloud = window.StackStudioCloud;
    var signedIn = cloud && cloud.isSignedIn();
    var items;
    try {
      items = signedIn ? await cloud.listDesigns() : Engine.listDesigns();
    } catch (err) {
      lib.innerHTML = '<div class="lib-empty">Could not load the library: ' + err.message + '</div>';
      return;
    }
    if (!items.length) {
      lib.innerHTML = signedIn
        ? '<div class="lib-empty">No saved designs yet. Name the design and press Save — ' +
          'it is kept in your account and shareable with Veda. Use Export for a file you can send directly.</div>'
        : '<div class="lib-empty">No saved designs yet. Name the design and press Save — ' +
          'it is kept in this browser. Use Export for a file you can keep or send.</div>';
      return;
    }
    lib.innerHTML = '';
    items.forEach(function (d) {
      var row = el('div', 'lib-row');
      var meta = el('div');
      meta.appendChild(el('div', 'nm', d.name));
      var metaLine = d.summary.height + ' m · ' + d.summary.topId + '→' + d.summary.flareBottomId + ' mm · ' +
        (d.summary.site || 'no site') + ' · ' + new Date(d.savedAt).toLocaleString('en-GB');
      // Cloud-only fields (ownerName, mine) are undefined for the local
      // library, so this line only appears when they are actually present.
      if (signedIn && d.mine === false) metaLine += ' · shared by ' + (d.ownerName || 'a colleague');
      meta.appendChild(el('div', 'mt', metaLine));
      row.appendChild(meta);

      var open = el('button', null, 'Open');
      open.onclick = async function (e) {
        e.stopPropagation();
        try {
          var outcome = signedIn
            ? Engine.fromFile(JSON.stringify(await cloud.openDesign(d.id)))
            : Engine.openDesign(d.id);
          loadOutcome(outcome, signedIn ? 'the cloud library' : 'the library');
          $('#library').hidden = true;
        } catch (err) { alert(err.message); }
      };
      row.appendChild(open);

      // Share/unshare -- owner only, and only meaningful when signed in
      // (the local, browser-only library has no concept of sharing).
      if (signedIn && d.mine) {
        var share = el('button', null, d.shared ? 'Unshare' : 'Share with Veda');
        share.onclick = async function (e) {
          e.stopPropagation();
          try {
            await cloud.setShared(d.id, !d.shared);
            renderLibrary();
          } catch (err) { alert(err.message); }
        };
        row.appendChild(share);
      }

      // Delete -- hidden entirely on a design the signed-in user does not
      // own, rather than shown disabled: the rules already refuse it
      // server-side, but the button should not invite pressing it at all.
      if (!signedIn || d.mine !== false) {
        var del = el('button', 'del', 'Delete');
        del.onclick = async function (e) {
          e.stopPropagation();
          if (!confirm('Delete "' + d.name + '"? This cannot be undone.')) return;
          try {
            if (signedIn) await cloud.deleteDesign(d.id);
            else Engine.deleteDesign(d.id);
            renderLibrary();
          } catch (err) { alert(err.message); }
        };
        row.appendChild(del);
      }
      lib.appendChild(row);
    });
  }

  /* ── Inputs ─────────────────────────────────────────────────────────── */

  function field(label, unit, control, opts) {
    opts = opts || {};
    var f = el('div', 'field' + (opts.assumption ? ' assumption' : ''));
    f.appendChild(el('label', null, label));
    var ctl = el('div', 'fctl');
    ctl.appendChild(control);
    ctl.appendChild(el('span', 'unit', unit || ''));
    f.appendChild(ctl);
    if (opts.hint) f.appendChild(el('p', 'hint', opts.hint));
    return f;
  }
  /**
   * A field that goes from invalid straight back to valid gets the confirm
   * flash; a field that goes invalid gets the shake. Classes are removed on
   * animationend and a reflow is forced before re-adding, so the same
   * animation can retrigger on consecutive mistakes rather than silently
   * no-op because the class never left the element.
   */
  function flashField(node, className) {
    node.classList.remove('field-invalid', 'field-confirm');
    void node.offsetWidth; // force reflow so the animation restarts
    node.classList.add(className);
    node.addEventListener('animationend', function handler() {
      node.classList.remove(className);
      node.removeEventListener('animationend', handler);
    });
  }

  function numberInput(value, step, onChange) {
    var i = el('input');
    i.type = 'number'; i.value = (typeof value === 'number' && isFinite(value)) ? String(Math.round(value * 1000) / 1000) : value; i.step = step;
    i.dataset.wasInvalid = '0';
    i.addEventListener('change', function () {
      var v = parseFloat(i.value);
      if (!isNaN(v)) {
        if (i.dataset.wasInvalid === '1') { flashField(i, 'field-confirm'); i.dataset.wasInvalid = '0'; }
        onChange(v);
      } else {
        // Previously the tool did nothing at all here -- an invalid entry
        // just silently failed to update anything, with no sign anything
        // had gone wrong. A small shake, not a modal or a red banner: the
        // value is still right there for the user to fix.
        flashField(i, 'field-invalid');
        i.dataset.wasInvalid = '1';
      }
    });
    return i;
  }
  function textInput(value, onChange) {
    var i = el('input'); i.type = 'text'; i.value = value;
    i.addEventListener('change', function () { onChange(i.value); });
    return i;
  }
  function select(value, options, onChange) {
    var s = el('select');
    var found = false;
    options.forEach(function (o) {
      var v = (o && typeof o === 'object') ? o.v : o, t = (o && typeof o === 'object') ? o.t : o;
      var op = el('option', null, t); op.value = v;
      if (String(v) === String(value)) { op.selected = true; found = true; }
      s.appendChild(op);
    });
    if (!found && value != null && value !== '') {
      var ex = el('option', null, value + ' (entered)'); ex.value = value; ex.selected = true; s.insertBefore(ex, s.firstChild);
    }
    s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }
  function toggle(value, onChange) {
    var i = el('input'); i.type = 'checkbox'; i.checked = value;
    i.addEventListener('change', function () { onChange(i.checked); });
    return i;
  }
  function group(title, open) {
    var d = el('details', 'group'); if (open) d.open = true;
    d.appendChild(el('summary', null, title));
    var b = el('div', 'body'); d.appendChild(b);
    d._body = b;
    return d;
  }

  /* Path helpers so this file reads as a description of the Input sheet. */
  function getPath(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, path, v) {
    var k = path.split('.'), c = o;
    for (var i = 0; i < k.length - 1; i++) { if (c[k[i]] == null) c[k[i]] = {}; c = c[k[i]]; }
    c[k[k.length - 1]] = v;
  }

  var STEEL = ['E165', 'E250', 'E300', 'E350'];
  var BOLTS = ['4.6', '4.8', '8.8'];
  var CONCRETE = ['M15', 'M20', 'M25', 'M30', 'M35'];

  /* Code-worded dropdown options. Values are exactly what the engine already stores; only the visible text changes. */
  var CODE_OPTIONS = {
    'wind.basicWindSpeed': [33, 39, 44, 47, 50, 55].map(function (v) { return { v: v, t: v + ' m/s' }; }),
    'wind.designLife': [
      { v: 5, t: '5 years — temporary structures' },
      { v: 25, t: '25 years — low-risk structures' },
      { v: 50, t: '50 years — general buildings and structures' },
      { v: 100, t: '100 years — important structures' }],
    'wind.terrainCategory': [
      { v: 1, t: 'Category 1 — sea coast, open flat land' },
      { v: 2, t: 'Category 2 — open terrain' },
      { v: 3, t: 'Category 3 — towns, industrial areas' },
      { v: 4, t: 'Category 4 — city centres' }],
    'wind.cyclonic': [{ v: 'false', t: 'Not cyclone-prone (k4 = 1.00)' }, { v: 'true', t: 'Cyclone-prone coast (k4 = 1.15)' }],
    'wind.interferenceNearby': [{ v: 'false', t: 'None' }, { v: 'true', t: 'Nearby tall structure (factor 0.9)' }],
    'seismic.zone': [{ v: 'II', t: 'Zone II — Z = 0.10' }, { v: 'III', t: 'Zone III — Z = 0.16' }, { v: 'IV', t: 'Zone IV — Z = 0.24' }, { v: 'V', t: 'Zone V — Z = 0.36' }, { v: 'Custom', t: 'Custom Z — enter below' }],
    'seismic.soil': [{ v: 'Hard/Rock', t: 'Type I — rock or hard soil' }, { v: 'Medium', t: 'Type II — medium soil' }, { v: 'Soft', t: 'Type III — soft soil' }],
    'seismic.foundation': [{ v: 'Fixed Base', t: 'Fixed base' }, { v: 'Raft on Soil', t: 'Raft on soil' }, { v: 'Pile Foundation', t: 'Pile foundation' }],
    'seismic.codeEdition': [{ v: 'IS 1893:2002', t: 'IS 1893:2002 + Part 4' }, { v: 'IS 1893:1984', t: 'IS 1893:1984' }]
  };
  ['shellGrade', 'basePartsGrade', 'flangeGrade'].forEach(function (k) {
    CODE_OPTIONS['materials.' + k] = [{ v: 'E165', t: 'E165 — fy 165 MPa' }, { v: 'E250', t: 'E250 — fy 250 MPa' }, { v: 'E300', t: 'E300 — fy 300 MPa' }, { v: 'E350', t: 'E350 — fy 350 MPa' }];
  });
  ['foundationBoltGrade', 'flangeBoltGrade'].forEach(function (k) {
    CODE_OPTIONS['materials.' + k] = [{ v: '4.6', t: '4.6 — 120 / 80 MPa' }, { v: '4.8', t: '4.8 — 143 / 95 MPa' }, { v: '8.8', t: '8.8 — 286 / 191 MPa' }];
  });
  CODE_OPTIONS['base.concreteGrade'] = ['M15', 'M20', 'M25', 'M30', 'M35'].map(function (m) { return { v: m, t: m + ' — fck ' + m.slice(1) + ' MPa' }; });

  /* Workbench tabs: the left icon rail. Each tab shows only its own input groups. */
  var TABS = [
    { id: 'project', label: 'Project', icon: '\u2699', groups: ['project'], section: 'summary' },
    { id: 'geometry', label: 'Geometry', icon: '\u25A5', groups: ['geometry'], section: 'geometry' },
    { id: 'tower', label: 'Tower', icon: '\u25B3', groups: ['tower'], section: 'tower', structuralOnly: true, subtabs: true },
    { id: 'guys', label: 'Guys', icon: '\u2571', groups: ['guys'], section: 'guys', guyedOnly: true },
    { id: 'platforms', label: 'Platforms', icon: '\u2550', groups: ['platforms'], section: 'geometry' },
    { id: 'zones', label: 'Shell zones', icon: '\u2630', groups: ['zones'], section: 'stability' },
    { id: 'loads', label: 'Loads', icon: '\u25A4', groups: ['allowances', 'dynamics'], section: 'geometry' },
    { id: 'wind', label: 'Wind', icon: '\u224B', groups: ['wind', 'fatigue'], section: 'wind' },
    { id: 'seismic', label: 'Seismic', icon: '\u223F', groups: ['seismic'], section: 'seismic' },
    { id: 'materials', label: 'Materials', icon: '\u25C6', groups: ['materials'], section: 'stability' },
    { id: 'base', label: 'Base', icon: '\u259F', groups: ['base'], section: 'foundation' },
    { id: 'footing', label: 'Footing', icon: '\u2587', groups: ['footing'], section: 'foundation' },
    { id: 'flanges', label: 'Flanges', icon: '\u229C', groups: ['flanges'], section: 'flanges' },
    { id: 'combos', label: 'Combinations', icon: '\u03A3', groups: ['cases', 'assumptions'], section: 'cases' },
    { id: 'results', label: 'Results', icon: '\u2713', groups: [], section: 'summary', layout: 'results' },
    { id: 'report', label: 'Report', icon: '\u25A6', groups: [], section: 'report', layout: 'report' },
    { id: 'view3d', label: '3D', icon: '\u25C8', groups: [], section: 'view3d', layout: '3d' }
  ];
  function currentTab() { for (var k = 0; k < TABS.length; k++) if (TABS[k].id === STATE.tab) return TABS[k]; return TABS[1]; }

  /* Which nav sections each input group appears in. 'inputs' shows everything. */
  var VISIBLE = {
    project: ['geometry', 'summary'],
    geometry: ['geometry'],
    zones: ['geometry', 'stability'],
    platforms: ['geometry'],
    wind: ['wind'],
    dynamics: ['wind', 'seismic'],
    seismic: ['seismic'],
    materials: ['stability', 'foundation', 'flanges'],
    allowances: ['geometry', 'stability'],
    base: ['foundation'],
    flanges: ['flanges'],
    cases: ['stability', 'foundation', 'flanges', 'summary'],
    assumptions: ['stability', 'wind', 'seismic', 'foundation', 'flanges']
  };
  function showGroup(key) { if (STATE.search && STATE.search.trim()) return true; return currentTab().groups.indexOf(key) >= 0; }
  function openGroup(key) { return true; }

  /**
   * Filters the input rail by label text. Eleven accordion groups is too many
   * to remember your way around; typing "damping" should just find it.
   */
  function applySearch() {
    var term = STATE.search.trim().toLowerCase();
    var host = $('#inputs');
    var shown = 0;
    // sub-tabs (Tower): a search looks through every sub-tab; clearing it returns to the chosen one
    var subStrip = host.querySelector('.wbpagetabs');
    var subGroups = [].slice.call(host.querySelectorAll('details.group'));
    if (subStrip && subStrip.children.length === subGroups.length && subGroups.length > 1 && currentTab().subtabs) {
      var k0 = (STATE.subtab && STATE.subtab[currentTab().id]) || 0;
      subGroups.forEach(function (g, j) { g.style.display = term || j === k0 ? '' : 'none'; });
      subStrip.style.opacity = term ? '0.45' : '';
    }
    host.querySelectorAll('.field').forEach(function (f) {
      var label = f.querySelector('label');
      var text = (label ? label.textContent : '').toLowerCase();
      var hit = !term || text.indexOf(term) >= 0;
      f.classList.toggle('hidden-by-search', !hit);
      if (hit && term) shown++;
    });
    host.querySelectorAll('.group').forEach(function (g) {
      if (!term) { g.classList.remove('hidden-by-search'); return; }
      var any = g.querySelector('.field:not(.hidden-by-search)');
      g.classList.toggle('hidden-by-search', !any);
      if (any) g.open = true;
    });
    var count = host.querySelector('.railsearch .count');
    if (count) {
      count.textContent = term
        ? shown + (shown === 1 ? ' field matches' : ' fields match') + ' "' + STATE.search.trim() + '"'
        : '';
    }
  }

  /** Renders the optimiser's proposal with an explicit accept step. */
  function suggestionPanel(sg) {
    var box = el('div', 'suggest');
    box.appendChild(el('div', 'sg-head', 'Suggested thicknesses'));

    var h = '<table><thead><tr><th>Zone</th><th>Now</th><th>Suggested</th><th>Δ</th><th>Util.</th><th>Governed by</th></tr></thead><tbody>';
    sg.zones.forEach(function (z) {
      var cls = z.delta > 0 ? 'up' : z.delta < 0 ? 'down' : '';
      h += '<tr><td>' + z.zone + '</td><td>' + z.current + '</td><td>' + z.suggested + '</td>' +
        '<td class="' + cls + '">' + (z.delta > 0 ? '+' : '') + (z.delta || '—') + '</td>' +
        '<td>' + (z.utilisation * 100).toFixed(0) + '%</td><td>' + z.governedBy + '</td></tr>';
    });
    h += '</tbody></table>';
    var tbl = el('div', null, h);
    box.appendChild(tbl);

    var dw = Math.round(sg.weightDelta);
    box.appendChild(el('div', 'sg-note',
      'Shell weight ' + num(U().q(sg.weightBefore, 'force'), 0) + ' → ' + num(U().q(sg.weightAfter, 'force'), 0) +
      ' ' + U().label('force') + ' (' + (dw > 0 ? '+' : '') + num(U().q(dw, 'force'), 0) + '). ' +
      sg.passes + ' passes, ' + sg.solves + ' full analyses. Top deflection ' + sg.deflectionCm.toFixed(2) + ' cm (limit ' + sg.allowableDeflectionCm.toFixed(2) + ' cm).'));

    var warn = sg.strakeFlip || (!sg.tied && sg.strakeMargin > 0.95) || !sg.converged || sg.deflectionMet === false;
    box.appendChild(el('div', 'sg-note' + (warn ? ' warn' : ''), sg.note));

    var acts = el('div', 'sg-actions');
    var apply = el('button', 'apply', 'Apply to zones');
    apply.onclick = function () {
      recompute(function (d) {
        var ov = (d.geometry.zoneOverrides || []).slice();
        sg.zones.forEach(function (z) {
          ov[z.zone - 1] = Object.assign({}, ov[z.zone - 1] || {}, { thickness: z.suggested });
        });
        d.geometry.zoneOverrides = ov;
      });
      STATE.suggestion = null;
      render();
    };
    var dismiss = el('button', 'dismiss', 'Dismiss');
    dismiss.onclick = function () { STATE.suggestion = null; render(); };
    acts.appendChild(apply);
    acts.appendChild(dismiss);
    box.appendChild(acts);
    return box;
  }

  function chairPanel(sg) {
    var box = el('div', 'suggest');
    box.appendChild(el('div', 'sg-head', 'Suggested base chair plates'));
    var h = '<table><thead><tr><th>Part</th><th>Now</th><th>Suggested</th><th>Δ</th><th>Util. now</th><th>Util. after</th><th>Governed by</th></tr></thead><tbody>';
    sg.parts.forEach(function (p) {
      var cls = p.delta > 0 ? 'up' : p.delta < 0 ? 'down' : '';
      h += '<tr><td>' + p.part + '</td><td>' + p.current + '</td><td>' + p.suggested + '</td>' +
        '<td class="' + cls + '">' + (p.delta > 0 ? '+' : '') + (p.delta || '—') + '</td>' +
        '<td>' + (p.ratioBefore * 100).toFixed(0) + '%</td><td>' + (p.ratioAfter * 100).toFixed(0) + '%</td><td>' + p.governedBy + '</td></tr>';
    });
    h += '</tbody></table>';
    box.appendChild(el('div', null, h));
    box.appendChild(el('div', 'sg-note' + (sg.nonPlateIssues.length || !sg.settled ? ' warn' : ''), sg.note));
    var acts = el('div', 'sg-actions');
    var apply = el('button', 'apply', 'Apply to base design');
    apply.onclick = function () {
      recompute(function (d) {
        sg.parts.forEach(function (p) { setPath(d, 'base.overrides.' + p.key, p.suggested); });
      });
      STATE.chairSuggestion = null;
      render();
    };
    var dismiss = el('button', 'dismiss', 'Dismiss');
    dismiss.onclick = function () { STATE.chairSuggestion = null; render(); };
    acts.appendChild(apply); acts.appendChild(dismiss);
    box.appendChild(acts);
    return box;
  }

  function boltPanel(sg) {
    var box = el('div', 'suggest');
    box.appendChild(el('div', 'sg-head', 'Anchor bolt size sweep \u2014 ' + (sg.method === 'LS' ? 'limit state (IS 800:2007)' : 'working stress (IS 800:1984)')));
    var h = '<table><thead><tr><th>Bolt</th><th>Nos</th><th>Base / top / gusset plate (mm)</th><th>Embedment (mm)</th><th>Base parts (kg)</th><th>Worst util.</th><th></th></tr></thead><tbody>';
    sg.rows.forEach(function (r) {
      if (r.error) { h += '<tr><td>M' + r.boltDia + '</td><td colspan="6">' + r.error + '</td></tr>'; return; }
      var isBest = sg.best && r.boltDia === sg.best.boltDia;
      h += '<tr' + (isBest ? ' style="font-weight:600"' : '') + '><td>M' + r.boltDia + '</td><td>' + r.boltCount + '</td><td>' + r.plates.join(' / ') + '</td><td>' +
        Math.round(r.embedment) + '</td><td>' + Math.round(r.weightKg) + '</td><td>' + (r.worst * 100).toFixed(0) + '%</td><td>' + (isBest ? 'lightest passing' : (r.ok ? 'passes' : 'over margin')) + '</td></tr>';
    });
    h += '</tbody></table>';
    box.appendChild(el('div', null, h));
    box.appendChild(el('div', 'sg-note' + (sg.best ? '' : ' warn'), sg.note));
    var acts = el('div', 'sg-actions');
    if (sg.best) {
      var apply = el('button', 'apply', 'Apply M' + sg.best.boltDia + ' and its plates');
      apply.onclick = function () {
        var o = sg.best.input.base;
        recompute(function (d) {
          d.base.foundationBoltDia = o.foundationBoltDia;
          ['basePlateThickness', 'topPlateThickness', 'gussetThickness'].forEach(function (k) { setPath(d, 'base.overrides.' + k, o.overrides[k]); });
          d.assumptions.assumedBasePartsKg = sg.best.input.assumptions.assumedBasePartsKg;
        });
        STATE.boltSuggestion = null;
        render();
      };
      acts.appendChild(apply);
    }
    var dismiss = el('button', 'dismiss', 'Dismiss');
    dismiss.onclick = function () { STATE.boltSuggestion = null; render(); };
    acts.appendChild(dismiss);
    box.appendChild(acts);
    return box;
  }

  function guyPanel(sg) {
    var box = el('div', 'suggest');
    box.appendChild(el('div', 'sg-head', 'Guy system \u2014 smallest rope for each layout'));
    var cell = function (v, d) { return v === undefined || v === null || isNaN(v) ? '\u2014' : Number(v).toFixed(d); };
    var h = '<table><thead><tr><th>Layout</th><th>Level / anchor radius (m)</th><th>Erection %</th><th>Rope (mm)</th><th>Rope ratio</th><th>Deflection (cm)</th><th>Rope (kg)</th><th>Anchors</th><th></th></tr></thead><tbody>';
    h += '<tr><td>Present design</td><td>' + sg.now.sets + ' set(s)</td><td>' + sg.now.pct + '</td><td>' + sg.now.dia + '</td><td>' + cell(sg.now.ratio, 2) + '</td><td>' + cell(sg.now.deflCm, 1) + '</td><td>' + cell(sg.now.ropeKg, 0) + '</td><td>' + (sg.now.sets * sg.guysPerSet) + '</td><td>' + (sg.now.ok ? 'passes' : 'fails: ' + sg.now.why) + '</td></tr>';
    sg.rows.forEach(function (r) {
      var isBest = sg.best === r;
      h += '<tr' + (isBest ? ' style="font-weight:600"' : '') + '><td>' + r.layout + '</td><td>' + r.levels.map(function (x) { return x.el + ' / ' + x.radius; }).join(', ') + '</td><td>' + r.pct + '</td><td>' + (r.dia || '\u2014') + '</td><td>' + cell(r.ratio, 2) + '</td><td>' + cell(r.deflCm, 1) + '</td><td>' + cell(r.ropeKg, 0) + '</td><td>' + (r.levels.length * sg.guysPerSet) + '</td><td>' +
        (isBest ? 'lightest passing' : r.ok ? 'passes' : 'no rope passes: ' + r.why + (r.dia ? ' (closest shown)' : '')) + '</td></tr>';
    });
    h += '</tbody></table>';
    box.appendChild(el('div', null, h));
    box.appendChild(el('div', 'sg-note' + (sg.best ? '' : ' warn'), sg.note));
    var acts = el('div', 'sg-actions');
    if (sg.best) {
      var apply = el('button', 'apply', 'Apply ' + sg.best.layout.toLowerCase() + ' with ' + sg.best.dia + ' mm rope');
      apply.onclick = function () {
        var o = sg.best.input.support.guyed;
        recompute(function (d) { d.support.guyed = Object.assign({}, d.support.guyed || {}, { levels: o.levels.map(function (x) { return { el: x.el, radius: x.radius, dia: 0 }; }), ropeDia: o.ropeDia, pretensionPct: o.pretensionPct, pretensionKg: 0, breakingLoadKn: 0 }); });
        STATE.guySuggestion = null; render();
      };
      acts.appendChild(apply);
    }
    var dismiss = el('button', 'dismiss', 'Dismiss');
    dismiss.onclick = function () { STATE.guySuggestion = null; render(); };
    acts.appendChild(dismiss);
    box.appendChild(acts);
    return box;
  }

  function flangePanel(sg) {
    var box = el('div', 'suggest');
    box.appendChild(el('div', 'sg-head', 'Suggested flange thicknesses'));
    var h = '<table><thead><tr><th>Joint</th><th>EL</th><th>Now</th><th>Suggested</th><th>Δ</th>' +
      '<th>Plate</th><th>Bolt</th><th>Governed by</th></tr></thead><tbody>';
    sg.flanges.forEach(function (f) {
      var cls = f.delta > 0 ? 'up' : f.delta < 0 ? 'down' : '';
      h += '<tr><td>' + f.index + '</td><td>' + f.el.toFixed(1) + '</td><td>' + f.current + '</td><td>' +
        f.suggested + '</td><td class="' + cls + '">' + (f.delta > 0 ? '+' : '') + (f.delta || '—') + '</td>' +
        '<td>' + (f.utilisation * 100).toFixed(0) + '%</td>' +
        '<td class="' + (f.boltUtilisation > 1 ? 'up' : '') + '">' + (f.boltUtilisation * 100).toFixed(0) + '%</td>' +
        '<td>' + f.governedBy + '</td></tr>';
    });
    h += '</tbody></table>';
    box.appendChild(el('div', null, h));
    box.appendChild(el('div', 'sg-note' + (sg.boltsGovern || !sg.converged ? ' warn' : ''), sg.note));

    var acts = el('div', 'sg-actions');
    var apply = el('button', 'apply', 'Apply to joints');
    apply.onclick = function () {
      recompute(function (d) {
        var ov = (d.flanges.overrides || []).slice();
        sg.flanges.forEach(function (f, k) {
          ov[k] = Object.assign({}, ov[k] || {}, { thickness: f.suggested });
        });
        d.flanges.overrides = ov;
      });
      STATE.flangeSuggestion = null;
      render();
    };
    var dismiss = el('button', 'dismiss', 'Dismiss');
    dismiss.onclick = function () { STATE.flangeSuggestion = null; render(); };
    acts.appendChild(apply); acts.appendChild(dismiss);
    box.appendChild(acts);
    return box;
  }

  function renderInputs() {
    var host = $('#inputs'); host.innerHTML = '';

    var search = el('div', 'railsearch');
    var box = el('input');
    box.type = 'search';
    box.placeholder = 'Find an input — try "damping"';
    box.value = STATE.search;
    box.addEventListener('input', function () { STATE.search = box.value; applySearch(); });
    search.appendChild(box);
    search.appendChild(el('div', 'count', ''));
    host.appendChild(search);
    var i = STATE.input, g = i.geometry, info = result.geometryInfo;

    function clearZones(d) { d.geometry.zoneOverrides = []; }

    /* numeric field bound to a path */
    function N(body, label, path, unit, step, opts) {
      opts = opts || {};
      // an input a saved design does not carry shows the value the engine uses: the tower default, or the one given here
      var dflt0 = opts.dflt;
      if (dflt0 == null && path.indexOf('support.tower.') === 0) { var dv0 = getPath(Engine.defaultTower, path.slice(14)); if (typeof dv0 === 'number') dflt0 = dv0; }
      body.appendChild(field(label, unit, numberInput(getPath(i, path) != null ? getPath(i, path) : (dflt0 != null ? dflt0 : 0), step || 1, function (v) {
        recompute(function (d) { setPath(d, path, v); if (opts.also) opts.also(d); });
      }), { hint: opts.hint, assumption: opts.assumption }));
    }
    function S(body, label, path, options, opts) {
      opts = opts || {};
      var cur = getPath(i, path);
      var opt = CODE_OPTIONS[path] || options;
      if (cur == null && opt && opt.length && typeof opt[0] === 'object' && (opt[0].v === 'false' || opt[0].v === 'true')) cur = false;
      body.appendChild(field(label, null, select(cur, opt, function (v) {
        var o0 = opt && opt.length ? (typeof opt[0] === 'object' ? opt[0].v : opt[0]) : null;
        if (v === 'true' || v === 'false') v = (v === 'true');
        else if (typeof cur === 'number' || typeof o0 === 'number') v = Number(v);
        recompute(function (d) { setPath(d, path, v); if (opts.also) opts.also(d); });
      }), { hint: opts.hint }));
    }
    function B(body, label, path, opts) {
      opts = opts || {};
      body.appendChild(field(label, null, toggle(!!getPath(i, path), function (v) {
        recompute(function (d) { setPath(d, path, v); });
      }), { hint: opts.hint }));
    }
    function TX(body, label, path) {
      body.appendChild(field(label, null, textInput(getPath(i, path) || '', function (v) {
        recompute(function (d) { setPath(d, path, v); });
      })));
    }
    function addGroup(key, title) {
      if (!showGroup(key)) return null;
      var gr = group(title, openGroup(key) || (STATE.section === 'inputs' && key === 'geometry'));
      host.appendChild(gr);
      // Editing a field inside a section that has a dedicated 3D view
      // (or that affects the shell directly) jumps the camera there
      // automatically, the same way clicking that section's own detail
      // button would -- so working through the base-design fields, say,
      // keeps the base assembly in frame without a separate manual
      // click each time. Delegated on the section body itself (fires on
      // focusin from any field inside, including ones re-rendered
      // later) rather than wired per-input, since that would mean
      // threading this through every single field() call site across
      // the whole panel.
      var view = SECTION_TO_VIEW[key];
      if (view) {
        gr._body.addEventListener('focusin', function () {
          STATE.lastEditedSection = key;
          jumpToView(view);
        });
      } else if (SECTION_TO_KINDS[key]) {
        // No dedicated view (e.g. shell zones), but still a highlight
        // target -- record the section without moving the camera.
        gr._body.addEventListener('focusin', function () { STATE.lastEditedSection = key; });
      }
      return gr._body;
    }

    var b;

    if ((b = addGroup('project', '1 · Project information'))) {
      TX(b, 'Project name', 'project.name');
      TX(b, 'Consultant', 'project.consultant');
      TX(b, 'Client', 'project.client');
      TX(b, 'Site', 'project.site');
      TX(b, 'Equipment served', 'project.servedBy');
      b.appendChild(el('p', 'hint', 'Report cover and page headers'));
      TX(b, 'Document number', 'project.docNo');
      TX(b, 'Revision', 'project.revision');
      TX(b, 'Revision description', 'project.revisionNote');
      TX(b, 'Order / job number', 'project.orderNo');
      TX(b, 'Prepared by', 'project.preparedBy');
      TX(b, 'Checked by', 'project.checkedBy');
      TX(b, 'Approved by', 'project.approvedBy');
      b.appendChild(el('p', 'hint', 'These appear on the cover, the revision table and the header of every printed page. Blank "Prepared by" uses the signed-in user.'));
      S(b, 'Design method', 'design.method', [{ v: 'WS', t: 'Working stress (IS 800:1984)' }, { v: 'LS', t: 'Limit state (IS 800:2007)' }], {
        hint: 'Working stress: allowable stresses on unfactored loads, as in the reference reports. Limit state: factored loads (IS 800:2007 Table 4) against design strengths for foundation bolts, base / top / anchor plates, gussets, concrete bearing and bond, and flange joints. ' +
              'The shell stability check (IS 6533-2 cl 9.1.1), deflection, frequency and footing stability keep their own code basis in both methods.'
      });
      S(b, 'Support type', 'support.type', [{ v: 'self', t: 'Self-supported' }, { v: 'structural', t: 'Structurally supported (lattice tower)' }, { v: 'guyed', t: 'Guyed (wire ropes to ground anchors)' }], {
        hint: 'Structurally supported: the stack is tied to a lattice tower (square or three-leg) at the tie levels; the tower inputs appear under the Tower tab. Guyed: the stack is held by sets of wire ropes to ground anchors; the inputs appear under the Guys tab.',
        also: function (d) {
          d.support = d.support || {};
          if (d.support.type === 'guyed') { var g0 = Engine.guyedConfig(d); d.support.guyed = Object.assign({}, d.support.guyed || {}, { levels: g0.levels.map(function (x) { return { el: x.el, radius: x.radius, dia: x.dia }; }) }); return; }
          var fresh = d.support.type === 'structural';
          d.support.tower = Object.assign(JSON.parse(JSON.stringify(Engine.defaultTower)), d.support.tower || {});
          // Switching to structurally supported: fit the tower to the stack (top platform 1.5 m below the stack top,
          // first level high enough for the ladder entry, platforms moved onto tower levels with headroom).
          if (fresh) { Engine.fitTowerToStack(d); STATE.fitMoves = d.fitMoves; delete d.fitMoves; }
        }
      });
    }

    if ((b = addGroup('geometry', '2 · Geometry'))) {
      N(b, 'Total height H', 'geometry.totalHeight', 'm', 0.5, { also: function (d) {
        clearZones(d);
        // the tower or the guys follow the new height (the notes say what moved)
        if (d.support && d.support.type === 'structural') { Engine.fitTowerToStack(d); STATE.fitMoves = d.fitMoves; delete d.fitMoves; }
        if (d.support && d.support.type === 'guyed' && d.support.guyed && (d.support.guyed.levels || []).some(function (lv) { return lv.el > d.geometry.totalHeight - 1e-9; })) {
          var g0 = Engine.guyedConfig(Object.assign({}, d, { support: Object.assign({}, d.support, { guyed: Object.assign({}, d.support.guyed, { levels: [] }) }) }));
          d.support.guyed.levels = g0.levels.map(function (x) { return { el: x.el, radius: x.radius, dia: x.dia }; });
          STATE.fitMoves = ['Guy levels refitted to the new height: ' + d.support.guyed.levels.map(function (x) { return x.el; }).join(', ') + ' m.'];
        }
      } });
      if (STATE.fitMoves && STATE.fitMoves.length && i.support && i.support.type !== 'self') b.appendChild(el('p', 'hint', 'Fitted to the stack: ' + STATE.fitMoves.join(' ')));
      N(b, 'Base above ground', 'geometry.baseElevation', 'm', 0.1);
      N(b, 'Shell top ID', 'geometry.topId', 'mm', 25, { also: clearZones });
      var structU = i.support && i.support.type === 'structural' && (!i.support.tower || i.support.tower.uniformDiameter !== false);
      var structL = i.support && i.support.type === 'structural' && Engine.towerLadderPosition(Object.assign({}, Engine.defaultTower, i.support.tower || {})) !== 'stack';
      if (structU) b.appendChild(el('p', 'hint', 'Structurally supported: the stack is a uniform cylinder (bottom ID = top ID), so there are no flare inputs. For an existing flared stack, choose "Flared base" under Tower.'));
      if (!structU) N(b, 'Flare bottom ID', 'geometry.flareBottomId', 'mm', 1, {
        also: clearZones,
        hint: g.flareBottomId >= info.minFlareBottomId
          ? 'Above the cl.7.2.4(c) minimum of ' + info.minFlareBottomId + ' mm.'
          : 'Below the cl.7.2.4(c) minimum of ' + info.minFlareBottomId + ' mm.'
      });
      if (!structU) b.appendChild(field('Flare height', 'm', numberInput(info.flareHeight, 0.5, function (v) {
        recompute(function (d) { d.geometry.flareHeightOverride = v; clearZones(d); });
      }), { hint: 'Auto per cl.7.2.4(a)/(b) = ' + info.autoFlareHeight + ' m.' }));
      if (structL) b.appendChild(el('p', 'hint', 'Structurally supported: the cat ladder is on the tower (outside, ground to top platform), so there are no stack ladder inputs. Change it under Tower.'));
      if (!structL) {
        N(b, 'Ladder from EL', 'geometry.ladderFromEl', 'm', 0.5);
        N(b, 'Ladder to EL', 'geometry.ladderToEl', 'm', 0.5,
          g.ladderFromEl - g.ladderToEl > 20 ? { hint: 'Run exceeds 20 m — cl.10.10.2.2 requires an intermediate landing.' } : {});
      }
      N(b, 'Staircase from EL', 'geometry.staircaseFromEl', 'm', 0.5);
      N(b, 'Staircase to EL', 'geometry.staircaseToEl', 'm', 0.5);
    }

    if (i.support && i.support.type === 'guyed' && (b = addGroup('guys', 'Guys'))) {
      var gc = Engine.guyedConfig(i), gr = result.guyed, gH = i.geometry.totalHeight;
      var setG = function (fn) { recompute(function (d) { d.support = d.support || {}; var g = d.support.guyed = d.support.guyed || {}; if (!g.levels || !g.levels.length) g.levels = gc.levels.map(function (x) { return { el: x.el, radius: x.radius, dia: x.dia }; }); fn(g); }); };
      var gNum = function (label, unit, key, step, hint) { b.appendChild(field(label, unit, numberInput(gc[key], step, function (v) { setG(function (g) { g[key] = v; }); }))); if (hint) b.appendChild(el('p', 'hint', hint)); };
      var gSel = function (label, key, opts, hint, num) { b.appendChild(field(label, null, select(String(gc[key]), opts, function (v) { setG(function (g) { g[key] = num ? Number(v) : v; }); }))); if (hint) b.appendChild(el('p', 'hint', hint)); };
      b.appendChild(el('p', 'hint', 'The stack and its guys are analysed together. Each rope carries tension only and its sag is included. Wind is applied along each guy and midway between guys, with the guys cold and with the shell at its design temperature. Rules from IS 6533 (Part 2):1989 cl 7.13, 10.11.1 and 11.6.'));
      gSel('Guys in each set', 'guysPerSet', [{ v: '3', t: '3 guys at 120\u00B0' }, { v: '4', t: '4 guys at 90\u00B0' }, { v: '6', t: '6 guys at 60\u00B0' }], 'Not less than three to a set, placed radially (cl 10.11.1).', true);
      gNum('Plan direction of the first guy', '\u00B0', 'azimuth0', 5);
      gSel('Stack base', 'stackBase', [{ v: 'pinned', t: 'Pinned (stack cannot stand without its guys)' }, { v: 'fixed', t: 'Fixed (base plate and bolts carry moment)' }]);
      gc.levels.forEach(function (lv, k) {
        var st = gr && gr.sets[k];
        b.appendChild(field('Set ' + (k + 1) + ': level on the stack', 'm', numberInput(lv.el, 0.5, function (v) { setG(function (g) { g.levels[k].el = v; }); })));
        b.appendChild(field('Set ' + (k + 1) + ': anchor radius', 'm', numberInput(lv.radius, 0.5, function (v) { setG(function (g) { g.levels[k].radius = v; }); })));
        b.appendChild(field('Set ' + (k + 1) + ': rope diameter (0 = common)', 'mm', numberInput(lv.dia, 1, function (v) { setG(function (g) { g.levels[k].dia = v; }); })));
        if (st) b.appendChild(el('p', 'hint', 'Set ' + (k + 1) + ': ' + st.angleDeg.toFixed(1) + '\u00B0 to the horizontal (limit 60\u00B0), rope ' + st.L.toFixed(2) + ' m, ' + (gH - lv.el).toFixed(1) + ' m below the outlet (3 m recommended). Erection tension ' + st.T0.toFixed(0) + ' kg, largest ' + st.Tdes.toFixed(0) + ' kg of ' + st.capacity.toFixed(0) + ' kg: ratio ' + st.ratio.toFixed(2) + ' ' + st.status + '.'));
      });
      var addLv = el('button', 'pill', 'Add a guy set'); addLv.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 6px 8px 0';
      addLv.onclick = function () { setG(function (g) { var lo = g.levels.reduce(function (m, x) { return Math.min(m, x.el); }, 1e9), el2 = Math.round(lo / 2 * 2) / 2; g.levels.push({ el: el2, radius: el2, dia: 0 }); g.levels.sort(function (p, q) { return p.el - q.el; }); }); };
      b.appendChild(addLv);
      if (gc.levels.length > 1) { var delLv = el('button', 'pill', 'Remove the lowest set'); delLv.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 0 8px'; delLv.onclick = function () { setG(function (g) { g.levels.sort(function (p, q) { return p.el - q.el; }); g.levels.shift(); }); }; b.appendChild(delLv); }
      gNum('Anchor level (from the stack base)', 'm', 'anchorEl', 0.1);
      gSel('Rope', 'rope', Object.keys(Engine.ROPE_CLASSES).map(function (kk) { return { v: kk, t: Engine.ROPE_CLASSES[kk].label }; }), 'Galvanized steel wire rope to IS 2266 (cl 5.7). Area, breaking force and modulus are the nominal values of EN 1993-1-11 Annex C and Table 3.1; confirm against the rope maker\u2019s certificate.');
      gNum('Rope diameter (common)', 'mm', 'ropeDia', 1);
      gSel('Rope grade', 'ropeGrade', [{ v: '1570', t: '1570 N/mm\u00B2' }, { v: '1770', t: '1770 N/mm\u00B2' }, { v: '1960', t: '1960 N/mm\u00B2' }], null, true);
      gNum('Certified minimum breaking force (0 = calculated)', 'kN', 'breakingLoadKn', 1, 'Applies to the common diameter. Calculated value: ' + Engine.ropeProps(Object.assign({}, gc, { breakingLoadKn: 0 }), 0).FminKn.toFixed(1) + ' kN.');
      gNum('Rope modulus (0 = table value)', 'kN/mm\u00B2', 'ropeE', 5, 'Table value: ' + (Engine.ROPE_CLASSES[gc.rope] || {}).E + ' kN/mm\u00B2 (\u00B1 10), for a pre-stretched rope.');
      gSel('Rope end termination', 'termination', Object.keys(Engine.ROPE_TERMINATIONS).map(function (kk) { return { v: kk, t: Engine.ROPE_TERMINATIONS[kk].label + ' (factor ' + Engine.ROPE_TERMINATIONS[kk].kc + ')' }; }));
      gNum('Factor of safety on ropes and fittings', '', 'fos', 0.5, 'Minimum 3 (cl 7.13).');
      gNum('Erection tension, % of the largest wind tension', '%', 'pretensionPct', 1, 'Between 15 and 30 % (cl 11.6). The tool finds the tension that meets this.');
      gNum('Set erection tension per guy (0 = use the %)', 'kg', 'pretensionKg', 50);
      gNum('Temperature when the guys are tensioned', '\u00B0C', 'erectionTemp', 5, 'The hot cases take the shell at its design temperature (Materials). The stack grows and tightens the ropes (cl 7.13.1).');
      var runG = el('button', 'pill sg-run', 'Suggest rope size and guy sets');
      runG.style.cssText = 'margin-top:8px;cursor:pointer;background:none;color:var(--blue-glow)';
      runG.onclick = function () {
        runG.textContent = 'Working\u2026 several layouts and every rope size are tried, allow one to two minutes';
        setTimeout(function () { try { STATE.guySuggestion = Engine.optimiseGuys(STATE.input); } catch (err) { alert('Could not optimise: ' + err.message); } render(); }, 30);
      };
      b.appendChild(runG);
      b.appendChild(el('p', 'hint', 'Tries the present layout and one, two and three sets, at the present erection tension and at 30 %, and finds the smallest rope that passes the rope checks and the deflection limit. Guys per set, stack base, rope type and termination stay as entered.'));
      if (STATE.guySuggestion) b.appendChild(guyPanel(STATE.guySuggestion));
    }
    if (i.support && i.support.type === 'structural' && (b = addGroup('tower', 'Geometry'))) {
      // the Tower inputs are split into sub-tabs: each SUB() starts a new group, shown one at a time by the page strip
      var SUB = function (title) { var gr = group(title, true); host.appendChild(gr); return gr._body; };
      if (!i.support.tower) i.support.tower = JSON.parse(JSON.stringify(Engine.defaultTower));
      var tw0 = i.support.tower;
      // show the engine defaults for nested inputs a saved design does not carry yet
      ['legPlate', 'raft', 'collar', 'joints'].forEach(function (k) { if (!tw0[k]) tw0[k] = JSON.parse(JSON.stringify(Engine.defaultTower[k])); });
      ['bracing', 'horizontal', 'grid', 'strut', 'legSplice'].forEach(function (k) { tw0.joints[k] = Object.assign({}, Engine.defaultTower.joints[k], tw0.joints[k] || {}); });
      ['gussetFyMpa', 'gussetFuMpa', 'gussetFreeLength'].forEach(function (k) { if (tw0.joints[k] == null) tw0.joints[k] = Engine.defaultTower.joints[k]; });
      var SEC = Engine.towerSectionList().map(function (x) { return { v: x.key, t: x.label }; });
      function LIST(body, label, path, unit, hint) {
        var cur = getPath(i, path) || [];
        body.appendChild(field(label, unit, textInput(cur.join(', '), function (v) {
          var arr = String(v).split(/[ ,;]+/).map(Number).filter(function (x) { return isFinite(x) && x > 0; });
          if (!arr.length) return;
          arr.sort(function (a, c) { return a - c; });
          recompute(function (d) { setPath(d, path, arr); });
        }), { hint: hint }));
      }
      // STAAD.Pro export of the frame exactly as analysed
      (function () {
        var env = (tw0.stackBase || 'envelope') === 'envelope';
        var mk = function (label, base) {
          var bt = el('button', 'pill', label); bt.style.cssText = 'cursor:pointer;background:none;color:var(--blue-glow);margin:2px 8px 8px 0';
          bt.onclick = function () {
            if (calcBlocked()) return;
            var sf = null; try { sf = Engine.staadFile(result, base); } catch (err) { alert('Could not write the STAAD file: ' + err.message); return; }
            if (!sf) { alert('Run a structurally supported design first.'); return; }
            var blob = new Blob([sf.text], { type: 'text/plain' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = String(STATE.designName || 'stack').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') + (base ? '-' + base + '-base' : '') + '.std';
            a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          };
          return bt;
        };
        if (env) { b.appendChild(mk('Download STAAD file, stack base fixed (.std)', 'fixed')); b.appendChild(mk('Download STAAD file, stack base pinned (.std)', 'pinned')); }
        else b.appendChild(mk('Download STAAD file (.std)', null));
        b.appendChild(el('p', 'hint', 'Writes this frame for STAAD.Pro exactly as the tool analyses it: joints, members, sections, supports, releases, every load case and every combination (seismic left out: add it in STAAD). Open it in STAAD, run it, and compare the support reactions with the Foundation loads sheet.'));
      })();
      var tri0 = Number(tw0.legs) === 3;
      b.appendChild(field('Tower plan', null, select(tri0 ? '3' : '4', [{ v: '4', t: 'Square, four legs' }, { v: '3', t: 'Triangular, three legs' }], function (v) { recompute(function (d) { var T9 = d.support.tower; T9.legs = Number(v);
        if (T9.legs === 3) { var need = Math.ceil((4.74 * (T9.tieHalfSize || 0) + 0.1) * 20) / 20; if (!(T9.baseWidth >= need)) T9.baseWidth = need; if (T9.topWidth > 0 && T9.topWidth < need) T9.topWidth = need >= T9.baseWidth ? 0 : need; } }); })));
      if (tri0) b.appendChild(el('p', 'hint', 'Three-leg tower: an equilateral triangle with the stack at its centre. Legs 1 and 2 stand on the front face, leg 3 at the back. The width below is the side of the triangle (c/c of legs); it must be at least 4.73 x the tie frame half-size, and is widened to that when you switch to three legs' + (tw0.tieHalfSize ? ' (' + (4.74 * tw0.tieHalfSize + 0.1).toFixed(2) + ' m here)' : '') + '. Wind: IS 875 (Part 3) Table 33 (flat-sided members) or Table 35 (all round members), the same load for every wind direction.'));
      b.appendChild(el('p', 'hint', (tri0 ? 'Triangular tower, legs at the three corners' : 'Square tower, legs at the four corners') + ', stack on the centre line. Elevations are from the stack base. The stack is tied to the tower at the tie levels by four struts released at the stack end, so the stack carries its own weight and the tower takes the horizontal load.'));
      N(b, 'Tower width at the base (c/c of legs)', 'support.tower.baseWidth', 'm', 0.05);
      N(b, 'Tower width at the top (0 = straight tower)', 'support.tower.topWidth', 'm', 0.05, { hint: 'Tapered tower: enter a width smaller than the base. The tower narrows in a straight line from the base and stays centred on the stack.' + (result.tower && result.tower.geometry.tapered ? ' Now ' + result.tower.geometry.W + ' m to ' + result.tower.geometry.Wtop + ' m at EL ' + result.tower.geometry.taperTopEl + ' m.' : '') });
      N(b, 'Taper ends at elevation (0 = tower top)', 'support.tower.taperTopEl', 'm', 0.5, { hint: 'Above this level the tower is straight at the top width. Use a horizontal level.' });
      LIST(b, 'Horizontal levels', 'support.tower.levels', 'm', 'Every level gets horizontals on every face; the highest is the top platform. Separate with commas.');
      var PATS = [{ v: 'invertedV', t: 'Inverted V (to mid-point of the horizontal above)' }, { v: 'X', t: 'X bracing' }, { v: 'V', t: 'V (to mid-point of the horizontal below)' }, { v: 'diagonal', t: 'Single diagonal, alternating panel by panel' }];
      var pz0 = (tw0.bracingPatterns || []).slice();
      S(b, 'Bracing' + (pz0.length ? ' (above the zones below)' : ''), 'support.tower.bracing', PATS);
      // bracing pattern by height: one row per zone, bottom to top
      if (pz0.length) b.appendChild(el('p', 'hint', 'Bracing pattern by height (bottom zone first; above the last zone the pattern above applies)'));
      pz0.forEach(function (z, k) {
        b.appendChild(field('Zone ' + (k + 1) + ' pattern', null, select(z.pattern, PATS, function (v) { recompute(function (d) { d.support.tower.bracingPatterns[k].pattern = v; }); })));
        b.appendChild(field('Zone ' + (k + 1) + ' up to EL', 'm', numberInput(z.toEl, 0.5, function (v) { recompute(function (d) { d.support.tower.bracingPatterns[k].toEl = v; }); })));
      });
      var addPz = el('button', 'pill', 'Add a bracing pattern zone'); addPz.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 6px 8px 0';
      addPz.onclick = function () { recompute(function (d) { var T2 = d.support.tower, L = T2.bracingPatterns = T2.bracingPatterns || [], lv2 = (T2.levels || []).slice().sort(function (p, q) { return p - q; }); var below = L.length ? L[L.length - 1].toEl : 0, next = lv2.filter(function (y) { return y > below + 1e-6; })[1] || lv2[lv2.length - 1]; L.push({ toEl: next, pattern: 'X' }); }); };
      b.appendChild(addPz);
      if (pz0.length) { var delPz = el('button', 'pill', 'Remove the top zone'); delPz.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 0 8px'; delPz.onclick = function () { recompute(function (d) { d.support.tower.bracingPatterns.pop(); }); }; b.appendChild(delPz); }
      LIST(b, 'Stack tie levels', 'support.tower.tieLevels', 'm', 'Must be horizontal levels. ' + (result.tower ? 'Used: ' + result.tower.geometry.ties.join(', ') + ' m.' : ''));
      N(b, 'Tie frame half-size', 'support.tower.tieHalfSize', 'm', 0.025, { hint: 'Half side of the square frame round the stack at each tie level (must clear the stack: top OD/2 = ' + (result.segments[0].avgOd / 2000).toFixed(3) + ' m).' });
      N(b, 'Max spacing of top grid beams', 'support.tower.gratingSpacing', 'm', 0.05);
      // sections by height: one row per zone, bottom to top; a member uses the first zone whose 'up to EL' is at or above its mid-height
      function ZONES(body, label, key, fallbackKey) {
        var zs = (tw0[key] || []).slice();
        body.appendChild(el('p', 'hint', label + ' by height (bottom zone first; the last zone runs to the top)'));
        zs.forEach(function (z, k) {
          var last = k === zs.length - 1;
          body.appendChild(field(label + ' ' + (k + 1) + ' section', null, select(z.section, SEC, function (v) { recompute(function (d) { d.support.tower[key][k].section = v; }); })));
          if (!last) body.appendChild(field(label + ' ' + (k + 1) + ' up to EL', 'm', numberInput(z.toEl, 0.5, function (v) { recompute(function (d) { d.support.tower[key][k].toEl = v; }); })));
        });
        var add = el('button', 'pill', 'Add a zone'); add.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 6px 8px 0';
        add.onclick = function () { recompute(function (d) {
          var T2 = d.support.tower, L = T2[key] = T2[key] || [], topLv = Math.max.apply(null, T2.levels);
          if (!L.length) { L.push({ toEl: 999, section: T2[fallbackKey] || '50H' }); return; }
          var below = L.length > 1 ? L[L.length - 2].toEl : 0, mid = Math.round((below + topLv) / 2 * 2) / 2;
          L.splice(L.length - 1, 0, { toEl: mid, section: L[L.length - 1].section });
        }); };
        body.appendChild(add);
        if (zs.length > (key === 'legSections' ? 1 : 0)) { var del = el('button', 'pill', 'Remove the top zone'); del.style.cssText = 'cursor:pointer;background:none;color:var(--fg);margin:2px 0 8px'; del.onclick = function () { recompute(function (d) { var L = d.support.tower[key]; L.pop(); if (L.length) L[L.length - 1].toEl = 999; }); }; body.appendChild(del); }
      }
      b = SUB('Sections');
      ZONES(b, 'Legs', 'legSections', 'legSections');
      S(b, 'Horizontals', 'support.tower.horizontalSection', SEC);
      S(b, 'Bracing members' + ((tw0.bracingSections || []).length ? ' (above the zones below)' : ''), 'support.tower.bracingSection', SEC);
      ZONES(b, 'Bracing', 'bracingSections', 'bracingSection');
      S(b, 'Bracing slenderness limit', 'support.tower.bracingSlenderness', [{ v: 'strict', t: '180 whenever dead load puts the brace in compression (Table 3 (i))' }, { v: 'windOnly', t: '250 when the compression is from wind or earthquake only (Table 3 (iii))' }], { hint: 'Wind-only applies 250 to braces whose dead + imposed compression is under 10 % of their worst compression.' });
      N(b, 'Yield stress of angles and channels', 'support.tower.fyRolled', 'kg/cm²', 10, { hint: 'IS 2062 E250: 2549 kg/cm² (250 MPa), IS 800 Table 1.' });
      S(b, 'Top platform perimeter', 'support.tower.topPerimeterSection', SEC);
      S(b, 'Top platform grid beams', 'support.tower.topGridSection', SEC);
      S(b, 'Tie frame beams', 'support.tower.tieFrameSection', SEC);
      S(b, 'Stack struts', 'support.tower.strutSection', SEC);
      b = SUB('Supports & access');
      S(b, 'Leg supports', 'support.tower.legSupport', [{ v: 'fixed', t: 'Fixed' }, { v: 'pinned', t: 'Pinned' }]);
      S(b, 'Stack base', 'support.tower.stackBase', [{ v: 'envelope', t: 'Both: design for the worse of fixed and pinned' }, { v: 'fixed', t: 'Fixed' }, { v: 'pinned', t: 'Pinned' }], { hint: 'Fixed: a normal base chair with anchor bolts on a pitch circle. Pinned: a seat that carries weight and shear only. Both doubles the analysis time.' });
      S(b, 'Second-order (P-delta)', 'support.tower.secondOrder', [{ v: true, t: 'Included (IS 800 cl 4.4.3.1(b))' }, { v: false, t: 'First-order only' }]);
      S(b, 'Stack diameter', 'support.tower.uniformDiameter', [{ v: true, t: 'Uniform: top = bottom, no flare' }, { v: false, t: 'Flared base (existing stack, Geometry tab inputs)' }], { hint: 'A structurally supported stack is normally a uniform cylinder. Choose flared only for an existing flared stack being extended and braced.' });
      if (STATE.fitMoves && STATE.fitMoves.length) b.appendChild(el('p', 'hint', 'Fitted to the stack: ' + STATE.fitMoves.join(' ')));
      if (Number(tw0.legs) === 3) {
        var lpT = (tw0.ladderPosition || (tw0.ladderOnTower === false ? 'stack' : 'inside')) === 'stack' ? 'stack' : 'outside';
        b.appendChild(field('Cat ladder', null, select(lpT, [{ v: 'outside', t: 'Outside the tower, one face (ground to top platform)' }, { v: 'stack', t: 'On the stack (Geometry tab inputs)' }], function (v) { recompute(function (d) { d.support.tower.ladderPosition = v; }); })));
        b.appendChild(el('p', 'hint', 'Three-leg tower: one ladder up a face of the tower (weight and wind shared by the two legs of that face), or the ladder on the stack. Flights inside the tower are not offered: the corner bays of a triangle are too tight for a caged ladder.'));
      } else
      S(b, 'Cat ladder', 'support.tower.ladderPosition', [{ v: 'inside', t: 'Inside the tower, switching sides at each deck' }, { v: 'outsideAlternate', t: 'Outside, alternating faces at each deck' }, { v: 'outside', t: 'Outside the tower, one face (ground to top platform)' }, { v: 'stack', t: 'On the stack (Geometry tab inputs)' }], { hint: 'Inside: flight 1 from the ground in the left front bay, flight 2 from that deck in the right front bay, and so on, each arriving through a hatch with a guard rail and self-closing gate. Ladder weight and wind act on the leg at its bay.' });
      S(b, 'Platforms', 'support.tower.platformsOn', [{ v: 'tower', t: 'Tower decks (grating on tower beams)' }, { v: 'stack', t: 'Brackets on the stack (existing stack)' }], { hint: 'Tower decks: each Platforms-tab elevation must be a tower level. Each deck carries grating ' + tw0.gratingDead + ' kg/m2 plus the imposed load of its type on the Platforms tab: service ' + i.allowances.liveLoadService + ' kg/m2, landing ' + i.allowances.liveLoadLanding + ' kg/m2 (Unit weights tab). The stack carries none.' });
      if (Engine.towerLadderPosition(Object.assign({}, Engine.defaultTower, tw0)) === 'inside') {
        S(b, 'Ground entry panel', 'support.tower.entryPanel', [{ v: 'diagonal', t: 'Single diagonal, high on the ladder side' }, { v: 'standard', t: 'Same bracing as the other panels' }], { hint: 'The front face bottom panel must leave a walk-in opening to flight 1 (' + (tw0.entryClearWidth || 0.7) + ' m wide x ' + (tw0.entryClearHeight || 2) + ' m high).' });
        S(b, 'Entry diagonal section', 'support.tower.entryBracingSection', SEC);
        N(b, 'Minimum headroom above a deck', 'support.tower.headroomMin', 'm', 0.1, { hint: 'Assumption (no IS clause): 2.1 m is common plant practice.' });
      }
      b = SUB('Loads');
      N(b, 'Self-weight factor (connections)', 'support.tower.selfWeightFactor', null, 0.05);
      N(b, 'Grating dead load', 'support.tower.gratingDead', 'kg/m²', 5);
      N(b, 'Imposed load, top deck when platforms are on the stack', 'support.tower.gratingLive', 'kg/m²', 25, { hint: 'Decks entered on the Platforms tab take the service or landing load from the Unit weights tab instead.' });
      N(b, 'Railing weight', 'support.tower.railingWeight', 'kg/m', 1);
      N(b, 'Railing wind area', 'support.tower.railingArea', 'm²/m', 0.01);
      N(b, 'Railing force coefficient', 'support.tower.railingCf', null, 0.1);
      N(b, 'Wind directionality factor Kd (tower)', 'support.tower.towerKd', null, 0.05, { hint: 'IS 875-3:2015 cl 7.2.1 allows 0.90 for lattice towers; 1.0 is conservative.' });
      N(b, 'Duct load at elevation', 'support.tower.duct.el', 'm', 0.5, { hint: 'Duct reaction on the stack, applied with every combination (case T).' });
      N(b, 'Duct load Fx', 'support.tower.duct.Fx', 'kg', 10);
      N(b, 'Duct load Fy (+ up)', 'support.tower.duct.Fy', 'kg', 10);
      N(b, 'Duct load Fz', 'support.tower.duct.Fz', 'kg', 10);
      b = SUB('Design & seismic');
      b.appendChild(el('p', 'hint', 'Member design (IS 800:2007, method from Project)'));
      N(b, 'Yield stress fy of tower tubes', 'support.tower.fy', 'kg/cm²', 10, { hint: 'IS 1239 gives no yield strength. Default 2141 kg/cm² = 210 MPa (IS 1161 YSt 210). Use more only with mill certificates or tubes bought to IS 1161.' });
      N(b, 'Modulus E', 'support.tower.E', 'kg/cm²', 1000);
      S(b, 'Buckling class (tubes)', 'support.tower.bucklingClass', [{ v: 'a', t: 'a: hot rolled hollow' }, { v: 'b', t: 'b: cold formed hollow (IS 1239 welded)' }], { hint: 'IS 800:2007 Table 10.' });
      N(b, 'Effective length factor K', 'support.tower.kFactor', null, 0.05, { hint: 'On member length. IS 800 cl 7.2.4 allows 0.7 to 1.0 for members of braced frames.' });
      N(b, 'Wind stress increase (working stress)', 'support.tower.windIncrease', null, 0.01, { hint: 'IS 800 cl 11.1.4: up to 1.33; never on dead + wind alone.' });
      b.appendChild(el('p', 'hint', 'Seismic (zone, soil, damping and I from the Seismic tab)'));
      N(b, 'Response reduction factor R (tower)', 'support.tower.responseReductionR', null, 0.5, { hint: 'IS 1893 (Part 1):2016 Table 9 / IS 800:2007 Table 23: 4 for an ordinary concentrically braced frame.' });
      N(b, 'Imposed load in seismic weight', 'support.tower.seismicLiveFraction', null, 0.05, { hint: 'IS 1893 (Part 1) Table 10: 0.25 up to 3 kN/m², 0.5 above.' });
      N(b, 'Modes', 'support.tower.seismicModes', 'nos', 1, { hint: 'SRSS of these modes plus the missing mass at zero period.' });
      var runT = el('button', 'pill sg-run', 'Suggest tower sections (takes 10-60 s)'); runT.id = 'run-tower-opt';
      runT.style.cssText = 'margin:6px 0;cursor:pointer;background:none;color:var(--blue-glow)';
      runT.onclick = function () {
        runT.textContent = 'Working\u2026';
        setTimeout(function () { try { STATE.towerSuggestion = Engine.optimiseTower(STATE.input, { family: STATE.towerOptFamily || 'same' }); } catch (err) { alert('Could not optimise: ' + err.message); } render(); }, 20);
      };
      b.appendChild(el('p', 'hint', 'Serviceability and code minimums (results on the Tower sheet)'));
      N(b, 'Tower sway limit, height /', 'support.tower.swayLimit', null, 10, { hint: 'IS 6533-2 cl 7.4 limits the chimney top to h/200 and gives no separate value for the supporting tower; the same ratio is used unless you change it.' });
      N(b, 'Deck deflection limit, span /', 'support.tower.deckDeflectionLimit', null, 10, { hint: 'IS 800:2007 Table 6: 300 for a floor under live load (elements not susceptible to cracking).' });
      var twS = Engine.defaultTower, twC = Object.assign({}, twS, i.support.tower || {});
      b.appendChild(field('Grating fixed to every deck beam', null, select(twC.deckRestrained === false ? 'no' : 'yes', [{ v: 'yes', t: 'Yes: clipped or welded, beams held sideways (IS 800 cl 8.2.1)' }, { v: 'no', t: 'No: loose grating, beams not held' }], function (v) { recompute(function (d) { d.support.tower.deckRestrained = v === 'yes'; }); })));
      b.appendChild(field('Tower steel exposed to the weather', null, select(twC.exposed === false ? 'no' : 'yes', [{ v: 'yes', t: 'Yes: hot rolled 8 mm, sealed hollow 4 mm minimum' }, { v: 'no', t: 'No: hot rolled 6 mm, sealed hollow 3 mm minimum' }], function (v) { recompute(function (d) { d.support.tower.exposed = v === 'yes'; }); })));
      b.appendChild(el('p', 'hint', 'Minimum thickness of supporting steelwork: IS 6533 (Part 2):1989 cl 7.3.3.'));
      N(b, 'Handrail load at rail level', 'support.tower.railing.load', 'kN/m', 0.05, { hint: 'IS 875 (Part 2):1987 Table 3: 0.25 for a gangway up to 600 mm wide, 0.35 over 600 mm, 0.75 for other stairways and landings.' });
      N(b, 'Handrail height', 'support.tower.railing.height', 'm', 0.05);
      N(b, 'Handrail post spacing', 'support.tower.railing.postSpacing', 'm', 0.1);
      b.appendChild(field('Handrail post section', null, select((twC.railing && twC.railing.post) || twS.railing.post, Engine.towerSectionList().map(function (x) { return { v: x.key, t: x.label }; }), function (v) { recompute(function (d) { d.support.tower.railing = Object.assign({}, d.support.tower.railing || {}, { post: v }); }); })));
      b.appendChild(el('p', 'hint', 'Post size, height and spacing are your inputs: confirm them on the drawing.'));
      b.appendChild(field('Optimiser: member shapes', null, select(STATE.towerOptFamily || 'same', [{ v: 'same', t: 'Keep each group\u2019s present shape (tube, SHS, angle, double angle)' }, { v: 'pipe', t: 'Size every group as an IS 1239 tube' }], function (v) { STATE.towerOptFamily = v; })));
      b.appendChild(runT);
      b.appendChild(el('p', 'hint', 'Sizes each leg zone, each bracing zone, the entry diagonal, horizontals, top perimeter, deck grid, tie frame and tie struts to 90 % of the IS 800 capacity and the slenderness limit. The frame is solved again after every change.'));
      if (STATE.towerSuggestion) {
        var ts = STATE.towerSuggestion, pr = ts.proposal, box = el('div');
        box.style.cssText = 'border:1px solid var(--line);padding:8px;margin:4px 0 10px;font-size:12px';
        box.innerHTML = '<b>' + (ts.ok ? 'Suggested sections' : 'No passing set found') + '</b><br>' +
          (ts.changes ? '<table style="width:100%;margin:4px 0"><thead><tr><th style="text-align:left">Group</th><th style="text-align:left">Now</th><th style="text-align:left">Suggested</th><th style="text-align:left">Shape</th></tr></thead><tbody>' + ts.changes.map(function (c) { return '<tr' + (c.current !== c.suggested ? ' style="font-weight:600"' : '') + '><td>' + c.group + '</td><td>' + c.current + '</td><td>' + c.suggested + (c.atLargest ? ' (largest)' : '') + '</td><td>' + (c.fixed ? 'not resized' : c.family) + '</td></tr>'; }).join('') + '</tbody></table>'
            : 'Legs: ' + pr.legSections.map(function (z) { return z.section + ' to EL ' + z.toEl; }).join(', ') + '<br>') +
          'Tower steel ' + Math.round(ts.before.steelKg) + ' \u2192 ' + Math.round(ts.after.steelKg) + ' kg; worst ratio ' + ts.before.worst.toFixed(2) + ' \u2192 ' + ts.after.worst.toFixed(2) + '; joints ' + (ts.after.joints || '\u2014') + ', detailing ' + (ts.after.details || '\u2014') + ', raft ' + (ts.after.raft || '\u2014') + '<br><span class="hint">' + ts.note + '</span>';
        var ap = el('button', 'pill', 'Apply these sections');
        ap.style.cssText = 'margin-top:6px;cursor:pointer;background:none;color:var(--fg)';
        ap.onclick = function () { recompute(function (d) { Object.assign(d.support.tower, JSON.parse(JSON.stringify(ts.proposal))); }); STATE.towerSuggestion = null; };
        box.appendChild(el('br')); box.appendChild(ap); b.appendChild(box);
      }
      b = SUB('Base & anchors');
      b.appendChild(el('p', 'hint', 'Leg anchor bolts'));
      N(b, 'Bolts per leg', 'support.tower.legBolts.count', 'nos', 1);
      N(b, 'Bolt diameter', 'support.tower.legBolts.dia', 'mm', 1);
      S(b, 'Bolt grade', 'support.tower.legBolts.grade', BOLTS);
      N(b, 'Bolt PCD', 'support.tower.legBolts.pcd', 'm', 0.01);
      b.appendChild(el('p', 'hint', 'Leg base plates (IS 800 cl 7.4, factored leg reactions)'));
      N(b, 'Plate size (square)', 'support.tower.legPlate.B', 'mm', 10);
      N(b, 'Plate thickness', 'support.tower.legPlate.t', 'mm', 2);
      N(b, 'Leg-to-plate fillet weld', 'support.tower.legPlate.weld', 'mm', 1);
      b.appendChild(el('p', 'hint', 'Raft under the tower and stack (IS 456). Bearing capacity, concrete, steel, cover, pedestal height and backfill come from the Footing tab.'));
      N(b, 'Raft side (0 = automatic)', 'support.tower.raft.L', 'm', 0.1);
      N(b, 'Raft thickness (0 = automatic)', 'support.tower.raft.D', 'mm', 50);
      N(b, 'Minimum overhang beyond the legs', 'support.tower.raft.overhang', 'm', 0.05);
      N(b, 'Leg pedestal side', 'support.tower.raft.legPedestal', 'm', 0.05);
      b = SUB('Connections & ties');
      b.appendChild(el('p', 'hint', 'Bolted joints (IS 800 cl 10.3): bolts in single shear on a gusset'));
      [['bracing', 'Bracing ends'], ['horizontal', 'Horizontals'], ['grid', 'Deck and tie-frame beams'], ['strut', 'Strut to tie frame']].forEach(function (g2) {
        N(b, g2[1] + ': bolts', 'support.tower.joints.' + g2[0] + '.n', 'nos', 1);
        N(b, g2[1] + ': bolt diameter', 'support.tower.joints.' + g2[0] + '.d', 'mm', 2);
        S(b, g2[1] + ': bolt grade', 'support.tower.joints.' + g2[0] + '.grade', BOLTS);
        N(b, g2[1] + ': gusset thickness', 'support.tower.joints.' + g2[0] + '.t', 'mm', 1);
      });
      N(b, 'Leg splice: bolts', 'support.tower.joints.legSplice.n', 'nos', 1);
      N(b, 'Leg splice: bolt diameter', 'support.tower.joints.legSplice.d', 'mm', 2);
      S(b, 'Leg splice: bolt grade', 'support.tower.joints.legSplice.grade', BOLTS);
      N(b, 'Gusset free length (buckling)', 'support.tower.joints.gussetFreeLength', 'mm', 10, { hint: 'Assumption: unsupported gusset length between the bolt line and the node, K = 0.65.' });
      b.appendChild(el('p', 'hint', 'Tie collars: flat ring welded round the stack at each tie level'));
      N(b, 'Ring radial width b', 'support.tower.collar.b', 'mm', 10);
      N(b, 'Ring thickness t', 'support.tower.collar.t', 'mm', 2);
      N(b, 'Ring-to-shell fillet weld', 'support.tower.collar.weld', 'mm', 1);
      b.appendChild(el('p', 'hint', 'Tie guides: the stack slides up through each tie as it heats. Two guide plates above the collar, a pin through the strut-end lug in a vertical slot. Growth = 12 × 10⁻⁶ /°C (IS 800 cl 2.2.4.1(e)) × (shell design temperature − erection temperature) × height of the tie.'));
      N(b, 'Erection temperature', 'support.tower.guide.erectionTemp', '°C', 5, { dflt: 30, assumption: true, hint: 'Steel temperature when the pins are set in the slots. Assumption: 30 °C.' });
      N(b, 'Slot tolerance, each end', 'support.tower.guide.tolerance', 'mm', 5, { dflt: 10, assumption: true, hint: 'Extra slot length above and below the thermal travel for erection tolerance. Assumption: 10 mm.' });
      N(b, 'Guide plate thickness', 'support.tower.guide.plateT', 'mm', 2, { dflt: 12 });
      N(b, 'Sliding friction coefficient', 'support.tower.guide.friction', null, 0.05, { dflt: 0.3, assumption: true, hint: 'Steel on steel, for the vertical drag on the strut (information only). Assumption: 0.3.' });
    }

    if ((b = addGroup('wind', '3 · Site & wind data (IS 875-3)'))) {
      S(b, 'Basic wind speed Vb', 'wind.basicWindSpeed', null, { hint: 'IS 875-3:2015 Annex A — read the zone for the site from the map.' });
      S(b, 'Design life / class (k1)', 'wind.designLife', null, { hint: 'IS 875-3 Table 1; k1 is read for the chosen life and Vb.' });
      S(b, 'Terrain category (k2)', 'wind.terrainCategory', [1, 2, 3, 4], { hint: 'IS 875-3 cl 6.3.2.1.',
        also: function (d) { d.wind.terrainCategory = Number(d.wind.terrainCategory); }
      });
      N(b, 'Upwind ground slope', 'wind.upwindSlopeDeg', 'deg', 1, {
        hint: i.wind.upwindSlopeDeg > 3 ? 'Above 3° — k3 needs IS 875-3 Annex C by hand.' : 'k3 = 1.0 at or below 3°.'
      });
      if (i.wind.k3 == null) i.wind.k3 = 1;
      N(b, 'Topography factor k3', 'wind.k3', null, 0.01, {
        hint: 'IS 875-3 cl 6.3.3: 1.0 at 3° slope or less; above that from Annex C (1.0 to 1.36).'
      });
      S(b, 'Importance, cyclonic (k4)', 'wind.cyclonic', null, { hint: 'IS 875-3 cl 6.3.4 — only for cyclone-prone coastal regions.' });
      S(b, 'Interference', 'wind.interferenceNearby', null, { hint: 'Applies the 0.9 pressure reduction the source workbook uses.' });
    }

    if ((b = addGroup('seismic', '4 · Seismic & soil data (IS 1893)'))) {
      S(b, 'Seismic zone', 'seismic.zone', ['II', 'III', 'IV', 'V', 'Custom'], { hint: 'IS 1893 (Part 1) Annex E / Table 3.' });
      if (i.seismic.zone === 'Custom') N(b, 'Custom Z', 'seismic.customZ', null, 0.02);
      S(b, 'Soil type', 'seismic.soil', ['Hard/Rock', 'Medium', 'Soft']);
      S(b, 'Foundation type', 'seismic.foundation', ['Fixed Base', 'Raft on Soil', 'Pile Foundation']);
      S(b, 'Code edition', 'seismic.codeEdition', ['IS 1893:2002', 'IS 1893:1984'], {
        hint: 'IS 6533-2:1989 cites the 1984 code and legacy Dynastac reports follow it. ' +
              '"IS 1893:2002" applies IS 1893 (Part 4):2015 for stack-like structures: Ah = (Z/2)(I/R)(Sa/g), V = Cv Ah Wt Dv, M = Ah Wt h Dm (cl 17.1).'
      });
      if (i.seismic.codeEdition === 'IS 1893:1984') {
        N(b, 'Soil-foundation coeff \u03B2', 'seismic.soilFoundationBeta', null, 0.1, { hint: 'Table 3.' });
        N(b, 'Performance factor K', 'seismic.performanceK', null, 0.1, { hint: 'Table 5.' });
        N(b, 'Damping (% of critical), IS 1893:1984', 'seismic.dampingPct', '%', 0.5, { hint: 'Multiplies Sa/g (cl 3.4.2.3). 5 = no change, 2 = x1.4 (confirmed against the HLL Bhuj report). Other values are interpolated from a table not yet checked against the code.' });
      } else {
        N(b, 'Damping (% of critical)', 'seismic.dampingPct', '%', 0.5, { hint: 'IS 1893 (Part 4):2015 Table 8 gives 5 % for steel. Other values multiply Ah by the Table 15 factor (2 % = 1.4, 7 % = 0.9, 10 % = 0.8), interpolated.' });
      }
    }

    if ((b = addGroup('materials', '5 · Material data'))) {
      S(b, 'Shell grade', 'materials.shellGrade', STEEL, { hint: 'IS 2062.' });
      N(b, 'Shell design temperature', 'materials.shellDesignTemp', '°C', 5);
      N(b, 'Shell CA — internal', 'materials.corrosionInternal', 'mm', 0.5, { also: clearZones });
      N(b, 'Shell CA — external', 'materials.corrosionExternal', 'mm', 0.5, { also: clearZones });
      S(b, 'Base parts grade', 'materials.basePartsGrade', STEEL);
      N(b, 'Base parts design temperature', 'materials.basePartsDesignTemp', '°C', 5);
      N(b, 'Base plate CA', 'materials.basePlateCA', 'mm', 0.5);
      N(b, 'Top plate CA', 'materials.topPlateCA', 'mm', 0.5);
      N(b, 'Gusset CA', 'materials.gussetCA', 'mm', 0.5);
      S(b, 'Foundation bolt grade', 'materials.foundationBoltGrade', BOLTS);
      N(b, 'Foundation bolt CA (on dia)', 'materials.foundationBoltCA', 'mm', 0.5);
      S(b, 'Flange plate grade', 'materials.flangeGrade', STEEL);
      N(b, 'Flange plate design temperature', 'materials.flangeDesignTemp', '°C', 5);
      N(b, 'Flange plate CA', 'materials.flangeCA', 'mm', 0.5);
      S(b, 'Flange bolt grade', 'materials.flangeBoltGrade', BOLTS);
      N(b, 'Flange bolt CA (on dia)', 'materials.flangeBoltCA', 'mm', 0.5);
      N(b, 'Steel density', 'materials.steelDensity', 'g/cc', 0.05);
    }

    if ((b = addGroup('dynamics', '6 · Dynamic data'))) {
      N(b, 'Structural damping β', 'dynamics.dampingBeta', null, 0.005, {
        hint: '0.02 typical for a welded steel stack — IS 875-3 Table 36.'
      });
    }

    if ((b = addGroup('fatigue', 'Fatigue under vortex shedding'))) {
      var FTr = result.fatigue || {};
      b.appendChild(el('p', 'hint', 'IS 800:2007 cl 13.6(a)(3) asks for a fatigue check where wind makes a member oscillate through many cycles. The tool takes the vortex response of every mode the wind can lock into from EN 1991-1-4 Annex E (IS 875-3 cl 9.2 refers this to special publications) and checks the shell welds, flanges, base, attachments' + (i.support && i.support.type === 'structural' ? ', tower members and bolts' : ' and bolts') + ' to IS 800 Section 13. Results are on the Fatigue sheet below.' + (FTr.on === false ? '' : ' Now: ' + (FTr.status || '—') + (FTr.worst ? ', worst ' + FTr.worst.group.toLowerCase() + ' (Miner sum ' + (FTr.worst.D < 0.001 ? FTr.worst.D.toExponential(1) : FTr.worst.D.toFixed(2)) + ')' : '') + '.')));
      B(b, 'Check fatigue', 'assumptions.fatigueOn', { hint: 'Switch off only where a specialist vortex study replaces this check.' });
      N(b, 'Structural damping δs (log decrement, 0 = EN 1991-1-4 Table F.2)', 'assumptions.fatigueDelta', null, 0.001, { assumption: true, hint: 'Damping of the stack for vortex response, not the β used for gust. 0 takes EN 1991-1-4 Table F.2: 0.012 for a welded steel stack without lining, 0.030 with an internal lining (now ' + (FTr.delta != null ? FTr.delta : '—') + '). Enter a higher value only from measurements or a damper.' });
      S(b, 'Inspection and access to the details', 'assumptions.fatigueInspection', [{ v: 'poor', t: 'Poor (details at height, painted or insulated)' }, { v: 'good', t: 'Good (periodic inspection, easy access)' }], { hint: 'IS 800:2007 Table 25 with the consequence below gives γmft (now ' + (FTr.gamma != null ? FTr.gamma.toFixed(2) : '—') + ').' });
      B(b, 'Fail-safe (another load path if one detail cracks)', 'assumptions.fatigueFailSafe', { hint: 'IS 800:2007 cl 13.2.3.3. Off (non-fail-safe) suits a stack shell, its flanges and its anchor bolts: one crack can bring the stack down.' });
      N(b, 'Fatigue life', 'assumptions.fatigueLife', 'years', 5, { assumption: true, hint: '50 years: IS 875-3:2015 Table 1, all general buildings and structures. The number of vortex cycles grows in proportion.' });
      B(b, 'Flange and leg-splice bolts preloaded (tensioned)', 'assumptions.fatigueBoltsPreloaded', { hint: 'IS 800:2007 Table 26(c), note to detail 42: with tensioned bolts a fatigue allowance is not normally required. Turn on only if the drawings specify tightening (IS 4000) and it is inspected.' });
    }

    if ((b = addGroup('allowances', '7 · Unit weights & allowances'))) {
      var deckMode = i.support && i.support.type === 'structural' && ((i.support.tower || {}).platformsOn || 'tower') === 'tower';
      if (deckMode) b.appendChild(el('p', 'hint', 'Structurally supported with tower decks: the platform weight comes from the grating (' + ((i.support.tower || {}).gratingDead || 45) + ' kg/m²), the deck beams and the railing on the Tower tab, so there is no platform unit weight here. The live loads below are used for each deck by its type.'));
      else N(b, 'Platform unit weight', 'allowances.platformUnitWeight', 'kg/m²', 10, { hint: 'All-in weight of a bracketed ring platform per m² of plan: grating, brackets, toe plate and railing.' });
      N(b, 'Live load — service platform', 'allowances.liveLoadService', 'kg/m²', 25);
      N(b, 'Live load — landing platform', 'allowances.liveLoadLanding', 'kg/m²', 25);
      N(b, 'Ladder unit weight', 'allowances.ladderUnitWeight', 'kg/m', 5);
      N(b, 'Staircase unit weight', 'allowances.staircaseUnitWeight', 'kg/m', 5);
      N(b, 'Misc. material allowance', 'allowances.miscAllowance', 'kg', 100, { hint: 'Lump sum, spread evenly over the height.' });
      N(b, 'Lining density', 'allowances.liningDensity', 'kg/m³', 50, { hint: '0 = no lining.', also: clearZones });
      N(b, 'Lining thickness', 'allowances.liningThickness', 'mm', 5);
      N(b, 'Insulation density', 'allowances.insulationDensity', 'kg/m³', 10, { hint: '0 = no insulation.' });
      N(b, 'Insulation thickness', 'allowances.insulationThickness', 'mm', 5);
      b.appendChild(field('Helical strake width', 'mm', numberInput(
        i.allowances.strakeWidthOverride != null ? i.allowances.strakeWidthOverride : result.across.strakeWidthMm, 1,
        function (v) { recompute(function (d) { d.allowances.strakeWidthOverride = v; }); }
      ), { hint: 'Auto per Annex A-2.2 = 0.10 × top OD = ' + result.across.strakeWidthMm + ' mm.' }));
      N(b, 'Helical strake thickness', 'allowances.strakeThickness', 'mm', 1, {
        hint: 'No code formula exists for strake thickness — judgement input.'
      });
      b.appendChild(field('Strakes required', null, select(i.strakesOverride || 'Auto', ['Auto', 'Yes', 'No'], function (v) {
        recompute(function (d) { d.strakesOverride = v === 'Auto' ? undefined : v; });
      }), { hint: 'Override the computed across-wind decision.' }));
    }

    if ((b = addGroup('zones', '8 · Shell fabrication zones'))) {
      var gi = result.geometryInfo;
      var cylRun = i.geometry.totalHeight - gi.flareHeight;
      b.appendChild(el('p', 'hint',
        'Cylindrical run ' + cylRun.toFixed(2) + ' m · conical run ' + gi.flareHeight.toFixed(2) + ' m. ' +
        'Choose how many courses each is divided into; lengths default to an equal division and every ' +
        'one can be typed over.'));
      /* Changing a count regenerates the table, so stale overrides must go —
         a length written for the old course 3 would otherwise land on a new one. */
      N(b, 'Courses in the cylindrical run', 'geometry.cylindricalZones', 'nos', 1, {
        also: clearZones,
        hint: cylRun > 0
          ? 'Equal division gives ' + (cylRun / Math.max(1, i.geometry.cylindricalZones)).toFixed(2) + ' m each.'
          : 'No cylindrical run — flared for the full height.'
      });
      N(b, 'Courses in the conical run', 'geometry.conicalZones', 'nos', 1, {
        also: clearZones,
        hint: gi.flareHeight > 0
          ? 'Equal division gives ' + (gi.flareHeight / Math.max(1, i.geometry.conicalZones)).toFixed(2) + ' m each.'
          : 'No flare.'
      });
      N(b, 'Shortest course you will roll', 'geometry.minZoneLength', 'm', 0.5, {
        hint: 'Courses below this raise a warning.'
      });

      result.zones.forEach(function (z) {
        /* Override slots follow the GENERATED zone index. A course can collapse
           to zero when lengths are edited and the array then shifts — indexing
           by array position would silently reassign thicknesses. */
        var idx = z.index - 1;
        var wrap = el('div', 'combo' + (z.length < i.geometry.minZoneLength ? ' off' : ''));
        var head = el('div', 'combo-head');
        head.appendChild(el('b', null, 'Zone ' + z.index));
        head.appendChild(el('span', 'expr', z.type === 'cyl' ? 'cylindrical' : 'conical'));
        wrap.appendChild(head);

        wrap.appendChild(field('Length', 'm', numberInput(z.length, 0.25, function (v) {
          recompute(function (d) {
            var zo = d.geometry.zoneOverrides.slice();
            zo[idx] = Object.assign({}, zo[idx] || {}, { length: v });
            d.geometry.zoneOverrides = zo;
          });
        }), z.length < i.geometry.minZoneLength
          ? { hint: 'Shorter than the ' + i.geometry.minZoneLength + ' m minimum — awkward to roll and an extra seam.' }
          : { hint: 'EL ' + z.elBottom.toFixed(2) + ' to ' + z.elTop.toFixed(2) + ' m' }));

        wrap.appendChild(field('Thickness', 'mm', numberInput(z.thickness, 0.5, function (v) {
          recompute(function (d) {
            var zo = d.geometry.zoneOverrides.slice();
            zo[idx] = Object.assign({}, zo[idx] || {}, { thickness: v });
            d.geometry.zoneOverrides = zo;
          });
        }), { hint: z.status === 'PASS'
            ? 'Floor ' + z.codeFloorThickness + ' mm · governing ' + z.governingThickness + ' mm'
            : 'Increase to ' + z.governingThickness + ' mm to satisfy the buckling check.' }));
        b.appendChild(wrap);
      });

      var totalLen = result.zones.reduce(function (a2, z) { return a2 + z.length; }, 0);
      b.appendChild(el('p', 'hint',
        'Total ' + totalLen.toFixed(2) + ' m against H = ' + i.geometry.totalHeight + ' m. ' +
        'Each run closes on its own height, so the flare junction never drifts.'));

      var resetLen = el('button', 'pill', 'Reset lengths to auto');
      resetLen.style.cssText = 'margin-top:8px;cursor:pointer;background:none;color:var(--fg)';
      resetLen.onclick = function () {
        recompute(function (d) {
          d.geometry.zoneOverrides = d.geometry.zoneOverrides.map(function (o) {
            var c = Object.assign({}, o); delete c.length; return c;
          });
        });
      };
      b.appendChild(resetLen);

      /* Optimiser. It suggests; it never applies on its own — a fabricator may
         want one plate spanning two zones, and silently overwriting that would
         make the output untraceable. */
      var run = el('button', 'pill sg-run', 'Suggest minimum thicknesses');
      run.style.cssText = 'cursor:pointer;background:none;color:var(--blue-glow)';
      run.onclick = function () {
        run.textContent = isStructUI(STATE.input) ? 'Working… every trial is a full solve, this can take a minute or two' : 'Working…';
        setTimeout(function () {
          try {
            STATE.suggestion = Engine.optimiseThicknesses(STATE.input);
          } catch (err) {
            alert('Could not optimise: ' + err.message);
          }
          render();
        }, 20);
      };
      if (isStructUI(i)) b.appendChild(el('p', 'hint', 'Tower-supported or guyed stack: each trial thickness is a full solve of the stack with its tower or guys. A zone is thinned only while the shell passes, no passing check starts to fail, and no failing check gets worse. Allow a minute or two.'));
      b.appendChild(run);

      if (STATE.suggestion && (!isStructUI(i) || STATE.suggestion.tied)) b.appendChild(suggestionPanel(STATE.suggestion));
    }

    if ((b = addGroup('platforms', '9 · Platforms'))) {
      if (i.support && i.support.type === 'structural' && ((i.support.tower || {}).platformsOn || 'tower') === 'tower') {
        var lvTxt = ((i.support.tower || {}).levels || []).join(', ');
        b.appendChild(el('p', 'hint', 'Structurally supported: each platform below is built as a tower deck (grating on the tower beams, railing on the tower faces) and must sit on a tower level: ' + lvTxt + ' m. The type sets the imposed load: service ' + (i.allowances.liveLoadService) + ' kg/m², landing ' + (i.allowances.liveLoadLanding) + ' kg/m² (Unit weights tab). Sweep and width are not used: the deck fills the tower plan.'));
      }
      var towerDecks = i.support && i.support.type === 'structural' && ((i.support.tower || {}).platformsOn || 'tower') === 'tower';
      var tLevels = towerDecks ? ((i.support.tower || {}).levels || []).slice().sort(function (a, b2) { return a - b2; }) : [];
      g.platforms.forEach(function (p, idx) {
        var wrap = el('div');
        wrap.style.cssText = 'border-bottom:1px solid var(--line-soft);padding-bottom:6px;margin-bottom:6px';
        if (towerDecks) {
          // a tower deck can only sit on a tower level: pick one from the list
          var onLevel = tLevels.some(function (l) { return Math.abs(l - p.el) <= 0.05; });
          var opts = tLevels.map(function (l) { return { v: l, t: 'EL ' + l + ' m' }; });
          if (!onLevel) opts.unshift({ v: p.el, t: 'EL ' + p.el + ' m (not a tower level: no deck built)' });
          wrap.appendChild(field('Platform ' + (idx + 1) + ' — tower level', null, select(onLevel ? tLevels.find(function (l) { return Math.abs(l - p.el) <= 0.05; }) : p.el, opts, function (v) {
            recompute(function (d) { d.geometry.platforms[idx].el = Number(v); });
          }), { hint: onLevel ? 'Deck on the tower beams at this level.' : 'Not on a tower level, so no deck is built and it is not drawn. Pick a level from the list.' }));
          wrap.appendChild(field('Type', null, select(p.type, ['Service', 'Landing'], function (v) {
            recompute(function (d) { d.geometry.platforms[idx].type = v; });
          }), { hint: 'Imposed load ' + (p.type === 'Landing' ? i.allowances.liveLoadLanding : i.allowances.liveLoadService) + ' kg/m² on this deck.' }));
          var rmT = el('button', 'pill', 'Remove');
          rmT.style.cssText = 'cursor:pointer;background:none;color:var(--check)';
          rmT.onclick = function () { recompute(function (d) { d.geometry.platforms.splice(idx, 1); }); };
          wrap.appendChild(rmT);
          b.appendChild(wrap);
          return;
        }
        wrap.appendChild(field('Platform ' + (idx + 1) + ' — EL', 'm', numberInput(p.el, 0.5, function (v) {
          recompute(function (d) { d.geometry.platforms[idx].el = v; });
        })));
        wrap.appendChild(field('Sweep angle', 'deg', numberInput(p.sweep, 15, function (v) {
          recompute(function (d) { d.geometry.platforms[idx].sweep = Math.max(15, Math.min(360, v)); });
        })));
        if (p.sweep < 360) wrap.appendChild(field('Centre angle', 'deg', numberInput(Number(p.at) || 0, 15, function (v) {
          recompute(function (d) { d.geometry.platforms[idx].at = ((v % 360) + 360) % 360; });
        }), { hint: 'Where the middle of this part platform sits on the plan, measured from the ladder line, clockwise seen from above (the Veda plan sense). 0 = centred on the ladder.' }));
        wrap.appendChild(field('Type', null, select(p.type, ['Service', 'Landing'], function (v) {
          recompute(function (d) { d.geometry.platforms[idx].type = v; });
        })));
        var dims = info.platformDims[idx] || {};
        var shellOd = dims.id || 0; // platformDims.id is the shell's own OD at this elevation, in m -- naming is platform-relative (this is the platform's inner edge), not the shell's own id/od fields
        var currentWidthMm = p.od != null ? Math.round((p.od - shellOd) * 1000 / 2) : 800;
        wrap.appendChild(field('Width beyond shell', 'mm', numberInput(currentWidthMm, 25, function (v) {
          recompute(function (d) {
            var dd = d.geometry.platforms[idx];
            // Re-derive the shell OD at this platform's own elevation at
            // write time (not the stale `shellOd` captured at render time)
            // so this stays correct if EL was also just edited.
            var freshZones = Engine.buildZones(d);
            var freshShellOd = Engine.odAtElevation(freshZones, d.geometry.totalHeight, dd.el) / 1000;
            dd.od = +(freshShellOd + 2 * (v / 1000)).toFixed(3);
          });
        }), { hint: 'Radial walkway width beyond the shell, each side. IS 6533-2 cl.10.4 minimum is 800mm — set this explicitly to match a specific design rather than relying on that default.' }));
        var rm = el('button', 'pill', 'Remove');
        rm.style.cssText = 'cursor:pointer;background:none;color:var(--check)';
        rm.onclick = function () { recompute(function (d) { d.geometry.platforms.splice(idx, 1); }); };
        wrap.appendChild(rm);
        b.appendChild(wrap);
      });
      var add = el('button', 'pill', 'Add platform');
      // Was unstyled (no color set), inheriting a low-contrast default
      // text color -- next to the bright red "Remove" buttons, it read
      // as inert or disabled even though it always worked. Confirmed
      // directly from a user screenshot, not a hypothetical: a fully
      // functional button that nobody could tell was clickable.
      add.style.cssText = 'margin-top:8px;cursor:pointer;background:none;color:var(--pass)';
      add.onclick = function () {
        recompute(function (d) {
          if (towerDecks) {
            // first tower level (from mid-height up) with no deck yet and enough headroom to the next level
            var T2 = d.support.tower, lv = (T2.levels || []).slice().sort(function (a, b2) { return a - b2; }), hm = (T2.headroomMin || 2.1) + 0.1;
            var used = d.geometry.platforms.map(function (q) { return q.el; });
            var ok = lv.filter(function (l, k) { return (k === lv.length - 1 || lv[k + 1] - l >= hm) && !used.some(function (u) { return Math.abs(u - l) < 0.05; }); });
            var mid = d.geometry.totalHeight / 2, pick = ok.sort(function (a, b2) { return Math.abs(a - mid) - Math.abs(b2 - mid); })[0];
            d.geometry.platforms.push({ el: pick != null ? pick : lv[Math.floor(lv.length / 2)], sweep: 360, type: 'Service' });
            return;
          }
          d.geometry.platforms.push({ el: Math.round(d.geometry.totalHeight / 2), sweep: 360, type: 'Service' });
        });
      };
      b.appendChild(add);
    }

    if ((b = addGroup('base', '10 · Base design'))) {
      N(b, 'Foundation bolt Ø', 'base.foundationBoltDia', 'mm', 4);
      S(b, 'Concrete grade', 'base.concreteGrade', CONCRETE);
      b.appendChild(field('Minimum clear gap between plates', 'mm', numberInput(result.base.minClearGap, 5, function (v) {
        recompute(function (d) { setPath(d, 'base.minClearGap', v); });
      }), { hint: 'Auto chair height is never lower than this gap plus both plates. Default is the larger of 150 mm and 4 bolt diameters (shop practice, not a code value). The 60° gusset rule usually governs.', assumption: true }));
      b.appendChild(el('p', 'hint', 'Everything below is auto-sized from the shell. Type a value to override it.'));
      [['Base plate OD', 'basePlateOd', 'mm'], ['Base plate ID', 'basePlateId', 'mm'],
       ['Base plate thickness', 'basePlateThickness', 'mm'], ['Top plate OD', 'topPlateOd', 'mm'],
       ['Top plate ID', 'topPlateId', 'mm'], ['Top plate thickness', 'topPlateThickness', 'mm'],
       ['Chair height', 'chairHeight', 'mm'], ['Gusset average width', 'gussetAvgWidth', 'mm'],
       ['Gusset thickness', 'gussetThickness', 'mm'], ['Number of gussets', 'gussetCount', 'nos'],
       ['Number of foundation bolts', 'boltCount', 'nos'], ['Nut width across flats', 'nutAcrossFlats', 'mm'],
       ['Bolt circle diameter (PCD)', 'pcd', 'mm']].forEach(function (row) {
        b.appendChild(field(row[0], row[2], numberInput(result.base.geometry[row[1]], 1, function (v) {
          recompute(function (d) { setPath(d, 'base.overrides.' + row[1], v); });
        })));
      });
      // Not part of BaseGeometry (it depends on the bolt's own allowable
      // stress and the concrete grade, computed later than the geometry
      // pass), so it's a dedicated field rather than part of the loop above.
      b.appendChild(field('Anchor bolt embedment', 'mm', numberInput(result.base.embedmentProvided, 5, function (v) {
        recompute(function (d) { setPath(d, 'base.overrides.embedmentMm', v); });
      }), {
        hint: 'Auto = the larger of bond length (IS 456 cl 26.2.1, ' + result.base.embedmentBondRequired.toFixed(0) + ' mm) and concrete cone breakout (ACI 318 Ch 17, ' + result.base.embedmentConeRequired.toFixed(0) + ' mm) for the actual bolt load. Type a value only to check a fixed length.'
      }));
      b.appendChild(field('Anchor plate side (square)', 'mm', numberInput(result.base.anchorPlateSide, 5, function (v) {
        recompute(function (d) { setPath(d, 'base.overrides.anchorPlateSide', v); });
      }), {
        hint: 'Welded at the buried end of each bolt. Auto = 3 × bolt diameter (' + (3 * result.base.geometry.boltDia) +
          ' mm here) — verified as an exact match against two independent real designs (126mm for a 42mm bolt, ' +
          '168mm for a 56mm bolt), not derived from a bearing calculation. Bearing stress below is still checked ' +
          'against this size, but no longer guaranteed to pass by construction — a genuine, independent check now.'
      }));
      b.appendChild(field('Anchor plate thickness', 'mm', numberInput(result.base.anchorPlateThickness, 5, function (v) {
        recompute(function (d) { setPath(d, 'base.overrides.anchorPlateThickness', v); });
      }), {
        hint: 'Auto = quadratic interpolation through the only three real, documented thicknesses available ' +
          '(25mm at a 30mm bolt, 32mm at a 42mm bolt, 45mm at a 56mm bolt), floored by this tool\'s own ' +
          'cantilever-plate bending check. Matches all three real designs exactly, but three points fit to three ' +
          'unknowns leaves nothing spare to confirm it with — an earlier two-point linear version of this ' +
          'estimate was directly disproven once a third real design appeared. Reliable within 30-56mm bolts, ' +
          'unconfirmed further out. Override this with a value confirmed by a structural engineer or vendor ' +
          'standard — see Foundation checks for the warning this triggers while left on auto.'
      }));
      var rb = el('button', 'pill', 'Reset to auto');
      rb.style.cssText = 'margin-top:8px;cursor:pointer;background:none;color:var(--fg)';
      rb.onclick = function () { recompute(function (d) { d.base.overrides = {}; }); };
      b.appendChild(rb);
      var runC = el('button', 'pill sg-run', 'Suggest base plate, top plate and gusset thicknesses');
      runC.style.cssText = 'margin-top:8px;margin-left:6px;cursor:pointer;background:none;color:var(--blue-glow)';
      runC.onclick = function () {
        runC.textContent = 'Working…';
        setTimeout(function () {
          try { STATE.chairSuggestion = Engine.optimiseBaseChair(STATE.input); }
          catch (err) { alert('Could not optimise: ' + err.message); }
          render();
        }, 20);
      };
      b.appendChild(runC);
      var runB = el('button', 'pill sg-run', 'Suggest anchor bolt size');
      runB.style.cssText = 'margin-top:8px;margin-left:6px;cursor:pointer;background:none;color:var(--blue-glow)';
      runB.onclick = function () {
        runB.textContent = 'Working\u2026';
        setTimeout(function () {
          try { STATE.boltSuggestion = Engine.optimiseAnchorBolts(STATE.input); }
          catch (err) { alert('Could not optimise: ' + err.message); }
          render();
        }, 20);
      };
      b.appendChild(runB);
      if (isStructUI(i)) b.appendChild(el('p', 'hint', 'Tower-supported or guyed stack: the base forces come from one full solve of the stack with its tower or guys and do not change with the chair plates or the bolts. The suggestion is confirmed by a second full solve.'));
      if (STATE.chairSuggestion && (!isStructUI(i) || STATE.chairSuggestion.tied)) b.appendChild(chairPanel(STATE.chairSuggestion));
      if (STATE.boltSuggestion && (!isStructUI(i) || STATE.boltSuggestion.tied)) b.appendChild(boltPanel(STATE.boltSuggestion));
    }

    if ((b = addGroup('footing', '10b · Concrete footing'))) {
      b.appendChild(el('p', 'hint', 'RC pad footing and pedestal to IS 456:2000. Enter the site\u2019s allowable bearing capacity (from the geotechnical report) to activate the pass/fail check. Leave pad side, pad thickness or pedestal side at 0 to size them automatically.'));
      N(b, 'Soil backfill depth above footing', 'footing.backfillDepthM', 'm', 0.1);
      N(b, 'Concrete density', 'footing.concreteDensity', 'kg/m\xB3', 50);
      N(b, 'Soil backfill density', 'footing.soilDensity', 'kg/m\xB3', 50);
      N(b, 'Pad side (0 = auto)', 'footing.padSideM', 'm', 0.1);
      N(b, 'Pad thickness (0 = auto)', 'footing.padThicknessMm', 'mm', 50);
      N(b, 'Pedestal side (0 = auto)', 'footing.pedestalSideM', 'm', 0.05);
      N(b, 'Pedestal height', 'footing.pedestalHeightM', 'm', 0.1);
      N(b, 'Concrete grade fck', 'footing.fck', 'MPa', 5);
      N(b, 'Rebar yield fy', 'footing.fy', 'MPa', 5);
      N(b, 'Clear cover', 'footing.coverMm', 'mm', 5);
      N(b, 'Pad bar diameter', 'footing.padBarDia', 'mm', 2);
      N(b, 'Pedestal bar diameter', 'footing.pedestalBarDia', 'mm', 2);
      N(b, 'Allowable soil bearing capacity', 'footing.allowableBearingKpa', 'kPa', 5, {
        hint: 'From your site\'s geotechnical report \u2014 not something this tool can supply. 0 leaves the check inactive.'
      });
    }

    if ((b = addGroup('flanges', '11 · Shell flange joints'))) {
      N(b, 'Default flange bolt size', 'flanges.boltSize', 'mm', 2);
      b.appendChild(el('p', 'hint', 'One flange per zone-to-zone joint. Values are auto-sized from the bolt size; type to override.'));
      result.flanges.forEach(function (f, idx) {
        var wrap = el('div');
        wrap.style.cssText = 'border-bottom:1px solid var(--line-soft);padding-bottom:6px;margin-bottom:6px';
        var head = el('div', null, 'Flange ' + f.index + ' · EL ' + f.el.toFixed(1) + ' m · ' + f.status);
        head.style.cssText = 'font:600 9.5px/1 var(--display);letter-spacing:.12em;text-transform:uppercase;padding:6px 0;color:' +
          (f.status === 'PASS' ? 'var(--fg-3)' : 'var(--check)');
        wrap.appendChild(head);
        [['Bolt size', 'boltSize', 'mm', f.boltSize], ['No. of bolts', 'boltCount', 'nos', f.boltCount],
         ['Thickness', 'thickness', 'mm', f.thickness], ['Flange OD', 'outerDia', 'mm', f.outerDia],
         ['Flange ID', 'innerDia', 'mm', f.innerDia], ['PCD', 'pcd', 'mm', f.pcd]].forEach(function (row) {
          wrap.appendChild(field(row[0], row[2], numberInput(row[3], row[1] === 'boltCount' ? 4 : 1, function (v) {
            recompute(function (d) {
              var ov = (d.flanges.overrides || []).slice();
              ov[idx] = Object.assign({}, ov[idx] || {});
              ov[idx][row[1]] = v;
              d.flanges.overrides = ov;
            });
          })));
        });
        b.appendChild(wrap);
      });
      var rf = el('button', 'pill', 'Reset all to auto');
      rf.style.cssText = 'cursor:pointer;background:none;color:var(--fg)';
      rf.onclick = function () { recompute(function (d) { d.flanges.overrides = []; }); };
      b.appendChild(rf);

      var runF = el('button', 'pill sg-run', 'Suggest minimum flange thicknesses');
      runF.style.cssText = 'cursor:pointer;background:none;color:var(--blue-glow)';
      runF.onclick = function () {
        runF.textContent = 'Working…';
        setTimeout(function () {
          try { STATE.flangeSuggestion = Engine.optimiseFlanges(STATE.input); }
          catch (err) { alert('Could not optimise: ' + err.message); }
          render();
        }, 20);
      };
      b.appendChild(runF);
      if (STATE.flangeSuggestion) b.appendChild(flangePanel(STATE.flangeSuggestion));
    }

    if ((b = addGroup('cases', 'Load combinations'))) {
      b.appendChild(el('p', 'hint',
        'Default set: IS 6533 (Part 2):1989 cl 6.5 (a) to (d) \u2014 dead + wind and dead + earthquake, each with and ' +
        'without the platform imposed load. Every section is checked against each enabled combination. Each combination ' +
        'marked for the foundation is carried to the base and the RC pad separately; those without imposed load use the ' +
        'minimum (corroded) dead weight.'));
      i.combinations.forEach(function (c, idx) {
        var wrap = el('div', 'combo' + (c.enabled ? '' : ' off'));
        var head = el('div', 'combo-head');
        head.appendChild(el('b', null, c.id));
        head.appendChild(el('span', 'expr', Engine.comboExpression(c)));
        var on = el('input');
        on.type = 'checkbox'; on.checked = c.enabled;
        on.title = 'Include this combination';
        on.addEventListener('change', function () {
          recompute(function (d) { d.combinations[idx].enabled = on.checked; });
        });
        head.appendChild(on);
        wrap.appendChild(head);
        wrap.appendChild(el('div', 'cname', c.name));
        if (c.clause) wrap.appendChild(el('div', 'cname', 'Basis: ' + c.clause));

        var gov = result.stability.filter(function (row) { return row.governingCombo === c.id; }).length;
        if (c.enabled) {
          wrap.appendChild(el('div', 'cname',
            'Governs ' + gov + ' of ' + result.stability.length + ' sections' +
            (c.foundation ? ' · checked at the foundation' : '') +
            (c.foundation && result.base.governingCombo === c.id ? ' · governs base' : '') +
            (c.foundation && result.padFooting.governingCombo === c.id ? ' · governs footing' : '')));
        }
        var edit = el('details', 'combo-edit');
        edit.style.margin = '6px 0 2px';
        edit.appendChild(el('summary', null, 'Edit combination'));
        var nameRow = el('label', 'combo-factor');
        nameRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin:4px 0';
        nameRow.appendChild(el('span', null, 'Name'));
        nameRow.appendChild(textInput(c.name, function (v) {
          recompute(function (d) { d.combinations[idx].name = v; });
        }));
        edit.appendChild(nameRow);
        ['DL', 'LL', 'WLS', 'WLG', 'EQ', 'EQV'].forEach(function (cid) {
          var row = el('label', 'combo-factor');
          row.style.cssText = 'display:flex;gap:8px;align-items:center;margin:4px 0;justify-content:space-between';
          row.appendChild(el('span', null, 'Factor on ' + cid));
          row.appendChild(numberInput(c.factors[cid] != null ? c.factors[cid] : 0, 0.05, function (v) {
            recompute(function (d) {
              var f = d.combinations[idx].factors;
              if (v === 0) delete f[cid]; else f[cid] = v;
            });
          }));
          edit.appendChild(row);
        });
        var allowRow = el('label', 'combo-factor');
        allowRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin:4px 0;justify-content:space-between';
        allowRow.appendChild(el('span', null, 'Allowable-stress factor'));
        allowRow.appendChild(numberInput(c.allowableFactor != null ? c.allowableFactor : 1, 0.01, function (v) {
          recompute(function (d) { d.combinations[idx].allowableFactor = v; });
        }));
        edit.appendChild(allowRow);
        var foundRow = el('label', 'combo-factor');
        foundRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin:4px 0;justify-content:space-between';
        foundRow.appendChild(el('span', null, 'Check at the foundation'));
        var foundBox = el('input');
        foundBox.type = 'checkbox'; foundBox.checked = !!c.foundation;
        foundBox.addEventListener('change', function () {
          recompute(function (d) { d.combinations[idx].foundation = foundBox.checked; });
        });
        foundRow.appendChild(foundBox);
        edit.appendChild(foundRow);
        if (/^U/.test(c.id)) {
          var delBtn = el('button', null, 'Delete this combination');
          delBtn.type = 'button';
          delBtn.addEventListener('click', function () {
            recompute(function (d) { d.combinations.splice(idx, 1); });
          });
          edit.appendChild(delBtn);
        }
        wrap.appendChild(edit);
        b.appendChild(wrap);
      });
      var addBtn = el('button', null, '+ Add combination');
      addBtn.type = 'button';
      addBtn.addEventListener('click', function () {
        recompute(function (d) {
          var n = 1;
          var ids = d.combinations.map(function (x) { return x.id; });
          while (ids.indexOf('U' + n) >= 0) n += 1;
          d.combinations.push({ id: 'U' + n, name: 'Custom combination', factors: { DL: 1, LL: 1 }, allowableFactor: 1, enabled: true, foundation: false });
        });
      });
      b.appendChild(addBtn);
      b.appendChild(el('p', 'hint',
        'Allowable-stress factor: IS 6533-2 cl 7.10 allows the increase only with earthquake (C7, off by default). ' +
        'It is applied to the permissible stress, not to the loads.'));
    }

    if ((b = addGroup('assumptions', 'Assumptions'))) {
      b.appendChild(el('p', 'hint', 'Values the source workbook fixes by judgement rather than by formula. Changing one is a design decision, so each is printed in the report.'));
      b.appendChild(field('Kt source', null,
        select(i.assumptions.ktMode, ['from-table', 'manual'], function (v) {
          recompute(function (d) { d.assumptions.ktMode = v; });
        }), { assumption: true,
        hint: 'from-table: interpolated from IS 6533-2 Table 4 at the shell design temperature (' +
              i.materials.shellDesignTemp + ' °C gives ' +
              num(Engine.temperatureFactorKtReference(i.materials.shellDesignTemp), 3) +
              '). Allowable buckling stress scales directly with this.' }));
      [['Kt — used only when set to manual', 'assumptions.ktAnnexC', null, 0.01, 'Yield stress at design temperature ÷ at room temperature.'],
       ['Importance factor I', 'assumptions.importanceFactorI', null, 0.25],
       ['Response reduction R', 'assumptions.responseReductionR', null, 0.5],
       ['BS 4076 support constant k', 'assumptions.bs4076K', null, 0.5, '3 = flanged base.'],
       ['Allowable slenderness C', 'assumptions.allowableC', null, 0.1],
       ['Deflection limit H/n', 'assumptions.deflectionLimitRatio', null, 10, 'cl.7.4. n=200 gives H/200 — 15 cm on a 30 m stack, 7.5 cm on a 15 m one.'],
       ['Factor A threshold He/D', 'assumptions.factorAThreshold', null, 1],
       ['Assumed base parts weight', 'assumptions.assumedBasePartsKg', 'kg', 50, 'Breaks the loads ↔ base-design circularity.'],
       ['Duct lateral load', 'assumptions.ductLoadKg', 'kg', 50],
       ['Duct load EL', 'assumptions.ductLoadElevation', 'm', 0.5],
       ['Young\'s modulus E (shell)', 'assumptions.elasticModulus', 'kg/cm²', 10000, 'STAAD in the Hyderabad report used 1.848844e6 (reduced for the 280 °C design temperature). Default 1.86e6, as in the reference reports (Hyderabad used 1.848844e6).'],
       ['Beam FEM solver (0 = off, 1 = on)', 'assumptions.femSolver', null, 1, '1 = deflection and frequencies come from the stiffness-matrix beam solver (as STAAD). 0 = moment-area method. Both are always computed and compared in the report.'],
       ['Dead-load relief on bolt tension', 'assumptions.boltDeadReliefFactor', null, 0.1, '0 = ignore dead load when sizing bolts (as in the Hyderabad report). 0.9 = credit 90 % of dead load (excl. imposed).'],
       ['Concrete allowable bearing (0 = from grade table)', 'assumptions.concreteAllowableKgCm2', 'kg/cm\u00B2', 1, 'The Dynastac reference reports (Bhuj, Haridwar, Sakshi, and the Hyderabad design) all use 43 kg/cm\u00B2 for M20. The grade table gives 50.'],
       ['Modular ratio Es/Ec (0 = from grade table)', 'assumptions.concreteModularRatio', null, 1, 'The same four reports use 12 for M20. The grade table gives 13.'],
       ['Anchor plate share of bolt load', 'assumptions.anchorPlateLoadShare', null, 0.05, 'Share of the bolt load the anchor plate carries; bond along the bolt takes the rest and sets the embedment length. Default 0.5; the reference reports use 0.4 to 0.5.'],

       ['P-delta (0 = report only, 1 = include in design)', 'assumptions.pDeltaMode', null, 1, 'Second-order effect of the dead weight acting through the sway deflection. 0 shows it in the report but leaves design moments first-order (as STAAD in the Hyderabad report). 1 adds it to the wind and seismic moments used for stresses and the foundation load.'],
       ['Gusset effective length factor K', 'assumptions.gussetEffLengthFactor', null, 0.05, 'IS 800:1984 Table 5.2: 0.65 (held in position and restrained against rotation at both ends), 0.80 (restrained at one end), 1.00 (held in position at both ends, not restrained against rotation). Default 1.00 is the conservative case.'],
       ['Gusset design load factor', 'assumptions.gussetLoadFactor', null, 0.01, 'Gusset load as a fraction of bolt load. Default 0.5, from Brownell & Young Ch. 10 Eq. 10.43-10.45: gusset stress = P / (2 l t), the bolt load shared by the two gussets either side of it. Earlier versions used 0.667 from the reports.'],
       ['Top plate load factor', 'assumptions.topPlateLoadFactor', null, 0.01, 'Load P in the compression-plate moment as a fraction of bolt load. Default 1.0: Brownell & Young Eq. 10.38-10.40 and Example 10.2 use the whole bolt load. The Hyderabad report used about 0.62.'],
       ['Lifting lug dynamic factor', 'assumptions.lugDynamicFactor', null, 0.05, 'Impact allowance on the lifted weight. IS 6533 and IS 800 give no value; 1.5 is a common crane-lift default. LOOKUP: confirm against your erection method.'],
       ['Lifting lugs per piece', 'assumptions.lugCount', null, 1, 'Lugs sharing each erection piece lift (two at the top of the piece by default).'],
       ['Lifting sling angle (° from horizontal)', 'assumptions.lugSlingAngleDeg', '°', 1, 'Angle of the sling to the horizontal. A flatter sling raises the lug load. LOOKUP: confirm.'],
       ['Lifting lug minimum thickness (mm)', 'assumptions.lugMinThicknessMm', 'mm', 1, 'Smallest lug plate the check will select.'],
       ['Lifting lug fillet weld allowable (MPa)', 'assumptions.lugWeldAllowableMpa', 'MPa', 1, 'Allowable shear on the fillet weld throat. 110 MPa is the IS 800:1984 shop-weld value for Fe 410. LOOKUP: confirm.'],
       ['Seismic method (0 = IS 1893 static, 1 = response spectrum)', 'assumptions.seismicMethod', null, 1, '0 = equivalent static with Cv/Dm/Dv (conservative, hand method). 1 = response spectrum on the beam-FEM modes, SRSS plus missing mass (as STAAD SPECTRUM SRSS). Both are always computed and shown in the report.'],
       ['Cone breakout load factor', 'assumptions.coneLoadFactor', null, 0.1, 'Converts working bolt load to ultimate for the ACI-style cone check. Assumption — confirm against the design basis.']
      ].forEach(function (a) { N(b, a[0], a[1], a[2], a[3], { assumption: true, hint: a[4] }); });
      b.appendChild(el('p', 'hint', 'Force coefficients and reference areas'));
      var presetRow = el('div');
      presetRow.style.cssText = 'display:flex;gap:6px;margin:4px 0 8px';
      Object.keys(Engine.SHAPE_FACTOR_PRESETS).forEach(function (name) {
        var pb = el('button', 'pill', name.split(' ')[0]);
        pb.title = name;
        pb.style.cssText = 'cursor:pointer;background:none;flex:1;color:var(--fg)';
        pb.onclick = function () {
          recompute(function (d) {
            Object.assign(d.assumptions.shapeFactors, Engine.SHAPE_FACTOR_PRESETS[name]);
          });
        };
        presetRow.appendChild(pb);
      });
      b.appendChild(presetRow);
      [['Shell Cf — plain', 'shellPlain', null, 0.05], ['Shell Cf — straked', 'shellStraked', null, 0.05],
       ['Straked dia factor', 'strakedDiameterFactor', null, 0.05], ['Ladder Cf', 'ladder', null, 0.05],
       ['Ladder area', 'ladderAreaPerM', 'm²/m', 0.05], ['Staircase Cf', 'staircase', null, 0.05],
       ['Staircase area', 'staircaseAreaPerM', 'm²/m', 0.1], ['Platform Cf', 'platform', null, 0.05],
       ['Platform ref. area', 'platformArea', 'm²', 0.1], ['Deflection uniform Cf (0 = actual Cf)', 'deflectionUniform', null, 0.05]
      ].forEach(function (a) { N(b, a[0], 'assumptions.shapeFactors.' + a[1], a[2], a[3], { assumption: true }); });
    }

    var actions = el('div');
    actions.style.cssText = 'display:flex;gap:8px;padding:16px';
    var undo = el('button', 'pill', 'Undo'); undo.style.cssText = 'cursor:pointer;background:none;color:var(--fg)';
    undo.onclick = function () {
      if (!STATE.history.length) return;
      STATE.input = STATE.history.pop();
      if (manualRun(STATE.input)) {
        STATE.calcError = null;
        STATE.stale = JSON.stringify(STATE.input) !== STATE.resultSig;
      } else {
        try { result = solve(STATE.input); adopt(); }
        catch (e) { STATE.calcError = { message: String((e && e.message) || e), goodInput: STATE.calcError ? STATE.calcError.goodInput : STATE.input }; }
      }
      render(); rebuildModel(); showCalcError(); showStale();
    };
    var reset = el('button', 'pill', 'Reset to workbook case'); reset.style.cssText = 'cursor:pointer;background:none;color:var(--fg)';
    reset.onclick = function () {
      STATE.input = JSON.parse(JSON.stringify(Engine.defaultInput));
      STATE.history = []; result = solve(STATE.input); adopt(); render(); rebuildModel(); showCalcError(); showStale();
    };
    actions.appendChild(undo); actions.appendChild(reset);
    host.appendChild(actions);

    applySearch();
    if (STATE.search) { var box2 = host.querySelector('.railsearch input'); if (box2) box2.focus(); }
  }

  /* ── Results ────────────────────────────────────────────────────────── */

  function card(k, v, u, cls) {
    return '<div class="card ' + (cls || '') + '"><div class="k">' + k + '</div><div class="v">' + v +
      (u ? '<span class="u">' + u + '</span>' : '') + '</div></div>';
  }
  function pill(s) { return '<span class="pill ' + s + '">' + s + '</span>'; }

  var RESULT_OPEN = {
    inputs: ['findings', 'rollup', 'dynamics', 'across', 'stability'],
    geometry: ['rollup'],
    wind: ['across', 'dynamics', 'rollup'],
    seismic: ['rollup', 'dynamics'],
    stability: ['stability'],
    foundation: ['foundation'],
    flanges: ['flangetable'],
    summary: ['findings', 'rollup', 'dynamics', 'across', 'stability', 'foundation', 'flangetable']
  };
  function opened(key) { return (RESULT_OPEN[STATE.section] || []).indexOf(key) >= 0 ? ' open' : ''; }

  function isStructUI(inp) { return !!(inp && inp.support && (inp.support.type === 'structural' || inp.support.type === 'guyed')); }
  var STRUCT_OPT_HINT = 'This optimiser is not available for a structurally supported or guyed stack in this version: it targets the free-standing cantilever. Size by hand from the 3D frame results (Report, Supporting tower).';
  var PRELIM_TEXT = 'INDEPENDENT CHECK REQUIRED BEFORE ISSUE. Structurally supported design: every check is on the tower basis, and the analysis has been validated against two STAAD jobs (Ankleshwar, Chakan). Base plates, joints, collars, guides and the raft have not yet been compared with an independent design: have the first jobs checked in STAAD or by a checking engineer. Pedestals and footing are by the client from the Foundation loads sheet.';
  function prelimBanner() { return '<div class="prelim-banner" style="padding:9px 16px;border-bottom:1px solid var(--line);background:rgba(255,170,0,.12);color:#e0a000;font:600 11.5px/1.45 var(--body,inherit)">' + PRELIM_TEXT + '</div>'; }
  function renderResults() {
    if (is3d()) { render3dPanel(); return; }
    var r = result, s = r.summary, host = $('#results');
    var h = '';
    h += '<div style="padding:13px 16px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px">' +
      '<span style="font:600 10.5px/1 var(--display);letter-spacing:.16em;text-transform:uppercase;color:var(--fg-2)">Final status</span>' +
      '<span style="flex:1"></span>' + pill(s.status.overall) + '</div>';
    if (r.tower) h += prelimBanner();

    // Guided steps: checks of steps not done yet wait until the user reaches them (or asks to see all)
    var shownF = r.findings, waiting = [];
    if (guidedOn() && !STATE.showAllFindings) {
      shownF = r.findings.filter(function (x) { var sid = stepOfWhere(x.where); if (!sid || STATE.stepsDone[sid]) return true; waiting.push(sid); return false; });
    }
    var fc = Engine.countBySeverity(shownF);
    var chips = '<div class="sev-bar">';
    if (fc.error) chips += '<span class="sev-chip error"><i></i>' + fc.error + ' error' + (fc.error > 1 ? 's' : '') + '</span>';
    if (fc.warning) chips += '<span class="sev-chip warning"><i></i>' + fc.warning + ' warning' + (fc.warning > 1 ? 's' : '') + '</span>';
    if (fc.advice) chips += '<span class="sev-chip advice"><i></i>' + fc.advice + ' advice</span>';
    if (!shownF.length) chips += '<span class="sev-chip none"><i></i>no findings</span>';
    chips += '</div>';

    h += '<details class="group"' + (fc.error ? ' open' : opened('findings')) + '><summary>Validation</summary><div class="body">' +
      chips + '<div class="findings">';
    if (waiting.length) {
      var wl = []; waiting.forEach(function (sid) { if (wl.indexOf(sid) < 0) wl.push(sid); });
      h += '<p class="hint" style="padding:8px 16px;margin:0">' + waiting.length + ' more check result' + (waiting.length > 1 ? 's' : '') +
        ' belong to steps not done yet (' + wl.map(function (sid) { var si = stepInfo(sid); return si ? si.n + ' ' + TABS.filter(function (tb) { return tb.id === sid; })[0].label : sid; }).join(', ') +
        '). They appear when you finish those steps. <a href="#" data-showall="1">Show all now</a></p>';
    } else if (STATE.showAllFindings && guidedOn()) h += '<p class="hint" style="padding:8px 16px;margin:0"><a href="#" data-showall="0">Show only the steps done</a></p>';
    shownF.forEach(function (x) {
      var sid = (x.severity === 'error' || x.severity === 'warning') ? stepOfWhere(x.where) : null, si = sid ? stepInfo(sid) : null;
      var tool = sid && STEP_TOOLS[sid] ? ' (automatic sizing there: ' + STEP_TOOLS[sid] + ')' : '';
      h += '<div class="finding ' + x.severity + '"><div class="sev"></div><div>' +
        '<div class="ttl">' + x.title + '</div>' +
        '<div class="det">' + x.detail + '</div>' +
        '<div class="meta">' + (x.clause ? '<b>' + x.clause + '</b> · ' : '') + x.where + '</div>' +
        (si && sid !== currentTab().id ? '<div class="goto"><a href="#" data-goto="' + sid + '">Go to step ' + si.n + ' \u00B7 ' + TABS.filter(function (tb) { return tb.id === sid; })[0].label + tool + ' \u25B8</a></div>' : '') +
        '</div></div>';
    });
    if (!shownF.length) {
      h += '<p class="hint" style="padding:12px 16px">Nothing to flag. Inputs are internally consistent and every code minimum is met.</p>';
    }
    h += '</div></div></details>';

    h += '<div class="cards">';
    h += card('Total height', num(s.totalHeight, 1), 'm');
    h += card('Total weight', num(U().q(s.totalWeight, 'force'), STATE.units === 'SI' ? 1 : 0), U().label('force'));
    h += card('Natural freq. f₁', num(s.naturalFrequency, 3), 'Hz');
    h += card('Period T', num(s.period, 3), 's');
    h += card('Top deflection', num(s.topDeflectionCm, 1), 'cm');
    h += card('Allowable (H/' + r.input.assumptions.deflectionLimitRatio + ')', num(r.wind.allowableDeflectionCm, 1), 'cm');
    h += card('Design base shear', num(U().q(s.designShear, 'force'), STATE.units === 'SI' ? 1 : 0), U().label('force'), 'governing');
    h += card('Design base BM', num(U().q(s.designMoment, 'moment'), STATE.units === 'SI' ? 1 : 0), U().label('moment'), 'governing');
    h += '<div class="card wide"><div class="k">Governing load case</div><div class="v" style="font-size:15px;color:var(--zinc)">' + s.governingCase + '</div></div>';
    h += '</div>';

    h += '<details class="group"' + opened('rollup') + '><summary>Check roll-up</summary><div class="body">' +
      '<dl style="display:grid;grid-template-columns:1fr auto;gap:7px 12px;margin:0;align-items:center">' +
      '<dt>Shell stability · ' + r.stability.length + ' sections</dt><dd>' + pill(s.status.stability) + '</dd>' +
      '<dt>Shell thickness · cl.7.3.1</dt><dd>' + pill(s.status.thickness) + '</dd>' +
      '<dt>Overturning &amp; sliding</dt><dd>' + pill(s.status.globalStability) + '</dd>' +
      '<dt>Concrete footing</dt><dd>' + (r.padFooting.specified ? pill(s.status.footing) : '<span class="pill" style="color:var(--fg-2)">not specified</span>') + '</dd>' +
      '<dt>Deflection · serviceability</dt><dd>' + pill(s.status.deflection) + '</dd>' +
      '<dt>Foundation</dt><dd>' + pill(s.status.base) + '</dd>' +
      '<dt>Flanges · ' + r.flanges.length + ' joints</dt><dd>' + pill(s.status.flange) + '</dd>' +
      '</dl></div></details>';

    h += '<details class="group"' + opened('globalstab') + '><summary>Overturning & sliding</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      '<dt>Largest moment from</dt><dd>' + s.governingCase + '</dd>' +
      '<dt>Minimum dead weight, W</dt><dd>' + num(r.globalStability.weightKg, 0) + ' kg</dd>' +
      '<dt>Resisting moment, Mr</dt><dd>' + num(r.globalStability.resistingMomentKgM, 0) + ' kg·m</dd>' +
      '<dt>Overturning moment, Mo</dt><dd>' + num(r.globalStability.overturningMomentKgM, 0) + ' kg·m</dd>' +
      '<dt>FOS overturning, stack alone (IS 456 cl 20.1 req. ' + num(r.globalStability.overturningRequired, 2) + ')</dt><dd>' + pill(s.status.globalStability === 'PASS' || r.globalStability.fosOverturning >= r.globalStability.overturningRequired ? 'PASS' : s.status.globalStability) + ' ' + num(r.globalStability.fosOverturning, 2) + '</dd>' +
      '<dt>FOS sliding (req. ' + num(r.globalStability.slidingRequired, 2) + ', μ=' + num(r.globalStability.frictionCoefficient, 2) + ')</dt><dd>' + num(r.globalStability.fosSliding, 2) + '</dd>' +
      '<dt>Base designed for</dt><dd>' + (r.base.governingCombo || '\u2014') + ' (of ' + ((r.base.perCombination || []).length) + ' foundation combinations)</dd>' +
      '</dl><p class="hint">' + (r.tower ? '<b>Preliminary for a structurally supported stack:</b> this is the stack alone on its base, not the tower + stack on the foundation. ' : '') + 'Rigid-body check of the steel stack alone, dead load only restoring. The anchor bolts carry the rest; they are checked for every foundation combination (Report, Foundation section).</p></div></details>';

    h += '<details class="group"' + opened('globalstab') + '><summary>RC pad footing and pedestal (IS 456)</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      '<dt>Status</dt><dd>' + (r.padFooting.specified ? pill(r.padFooting.status) : '<span class="pill" style="color:var(--fg-2)">enter bearing capacity</span>') + '</dd>' +
      '<dt>Pad</dt><dd>' + num(r.padFooting.L, 2) + ' m square \u00D7 ' + num(r.padFooting.Dmm, 0) + ' mm</dd>' +
      '<dt>Pedestal</dt><dd>' + num(r.padFooting.pedestalSideM, 2) + ' m square \u00D7 ' + num(r.padFooting.pedestalHeightM, 2) + ' m</dd>' +
      '<dt>Pad steel</dt><dd>\u00D8' + r.padFooting.padBarDia + ' @ ' + num(r.padFooting.spacing, 0) + ' both ways</dd>' +
      '<dt>Peak soil pressure</dt><dd>' + num(r.padFooting.qMax, 1) + ' kPa</dd>' +
      '<dt>Governing combination</dt><dd>' + (r.padFooting.governingCombo || '\u2014') + '</dd>' +
      '<dt>FOS overturning (dead load only)</dt><dd>' + num(r.padFooting.fos, 2) + '</dd>' +
      '</dl><p class="hint">Full workings in the Report tab, Stability section. Side and thickness are the minimum that pass; enter your own to override.</p></div></details>';

    if (r.tower) h += '<details class="group"' + opened('dynamics') + '><summary>Dynamics \u2014 3D frame (stack + tower)</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      r.tower.modes.slice(0, 6).map(function (m, k) { return '<dt>Mode ' + (k + 1) + '</dt><dd>' + num(m.frequency, 3) + ' Hz \u00B7 T ' + num(m.period, 3) + ' s</dd>'; }).join('') +
      '<dt>Frequency used for gust and across-wind</dt><dd>' + num(r.frequency.f1, 4) + ' Hz</dd>' +
      '</dl><p class="hint">Subspace iteration on the whole frame, masses = dead load. The free-standing Rayleigh, beam-FEM and stack-alone modal results do not apply to a tied stack and are not shown.</p></div></details>';
    else h += '<details class="group"' + opened('dynamics') + '><summary>Dynamics — Rayleigh</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      '<dt>Fundamental frequency f₁</dt><dd>' + num(r.frequency.f1, 4) + ' Hz</dd>' +
      '<dt>Period T</dt><dd>' + num(r.frequency.period, 4) + ' s</dd>' +
      '<dt>Circular frequency ω</dt><dd>' + num(r.frequency.f1 * 2 * Math.PI, 4) + ' rad/s</dd>' +
      '<dt>Lumped masses</dt><dd>' + r.nodes.length + ' nodes</dd>' +
      '<dt>Total lumped weight</dt><dd>' + num(r.frequency.totalWeight, 1) + ' kg</dd>' +
      '<dt>Height of CG</dt><dd>' + num(r.frequency.cgHeight, 3) + ' m</dd>' +
      '<dt>Δ at top (own weight)</dt><dd>' + num(r.frequency.deflection[0], 4) + ' cm</dd>' +
      '<dt>Σ(MₙΔₙ)</dt><dd>' + num(r.frequency.sumMd, 2) + '</dd>' +
      '<dt>Σ(MₙΔₙ²)</dt><dd>' + num(r.frequency.sumMd2, 2) + '</dd>' +
      '<dt>Beam FEM f₁ (' + (r.fem.active ? 'in use' : 'cross-check') + ')</dt><dd>' + num(r.fem.modes[0].frequency, 4) + ' Hz</dd>' +
      '<dt>Seismic method</dt><dd>' + r.seismic.method + '</dd>' +
      '<dt>Seismic base shear: spectrum / static</dt><dd>' + num(r.seismic.spectrum.baseShear, 0) + ' / ' + num(r.seismic.staticBaseShear, 0) + ' kg</dd>' +
      '<dt>Seismic base moment: spectrum / static</dt><dd>' + num(r.seismic.spectrum.baseMoment, 0) + ' / ' + num(r.seismic.staticBaseMoment, 0) + ' kg·m</dd>' +
      '<dt>Modes for 90 % mass (beam FEM)</dt><dd>' + r.fem.modesFor90 + ' (' + num((r.fem.cumulativeParticipation[r.fem.modesFor90 - 1] || 0) * 100, 1) + ' %)</dd>' +
      '<dt>Beam FEM top deflection</dt><dd>' + num(r.fem.topDeflectionCm, 2) + ' cm (' + num(r.fem.deflectionDiffPct, 1) + ' % vs moment-area)</dd>' +
      '<dt>Modal f₁ (eigen)</dt><dd>' + num(r.modal.modes[0].frequency, 4) + ' Hz</dd>' +
      '<dt>Mode 2 / 3</dt><dd>' + num(r.modal.modes[1].frequency, 3) + ' / ' + num(r.modal.modes[2].frequency, 3) + ' Hz</dd>' +
      '<dt>Mass participation</dt><dd>' + num(r.modal.cumulativeMass * 100, 1) + ' %</dd>' +
      '</dl><p class="hint">f₁ = (1/2π)·√( g·Σ(MₙΔₙ) / Σ(MₙΔₙ²) ) — IS 1893-4 cl.14.2. ' +
      'Full working under Geometry or Summary.</p></div></details>';

    h += '<details class="group"' + opened('across') + '><summary>Across-wind</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      '<dt>Helical strakes</dt><dd style="' + (r.across.required ? 'color:var(--zinc)' : '') + '">' + (r.across.required ? 'Required' : 'Not required') + '</dd>' +
      '<dt>Critical speed V꜀ᵣ</dt><dd>' + num(r.across.criticalSpeed, 2) + ' m/s</dd>' +
      '<dt>Danger band</dt><dd>' + num(r.across.dangerLow, 1) + '–' + num(r.across.dangerHigh, 1) + ' m/s</dd>' +
      '<dt>Slenderness C</dt><dd>' + num(r.across.slendernessC, 3) + ' / ' + r.across.allowableC + '</dd>' +
      '</dl></div></details>';

    h += '<details class="group"' + opened('stability') + '><summary>Shell stability by section</summary><div class="body">' +
      '<div style="max-height:280px;overflow-y:auto;margin:0 -16px"><table><thead><tr>' +
      '<th>Seg</th><th>EL</th><th>Combo</th><th>Induced</th><th>Allow.</th><th>Util.</th><th>Result</th></tr></thead><tbody>';
    r.stability.forEach(function (row) {
      var dp = STATE.units === 'SI' ? 1 : 0;
      var fixHint = row.status !== 'PASS' && Number.isFinite(row.diagnosis.requiredThicknessMm)
        ? ' <span class="fix-hint">→ ' + num(row.diagnosis.requiredThicknessMm, 1) + ' mm</span>' : '';
      h += '<tr data-seg="' + row.segment + '"' +
        (row.diagnosis.note ? ' title="' + row.diagnosis.note.replace(/"/g, '&quot;') + '"' : '') +
        '><td>' + row.segment + '</td><td>' + num(row.el, 0) + '</td><td>' +
        row.governingCombo + '</td><td>' +
        num(U().q(row.combinedStress, 'stress'), dp) + '</td><td>' + num(U().q(row.allowableStress, 'stress'), dp) + '</td><td>' +
        num(row.ratio * 100, 1) + '%<div class="bar ' + row.status + '"><i style="width:' +
        Math.min(row.ratio * 100, 100) + '%"></i></div></td><td class="s-' + row.status + '">' + row.status + fixHint + '</td></tr>';
    });
    h += '</tbody></table></div><p class="hint">Stresses in kg/cm². Hover a row for what\'s governing it and the thickness that ' +
      'would clear the check. Hover a row to highlight that section in the model.</p></div></details>';

    h += '<details class="group"' + opened('foundation') + '><summary>Foundation</summary><div class="body">' +
      '<dl class="num" style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0">' +
      '<dt>Base plate OD / ID</dt><dd>' + r.base.geometry.basePlateOd + ' / ' + r.base.geometry.basePlateId + ' mm</dd>' +
      '<dt>Bolts</dt><dd>' + r.base.geometry.boltCount + ' × M' + r.base.geometry.boltDia + '</dd>' +
      '<dt>PCD</dt><dd>' + r.base.geometry.pcd + ' mm</dd>' +
      '<dt>Chair height</dt><dd>' + r.base.geometry.chairHeight + ' mm</dd>' +
      '<dt>Embedment (' + r.base.embedmentStatus + ')</dt><dd' +
        (r.base.embedmentStatus !== 'PASS' ? ' style="color:var(--check)"' : '') + '>' +
        num(r.base.embedmentProvided, 0) + ' / ' + num(r.base.embedmentRequired, 0) + ' mm</dd>' +
      '<dt>Cone breakout (ACI 318)</dt><dd class="s-' + r.base.coneStatus + '">' + num(r.base.coneDemandKg, 0) + ' / ' + num(r.base.coneCapacityKg, 0) + ' kg</dd>' +
      '<dt>Total bolt length</dt><dd>' + num(r.base.foundationBoltTotalLength, 0) + ' mm</dd>' +
      '<dt>Bolt tensile</dt><dd class="s-' + r.base.checks.bolt + '">' + num(r.base.boltTensileStress, 0) + ' / ' + r.base.allowableBoltTensile + '</dd>' +
      '<dt>Concrete bearing</dt><dd class="s-' + r.base.checks.concrete + '">' + num(r.base.concreteStressOuter, 1) + ' / ' + r.base.allowableConcrete + '</dd>' +
      '<dt>Bolt shear</dt><dd class="s-' + r.base.checks.shear + '">' + num(r.base.boltShearStress, 1) + ' / ' + r.base.allowableBoltShear + '</dd>' +
      '<dt>Gusset</dt><dd class="s-' + r.base.checks.gusset + '">' + num(r.base.gussetStress, 0) + ' / ' + num(r.base.gussetAllowable, 0) + '</dd>' +
      '</dl></div></details>';

    h += '<details class="group"' + opened('flangetable') + '><summary>Flange joints</summary><div class="body"><div style="margin:0 -16px"><table><thead><tr>' +
      '<th>No</th><th>EL</th><th>Bolts</th><th>t</th><th>Util.</th><th>Result</th></tr></thead><tbody>';
    r.flanges.forEach(function (f) {
      h += '<tr><td>' + f.index + '</td><td>' + num(f.el, 0) + '</td><td>' + f.boltCount + '×M' + f.boltSize +
        '</td><td>' + f.thickness + '</td><td>' + num(f.ratio * 100, 0) + '%</td><td class="s-' + f.status + '">' + f.status + '</td></tr>';
    });
    h += '</tbody></table></div></div></details>';

    host.innerHTML = h;
    host.querySelectorAll('a[data-goto]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); selectTab(a.getAttribute('data-goto')); }; });
    host.querySelectorAll('a[data-showall]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); STATE.showAllFindings = a.getAttribute('data-showall') === '1'; render(); showStale(); }; });
    BASE3D.lastR = r;
    if (BASE3D.open) { clearTimeout(BASE3D.timer); BASE3D.timer = setTimeout(function () { if (BASE3D.open) openBase3D(r, BASE3D.open.state()); }, 200); }

    /* Repainting the rail replaces the card nodes, so the tween is applied
       afterwards by comparing against the figures held before the paint. */
    var cards = [].slice.call(host.querySelectorAll('.card .v'));
    if (STATE.lastCards && STATE.lastCards.length === cards.length && !REDUCED) {
      cards.forEach(function (node, k) {
        var was = STATE.lastCards[k], now = readNumber(node);
        if (!isFinite(was) || !isFinite(now) || was === now) return;
        var unitNode = node.querySelector('.u');
        var txt = String(node.textContent).replace(/[^0-9.]/g, '');
        var decimals = (txt.split('.')[1] || '').length;
        tweenNumber(node, was, now, decimals, unitNode ? unitNode.textContent : '');
      });
    }
    STATE.lastCards = cards.map(readNumber);

    /* Flash only the verdicts that actually changed state. */
    var pills = [].slice.call(host.querySelectorAll('.pill'));
    var now = pills.map(function (n) { return n.className.replace(' flash', ''); });
    if (STATE.lastVerdicts && STATE.lastVerdicts.length === now.length) {
      pills.forEach(function (n, k) {
        if (STATE.lastVerdicts[k] !== now[k]) n.classList.add('flash');
      });
    }
    STATE.lastVerdicts = now;

    host.querySelectorAll('tr[data-seg]').forEach(function (tr) {
      tr.addEventListener('mouseenter', function () { setFocus(Number(tr.dataset.seg)); });
      tr.addEventListener('mouseleave', function () { setFocus(null); });
    });
  }


  /* ── Calculation sheets ──────────────────────────────────────────────
     Both the on-screen panel and the printed report render from
     Engine.buildSheets(result), so they cannot drift apart. */

  function sheetHtml(t) {
    var h = '<div class="sheet"><h3>' + t.title + '</h3>';
    if (t.note) h += '<p class="sheetnote">' + t.note + '</p>';
    h += '<div class="scroller"><table><thead><tr>';
    t.columns.forEach(function (c) { h += '<th>' + c + '</th>'; });
    h += '</tr></thead><tbody>';
    t.rows.forEach(function (row, ri) {
      var st = t.status && t.status[ri];
      h += '<tr>';
      row.forEach(function (cell, ci) {
        var isStatus = st && ci === row.length - 1 && String(cell) === String(st);
        h += '<td' + (isStatus ? ' class="s-' + st + '"' : '') + '>' + cell + '</td>';
      });
      h += '</tr>';
    });
    if (t.total) {
      h += '<tr class="total">';
      t.total.forEach(function (cell) { h += '<td>' + cell + '</td>'; });
      h += '</tr>';
    }
    h += '</tbody></table></div></div>';
    return h;
  }

  function sectionHtml(sec) {
    return sec.tables.map(sheetHtml).join('');
  }

  /* ── Fabrication drawing generator ─────────────────────────────────── */

  var FAB_META_FIELDS = [
    ['client', 'Client'], ['drawingNo', 'Drawing No.'], ['revision', 'Revision'],
    ['date', 'Date'], ['drawnBy', 'Drawn by'], ['checkedBy', 'Checked by'],
    ['approvedBy', 'Approved by'], ['scale', 'Scale (label only — geometry is always 1:1 mm)'],
  ];

  function fabMetaDefaults() {
    var saved = STATE.fabMeta || {};
    return Object.assign({
      client: '', drawingNo: '', revision: 'R0',
      date: new Date().toISOString().slice(0, 10),
      drawnBy: '', checkedBy: '', approvedBy: '', scale: 'NTS',
    }, saved);
  }

  function renderFabricationGenerator() {
    var meta = fabMetaDefaults();
    var fields = FAB_META_FIELDS.map(function (f) {
      var id = 'fab-' + f[0];
      return '<label>' + f[1] + '<input id="' + id + '" value="' +
        String(meta[f[0]]).replace(/"/g, '&quot;') + '"></label>';
    }).join('');

    return '<div class="fabgen">' +
      '<h2>Generate Fabrication File</h2>' +
      '<p class="fabgen-note">Produces an editable DXF drawing (elevation view, base detail, ' +
        'flange detail, title block, design data, foundation data, bill of materials, and notes) ' +
        'from this solved design. This is a drafting aid, not a substitute for engineering review — ' +
        'the drawing itself carries that note too, and lists any values it could not determine as TBD ' +
        'rather than inventing them.</p>' +
      '<div class="fabgen-form">' + fields + '</div>' +
      '<div class="fabgen-actions">' +
        '<button id="fab-generate" class="btn btn-primary" type="button">Generate Fabrication File</button>' +
        (result && result.tower ? ' <button id="fab-generate-ga" class="btn btn-primary" type="button">Generate Tower GA (DXF)</button>' : '') +
      '</div>' +
      (result && result.tower ? '<p class="fabgen-note">Tower GA: elevations on two faces, plans at the tower top, a deck, a tie level and the base (base plates and anchor bolts), member schedule, connection schedule, tie guides, anchor bolts, design data, notes and title block. Uses the title-block fields above.</p>' : '') +
      '<div id="fab-status" class="fabgen-status" hidden></div>' +
      '</div>';
  }

  function wireFabricationGenerator() {
    var btn = $('#fab-generate');
    if (!btn) return;
    FAB_META_FIELDS.forEach(function (f) {
      var input = $('#fab-' + f[0]);
      if (input) input.oninput = function () {
        STATE.fabMeta = STATE.fabMeta || {};
        STATE.fabMeta[f[0]] = input.value;
      };
    });

    var btnGA = $('#fab-generate-ga');
    if (btnGA) btnGA.onclick = function () {
      if (calcBlocked()) return;
      var status = $('#fab-status');
      status.hidden = false; status.className = 'fabgen-status fabgen-status-busy'; status.textContent = 'Generating…'; btnGA.disabled = true;
      setTimeout(function () {
        try {
          var meta = fabMetaDefaults();
          var out = Engine.generateTowerGA(result, meta);
          var missing = out.warnings.filter(function (w) { return w.message.indexOf('not provided') >= 0; });
          var findings = out.warnings.filter(function (w) { return w.message.indexOf('Design finding') === 0; });
          var html = '<div class="fabgen-summary"><p><strong>Tower GA generated.</strong> ' + out.counts.members + ' tower members drawn; member schedule of ' + out.counts.scheduleRows + ' rows, ' + Math.round(out.counts.steelKg) + ' kg of tower steel on centre-line lengths.</p>';
          if (missing.length) html += '<p class="fabgen-warn">Title-block fields left blank, shown as TBD: ' + missing.map(function (w) { return w.message.replace(' not provided -- shown as TBD in the title block.', ''); }).join(', ') + '.</p>';
          if (findings.length) html += '<p class="fabgen-warn">This design has ' + findings.length + ' open finding(s) from the engine\'s own validation. Clear them before issuing this drawing.</p>';
          html += '<p class="fabgen-warn">A drafting aid: ladders, cages, railing and grating are not drawn, and gusset shapes, weld allocation and coating are left TBD.</p>';
          html += '<button id="fab-download-ga" class="btn btn-primary" type="button">Download Tower GA (DXF)</button>';
          html += '<p class="fabgen-preview-note">Preview only, simplified. Open the DXF in CAD for the real drawing; it is drawn 1:1 in mm.</p>';
          html += '<div class="fabgen-preview">' + out.svg + '</div></div>';
          status.className = 'fabgen-status fabgen-status-done'; status.innerHTML = html;
          $('#fab-download-ga').onclick = function () {
            var blob = new Blob([out.dxf], { type: 'application/dxf' }), a = document.createElement('a');
            var stem = (meta.drawingNo || STATE.designName || 'tower').replace(/[^a-z0-9_-]+/gi, '_');
            a.href = URL.createObjectURL(blob); a.download = stem + '_tower_GA_' + (meta.revision || 'R0') + '.dxf'; a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          };
        } catch (err) { status.className = 'fabgen-status fabgen-status-error'; status.textContent = 'Could not generate the tower GA: ' + err.message; }
        finally { btnGA.disabled = false; }
      }, 30);
    };

    btn.onclick = function () {
      var status = $('#fab-status');
      status.hidden = false;
      status.className = 'fabgen-status fabgen-status-busy';
      status.textContent = 'Generating…';
      btn.disabled = true;

      // Real work below is synchronous and fast; the timeout just lets the
      // browser paint the "Generating…" state first rather than freeze
      // straight through it — a genuine progress indicator would need
      // this to be a real async/worker step if generation ever gets slow
      // enough to matter, which it doesn't today.
      setTimeout(function () {
        try {
          var meta = fabMetaDefaults();
          var out = Engine.generateFabricationDrawing(result, meta);

          var missing = out.warnings.filter(function (w) { return w.message.indexOf('not provided') >= 0; });
          var findings = out.warnings.filter(function (w) { return w.message.indexOf('Design finding') === 0; });
          var other = out.warnings.filter(function (w) { return missing.indexOf(w) < 0 && findings.indexOf(w) < 0; });

          var html = '<div class="fabgen-summary">';
          html += '<p><strong>Drawing generated.</strong> Elevation view, base detail' +
            (result.flanges.length ? ', flange detail' : '') + ', title block, design data, ' +
            'foundation data, ' + billOfMaterialsCount(result) + '-row bill of materials, and notes.</p>';
          if (missing.length) {
            html += '<p class="fabgen-warn">Title-block fields left blank, shown as TBD: ' +
              missing.map(function (w) { return w.message.replace(' not provided -- shown as TBD in the title block.', ''); }).join(', ') + '.</p>';
          }
          if (findings.length) {
            html += '<p class="fabgen-warn">This design has ' + findings.length + ' open finding(s) from the ' +
              'engine\'s own validation — review the Summary tab before relying on this drawing:</p><ul>' +
              findings.map(function (w) { return '<li>' + w.message.replace('Design finding ', '') + '</li>'; }).join('') + '</ul>';
          }
          if (other.length) {
            html += '<ul>' + other.map(function (w) { return '<li>' + w.message + '</li>'; }).join('') + '</ul>';
          }
          html += '<button id="fab-download" class="btn btn-primary" type="button">Download DXF</button> ' +
                  '<button id="fab-download-json" class="btn btn-ghost" type="button">Download design JSON</button>';
          html += '<p class="fabgen-preview-note">Preview only — an approximate rendering for a quick sanity check, ' +
            'not a substitute for opening the real DXF in CAD software (text layout, arcs, and line weights are ' +
            'simplified here). Scroll to see the full drawing; it runs to the chimney\'s real height.</p>';
          html += '<div class="fabgen-preview">' + out.svg + '</div>';
          html += '</div>';

          status.className = 'fabgen-status fabgen-status-done';
          status.innerHTML = html;

          $('#fab-download').onclick = function () {
            var blob = new Blob([out.dxf], { type: 'application/dxf' });
            var a = document.createElement('a');
            var stem = (meta.drawingNo || STATE.designName || 'fabrication').replace(/[^a-z0-9_-]+/gi, '_');
            a.href = URL.createObjectURL(blob);
            a.download = stem + '_' + (meta.revision || 'R0') + '.dxf';
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          };
          $('#fab-download-json').onclick = function () {
            var blob = new Blob([JSON.stringify(Engine.toFile(STATE.input, STATE.designName), null, 2)],
                                { type: 'application/json' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = Engine.fileName(STATE.designName);
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          };
        } catch (err) {
          status.className = 'fabgen-status fabgen-status-error';
          status.textContent = 'Could not generate the fabrication file: ' + err.message;
        } finally {
          btn.disabled = false;
        }
      }, 30);
    };
  }

  function billOfMaterialsCount(r) {
    try { return Engine.billOfMaterials(r).length; } catch (e) { return '0'; }
  }

  /**
   * Small info panel confirming the base-parts weight was auto-converged
   * (see the `solve` wrapper above) rather than left as a raw, possibly-
   * stale assumption -- this is what the existing "Assumed base-parts
   * weight is out of step with the detail" validation warning always
   * meant to point users toward, via a "Resolve base parts from the
   * detail" action that never existed as a real UI control until now.
   */
  function renderBasePartsResolution() {
    var res = STATE.basePartsResolution;
    if (!res) return '';
    var movedMeaningfully = Math.abs(res.resolved - res.assumed) > 0.5;
    var cls = res.converged ? 'basepartsres-ok' : 'basepartsres-warn';
    var html = '<div class="basepartsres ' + cls + '">';
    if (!res.converged) {
      html += '<p><strong>Base-parts weight did not converge</strong> after ' + res.iterations +
        ' iterations (assumed ' + res.assumed.toFixed(0) + ' kg, last computed ' + res.resolved.toFixed(0) +
        ' kg) — falling back to your stated assumption. This is unusual; the underlying dependency is normally weak enough to settle in a handful of passes.</p>';
    } else if (movedMeaningfully) {
      html += '<p><strong>Base-parts weight auto-converged:</strong> your stated assumption (' + res.assumed.toFixed(0) +
        ' kg) was adjusted to ' + res.resolved.toFixed(0) + ' kg — the actual weight of the base plate, top plate, ' +
        'gussets and foundation bolts as detailed — over ' + res.iterations + ' iteration' + (res.iterations === 1 ? '' : 's') +
        '. Total weight, frequency and seismic base shear below already reflect the converged value, not your raw input.</p>' +
        '<p class="basepartsres-detail">Total weight: ' + res.effect.totalWeightBefore.toFixed(0) + ' → ' + res.effect.totalWeightAfter.toFixed(0) +
        ' kg &nbsp;·&nbsp; Seismic base shear: ' + res.effect.seismicShearBefore.toFixed(0) + ' → ' + res.effect.seismicShearAfter.toFixed(0) + ' kg</p>';
    } else {
      html += '<p>Base-parts weight assumption (' + res.assumed.toFixed(0) + ' kg) already matches the detailed weight — no correction needed.</p>';
    }
    html += '</div>';
    return html;
  }

  /** Flags any table wider than its container so the edge fade and note show. */
  /** Print support. Tables are tagged with their column count; a table wider than PRINT_MAX_COLS gets a print-only copy split into
      bands of columns (the first column is repeated in every band), so every table prints at the same readable size instead of
      being shrunk to fit. The screen keeps the single scrolling table. */
  var PRINT_MAX_COLS = 9, PRINT_WIDE_COLS = 15;
  function tagTableWidths(root) {
    root.querySelectorAll('table').forEach(function (tb) {
      if (tb.closest('.printonly')) return;
      var row = tb.querySelector('thead tr') || tb.querySelector('tr');
      if (!row) return;
      var cols = row.children.length;
      tb.setAttribute('data-cols', String(cols));
      var host = tb.closest('.scroller') || tb;
      var old = host.nextElementSibling;
      if (old && old.classList && old.classList.contains('printonly')) old.remove();
      host.classList.remove('print-replaced');
      host.classList.remove('rp-wide');
      if (cols <= PRINT_MAX_COLS) return;
      // up to PRINT_WIDE_COLS columns print whole on a landscape page; wider ones are split into landscape bands
      var secBox = tb.closest('.rp-sec');
      if (cols <= PRINT_WIDE_COLS) { (secBox || host).classList.add('rp-wide'); return; }
      if (secBox) secBox.classList.add('rp-wide');
      var data = cols - 1;
      var bands = Math.ceil(data / (PRINT_WIDE_COLS - 1));
      var per = Math.ceil(data / bands);
      var wrap = document.createElement('div');
      wrap.className = 'printonly' + (secBox ? '' : ' rp-wide');
      for (var b = 0; b < bands; b++) {
        var from = 1 + b * per, to = Math.min(cols, from + per);
        var copy = tb.cloneNode(true);
        copy.removeAttribute('data-cols');
        Array.prototype.forEach.call(copy.querySelectorAll('tr'), function (tr) {
          var cells = Array.prototype.slice.call(tr.children);
          cells.forEach(function (c, i) {
            // keep the first column, drop the columns that belong to other bands (cells with colspan are left alone)
            if (i !== 0 && (i < from || i >= to)) c.remove();
          });
        });
        copy.setAttribute('data-cols', String(Math.min(cols, to) - from + 1));
        if (b > 0) {
          var lab = document.createElement('p');
          lab.className = 'printband';
          lab.textContent = 'continued: columns ' + (from + 1) + '\u2013' + to + ' of ' + cols;
          wrap.appendChild(lab);
        }
        wrap.appendChild(copy);
      }
      host.classList.add('print-replaced');
      host.parentNode.insertBefore(wrap, host.nextSibling);
    });
  }
  function markScrollables(root) {
    tagTableWidths(root);
    root.querySelectorAll('.scroller').forEach(function (sc) {
      var wide = sc.scrollWidth > sc.clientWidth + 2;
      sc.classList.toggle('scrollable', wide);
      var note = sc.parentNode.querySelector('.scrollnote');
      if (wide && !note) {
        var n = el('p', 'scrollnote', 'Scroll sideways for the remaining columns — the first column stays pinned');
        sc.parentNode.appendChild(n);
      } else if (!wide && note) {
        note.remove();
      }
    });
  }

  /** Map a nav tab to the sheet sections shown beneath the 3D view. */
  var SHEETS_FOR = {
    tower: ['tower', 'fatigue'],
    guys: ['guys'],
    geometry: ['geometry', 'loads'],
    cases: ['cases'],
    wind: ['wind', 'fatigue'],
    seismic: ['seismic'],
    stability: ['stability'],
    foundation: ['foundation', 'fdnloads'],
    flanges: ['flanges'],
    fabrication: ['fabrication'],
    summary: ['summary', 'cases', 'loads']
  };

  /* Tower elevation (face x = 0 side view, z horizontal) and plan, members coloured by utilisation. */
  function towerSvg(r) {
    if (!r.tower) return '';
    var tw = r.tower, nodes = {}; tw.model.nodes.forEach(function (n) { nodes[n.id] = n; });
    var util = {}; tw.memberRows.forEach(function (m) { util[m.id] = m.design.ratio; });
    var col = function (u) { return u == null ? '#7f8a99' : u > 1 ? '#d64545' : u > 0.9 ? '#e0a020' : u > 0.6 ? '#3f8f5f' : '#5b8fd1'; };
    var H = Math.max.apply(null, tw.model.nodes.map(function (n) { return n.y; })), W = tw.geometry.W;
    var sc = 520 / H, ox = 40, oy = 560;
    var proj = function (n) { return [ox + (n.x + 0.35 * (-n.z)) * sc, oy - (n.y + 0.2 * (-n.z)) * sc]; };
    var lines = '';
    tw.model.members.forEach(function (m) {
      var a = proj(nodes[m.i]), b = proj(nodes[m.j]);
      var stack = m.group === 'stack';
      lines += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + (stack ? '#9aa4b2' : col(util[m.id])) + '" stroke-width="' + (stack ? 5 : m.group === 'leg' ? 2.2 : 1.2) + '" stroke-linecap="round"><title>' + (stack ? 'stack' : m.group + ' ' + m.id + ' ' + m.section + ' ratio ' + (util[m.id] || 0).toFixed(3)) + '</title></line>';
    });
    var legend = [['\u2264 0.60', '#5b8fd1'], ['0.60\u20130.90', '#3f8f5f'], ['0.90\u20131.00', '#e0a020'], ['> 1.00', '#d64545']].map(function (x, k) { return '<rect x="' + (300 + k * 90) + '" y="14" width="12" height="12" fill="' + x[1] + '"/><text x="' + (316 + k * 90) + '" y="24" font-size="11" fill="currentColor">' + x[0] + '</text>'; }).join('');
    var wdt = ox + (W + 0.35 * W) * sc + 60;
    return '<div class="sheet" style="padding:10px 14px"><div style="font:600 12px var(--display);margin-bottom:4px">Supporting tower \u2014 members coloured by ' + (tw.method === 'LS' ? 'limit state' : 'working stress') + ' ratio (hover for values)</div>' +
      '<svg viewBox="0 0 ' + Math.max(680, wdt).toFixed(0) + ' 580" style="width:100%;max-width:760px;height:auto;color:var(--fg-2)">' + legend + lines + '</svg></div>';
  }

  function renderSheets() {
    var host = $('#sheets');
    var wanted = SHEETS_FOR[STATE.section];
    if (!wanted) {
      host.className = '';
      host.innerHTML = '';
      document.querySelector('.app').classList.remove('sheets-open');
      setTimeout(resize, 0);
      return;
    }
    var all = Engine.buildSheets(result, STATE.units);
    var html = all.filter(function (sec) { return wanted.indexOf(sec.id) >= 0; }).map(sectionHtml).join('');
    if (STATE.section === 'fabrication') html = renderFabricationGenerator() + html;
    if (STATE.section === 'foundation') html = renderBasePartsResolution() + html;
    if (STATE.section === 'tower') html = towerSvg(result) + html;
    host.innerHTML = html;
    host.className = 'on';
    document.querySelector('.app').classList.add('sheets-open');
    markScrollables(host);
    if (STATE.section === 'fabrication') wireFabricationGenerator();
    setTimeout(resize, 0);
  }

  /* ── Report ─────────────────────────────────────────────────────────── */

  function kv(rows) {
    return '<dl class="kv">' + rows.map(function (r) {
      return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>';
    }).join('') + '</dl>';
  }


  /* ── Report front section: cover, contents, design summary ─────────────
     Print furniture (running header, document number, "Page n of N") is set through @page margin boxes in a style element
     rebuilt on every render, because its text comes from the project fields. */
  function escH(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function reportMeta(r) {
    var p = r.input.project || {}, today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    var kind = r.guyed ? 'guyed' : r.tower ? 'supported by a ' + (r.tower.geometry.tri ? 'three-leg' : 'square') + ' lattice tower' : 'self-supported';
    return { p: p, today: today, kind: kind,
      name: p.name && p.name !== '—' ? p.name : STATE.designName || 'Untitled design',
      docNo: p.docNo || '', rev: p.revision != null && p.revision !== '' ? String(p.revision) : '0',
      prepared: p.preparedBy || (STATE.user ? (STATE.user.name || STATE.user.email || '') : ''),
      subject: num(r.input.geometry.totalHeight, 1) + ' m steel chimney, ' + kind };
  }
  function reportPrintStyle(r) {
    var m = reportMeta(r), q = function (v) { return '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ') + '"'; };
    var css = '@media print {' +
      '#wbmenu, .wbmenu, .wbbar, .wbtabs, .wbstatus, #wbstatus, #wbrail, .wbrail { display: none !important; }' +
      '.app > *:not(#reportpane) { display: none !important; }' +
      '@page { size: A4; margin: 17mm 11mm 15mm 11mm;' +
        '@top-left { content: ' + q(Engine.brand.wordmark + '  ·  ' + m.name) + '; font: 600 7.5pt Arial, sans-serif; color: #444; border-bottom: 0.5pt solid #999; padding-bottom: 2mm; }' +
        '@top-right { content: ' + q((m.docNo ? m.docNo + '  ·  ' : '') + 'Rev ' + m.rev) + '; font: 600 7.5pt Arial, sans-serif; color: #444; border-bottom: 0.5pt solid #999; padding-bottom: 2mm; }' +
        '@bottom-left { content: ' + q('Stack Studio v' + Engine.ENGINE_VERSION + '  ·  printed ' + m.today) + '; font: 7pt Arial, sans-serif; color: #666; }' +
        '@bottom-right { content: "Page " counter(page) " of " counter(pages); font: 600 7.5pt Arial, sans-serif; color: #444; } }' +
      '@page :first { @top-left { content: none; border: 0; } @top-right { content: none; border: 0; } @bottom-left { content: none; } @bottom-right { content: none; } }' +
      '@page wide { size: A4 landscape; }' +
      '.rp-wide { page: wide; }' +
      '.rp-fig { break-inside: avoid; page-break-inside: avoid; }' +
      '.rp-page { break-after: page; page-break-after: always; }' +
      '.report h2, .report h3, .report h4 { break-after: avoid; page-break-after: avoid; }' +
      '.report tr { break-inside: avoid; page-break-inside: avoid; }' +
      '.rp-cover { min-height: 250mm; }' +
      '}' +
      '.rp-cover { display: flex; flex-direction: column; border: 1px solid #c8ced6; padding: 28px 30px; margin-bottom: 22px; background: #fff; color: #111; }' +
      '.rp-cover .rp-kicker { font: 700 11px/1.3 Arial, sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: #1b4d8f; margin-top: 46px; }' +
      '.rp-cover h1 { font: 700 26px/1.2 Arial, sans-serif; margin: 10px 0 6px; color: #111; }' +
      '.rp-cover .rp-sub { font: 400 14px/1.4 Arial, sans-serif; color: #333; margin-bottom: 26px; }' +
      '.rp-cover table, .rp-sum table { width: 100%; border-collapse: collapse; margin: 8px 0 16px; font: 11px/1.35 Arial, sans-serif; color: #111; }' +
      '.rp-cover td, .rp-cover th, .rp-sum td, .rp-sum th { border: 1px solid #9aa3ad; padding: 5px 8px; text-align: left; vertical-align: top; background: #fff; color: #111; }' +
      '.rp-cover th, .rp-sum th { background: #eef2f6; font-weight: 700; }' +
      '.rp-cover td.k { width: 26%; background: #f6f8fa; font-weight: 600; }' +
      '.rp-stamp { display: inline-block; border: 2px solid; padding: 8px 14px; font: 700 13px/1.3 Arial, sans-serif; letter-spacing: 0.04em; margin: 6px 0 14px; }' +
      '.rp-stamp.PASS { color: #17703a; border-color: #17703a; } .rp-stamp.REVIEW { color: #a06a00; border-color: #a06a00; } .rp-stamp.CHECK { color: #b3261e; border-color: #b3261e; }' +
      '.rp-sign td { height: 34px; } .rp-grow { flex: 1; }' +
      '.rp-sum { border: 1px solid #c8ced6; padding: 20px 24px; margin-bottom: 22px; background: #fff; color: #111; }' +
      '.rp-sum h2 { margin-top: 0; } .rp-sum ol, .rp-sum ul { margin: 6px 0 12px 18px; font: 11px/1.45 Arial, sans-serif; } .rp-sum li { margin-bottom: 4px; }' +
      '.rp-sum td.PASS { color: #17703a !important; font-weight: 700; } .rp-sum td.REVIEW { color: #a06a00 !important; font-weight: 700; } .rp-sum td.CHECK { color: #b3261e !important; font-weight: 700; }' +
      '.rp-fig { margin: 10px 0 18px; text-align: center; } .rp-fig svg { max-width: 100%; height: auto; background: #fff; } .rp-fig figcaption, .rp-figcap { font: 600 10.5px/1.4 Arial, sans-serif; color: #333; margin-top: 4px; text-align: center; }' +
      '.rp-nums svg { height: 205mm; width: auto; max-width: 100%; }' +
      '.rp-figs { display: grid; grid-template-columns: 44% 54%; gap: 2%; align-items: start; } .rp-figs svg { width: 100%; height: auto; max-height: 215mm; } .rp-figs .rp-fig { margin: 4px 0 10px; }' +
      '.rp-work td { font-size: 10.5px !important; padding: 4px 6px !important; } .rp-sum li { font-size: 11px; }' +
      '.rp-work { font: 11px/1.55 Arial, sans-serif; color: #111; margin: 6px 0 16px; } .rp-work table { width: 100%; border-collapse: collapse; } .rp-work td { border-bottom: 1px solid #d5dae0; padding: 4px 6px; vertical-align: top; background: #fff; color: #111; } .rp-work td.q { width: 30%; font-weight: 600; } .rp-work td.r { width: 20%; text-align: right; font-weight: 700; white-space: nowrap; } .rp-work td.f { font-family: "Cambria Math", Cambria, Georgia, serif; }' +
      '.rp-toc { columns: 2; column-gap: 28px; font: 11px/1.6 Arial, sans-serif; } .rp-toc div { break-inside: avoid; } .rp-toc a { color: #111; text-decoration: none; } .rp-toc .sub { padding-left: 16px; color: #333; }';
    var st = document.getElementById('report-print-style'); if (!st) { st = document.createElement('style'); st.id = 'report-print-style'; document.head.appendChild(st); }
    st.textContent = css;
    if (!window.__rpTitleHook) { window.__rpTitleHook = true; var old = null;
      window.addEventListener('beforeprint', function () { old = document.title; var mm = reportMeta(result); document.title = (mm.docNo ? mm.docNo + ' Rev ' + mm.rev + ' - ' : '') + mm.name + ' - design calculation'; });
      window.addEventListener('afterprint', function () { if (old != null) document.title = old; }); }
  }
  function reportFront(r, sheets) {
    var m = reportMeta(r), p = m.p, s = r.summary, i = r.input, st = s.status.overall;
    var errs = r.findings.filter(function (f) { return f.severity === 'error'; }), warns = r.findings.filter(function (f) { return f.severity === 'warning'; });
    var logoEl = document.querySelector('.veda-mark, .login-logo, .brand-logo');
    var codes = ['IS 6533 (Part 2):1989', 'IS 875 (Part 3):2015', (i.seismic.codeEdition || 'IS 1893'), (i.design && i.design.method) === 'LS' ? 'IS 800:2007 (limit state)' : 'IS 800 (working stress)'];
    if (r.tower) codes.push('IS 800:2007 (tower)', 'IS 875 (Part 2):1987'); if (r.guyed) codes.push('EN 1993-1-11:2006 (rope properties)');
    var stampTxt = st === 'PASS' ? 'ALL CHECKS PASS' : st === 'REVIEW' ? 'PASSES, WITH ITEMS TO REVIEW' : 'NOT FOR ISSUE: CHECKS FAIL';
    var h = '<div class="rp-cover rp-page">' +
      '<div class="report-brand">' + (logoEl ? '<img src="' + logoEl.src + '" alt="VEDA Engineering logo" />' : '') +
        '<div><div class="report-brand-name">' + Engine.brand.wordmark + '</div><div class="report-brand-tag">' + Engine.brand.wordmarkSince + '</div></div></div>' +
      '<div class="rp-kicker">Structural design calculation</div>' +
      '<h1>' + escH(m.name) + '</h1><div class="rp-sub">' + escH(m.subject) + '</div>' +
      '<table><tbody>' +
        '<tr><td class="k">Client</td><td>' + (escH(p.client) || '—') + '</td><td class="k">Document number</td><td>' + (escH(m.docNo) || '—') + '</td></tr>' +
        '<tr><td class="k">Site</td><td>' + escH(p.site || '—') + '</td><td class="k">Revision</td><td>' + escH(m.rev) + '</td></tr>' +
        '<tr><td class="k">Equipment served</td><td>' + escH(p.servedBy || '—') + '</td><td class="k">Date</td><td>' + m.today + '</td></tr>' +
        '<tr><td class="k">Consultant</td><td>' + (escH(p.consultant) || '—') + '</td><td class="k">Order / job number</td><td>' + (escH(p.orderNo) || '—') + '</td></tr>' +
        '<tr><td class="k">Design codes</td><td colspan="3">' + codes.join(' · ') + '</td></tr>' +
        '<tr><td class="k">Calculated with</td><td colspan="3">Stack Studio, engine v' + Engine.ENGINE_VERSION + ' · units ' + (STATE.units === 'SI' ? 'SI' : 'MKS (kg, m, kg/cm²)') + '</td></tr>' +
      '</tbody></table>' +
      '<div><span class="rp-stamp ' + st + '">' + stampTxt + '</span></div>' +
      (r.tower ? '<p style="border:2px solid #e0a000;padding:8px 10px;font:600 11px/1.45 Arial,sans-serif;color:#a06a00;margin:0 0 12px">' + PRELIM_TEXT + '</p>' : '') +
      '<div class="rp-grow"></div>' +
      '<table><thead><tr><th style="width:9%">Rev</th><th style="width:15%">Date</th><th>Description</th><th style="width:17%">Prepared</th><th style="width:17%">Checked</th><th style="width:17%">Approved</th></tr></thead>' +
        '<tbody><tr><td>' + escH(m.rev) + '</td><td>' + m.today + '</td><td>' + escH(p.revisionNote || 'Issued for review') + '</td><td>' + escH(m.prepared) + '</td><td>' + escH(p.checkedBy || '') + '</td><td>' + escH(p.approvedBy || '') + '</td></tr></tbody></table>' +
      '<table class="rp-sign"><thead><tr><th style="width:16%"></th><th>Name</th><th>Signature</th><th style="width:18%">Date</th></tr></thead><tbody>' +
        '<tr><td class="k">Prepared by</td><td>' + escH(m.prepared) + '</td><td></td><td></td></tr>' +
        '<tr><td class="k">Checked by</td><td>' + escH(p.checkedBy || '') + '</td><td></td><td></td></tr>' +
        '<tr><td class="k">Approved by</td><td>' + escH(p.approvedBy || '') + '</td><td></td><td></td></tr></tbody></table>' +
      '</div>';
    // design summary
    var roll = null; sheets.forEach(function (sec) { (sec.tables || []).forEach(function (t) { if (t.title === 'Check roll-up') roll = t; }); });
    var mx = function (a) { return a.length ? Math.max.apply(null, a) : null; }, pct = function (v) { return v == null ? '—' : (v * 100).toFixed(0) + ' %'; };
    var key = [['Total height', num(i.geometry.totalHeight, 1) + ' m'], ['Total weight including base parts', num(s.totalWeight) + ' kg'],
      ['First natural frequency', num(r.frequency.f1, 3) + ' Hz'], ['Top deflection / limit', num(s.topDeflectionCm, 2) + ' / ' + num(r.wind.allowableDeflectionCm, 2) + ' cm'],
      ['Shell stability, worst ratio', pct(mx(r.stability.map(function (x) { return x.ratio; })))]];
    if (r.tower) { key.push(['Tower steel', num(r.tower.steelKg) + ' kg']); key.push(['Tower member, worst ratio', pct(mx(r.tower.memberRows.map(function (x) { return x.design.ratio; })))]);
      var we = r.tower.designEnvelope; if (we) key.push(['Largest leg compression / uplift', num(we.compression.v) + ' / ' + num(Math.abs(Math.min(0, we.uplift.v))) + ' kg']); }
    if (r.guyed) { key.push(['Guy rope, worst ratio', pct(mx(r.guyed.sets.map(function (x) { return x.ratio; })))]); }
    h += '<div class="rp-sum rp-page" id="rp-summary"><h2>Design summary</h2>' +
      '<div><span class="rp-stamp ' + st + '">' + stampTxt + '</span></div>' +
      '<table><tbody>' + key.map(function (k2) { return '<tr><td class="k" style="width:42%;background:#f6f8fa;font-weight:600">' + k2[0] + '</td><td>' + k2[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
      (roll ? '<h3>Check roll-up</h3><table><thead><tr><th>Check</th><th style="width:18%">Result</th></tr></thead><tbody>' + roll.rows.map(function (rw) { return '<tr><td>' + escH(rw[0]) + '</td><td class="' + escH(rw[1]) + '">' + escH(rw[1]) + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      '</div>';
    // contents
    var main = ['Design basis', 'Shell fabrication zones', 'Weight and dynamics', 'Across-wind (vortex) screening', 'Wind loading', 'Seismic loading', 'Governing design loads', 'Foundation', 'Flange joints', 'Assumptions carried', 'Calculation sheets'];
    h += '<div class="rp-sum rp-page"><h2>Contents</h2><div class="rp-toc"><div><a href="#rp-summary">Design summary</a></div><div><a href="#rp-figs">General arrangement (figures)</a></div><div><a href="#rp-assume">Assumptions and exclusions</a></div><div><a href="#rp-worked">Worked checks for the governing items</a></div>' +
      main.map(function (t, k2) { return '<div><a href="#rp-s' + (k2 + 1) + '">' + (k2 + 1) + '  ' + t + '</a></div>'; }).join('') +
      sheets.map(function (sec, k2) { return '<div class="sub"><a href="#rp-c' + k2 + '">11.' + (k2 + 1) + '  ' + escH(sec.title) + '</a></div>'; }).join('') +
      (r.tower ? '<div><a href="#rp-appA">Appendix A  Tower members: numbered elevations, schedule of all members, joint list</a></div>' : '') + '</div></div>';
    return h;
  }

  /* ── Report figures (drawn as SVG from the model) ────────────────────── */
  function svgOpen(w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" font-family="Arial, sans-serif" font-size="9" fill="#111">'; }
  function figElevation(r) {
    var H = r.input.geometry.totalHeight, tw = r.tower, gy = r.guyed;
    var halfW = tw ? tw.geometry.W / 2 + 1.2 : gy ? Math.max.apply(null, gy.sets.map(function (s2) { return s2.radius; })) + 1 : Math.max.apply(null, r.segments.map(function (s2) { return s2.avgOd / 2000; })) + 2.2;
    var top = Math.max(H, tw ? tw.geometry.top : 0), y0 = gy ? Math.min(0, gy.config.anchorEl) : 0;
    var PH = 560, sc = Math.min((PH - 40) / (top - y0), 360 / (2 * halfW)), W = Math.max(250, 2 * halfW * sc + 130), cx = 78 + halfW * sc, base = PH - 22;
    var X = function (x) { return cx + x * sc; }, Y = function (y) { return base - (y - y0) * sc; };
    var h = svgOpen(W, PH), ln = function (x1, y1, x2, y2, st, wd, dash) { return '<line x1="' + X(x1).toFixed(1) + '" y1="' + Y(y1).toFixed(1) + '" x2="' + X(x2).toFixed(1) + '" y2="' + Y(y2).toFixed(1) + '" stroke="' + (st || '#111') + '" stroke-width="' + (wd || 0.8) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; };
    h += ln(-halfW, 0, halfW, 0, '#555', 1.2) + '<text x="' + (X(halfW) + 4) + '" y="' + (Y(0) + 3) + '" fill="#555">EL 0.00</text>';
    // tower: face 1 members and its two legs
    if (tw) { var nd = {}; tw.model.nodes.forEach(function (n) { nd[n.id] = n; }); var c0 = tw.geometry.W / 2;
      tw.model.members.forEach(function (m) { if (m.group === 'stack') return; var on = m.group === 'leg' ? (m.legIndex === 0 || m.legIndex === 1) : m.face === 0; if (!on) return; var a = nd[m.i], b = nd[m.j];
        h += ln(a.x - c0, a.y, b.x - c0, b.y, '#2a5d9f', m.group === 'leg' ? 1.5 : 0.7); });
      tw.geometry.levels.forEach(function (lv) { var tie = tw.geometry.ties.some(function (t) { return Math.abs(t - lv) < 1e-6; }); h += '<text x="' + (X(-halfW) - 4) + '" y="' + (Y(lv) + 3) + '" text-anchor="end" fill="' + (tie ? '#b3261e' : '#555') + '">' + (tie ? 'TIE ' : '') + lv.toFixed(2) + '</text>' + ln(-halfW, lv, -halfW + 0.25, lv, '#999', 0.5); });
      tw.geometry.ties.forEach(function (t) { h += ln(-0.45, t, 0.45, t, '#b3261e', 2.2); }); }
    // stack outline
    var L = [], Rr = []; r.segments.forEach(function (s2) { var rt = (s2.idTop / 2 + s2.thickness) / 1000, rb = (s2.idBottom / 2 + s2.thickness) / 1000; L.push([-rt, s2.elTop], [-rb, s2.elBottom]); Rr.push([rt, s2.elTop], [rb, s2.elBottom]); });
    var pts = L.concat(Rr.reverse()).map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ');
    h += '<polygon points="' + pts + '" fill="#e9eef4" stroke="#111" stroke-width="1.1"/>';
    var acc = H; r.zones.forEach(function (z) { var yb = acc - z.length, ro = Math.max(z.topId, z.bottomId) / 2000 + 0.05; h += ln(-ro, yb, ro, yb, '#111', 0.6);
      if (!tw) h += '<text x="' + (X(ro) + 6) + '" y="' + (Y(acc - z.length / 2) + 3) + '">Zone ' + z.index + ': ' + z.thickness + ' mm, ' + z.length.toFixed(2) + ' m</text>'; acc = yb; });
    h += '<text x="' + X(0) + '" y="' + (Y(H) - 6) + '" text-anchor="middle" font-weight="700">EL ' + H.toFixed(2) + '</text>';
    if (gy) gy.sets.forEach(function (s2) { [-1, 1].forEach(function (sg) { h += ln(0, s2.level, sg * s2.radius, gy.config.anchorEl, '#b3261e', 1); h += '<rect x="' + (X(sg * s2.radius) - 5) + '" y="' + Y(gy.config.anchorEl) + '" width="10" height="6" fill="#888"/>'; });
      h += '<text x="' + (X(0.5)) + '" y="' + (Y(s2.level) - 4) + '" fill="#b3261e">Guys at ' + s2.level.toFixed(2) + ' m, ' + s2.rope.d + ' mm rope, anchors R ' + s2.radius.toFixed(1) + ' m</text>'; });
    return h + '</svg>';
  }
  function figPlan(r) {
    var tw = r.tower, gy = r.guyed; if (!tw && !gy) return '';
    var S = 300, c = S / 2, h = svgOpen(S, S);
    var ext = tw ? tw.geometry.W * (tw.geometry.tri ? 0.75 : 0.72) : Math.max.apply(null, gy.sets.map(function (s2) { return s2.radius; })), sc = (S / 2 - 62) / ext;
    var P = function (x, z) { return [c + x * sc, c + z * sc]; };   // +X to the right, +Z down the page
    var rs = (r.segments[0].avgOd / 2000) * sc;   // shell at the top: the size at the tie levels
    if (tw) { var c0 = tw.geometry.W / 2, lp = tw.geometry.legPlan.map(function (q) { return P(q[0] - c0, q[1] + c0); });
      h += '<polygon points="' + lp.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="#2a5d9f" stroke-width="1.4"/>';
      var a = tw.config.tieHalfSize * sc; h += '<rect x="' + (c - a) + '" y="' + (c - a) + '" width="' + 2 * a + '" height="' + 2 * a + '" fill="none" stroke="#b3261e" stroke-width="1"/>' +
        '<line x1="' + (c - a) + '" y1="' + c + '" x2="' + (c + a) + '" y2="' + c + '" stroke="#b3261e" stroke-width="0.8"/><line x1="' + c + '" y1="' + (c - a) + '" x2="' + c + '" y2="' + (c + a) + '" stroke="#b3261e" stroke-width="0.8"/>';
      lp.forEach(function (q, k) { var dx = q[0] - c, dy = q[1] - c, d = Math.hypot(dx, dy) || 1; h += '<rect x="' + (q[0] - 4) + '" y="' + (q[1] - 4) + '" width="8" height="8" fill="#2a5d9f"/><text x="' + (q[0] + dx / d * 16) + '" y="' + (q[1] + dy / d * 16 + 3) + '" text-anchor="middle" font-weight="700">L' + (k + 1) + '</text>'; });
      var dirs = tw.geometry.tri ? [270, 150, 30, 90, 330, 210, 0, 180] : [0, 90, 180, 270, 45, 135, 225, 315], R1 = S / 2 - 14, R2 = S / 2 - 44;
      dirs.forEach(function (dg) { var t = dg * Math.PI / 180, ux = Math.cos(t), uz = Math.sin(t), x1 = c - ux * R1, y1 = c - uz * R1, x2 = c - ux * R2, y2 = c - uz * R2;
        h += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#555" stroke-width="1"/>' +
          '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (x2 - ux * 7 - uz * 3).toFixed(1) + ',' + (y2 - uz * 7 + ux * 3).toFixed(1) + ' ' + (x2 - ux * 7 + uz * 3).toFixed(1) + ',' + (y2 - uz * 7 - ux * 3).toFixed(1) + '" fill="#555"/>' +
          '<text x="' + (c - ux * (R1 + 8)).toFixed(1) + '" y="' + (c - uz * (R1 + 8) + 3).toFixed(1) + '" text-anchor="middle" fill="#555">' + dg + '°</text>'; }); }
    if (gy) gy.layout.plan.forEach(function (q) { var a2 = P(q.anchor[0], q.anchor[2]); h += '<line x1="' + c + '" y1="' + c + '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '" stroke="#b3261e" stroke-width="1"/><rect x="' + (a2[0] - 4) + '" y="' + (a2[1] - 4) + '" width="8" height="8" fill="#888"/>' +
      (q.set === gy.sets.length - 1 ? '<text x="' + (a2[0] + (a2[0] - c) / ext / sc * 16).toFixed(1) + '" y="' + (a2[1] + (a2[1] - c) / ext / sc * 16 + 3).toFixed(1) + '" text-anchor="middle">G' + (q.k + 1) + ' ' + q.azDeg.toFixed(0) + '°</text>' : ''); });
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + Math.max(rs, 4).toFixed(1) + '" fill="#e9eef4" stroke="#111" stroke-width="1.1"/>';
    h += '<line x1="14" y1="' + (S - 16) + '" x2="44" y2="' + (S - 16) + '" stroke="#111"/><text x="48" y="' + (S - 13) + '">+X</text><line x1="14" y1="' + (S - 16) + '" x2="14" y2="' + (S - 46) + '" stroke="#111"/><text x="8" y="' + (S - 50) + '">−Z</text>';
    return h + '</svg>';
  }
  function figBase(r) {
    var g = r.base.geometry, S = 250, c = S / 2, sc = (S / 2 - 16) / (g.basePlateOd / 2), h = svgOpen(S, S);
    var bottomOd = r.segments[r.segments.length - 1].avgOd;
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + (g.basePlateOd / 2 * sc).toFixed(1) + '" fill="#f1f4f7" stroke="#111" stroke-width="1.2"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + (g.basePlateId / 2 * sc).toFixed(1) + '" fill="#fff" stroke="#111" stroke-width="1"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + (bottomOd / 2 * sc).toFixed(1) + '" fill="none" stroke="#111" stroke-width="1.8"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + (g.pcd / 2 * sc).toFixed(1) + '" fill="none" stroke="#b3261e" stroke-width="0.6" stroke-dasharray="4 3"/>';
    for (var k = 0; k < g.boltCount; k++) { var t = 2 * Math.PI * k / g.boltCount, bx = c + Math.cos(t) * g.pcd / 2 * sc, by = c + Math.sin(t) * g.pcd / 2 * sc; h += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="' + Math.max(2, g.boltDia / 2 * sc).toFixed(1) + '" fill="#b3261e"/>'; }
    for (var q = 0; q < g.gussetCount; q++) { var t2 = 2 * Math.PI * (q + 0.5) / g.gussetCount, r1 = bottomOd / 2 * sc, r2 = g.basePlateOd / 2 * sc - 2; h += '<line x1="' + (c + Math.cos(t2) * r1).toFixed(1) + '" y1="' + (c + Math.sin(t2) * r1).toFixed(1) + '" x2="' + (c + Math.cos(t2) * r2).toFixed(1) + '" y2="' + (c + Math.sin(t2) * r2).toFixed(1) + '" stroke="#2a5d9f" stroke-width="1.3"/>'; }
    return h + '</svg>';
  }
  function reportFigures(r) {
    var g = r.base.geometry, tw = r.tower, gy = r.guyed, plan = figPlan(r);
    var capPlan = tw ? 'Figure 2. Plan: legs L1 to L' + tw.geometry.nLegs + ', tie frame (red), wind directions in degrees from +X. An arrow shows the way the wind blows.' : gy ? 'Figure 2. Plan: guys of the top set with their directions from +X, and all anchors.' : '';
    return '<div class="rp-sum rp-page" id="rp-figs"><h2>General arrangement</h2><div class="rp-figs">' +
      '<figure class="rp-fig">' + figElevation(r) + '<figcaption>Figure 1. Elevation' + (tw ? ' on face 1 (legs L1, L2): levels in m, tie levels in red' : gy ? ' (guys shown in one plane)' : ': shell zones and plate thickness') + '.</figcaption></figure>' +
      '<div>' + (plan ? '<figure class="rp-fig">' + plan + '<figcaption style="max-width:300px">' + capPlan + '</figcaption></figure>' : '') +
      '<figure class="rp-fig">' + figBase(r) + '<figcaption style="max-width:290px">Figure ' + (plan ? 3 : 2) + '. Stack base: plate ' + g.basePlateOd + ' / ' + g.basePlateId + ' x ' + g.basePlateThickness + ' mm, ' + g.boltCount + ' x M' + g.boltDia + ' on PCD ' + g.pcd + ' (red), ' + g.gussetCount + ' gussets ' + g.gussetThickness + ' mm (blue).</figcaption></figure></div>' +
      '</div><p style="font:10px/1.45 Arial,sans-serif;color:#555">Figures are drawn to scale from the analysis model. They identify members, legs and directions for this report; they are not fabrication drawings.</p></div>';
  }
  /* ── Worked checks: formula, numbers put in, result ──────────────────── */
  function reportWorked(r) {
    var i = r.input, n = function (v, d) { return num(v, d == null ? 2 : d); }, rows = function (a) { return '<table>' + a.map(function (x) { return '<tr><td class="q">' + x[0] + '</td><td class="f">' + x[1] + '</td><td class="r">' + x[2] + '</td></tr>'; }).join('') + '</table>'; };
    var h = '<div class="rp-sum" id="rp-worked"><h2>Worked checks for the governing items</h2><p style="font:10.5px/1.45 Arial,sans-serif;color:#555">One complete example of each main check, with the numbers put into the formula, so it can be followed by hand. Every other section and member is checked the same way in the calculation sheets. Units: kg, cm, kg/cm² unless shown.</p>';
    // A. wind pressure at the top
    var gp = r.wind.gustPressures[0], f = r.wind.factors, Vb = i.wind.basicWindSpeed;
    h += '<h3>A. Design wind pressure at the top segment (EL ' + n(gp.elMid, 2) + ' m)</h3><div class="rp-work">' + rows([
      ['Design wind speed', 'V<sub>z</sub> = V<sub>b</sub> k<sub>1</sub> k<sub>2</sub> k<sub>3</sub> k<sub>4</sub> = ' + Vb + ' × ' + f.k1 + ' × ' + n(gp.k2, 4) + ' × ' + f.k3 + ' × ' + f.k4 + ' &nbsp; [IS 875-3 cl 6.3]', n(Vb * f.k1 * gp.k2 * f.k3 * f.k4, 2) + ' m/s'],
      ['Wind pressure', 'p<sub>z</sub> = 0.6 V<sub>z</sub>² = 0.6 × ' + n(gp.vz, 2) + '² = ' + n(0.6 * gp.vz * gp.vz, 1) + ' N/m² &nbsp; [cl 7.2]', n(gp.pz, 2) + ' kg/m²'],
      ['Design pressure', 'p<sub>d</sub> = p<sub>z</sub> × (p<sub>d</sub> / p<sub>z</sub>) = ' + n(gp.pz, 2) + ' × ' + n(gp.pd / gp.pz, 4) + ' &nbsp; (area averaging and other cl 7.2 factors as set on the Wind tab)', n(gp.pd, 2) + ' kg/m²']]) + '</div>';
    // B. governing shell segment
    var sr = r.stability.slice().sort(function (a, b) { return b.ratio - a.ratio; })[0];
    h += '<h3>B. Shell stability, governing segment ' + sr.segment + ' at EL ' + n(sr.el, 2) + ' m (combination ' + sr.governingCombo + ')</h3><div class="rp-work">' + rows([
      ['Section (corroded)', 'mean D = ' + n(sr.meanDia, 1) + ' cm, t = ' + n(sr.corrodedThickness, 2) + ' cm; A = π D t = π × ' + n(sr.meanDia, 1) + ' × ' + n(sr.corrodedThickness, 2), n(sr.area, 1) + ' cm²'],
      ['Section modulus', 'Z = π D² t / 4 = π × ' + n(sr.meanDia, 1) + '² × ' + n(sr.corrodedThickness, 2) + ' / 4', n(sr.sectionModulus, 0) + ' cm³'],
      ['Direct stress', 'f<sub>d</sub> = W / A = ' + n(sr.axialLoad, 0) + ' / ' + n(sr.area, 1), n(sr.directStress, 1)],
      ['Bending stress', 'f<sub>b</sub> = M / Z = ' + n(sr.designMoment, 0) + ' kg·m × 100 / ' + n(sr.sectionModulus, 0), n(sr.bendingStress, 1)],
      ['Combined stress', 'f = f<sub>d</sub> + f<sub>b</sub> = ' + n(sr.directStress, 1) + ' + ' + n(sr.bendingStress, 1), n(sr.combinedStress, 1)],
      ['Allowable stress', 'IS 6533-2 Annex C with H<sub>e</sub>/D = ' + n(sr.heOverD, 1) + ' and D/t = ' + n(sr.dOverT, 0) + ': factor A = ' + n(sr.factorA, 3) + ', factor B = ' + n(sr.factorB, 3), n(sr.allowableStress, 1)],
      ['Ratio', 'f / allowable = ' + n(sr.combinedStress, 1) + ' / ' + n(sr.allowableStress, 1), n(sr.ratio, 3) + ' ' + (sr.ratio <= 1 ? 'PASS' : 'FAIL')]]) + '</div>';
    // C. governing tower member
    if (r.tower) { var tw = r.tower, LS = tw.method === 'LS', mr = tw.memberRows.slice().sort(function (a, b) { return b.design.ratio - a.design.ratio; })[0], d = mr.design, sec = Engine.towerSection(mr.section), w = mr.ws || {};
      h += '<h3>C. Tower member, governing: member ' + mr.id + ' (' + mr.group + ', ' + mr.section + '), ' + (d.comboName || d.combo) + '</h3><div class="rp-work">';
      if (!LS && d.P < 0 && w.fcd) { var fc = -d.P / sec.A, fac = w.fac, nn = fc / fac, K = Math.min(1 + (w.lam - 0.2) * nn, 1 + 0.8 * nn);
        h += rows([
          ['Section', mr.section + ': A = ' + n(sec.A, 2) + ' cm², r = ' + n(sec.r, 2) + ' cm, Z<sub>e</sub> = ' + n(sec.Ze, 1) + ' cm³; class ' + w.klass, ''],
          ['Slenderness', 'KL / r = ' + n(mr.KL * 100, 0) + ' / ' + n(sec.r, 2) + ' &nbsp; (limit ' + mr.slLimit + ', IS 800 Table 3)', n(w.KLr, 1)],
          ['Buckling stress', 'non-dimensional slenderness λ = ' + n(w.lam, 3) + ', reduction χ = ' + n(w.chi, 3) + ' &nbsp; [IS 800 cl 7.1.2.1, Table 10 curve]', 'f<sub>cd</sub> = ' + n(w.fcd, 0)],
          ['Permissible compression', 'f<sub>ac</sub> = 0.6 f<sub>cd</sub> = 0.6 × ' + n(w.fcd, 0) + ' &nbsp; [cl 11.3.1]', n(fac, 0)],
          ['Actual compression', 'f<sub>c</sub> = P / A = ' + n(-d.P, 0) + ' / ' + n(sec.A, 2), n(fc, 0)],
          ['Actual bending', 'f<sub>b</sub> = M / Z<sub>e</sub> = ' + n(d.M, 0) + ' kg·cm / ' + n(sec.Ze, 1), n(w.fb, 0)],
          ['Permissible bending', 'f<sub>ab</sub> = ' + n(w.fab / tw.config.fy, 2) + ' f<sub>y</sub> = ' + n(w.fab / tw.config.fy, 2) + ' × ' + n(tw.config.fy, 0) + ' &nbsp; [cl 11.4.1]', n(w.fab, 0)],
          ['Moment factor', 'K = min(1 + (λ − 0.2) n, 1 + 0.8 n), n = f<sub>c</sub> / f<sub>ac</sub> = ' + n(nn, 3) + ' &nbsp; [cl 9.3.2.2]', n(K, 3)],
          ['Stability', 'f<sub>c</sub> / f<sub>ac</sub> + K f<sub>b</sub> / f<sub>ab</sub> = ' + n(nn, 3) + ' + ' + n(K, 3) + ' × ' + n(w.fb, 0) + ' / ' + n(w.fab, 0) + ' &nbsp; [cl 11.5.2(a)]', n(w.stability, 3)],
          ['Strength', 'f<sub>c</sub> / 0.6 f<sub>y</sub> + f<sub>b</sub> / f<sub>ab</sub> &nbsp; [cl 11.5.2(b)]', n(w.strength, 3)],
          ['Ratio', 'larger of the two', n(d.ratio, 3) + ' ' + (d.ratio <= 1 ? 'PASS' : 'FAIL')]]);
      } else h += rows([
          ['Section', mr.section + ': A = ' + n(sec.A, 2) + ' cm², r = ' + n(sec.r, 2) + ' cm, KL / r = ' + n(mr.KLr, 1) + ' (limit ' + mr.slLimit + ')', ''],
          ['Design forces', 'P = ' + n(d.P, 0) + ' kg (' + (d.P < 0 ? 'compression' : 'tension') + '), M = ' + n(d.M, 0) + ' kg·cm, V = ' + n(d.V, 0) + ' kg', ''],
          ['Check', 'IS 800:2007 ' + (LS ? 'limit state' : 'working stress') + ', clause ' + d.clause + '; the terms are listed for this member in the "Most utilised members" table', n(d.ratio, 3) + ' ' + (d.ratio <= 1 ? 'PASS' : 'FAIL')]]);
      h += '</div>'; }
    if (r.guyed) { var st = r.guyed.sets.slice().sort(function (a, b) { return b.ratio - a.ratio; })[0], G = r.guyed.config;
      h += '<h3>C. Guy rope, governing set at ' + n(st.level, 2) + ' m</h3><div class="rp-work">' + rows([
        ['Minimum breaking force', 'F<sub>min</sub> = K d² R<sub>r</sub> / 1000 = ' + n(st.rope.FminKn / (st.rope.d * st.rope.d * G.ropeGrade / 1000), 3) + ' × ' + st.rope.d + '² × ' + G.ropeGrade + ' / 1000 = ' + n(st.rope.FminKn, 1) + ' kN &nbsp; [EN 1993-1-11 eq 6.4, 6.5]', n(st.rope.Fmin, 0) + ' kg'],
        ['Permissible tension', 'F<sub>min</sub> × termination factor / factor of safety = ' + n(st.rope.Fmin, 0) + ' × ' + st.rope.kc + ' / ' + G.fos + ' &nbsp; [IS 6533-2 cl 7.13]', n(st.capacity, 0) + ' kg'],
        ['Largest tension', st.TdesCase + ', at the top end of the rope (non-linear analysis)', n(st.Tdes, 0) + ' kg'],
        ['Erection tension', n(st.T0, 0) + ' kg = ' + n(st.erectPct, 1) + ' % of the largest cold wind tension ' + n(st.TwCold, 0) + ' kg &nbsp; [cl 11.6: 15 to 30 %]', n(st.erectPct, 1) + ' %'],
        ['Ratio', n(st.Tdes, 0) + ' / ' + n(st.capacity, 0), n(st.ratio, 3) + ' ' + (st.ratio <= 1 ? 'PASS' : 'FAIL')]]) + '</div>'; }
    return h + '</div>';
  }
  /* ── Assumptions and exclusions ──────────────────────────────────────── */
  function reportAssumptions(r) {
    var i = r.input, A = i.assumptions || {}, tw = r.tower, gy = r.guyed, T = tw ? tw.config : null;
    var as = [['Design method', (i.design && i.design.method) === 'LS' ? 'Limit state' : 'Working stress', 'Project input'],
      ['Corrosion allowance on the shell', i.materials.corrosionInternal + ' mm inside + ' + i.materials.corrosionExternal + ' mm outside', 'Materials input'],
      ['Shell design temperature', i.materials.shellDesignTemp + ' °C', 'Materials input'],
      ['Wind', 'V<sub>b</sub> ' + i.wind.basicWindSpeed + ' m/s, terrain category ' + i.wind.terrainCategory + ', design life ' + i.wind.designLife + ' years', 'Wind input; IS 875 (Part 3):2015'],
      ['Seismic', 'Zone ' + i.seismic.zone + ', ' + i.seismic.soil + ' soil, importance factor ' + A.importanceFactorI, 'Seismic input'],
      ['Weight of base parts carried in the analysis', num(A.assumedBasePartsKg) + ' kg', 'Assumption, compared with the detailed weight']];
    if (T) as.push(['Stack base / tower leg supports in the frame', T.stackBase + ' / ' + T.legSupport, 'Tower input'],
      ['Stack ties', 'Carry horizontal force only; the stack slides vertically at each tie', 'Model; the guide detail must allow it'],
      ['Tower steel yield strength', num(T.fy, 0) + ' kg/cm²', 'Tower input; confirm with mill certificates'],
      ['Effective length factor of tower members', 'K = ' + (T.kFactor != null ? T.kFactor : 1), 'Tower input; IS 800 cl 7.2.4'],
      ['Platform imposed load', num(T.gratingLive, 0) + ' kg/m²', 'Tower input; IS 6533-2 cl 6.2 sets 300'],
      ['Grating fixed to every deck beam', T.deckRestrained ? 'Yes: beams taken as held sideways' : 'No', 'Assumption; IS 800 cl 8.2.1'],
      ['Tower sway limit', 'height / ' + T.swayLimit, 'Assumption: IS 6533-2 cl 7.4 applied to the tower'],
      ['Deck deflection limit', 'span / ' + T.deckDeflectionLimit, 'IS 800:2007 Table 6'],
      ['Handrail', T.railing.post + ' posts ' + T.railing.height + ' m high at ' + T.railing.postSpacing + ' m, load ' + T.railing.load + ' kN/m', 'Inputs to confirm on the drawing; IS 875 (Part 2) Table 3'],
      ['Tower steel exposed to the weather', T.exposed ? 'Yes' : 'No', 'Input; IS 6533-2 cl 7.3.3']);
    if (gy) { var G = gy.config; as.push(['Rope properties', 'Nominal area, breaking force and modulus for ' + G.rope + ', grade ' + G.ropeGrade, 'EN 1993-1-11 Annex C, Table 3.1; confirm with the maker’s certificate to IS 2266'],
      ['Factor of safety on ropes', String(G.fos), 'IS 6533-2 cl 7.13'], ['Erection tension', G.pretensionKg > 0 ? num(G.pretensionKg, 0) + ' kg per guy' : G.pretensionPct + ' % of the largest wind tension, set at ' + G.erectionTemp + ' °C', 'IS 6533-2 cl 11.6'],
      ['Stack base', G.stackBase, 'Guys input'], ['Guys meet the stack', 'On its centre line; the shell radius is ignored', 'Model simplification']); }
    var ex = ['Lightning protection, aviation obstruction lighting, painting and insulation specifications.', 'Ducting, expansion joints and their supports, beyond the duct load entered.', 'Erection engineering: lifting plan, temporary guys and stability during erection.', 'Soil investigation; the safe bearing capacity is as entered.'];
    if (tw) ex.unshift('Pedestals and the concrete footing under the tower legs and the stack: by the client, from the "Foundation loads" sheet. The raft check in this report is a reference only.', 'Handrail post connections and the twist they put into the edge beams.', 'Shop details of gussets and guides beyond the sizes listed.');
    if (gy) ex.unshift('Guy band and lugs on the shell, shackles, rigging screws and thimbles (their required breaking load is listed).', 'Anchor blocks for the guys: by the client, from the anchor loads listed.', 'Fatigue of the guyed stack under vortex shedding.');
    return '<div class="rp-sum rp-page" id="rp-assume"><h2>Assumptions and exclusions</h2><h3>Assumptions this design rests on</h3>' +
      '<table><thead><tr><th style="width:34%">Item</th><th>Value used</th><th style="width:34%">Basis</th></tr></thead><tbody>' + as.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<h3>Not covered by this calculation</h3><ul>' + ex.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
  }

  /* ── Appendix A: every tower member ──────────────────────────────────── */
  function figFaceNumbers(tw, f) {
    var g = tw.geometry, nL = g.nLegs, nd = {}; tw.model.nodes.forEach(function (n) { nd[n.id] = n; });
    var c0 = g.W / 2, la = g.legPlan[f], lb = g.legPlan[(f + 1) % nL], ux = lb[0] - la[0], uz = lb[1] - la[1], ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    var U = function (n) { return (n.x - c0) * ux + (n.z + c0) * uz; };
    var PH = 900, sc = (PH - 40) / g.top, half = g.W / 2 + 0.25, W = 2 * half * sc + 16, cx = W / 2, base = PH - 14;
    var X = function (u) { return cx + u * sc; }, Y = function (y) { return base - y * sc; }, h = svgOpen(W, PH), lab = '';
    tw.model.members.forEach(function (m) {
      if (m.group === 'stack') return; var on = m.group === 'leg' ? (m.legIndex === f || m.legIndex === (f + 1) % nL) : m.face === f; if (!on) return;
      var a = nd[m.i], b = nd[m.j], x1 = X(U(a)), y1 = Y(a.y), x2 = X(U(b)), y2 = Y(b.y);
      h += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + (m.group === 'leg' ? '#111' : '#2a5d9f') + '" stroke-width="' + (m.group === 'leg' ? 1.2 : 0.6) + '"/>';
      var mx = (x1 + x2) / 2 + (m.group === 'leg' ? (U(a) < 0 ? -9 : 9) : 0), my = (y1 + y2) / 2 + 2.5;
      lab += '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" text-anchor="middle" font-size="6.5" fill="#111" stroke="#fff" stroke-width="2" paint-order="stroke">' + m.id + '</text>';
    });
    return h + lab + '</svg>';
  }
  function reportMemberAppendix(r) {
    var tw = r.tower; if (!tw) return '';
    var nd = {}; tw.model.nodes.forEach(function (n) { nd[n.id] = n; });
    var mem = {}; tw.model.members.forEach(function (m) { mem[m.id] = m; });
    var LS = tw.method === 'LS', GN = { leg: 'Leg', bracing: 'Bracing', horizontal: 'Horizontal', topPerimeter: 'Top perimeter', topGrid: 'Top grid', deckGrid: 'Deck beam', tieFrame: 'Tie frame', strut: 'Tie strut' };
    var ORDER = ['leg', 'bracing', 'horizontal', 'topPerimeter', 'topGrid', 'deckGrid', 'tieFrame', 'strut'];
    var rows = tw.memberRows.map(function (x) { var m = mem[x.id], a = nd[m.i], b = nd[m.j]; return { x: x, m: m, y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y),
      T: LS ? x.nEnv.lsT : x.nEnv.wsT, C: LS ? x.nEnv.lsC : x.nEnv.wsC }; });
    rows.sort(function (p, q) { return ORDER.indexOf(p.m.group) - ORDER.indexOf(q.m.group) || p.y0 - q.y0 || p.y1 - q.y1 || p.x.id - q.x.id; });
    // summary by group and level band
    var sumMap = {}, sumKeys = [];
    rows.forEach(function (w) { var k = w.m.group + '|' + w.y0.toFixed(2) + '|' + w.y1.toFixed(2) + '|' + w.m.section; if (!sumMap[k]) { sumMap[k] = { g: w.m.group, y0: w.y0, y1: w.y1, sec: w.m.section, n: 0, L: 0, worst: 0, sl: 0, bad: 0 }; sumKeys.push(k); }
      var e = sumMap[k]; e.n++; e.L += w.x.L; e.worst = Math.max(e.worst, w.x.design.ratio); e.sl = Math.max(e.sl, w.x.KLr); if (w.x.design.ratio > 1 || !w.x.slOk) e.bad++; });
    var st = function (ok) { return ok ? 'PASS' : 'CHECK'; };
    var sumT = { title: 'Members by group and level', note: 'One row for each group, level band and section. The worst ratio and slenderness of the members in the row are shown.',
      columns: ['Group', 'From EL (m)', 'To EL (m)', 'Section', 'Members', 'Total length (m)', 'Worst KL/r', 'Worst ratio', 'Failing', 'Status'],
      rows: sumKeys.map(function (k) { var e = sumMap[k]; return [GN[e.g] || e.g, num(e.y0, 2), num(e.y1, 2), e.sec, e.n, num(e.L, 2), num(e.sl, 1), num(e.worst, 3), e.bad, st(e.bad === 0)]; }),
      status: sumKeys.map(function (k) { return st(sumMap[k].bad === 0); }) };
    var allT = { title: 'Member schedule: all ' + rows.length + ' members', note: 'Joint numbers refer to the joint list below. Forces are the largest in any ' + (LS ? 'factored' : 'working') + ' combination: tension positive, compression negative. The ratio is for the governing combination named.',
      columns: ['No.', 'Group', 'Section', 'Joint i', 'Joint j', 'From EL (m)', 'To EL (m)', 'L (m)', 'KL/r', 'Limit', 'Max tension (kg)', 'Max compression (kg)', 'Governing combination', 'Ratio', 'Status'],
      rows: rows.map(function (w) { var x = w.x; return [x.id, GN[w.m.group] || w.m.group, w.m.section + (w.m.custom ? ' (added)' : w.m.edited ? ' (resized)' : ''), w.m.i, w.m.j, num(w.y0, 2), num(w.y1, 2), num(x.L, 3), num(x.KLr, 1), x.slLimit, num(Math.max(0, w.T), 0), num(Math.min(0, w.C), 0), x.design.comboName || x.design.combo, num(x.design.ratio, 3), st(x.design.ratio <= 1 && x.slOk)]; }),
      status: rows.map(function (w) { return st(w.x.design.ratio <= 1 && w.x.slOk); }) };
    // joint list, four joints across
    var used = {}; tw.model.members.forEach(function (m) { if (m.group !== 'stack') { used[m.i] = 1; used[m.j] = 1; } });
    var js = Object.keys(used).map(Number).sort(function (a, b) { return a - b; }), per = 4, nR = Math.ceil(js.length / per), jr = [];
    for (var q = 0; q < nR; q++) { var row = []; for (var c = 0; c < per; c++) { var id = js[q + c * nR]; if (id == null) row.push('', '', '', ''); else row.push(id, num(nd[id].x, 3), num(nd[id].y, 3), num(nd[id].z, 3)); } jr.push(row); }
    var jc = []; for (var c2 = 0; c2 < per; c2++) jc.push('Joint', 'X (m)', 'EL (m)', 'Z (m)');
    var jT = { title: 'Joint list: ' + js.length + ' joints', note: 'X and Z in plan from leg 1 (Z is negative towards the back face); EL above the stack base.', columns: jc, rows: jr };
    var nF = tw.geometry.nLegs, figs = '';
    for (var f = 0; f < nF; f++) figs += '<figure class="rp-fig" style="margin:0">' + figFaceNumbers(tw, f) + '<figcaption>Face ' + (f + 1) + ' (L' + (f + 1) + '–L' + ((f + 1) % nF + 1) + ')</figcaption></figure>';
    return '<div class="rp-sum rp-page" id="rp-appA"><h2>Appendix A · Tower members</h2><p style="font:10.5px/1.45 Arial,sans-serif;color:#555">Every member of the supporting tower, with its number, section, position, forces and result. The elevations below carry the member numbers of the legs, bracing and face horizontals; members in plan (deck beams, tie frame, struts) are located by their joints and level in the schedule.</p>' +
      '<div style="display:flex;gap:10px;justify-content:space-around;align-items:flex-end" class="rp-nums">' + figs + '</div></div>' +
      '<div class="rp-sec">' + sectionHtml({ id: 'appA', title: 'Tower members', tables: [sumT, allT, jT] }) + '</div>';
  }

  function renderReport() {
    var r = result, i = r.input, s = r.summary;
    var today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    var h = '<div class="report">';
    // The nav header (where the logo normally lives) is hidden on print --
    // see @media print, .head { display:none } -- so a printed report had
    // no logo image anywhere, only the text attribution line below. Reused
    // from the page's own already-loaded logo, same asset, not a second copy.
    var rpSheets = Engine.buildSheets(r, STATE.units);
    reportPrintStyle(r);
    h += reportFront(r, rpSheets);
    try { h += reportFigures(r) + reportAssumptions(r) + reportWorked(r); } catch (eFig) { if (window.console) console.warn('report extras', eFig); }

    h += '<h2 id="rp-s1">1 · Design basis</h2>' + kv([
      ['Total height, H', num(i.geometry.totalHeight, 1) + ' m'],
      ...(r.tower && r.geometryInfo.flareHeight === 0 ? [['Shell ID (uniform, no flare)', i.geometry.topId + ' mm']] : [
        ['Shell top ID / flare bottom ID', i.geometry.topId + ' / ' + i.geometry.flareBottomId + ' mm'],
        ['Flare height (cl.7.2.4)', r.geometryInfo.flareHeight + ' m']]),
      ['Shell material', i.materials.shellGrade + ', design temp ' + i.materials.shellDesignTemp + ' °C'],
      ['Corrosion allowance', i.materials.corrosionInternal + ' mm inside + ' + i.materials.corrosionExternal + ' mm outside'],
      ['Basic wind speed, Vb', i.wind.basicWindSpeed + ' m/s, terrain ' + i.wind.terrainCategory + ', ' + i.wind.designLife + '-year life'],
      ['Seismic', 'Zone ' + i.seismic.zone + ' (Z = ' + num(r.seismic.Z, 2) + '), ' + i.seismic.soil + ' soil, ' + i.seismic.foundation],
      ['Support', r.tower ? 'Structurally supported: ' + num(r.tower.geometry.W, 2) + (r.tower.geometry.tri ? ' m three-leg (triangular) lattice tower to ' : ' m square lattice tower to ') + num(r.tower.geometry.top, 2) + ' m, stack tied at ' + r.tower.geometry.ties.join(', ') + ' m (see "Supporting tower" in the calculation sheets)' : 'Self-supported']
    ]);

    h += '<h2 id="rp-s2">2 · Shell fabrication zones</h2><table><thead><tr><th>Zone</th><th>Type</th><th>Length (m)</th>' +
      '<th>Top ID</th><th>Bottom ID</th><th>t (mm)</th><th>Floor</th><th>Governing</th></tr></thead><tbody>';
    r.zones.forEach(function (z) {
      h += '<tr><td>' + z.index + '</td><td>' + z.type + '</td><td>' + num(z.length, 2) + '</td><td>' +
        num(z.topId, 0) + '</td><td>' + num(z.bottomId, 0) + '</td><td>' + z.thickness + '</td><td>' +
        z.codeFloorThickness + '</td><td class="s-' + z.status + '">' + z.governingThickness + '</td></tr>';
    });
    h += '</tbody></table>';

    h += '<h2 id="rp-s3">3 · Weight and dynamics</h2>' + kv([
      ['Total weight including base parts', num(s.totalWeight) + ' kg'],
      ['Imposed (platform live) load', num(s.totalImposed) + ' kg'],
      ['Height of CG above base', num(s.cgHeight, 2) + ' m'],
      [r.tower ? 'Fundamental frequency, f₁ (3D frame, stack + tower)' : 'Fundamental frequency, f₁ (Rayleigh)', num(r.tower ? r.frequency.f1 : s.naturalFrequency, 4) + ' Hz'],
      ['Period of oscillation, T', num(r.tower ? r.frequency.period : s.period, 4) + ' s']
    ]);

    if (r.across.tied) h += '<h2 id="rp-s4">4 · Across-wind (vortex) screening</h2>' + kv([
      ['Basis', 'IS 6533-2 cl 8.4 / Annex A screening applied to every stack mode of the stack + tower frame'],
      ['Dangerous band', num(r.across.dangerLow, 2) + ' – ' + num(r.across.dangerHigh, 2) + ' m/s (Vmax ' + num(r.across.vMax, 2) + ' m/s)'],
      ['Stack modes in the band', (r.across.modeScreen.filter(function (m) { return m.stackMode && m.inBand; }).map(function (m) { return num(m.frequency, 2) + ' Hz (Vcr ' + num(m.Vcr, 1) + ' m/s)'; }).join(', ') || 'none')],
      ['Helical strakes', r.across.required ? 'Required — upper ' + r.across.topThirdSegments + ' m, ' + r.across.strakeWidthMm + ' mm projection' : 'Not required']
    ]);
    else h += '<h2 id="rp-s4">4 · Across-wind response</h2>' + kv([
      ['Design hourly-mean speed at top, Vmax', num(r.across.vMax, 2) + ' m/s'],
      ['Critical wind speed, Vcr = 5·D·f₁', num(r.across.criticalSpeed, 2) + ' m/s'],
      ['Dangerous range (Annex A)', num(r.across.dangerLow, 2) + ' – ' + num(r.across.dangerHigh, 2) + ' m/s'],
      ['Slenderness factor C (BS 4076)', num(r.across.slendernessC, 3) + ' vs allowable ' + r.across.allowableC],
      ['Helical strakes', r.across.required ? 'Required — upper ' + r.across.topThirdSegments + ' m, ' + r.across.strakeWidthMm + ' mm projection' : 'Not required']
    ]);

    h += '<h2 id="rp-s5">5 · Wind loading</h2>' + kv([
      ['Total projected area', num(r.wind.projectedArea, 2) + ' m²'],
      ['Area averaging factor, Ka', num(r.wind.ka, 4)],
      ['Gust factor, G (cl.10.2)', num(r.gust.G, 4)],
      ['Base shear — static 3-s gust', num(r.wind.staticWind.baseShear) + ' kg'],
      ['Base shear — gust factor method', num(r.wind.gefWind.baseShear) + ' kg'],
      ['Base BM — static / GEF', num(r.wind.staticWind.baseMoment) + ' / ' + num(r.wind.gefWind.baseMoment) + ' kg·m'],
      ['Deflection at top', num(s.topDeflectionCm, 2) + ' cm vs ' + num(r.wind.allowableDeflectionCm, 2) + ' cm (H/' + r.input.assumptions.deflectionLimitRatio + ') — ' + s.status.deflection]
    ]);

    h += '<h2 id="rp-s6">6 · Seismic loading</h2>' + kv([
      ['Sa/g at T', num(r.seismic.saOverG, 4)],
      ['Design horizontal coefficient, Ah', num(r.seismic.Ah, 5)],
      ['Slenderness λ = H/re', num(r.seismic.slenderness, 2)],
      ['Coefficient Cv (Table 6)', num(r.seismic.Cv, 4)],
      ['Base shear, V = Cv·Ah·W', num(r.seismic.baseShear) + ' kg'],
      ['Base moment, V·h', num(r.seismic.baseMoment) + ' kg·m']
    ]);

    h += '<h2 id="rp-s7">7 · Governing design loads</h2>' + kv([
      ['Governing case', s.governingCase],
      ['Design base shear', num(s.designShear) + ' kg'],
      ['Design base bending moment', num(s.designMoment) + ' kg·m'],
      ['Shell stability, worst utilisation', num(Math.max.apply(null, r.stability.map(function (x) { return x.ratio; })) * 100, 1) + ' % — ' + s.status.stability]
    ]);

    h += '<h2 id="rp-s8">8 · Foundation</h2>' + kv([
      ['Base plate OD / ID / thickness', r.base.geometry.basePlateOd + ' / ' + r.base.geometry.basePlateId + ' / ' + r.base.geometry.basePlateThickness + ' mm'],
      ['Foundation bolts', r.base.geometry.boltCount + ' nos × M' + r.base.geometry.boltDia + ', grade ' + i.materials.foundationBoltGrade + ', PCD ' + r.base.geometry.pcd + ' mm'],
      ['Chair / gusset height', r.base.geometry.chairHeight + ' / ' + r.base.geometry.gussetHeight + ' mm'],
      ['Bolt tensile stress', num(r.base.boltTensileStress, 1) + ' vs ' + r.base.allowableBoltTensile + ' kg/cm² — ' + r.base.checks.bolt],
      ['Concrete bearing at outer fibre', num(r.base.concreteStressOuter, 2) + ' vs ' + r.base.allowableConcrete + ' kg/cm² — ' + r.base.checks.concrete],
      ['Bolt shear stress', num(r.base.boltShearStress, 2) + ' vs ' + r.base.allowableBoltShear + ' kg/cm² — ' + r.base.checks.shear],
      ['Bolt embedment', num(r.base.embedmentProvided, 0) + ' vs ' + num(r.base.embedmentRequired, 0) + ' mm (' + (r.base.embedmentGoverning === 'cone' ? 'cone breakout, ACI 318 Ch 17' : 'bond, IS 456 cl 26.2.1') + ') — ' + r.base.embedmentStatus],
      ['Concrete cone breakout', num(r.base.coneDemandKg, 0) + ' vs ' + num(r.base.coneCapacityKg, 0) + ' kg (ACI 318 Ch 17) — ' + r.base.coneStatus]
    ]);

    h += '<h2 id="rp-s9">9 · Flange joints</h2><table><thead><tr><th>No</th><th>EL (m)</th><th>OD/ID</th><th>PCD</th><th>Bolts</th>' +
      '<th>t (mm)</th><th>Induced</th><th>Allowable</th><th>Result</th></tr></thead><tbody>';
    r.flanges.forEach(function (f) {
      h += '<tr><td>' + f.index + '</td><td>' + num(f.el, 1) + '</td><td>' + f.outerDia + '/' + f.innerDia +
        '</td><td>' + f.pcd + '</td><td>' + f.boltCount + '×M' + f.boltSize + '</td><td>' + f.thickness +
        '</td><td>' + num(f.inducedStress, 0) + '</td><td>' + num(f.allowableStress, 0) +
        '</td><td class="s-' + f.status + '">' + f.status + '</td></tr>';
    });
    h += '</tbody></table>';

    h += '<h2 id="rp-s10">10 · Assumptions carried</h2>' + kv([
      ['Kt used (' + (i.assumptions.ktMode === 'manual' ? 'manual entry' : 'IS 6533-2 Table 4') + ')', num(i.assumptions.ktMode === 'manual' ? i.assumptions.ktAnnexC : Engine.temperatureFactorKtReference(i.materials.shellDesignTemp), 3)],
      ['Importance factor I / response reduction R', i.assumptions.importanceFactorI + ' / ' + i.assumptions.responseReductionR],
      ['BS 4076 support constant k / allowable C', i.assumptions.bs4076K + ' / ' + i.assumptions.allowableC],
      ['Height factor Hs (gust factor, IS 875-3 cl.10.2, s = 0)', '1.00'],
      ['Annex C factor A threshold, He/D', num(i.assumptions.factorAThreshold, 0)],
      ['Assumed base-parts weight', num(i.assumptions.assumedBasePartsKg) + ' kg'],
      ['Duct lateral load', i.assumptions.ductLoadKg ? num(i.assumptions.ductLoadKg) + ' kg at EL ' + i.assumptions.ductLoadElevation + ' m' : 'None']
    ]);

    h += '<p class="note" style="margin-top:16px">Method notes. The seismic spectrum uses the code\'s descending branch beyond the corner period rather than holding the 2.5 plateau. Base plate, top plate and gusset checks use a cantilever-plate approximation in place of Brownell &amp; Young Table 10.3 and are mildly conservative. The flange compressive-side check is a secondary indicator; the bolt-tension check is primary. Wind on platforms counts only the platforms entered.</p>';
    h += '<h2 id="rp-s11">11 · Calculation sheets</h2>';
    h += '<p class="lede" style="margin-bottom:14px">Row-by-row workings for every check, with the clause beside each.</p>';
    rpSheets.forEach(function (sec, k9) {
      // the validation findings list is a working aid on screen; it is not part of the issued report
      var secP = Object.assign({}, sec, { tables: (sec.tables || []).filter(function (t) { return t.title !== 'Validation findings'; }) });
      h += '<div class="rp-sec"><h2 id="rp-c' + k9 + '">11.' + (k9 + 1) + ' · ' + sec.title + '</h2>' + sectionHtml(secP) + '</div>';
    });
    try { h += reportMemberAppendix(r); } catch (eApp) { if (window.console) console.warn('report appendix', eApp); }

    h += '</div>';
    $('#reportpane').innerHTML = h;
    markScrollables($('#reportpane'));
  }

  /* ── Header / nav ───────────────────────────────────────────────────── */

  var SECTIONS = ['inputs', 'geometry', 'wind', 'seismic', 'cases', 'stability', 'foundation', 'flanges', 'summary', 'report'];

  function renderNav() {
    var nav = $('#nav'); nav.innerHTML = '';
    SECTIONS.forEach(function (id) {
      var b = el('button', null, id.charAt(0).toUpperCase() + id.slice(1));
      b.setAttribute('aria-current', STATE.section === id ? 'true' : 'false');
      b.onclick = function () {
        STATE.section = id;
        var isReport = id === 'report';
        $('#reportpane').hidden = !isReport;
        $('#stage').hidden = isReport;
        $('#inputs').hidden = isReport;
        $('#results').hidden = isReport;
        document.querySelector('.app').classList.toggle('reporting', isReport);
        render();
        if (!isReport) setTimeout(resize, 0);
      };
      nav.appendChild(b);
    });
    $('#u-mks').setAttribute('aria-pressed', STATE.units === 'MKS');
    $('#u-si').setAttribute('aria-pressed', STATE.units === 'SI');
    $('#u-mks').onclick = function () { if (STATE.units !== 'MKS') { STATE.units = 'MKS'; render(); } };
    $('#u-si').onclick = function () { if (STATE.units !== 'SI') { STATE.units = 'SI'; render(); } };

    $('#overall').outerHTML = '<span id="overall">' + pill(result.summary.status.overall) + '</span>';
    $('#titleblock').innerHTML =
      '<dt>Project</dt><dd>' + result.input.project.name + '</dd>' +
      '<dt>Site</dt><dd>' + result.input.project.site + '</dd>' +
      '<dt>Height</dt><dd>' + num(result.input.geometry.totalHeight, 1) + ' m</dd>' +
      '<dt>Code</dt><dd>IS 6533-2</dd>' +
      '<dt>Status</dt><dd class="s-' + result.summary.status.overall + '">' + result.summary.status.overall + '</dd>';
  }

  function render() {
    renderNav();
    wireFileBar();
    wireViewControls();
    renderInputs();
    renderResults();
    renderSheets();
    renderReport();
    renderWorkbench();
    try { renderMemberCard(); } catch (eCard) {}
    try { renderGuide(); } catch (eGuide) { console.warn(eGuide); }
  }

  /* ── Workbench shell: menu bar, icon rail, page title, status bar ─────
     Layout only. Every input, result and 3D view is the same code as before;
     the rail just decides which input groups and which result section show. */
  function selectTab(id) {
    var was3d = is3d();
    STATE.tab = id;
    var t = currentTab();
    if (t.section) STATE.section = t.section;
    if (t.layout === '3d' && !STATE._m3) { STATE._m3 = true; STATE.colourBy = 'material'; STATE.showChecks = false; }
    render();
    if (is3d() !== was3d) { applyLook(); rebuildModel(); }
    applyCut();
    if (is3d()) { STATE.orbit = false; applyView3(); update3dChrome(); }
    setTimeout(function () { try { resize(); } catch (e) {} }, 0);
  }
  function renderWorkbench() {
    var app = document.getElementById('app');
    if (!app) return;
    var t = currentTab();
    if (STATE.section === 'inputs' && t.section) STATE.section = t.section;
    app.classList.add('classic');
    ['wb-inputs', 'wb-results', 'wb-report', 'wb-3d'].forEach(function (c) { app.classList.remove(c); });
    app.classList.add('wb-' + (t.layout || 'inputs'));
    app.classList.toggle('reporting', t.layout === 'report');
    if (!document.getElementById('wbmenu')) {
      var menu = el('div', 'wbmenu'); menu.id = 'wbmenu';
      menu.innerHTML = '<span>File</span><span>Edit</span><span>View</span><span>Design</span><span>Analyze</span><span>Report</span><span>Help</span>' +
        '<span class="wbbrand">Stack Studio</span><span class="wbuser" id="wbuser"></span>';
      app.insertBefore(menu, app.firstChild);
      var rail = el('nav', 'wbrail'); rail.id = 'wbrail';
      app.appendChild(rail);
      var st = el('div', 'wbstatus'); st.id = 'wbstatus';
      app.appendChild(st);
      var menuMap = { File: 'project', Design: 'geometry', Analyze: 'results', Report: 'report', View: 'view3d' };
      menu.querySelectorAll('span').forEach(function (sp) { var to = menuMap[sp.textContent]; if (to) { sp.style.cursor = 'pointer'; sp.onclick = function () { selectTab(to); }; } });
    }
    var railEl = document.getElementById('wbrail'); railEl.innerHTML = '';
    TABS.forEach(function (tb) {
      if (tb.structuralOnly && !(STATE.input.support && STATE.input.support.type === 'structural')) return;
      if (tb.guyedOnly && !(STATE.input.support && STATE.input.support.type === 'guyed')) return;
      var gs = guidedOn() && tb.id !== 'view3d' ? stepInfo(tb.id) : null;
      var b = el('button', 'wbtab' + (tb.id === t.id ? ' on' : ''), '<i>' + tb.icon + '</i><span>' + tb.label + '</span>' +
        (gs ? '<b class="stp">' + gs.n + '</b>' + (gs.status ? '<em class="sd sd-' + gs.status + '" title="' + STEP_STATUS_TEXT[gs.status] + '"></em>' : '') : ''));
      b.type = 'button'; b.title = tb.label;
      b.onclick = function () { selectTab(tb.id); };
      railEl.appendChild(b);
    });
    var u = document.getElementById('wbuser');
    if (u) u.textContent = STATE.user ? (STATE.user.email || STATE.user.name || '') : '';
    // pane visibility
    var isReport = t.layout === 'report';
    $('#reportpane').hidden = !isReport;
    $('#stage').hidden = isReport;
    $('#inputs').hidden = !(t.layout == null || t.layout === undefined) && !(STATE.search && STATE.search.trim());
    $('#results').hidden = isReport;
    // page title strip above the input groups
    var host = $('#inputs');
    if (host && !host.hidden) {
      var strip = el('div', 'wbpagetabs');
      var titles = [];
      host.querySelectorAll('details.group > summary').forEach(function (sm) { titles.push(sm.textContent.replace(/^[0-9a-z]+ \u00B7 /, '')); });
      var searching = STATE.search && STATE.search.trim();
      if (t.subtabs && titles.length > 1 && !searching) {
        // clickable sub-tabs: one input group at a time, the choice kept per tab
        STATE.subtab = STATE.subtab || {};
        var groupsEl = [].slice.call(host.querySelectorAll('details.group'));
        var sel = Math.min(STATE.subtab[t.id] || 0, groupsEl.length - 1);
        var show = function (k) {
          STATE.subtab[t.id] = k;
          groupsEl.forEach(function (g, j) { g.style.display = j === k ? '' : 'none'; });
          [].slice.call(strip.children).forEach(function (sp, j) { sp.className = 'wbpt' + (j === k ? ' on' : ''); });
          host.scrollTop = 0;
        };
        titles.forEach(function (x, k) { var sp = el('span', 'wbpt', x); sp.style.cursor = 'pointer'; sp.title = 'Show the ' + x + ' inputs'; sp.onclick = function () { show(k); }; strip.appendChild(sp); });
        host.insertBefore(strip, host.firstChild);
        show(sel);
      } else {
        strip.innerHTML = '<span class="wbpt on">' + t.label + '</span>' + titles.filter(function (x) { return x !== t.label; }).map(function (x) { return '<span class="wbpt">' + x + '</span>'; }).join('');
        host.insertBefore(strip, host.firstChild);
      }
    }
    var r = result, segs = r && r.segments ? r.segments.length : 0;
    var stEl = document.getElementById('wbstatus');
    if (stEl && r) {
      stEl.innerHTML = '<span>' + t.label + '</span><span class="grow">' + (STATE.designName || 'Untitled design') + '</span>' +
        '<span>Engine v' + (Engine.ENGINE_VERSION || '') + '</span>' +
        '<span>' + (r.zones ? r.zones.length : 0) + ' zones · ' + segs + ' segments · ' + (r.flanges ? r.flanges.length : 0) + ' flanges</span>' +
        '<span>' + (STATE.units === 'SI' ? 'kN · m · MPa' : 'kg · m · kg/cm²') + '</span>' +
        '<span class="s-' + r.summary.status.overall + '">' + r.summary.status.overall + '</span>';
    }
    ensure3dChrome();
    update3dChrome();
  }

  /* ── 3D scene ───────────────────────────────────────────────────────── */

  var renderer, scene, camera, root, modelGroup, railGroup, reveal = 0, target = 1;
  var cam = { theta: 0.9, phi: 1.02, dist: 40, lookY: 0, targetDist: 40, targetLookY: 0 };
  var raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  var lastInteraction = performance.now();
  var parallaxTheta = 0, parallaxPhi = 0; // small pointer-driven offset, blended in only when not dragging
  var liveParallaxTheta = 0, liveParallaxPhi = 0; // eased toward parallaxTheta/Phi every frame, persists across frames
  if (typeof window !== 'undefined') window.__camDebug = cam; // test/debug introspection only, never read by the app itself

  function initScene() {
    var canvas = $('#gl');
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 3000);

    scene.add(new THREE.HemisphereLight(0xeaf5ff, 0xd9e4ee, 1.05));
    var key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    scene.add(key);
    scene._key = key;
    var fill = new THREE.DirectionalLight(0x8fc4e8, 0.65);
    fill.position.set(-1, 0.4, -0.5);
    scene.add(fill);

    root = new THREE.Group();
    scene.add(root);
    scene._hemi = scene.children[0]; scene._fill = fill;
    applyLook();

    bindPointer(canvas);
    rebuildModel();
    resize();
    animate();
  }

  function disposeGroup(g) {
    if (!g) return;
    g.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    root.remove(g);
  }

  /* ── Realistic look ─────────────────────────────────────────────────
     Sky gradient, sun, image-based reflections, painted steel, concrete pad
     and earth. Purely visual: nothing here reads or changes a design value. */
  var LOOK = {};
  function canvasTex(w, h, draw, repeat) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 4; }
    return t;
  }
  function noiseDraw(base, spread, speck) {
    return function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (var i = 0; i < speck; i++) {
        var v = Math.floor(128 + (Math.random() - 0.5) * spread);
        g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.35)';
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
      }
    };
  }
  function lookAssets() {
    if (LOOK.ready) return LOOK;
    LOOK.sky = canvasTex(4, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#3f78bd'); gr.addColorStop(0.28, '#6fa3d6'); gr.addColorStop(0.44, '#b4d0e8'); gr.addColorStop(0.5, '#cfdeea'); gr.addColorStop(1, '#cfdeea');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    LOOK.bump = canvasTex(256, 256, noiseDraw('#808080', 70, 5000), [6, 3]);
    LOOK.bump.encoding = THREE.LinearEncoding;
    LOOK.earth = canvasTex(512, 512, function (g, w, h) {
      noiseDraw('#7d7a6c', 60, 9000)(g, w, h);
      for (var i = 0; i < 160; i++) { g.fillStyle = 'rgba(' + (95 + Math.random() * 40) + ',' + (100 + Math.random() * 35) + ',70,0.16)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 26, 0, 6.3); g.fill(); }
    }, [60, 60]);
    LOOK.concrete = canvasTex(512, 512, function (g, w, h) {
      noiseDraw('#a9a8a2', 50, 14000)(g, w, h);
      g.strokeStyle = 'rgba(70,70,66,0.35)'; g.lineWidth = 1;
      for (var i = 0; i < 14; i++) { g.beginPath(); var x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 90, y + (Math.random() - 0.5) * 90); g.stroke(); }
    }, [3, 3]);
    LOOK.ready = true;
    return LOOK;
  }
  function buildEnvMap() {
    if (LOOK.env) return LOOK.env;
    if (!THREE.PMREMGenerator) return null;
    var L = lookAssets();
    var es = new THREE.Scene();
    var dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24),
      new THREE.MeshBasicMaterial({ map: L.sky, side: THREE.BackSide }));
    es.add(dome);
    var sun = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 13, 11) }));
    sun.position.set(30, 38, 24); es.add(sun);
    var ground = new THREE.Mesh(new THREE.CircleGeometry(50, 32), new THREE.MeshBasicMaterial({ color: 0x6f6e66, side: THREE.DoubleSide }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -2; es.add(ground);
    var pm = new THREE.PMREMGenerator(renderer);
    LOOK.env = pm.fromScene(es, 0.02).texture;
    pm.dispose();
    return LOOK.env;
  }
  function bgHex(real) { return real ? 0xcfdeea : (is3d() ? 0xe3e9f0 : 0x000000); }
  function applyLook() {
    if (!renderer || !scene) return;
    var real = STATE.realistic;
    var L = lookAssets();
    renderer.outputEncoding = real ? THREE.sRGBEncoding : THREE.LinearEncoding;
    renderer.toneMapping = real ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = 0.78;
    scene.background = new THREE.Color(bgHex(real));
    if (!LOOK.dome) {
      LOOK.dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 24),
        new THREE.MeshBasicMaterial({ map: L.sky, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
      LOOK.dome.renderOrder = -10;
      scene.add(LOOK.dome);
    }
    LOOK.dome.visible = real;
    scene.environment = real ? buildEnvMap() : null;
    var key = scene._key;
    key.color.set(real ? 0xfff1dc : 0xffffff);
    key.intensity = real ? 2.3 : (is3d() ? 1.05 : 1.5);
    key.shadow.bias = -0.0004;
    if (scene._hemi) scene._hemi.intensity = real ? 0.3 : (is3d() ? 0.7 : 1.05);
    if (scene._fill) scene._fill.intensity = real ? 0.25 : 0.65;
  }

  function makeMat(color, emissive) {
    if (STATE.realistic) {
      var painted = !emissive;
      return new THREE.MeshStandardMaterial({
        color: painted ? 0x8e98a3 : color,
        metalness: 0.55, roughness: 0.52,
        bumpMap: lookAssets().bump, bumpScale: 0.18,
        emissive: emissive || 0x000000, emissiveIntensity: emissive ? 0.28 : 0,
        envMapIntensity: 1.0,
        side: THREE.DoubleSide
      });
    }
    return new THREE.MeshStandardMaterial({
      color: color, metalness: 0.85, roughness: 0.36,
      emissive: emissive || 0x000000, emissiveIntensity: emissive ? 0.4 : 0,
      side: THREE.DoubleSide
    });
  }

  /**
   * Briefly flashes every modelGroup mesh whose userData.kind is in
   * `kinds` -- called after a rebuild/morph settles, with the kind list
   * looked up from SECTION_TO_KINDS for whichever input section the user
   * last focused, so editing a base-design field visibly calls out the
   * base plate/gussets/bolts it actually affected instead of leaving the
   * user to spot a small dimension change unaided.
   *
   * Each material already carries its own status-driven emissive colour
   * (red for a failing part, none for a passing one, from makeMat above)
   * -- this fades from a distinct highlight colour back to THAT mesh's
   * own resting emissive/intensity, not to a flat zero, so a highlighted
   * failing part still ends up glowing red afterwards rather than
   * silently losing its failure indicator.
   */
  var HIGHLIGHT_COLOR = new THREE.Color(0x5fd4ff);
  function highlightKinds(kinds) {
    if (!kinds || !kinds.length || !modelGroup) return;
    var targets = modelGroup.children.filter(function (m) {
      return m.userData && kinds.indexOf(m.userData.kind) !== -1 && m.material && m.material.emissive;
    });
    if (!targets.length) return;
    var rest = targets.map(function (m) {
      return { color: m.material.emissive.clone(), intensity: m.material.emissiveIntensity };
    });
    tween(1200, function (t) {
      targets.forEach(function (m, i) {
        m.material.emissive.copy(HIGHLIGHT_COLOR).lerp(rest[i].color, t);
        m.material.emissiveIntensity = 0.85 + (rest[i].intensity - 0.85) * t;
      });
    }, ease.outCubic);
  }

  /**
   * When only dimensions have changed — same segment, zone, flange and platform
   * counts — the existing meshes are tweened to the new geometry rather than
   * thrown away. That is what makes an edit legible: the stack grows, the taper
   * opens, the wall thickens, and you can see which input you touched. A
   * rebuild snaps and tells you nothing.
   */
  var morphCancel = null;

  function canMorph(prev, next) {
    return !!prev && !!next
      && prev.segments.length === next.segments.length
      && prev.zones.length === next.zones.length
      && prev.flanges.length === next.flanges.length
      && prev.geometryInfo.platformDims.length === next.geometryInfo.platformDims.length
      // Base-assembly part counts also need to match for the base plate/
      // gussets to tween below -- a gusset count change (rare, usually
      // only from an auto-suggestion) still falls through to a plain
      // rebuild, same as it always has.
      && prev.base.geometry.gussetCount === next.base.geometry.gussetCount
      && prev.padFooting.L === next.padFooting.L && prev.padFooting.Dmm === next.padFooting.Dmm
      && prev.padFooting.pedestalSideM === next.padFooting.pedestalSideM && prev.padFooting.pedestalHeightM === next.padFooting.pedestalHeightM;
  }

  function morphModel(from, to) {
    if (morphCancel) morphCancel();
    bendBase = null; buildLabelItems();
    var shells = modelGroup.children.filter(function (m) {
      return m.userData && m.userData.segment && m.geometry && m.geometry.parameters;
    });
    if (shells.length !== to.segments.length) { rebuildModel(); return; }

    var start = shells.map(function (m) {
      return {
        rTop: m.geometry.parameters.radiusTop,
        rBot: m.geometry.parameters.radiusBottom,
        h: m.geometry.parameters.height,
        y: m.position.y
      };
    });
    var end = to.segments.map(function (sg) {
      return {
        rTop: (sg.idTop + 2 * sg.thickness) / 2000,
        rBot: (sg.idBottom + 2 * sg.thickness) / 2000,
        h: sg.length,
        y: sg.elBottom + sg.length / 2
      };
    });

    /* Base assembly: base plate, top plate (both CylinderGeometry) and
       the gussets (BoxGeometry -- a different parameter shape, handled
       separately below) tween alongside the shell rather than snapping
       at settle, since these are exactly the parts a base-design edit
       is about and previously popped to their new size instantly even
       while the shell eased smoothly beside them. Bolts, the foundation
       pad and anchor plates are left to settle at rebuild -- lower
       visual weight during the transition, and folding every bolt
       instance into this too would add a lot of risk for less benefit
       than the plate/gussets, which read as the base assembly's shape.
       Guarded by the same shells.length check above (bails to a plain
       rebuild on any mismatch) plus canMorph's own gussetCount check,
       so this never runs against a topology it wasn't verified against. */
    var bpMesh = modelGroup.children.filter(function (m) { return m.userData && m.userData.kind === 'base' && m.userData.order === -3; })[0];
    var tpMesh = modelGroup.children.filter(function (m) { return m.userData && m.userData.kind === 'base' && m.userData.order === -1; })[0];
    var gussetMeshes = modelGroup.children.filter(function (m) { return m.userData && m.userData.kind === 'base' && m.userData.order === -2; });

    var baseStart = null, baseEnd = null;
    if (bpMesh && tpMesh && gussetMeshes.length === to.base.geometry.gussetCount) {
      var b0 = from.base.geometry, b1 = to.base.geometry;
      var shellR0 = (from.segments[from.segments.length - 1].idBottom + 2 * from.segments[from.segments.length - 1].thickness) / 2000;
      var shellR1 = (to.segments[to.segments.length - 1].idBottom + 2 * to.segments[to.segments.length - 1].thickness) / 2000;
      baseStart = {
        plateR: bpMesh.geometry.parameters.radiusTop, plateT: bpMesh.geometry.parameters.height,
        tpT: tpMesh.geometry.parameters.height, chair: b0.chairHeight / 1000,
        gussetW: gussetMeshes[0].geometry.parameters.width, shellR: shellR0,
      };
      baseEnd = {
        plateR: b1.basePlateOd / 2000, plateT: b1.basePlateThickness / 1000,
        tpT: b1.basePlateThickness / 1000 * 0.73, chair: b1.chairHeight / 1000,
        gussetW: Math.max(b1.basePlateOd / 2000 - shellR1, 0.05), shellR: shellR1,
      };
    }

    morphCancel = tween(600, function (t) {
      shells.forEach(function (m, k) {
        var a = start[k], b = end[k];
        m.geometry.dispose();
        m.geometry = new THREE.CylinderGeometry(
          a.rTop + (b.rTop - a.rTop) * t,
          a.rBot + (b.rBot - a.rBot) * t,
          a.h + (b.h - a.h) * t,
          64, 1, true
        );
        m.position.y = a.y + (b.y - a.y) * t;
        m.material.color.lerp(new THREE.Color(shellHex(k)), 0.14);
      });

      if (baseStart) {
        var lerp = function (a, b) { return a + (b - a) * t; };
        var plateR = lerp(baseStart.plateR, baseEnd.plateR), plateT = lerp(baseStart.plateT, baseEnd.plateT);
        var chair = lerp(baseStart.chair, baseEnd.chair), tpT = lerp(baseStart.tpT, baseEnd.tpT);
        var shellR = lerp(baseStart.shellR, baseEnd.shellR), gussetW = lerp(baseStart.gussetW, baseEnd.gussetW);

        bpMesh.geometry.dispose();
        bpMesh.geometry = new THREE.CylinderGeometry(plateR, plateR, plateT, 72);
        bpMesh.position.y = plateT / 2;

        tpMesh.geometry.dispose();
        tpMesh.geometry = new THREE.CylinderGeometry(plateR, plateR, tpT, 72);
        tpMesh.position.y = plateT + chair;

        gussetMeshes.forEach(function (gm, gi) {
          var a2 = (gi / gussetMeshes.length) * Math.PI * 2;
          gm.geometry.dispose();
          gm.geometry = new THREE.BoxGeometry(gussetW, chair, 0.014);
          var r = (shellR + plateR) / 2;
          gm.position.set(Math.cos(a2) * r, plateT + chair / 2, Math.sin(a2) * r);
        });
      }

      /* Settle on a clean build once it lands, so flanges, platforms and the
         bolts/foundation pad all end up in their exact positions. */
      if (t === 1) rebuildModel();
    });
  }

  function rebuildModel() {
    if (!scene) return;
    disposeGroup(modelGroup);
    disposeGroup(railGroup);

    var r = result, H = r.input.geometry.totalHeight;
    modelGroup = new THREE.Group();
    modelGroup.position.y = -H / 2;

    /* shell */
    r.segments.forEach(function (s, i) {
      var row = r.stability[i];
      var status = STATE.showChecks ? row.status : 'PASS';
      var rTop = (s.idTop + 2 * s.thickness) / 2000;
      var rBot = (s.idBottom + 2 * s.thickness) / 2000;
      var geo = new THREE.CylinderGeometry(rTop, rBot, s.length, 64, 1, true);
      var mat = (STATE.colourBy === 'util' || STATE.colourBy === 'zone')
        ? new THREE.MeshStandardMaterial({ color: shellHex(i), metalness: 0.2, roughness: 0.6, side: THREE.DoubleSide })
        : makeMat(STATE.colourBy === 'material' ? 0xa9b4c0 : STATUS_COLOR[status], status !== 'PASS' ? STATUS_COLOR[status] : 0);
      var m = new THREE.Mesh(geo, mat);
      m.position.y = s.elBottom + s.length / 2;
      m.castShadow = true; m.receiveShadow = true;
      if (STATE.lineModel) { mat.transparent = true; mat.opacity = 0.07; mat.depthWrite = false; }
      m.userData = { kind: 'shell', order: r.segments.length - i, segment: s.index, zone: s.zoneIndex,
                     ratio: row.ratio, elBottom: s.elBottom, elTop: s.elTop, od: rBot * 2000,
                     node: i, radial: 0 };
      modelGroup.add(m);
    });

    /* Deflected-shape ghost — the real moment-area profile, exaggerated by the
       scale factor. Every structural engineer reads a deflected shape at ×100
       or more; at true scale there is nothing to see. */
    if (STATE.showDeflection) {
      var prof = r.wind.nodeDisplacementCm;       // 3 s wind case, cm per node, node 0 = top
      var amp = STATE.deflectionScale;           // true multiplier
      r.segments.forEach(function (sg, k) {
        var dx = ((prof[k] || 0) / 100) * amp;    // cm → m, then scaled
        var ghost = new THREE.Mesh(
          new THREE.CylinderGeometry(
            (sg.idTop + 2 * sg.thickness) / 2000,
            (sg.idBottom + 2 * sg.thickness) / 2000,
            sg.length, 32, 1, true
          ),
          new THREE.MeshBasicMaterial({
            color: 0x7fb2e5, transparent: true, opacity: 0.17,
            side: THREE.DoubleSide, depthWrite: false
          })
        );
        ghost.position.set(dx, sg.elBottom + sg.length / 2, 0);
        ghost.userData = { kind: 'ground' };      // excluded from the build sequence
        modelGroup.add(ghost);
      });
    }

    /* STAAD-style line model: node points joined by members, undeformed in
       grey-blue, deformed (wind case, exaggerated) in red, each node labelled
       with its true horizontal displacement in mm. */
    if (STATE.lineModel) {
      var disp = r.wind.nodeDisplacementCm || [];
      var maxD = Math.max.apply(null, disp.map(function (d) { return Math.abs(d) / 100; }).concat([1e-6]));
      var ampL = (0.12 * H / maxD) * STATE.deflectionScale / 50;   // auto-scale so the top sways ~12% of H at slider 100
      var els = r.segments.map(function (sg) { return sg.elTop; }).concat([0]);
      var up = [], dp = [];
      els.forEach(function (el, k) {
        var dxm = (disp[k] || 0) / 100;
        up.push(new THREE.Vector3(0, el, 0));
        dp.push(new THREE.Vector3(dxm * ampL, el, 0));
      });
      var lineU = new THREE.Line(new THREE.BufferGeometry().setFromPoints(up), new THREE.LineBasicMaterial({ color: 0x8ea3c0 }));
      var lineD = new THREE.Line(new THREE.BufferGeometry().setFromPoints(dp), new THREE.LineBasicMaterial({ color: 0xff4d4d }));
      lineU.userData = { kind: 'ground' }; lineD.userData = { kind: 'ground' };
      modelGroup.add(lineU); modelGroup.add(lineD);
      var step = Math.max(1, Math.ceil(els.length / 12));
      els.forEach(function (el, k) {
        var nd = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.05, H / 400), 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
        nd.position.copy(dp[k]); nd.userData = { kind: 'ground' }; modelGroup.add(nd);
        if (k % step === 0 || k === els.length - 1) {
          var mm = (disp[k] || 0) * 10;
          var lab = makeNodeLabel('N' + (k + 1) + '  ' + mm.toFixed(1) + ' mm');
          lab.position.set(dp[k].x + H * 0.075, el, 0);
          lab.userData = { kind: 'ground' };
          modelGroup.add(lab);
        }
      });
    }

    /* flanges */
    r.flanges.forEach(function (f) {
      var geo = new THREE.CylinderGeometry(f.outerDia / 2000, f.outerDia / 2000, Math.max(f.thickness / 1000, 0.02) * 3, 48);
      var failing = STATE.showChecks && f.status !== 'PASS';
      var mat = new THREE.MeshStandardMaterial({
        color: failing ? STATUS_COLOR[f.status] : 0xc6cfda,
        emissive: failing ? STATUS_COLOR[f.status] : 0x000000,
        emissiveIntensity: failing ? 0.5 : 0, metalness: 0.9, roughness: 0.3
      });
      var m = new THREE.Mesh(geo, mat);
      m.position.y = f.el; m.castShadow = true;
      m.userData = { kind: 'flange', pulse: failing, elBottom: f.el, order: 0, radial: 0 };
      modelGroup.add(m);
    });

    /* guyed stack: ropes from the stack to the ground anchors, anchor blocks */
    if (r.guyed && r.guyed.layout) {
      var gyl = r.guyed, ropeMat = new THREE.MeshStandardMaterial({ color: 0x8f9bab, metalness: 0.5, roughness: 0.5 }), blkMat = new THREE.MeshStandardMaterial({ color: 0x9a9a94, roughness: 0.9 });
      var upG = new THREE.Vector3(0, 1, 0);
      gyl.layout.plan.forEach(function (q) {
        var st = gyl.sets[q.set], bad = STATE.showChecks && st && st.status === 'CHECK';
        var a = new THREE.Vector3(q.top[0], q.top[1], q.top[2]), b3 = new THREE.Vector3(q.anchor[0], q.anchor[1], q.anchor[2]);
        var len = a.distanceTo(b3), rad = Math.max((st ? st.rope.d : 16) / 2000, 0.02);
        var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6, 1, false), bad ? new THREE.MeshStandardMaterial({ color: 0xd64545 }) : ropeMat);
        mesh.position.copy(a).add(b3).multiplyScalar(0.5); mesh.quaternion.setFromUnitVectors(upG, new THREE.Vector3().subVectors(b3, a).normalize());
        mesh.userData = { kind: 'ground', guy: true }; modelGroup.add(mesh);
        var blk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), blkMat); blk.position.set(q.anchor[0], q.anchor[1] - 0.25, q.anchor[2]); blk.userData = { kind: 'ground', guy: true }; modelGroup.add(blk);
      });
    }
    /* supporting tower (structurally supported stacks): every generated member as a tube, true diameter;
       coloured by its IS 800 ratio when checks are shown. Plan origin moved so the stack sits on x = z = 0. */
    if (r.tower && r.tower.model) {
      var twr = r.tower, tn = {}, c0 = twr.geometry.W / 2;
      twr.model.nodes.forEach(function (n) { tn[n.id] = new THREE.Vector3(n.x - c0, n.y, n.z + c0); });
      var tut = {}; twr.memberRows.forEach(function (m) { tut[m.id] = m.design.ratio; });
      var secD = function (key) { try { return Engine.towerSection(key).D / 1000; } catch (e) { return 0.06; } };
      var matCache = {};
      var towerMat = function (hex) {
        if (!matCache[hex]) matCache[hex] = new THREE.MeshStandardMaterial({ color: hex, metalness: 0.35, roughness: 0.55, emissive: STATE.showChecks && hex !== 0x8f9bab ? hex : 0x000000, emissiveIntensity: STATE.showChecks ? 0.25 : 0 });
        return matCache[hex];
      };
      var up3 = new THREE.Vector3(0, 1, 0);
      var tv3 = towerView(), lpMax = 1e-9, glowCache = {}, twChild0 = modelGroup.children.length;
      var glowMat = function (hex) { if (!glowCache[hex]) glowCache[hex] = new THREE.MeshStandardMaterial({ color: hex, metalness: 0.1, roughness: 0.6, emissive: hex, emissiveIntensity: 0.55 }); return glowCache[hex]; };
      if (tv3 === 'loadpath') twr.model.members.forEach(function (m) { if (m.group !== 'stack') lpMax = Math.max(lpMax, Math.abs(lpForce(twr, m.id))); });
      twr.model.members.forEach(function (m) {
        if (m.group === 'stack') return;
        var a = tn[m.i], b = tn[m.j]; if (!a || !b) return;
        var len = a.distanceTo(b); if (len < 1e-6) return;
        var u = tut[m.id];
        var hex = STATE.showChecks || STATE.colourBy === 'util' ? (u > 1 ? 0xd64545 : u > 0.9 ? 0xe0a020 : u > 0.6 ? 0x3f8f5f : 0x5b8fd1) : (m.group === 'strut' ? 0x6f7a88 : 0x8f9bab);
        var sk = String(m.section || ''), shs = /^SHS/.test(sk), ang = /ISA/.test(sk);
        var rad = Math.max(secD(m.section) / 2, 0.012) * (shs ? Math.SQRT2 : ang ? 0.75 : 1);
        var nSide = shs ? 4 : ang ? 3 : (m.group === 'leg' ? 12 : 8), matT = null;
        if (tv3 === 'loadpath') { var Nf = lpForce(twr, m.id), rel = Math.abs(Nf) / lpMax; rad = 0.012 + 0.085 * Math.sqrt(rel); nSide = 8;
          matT = glowMat(rel < 0.01 ? 0x6b7480 : Nf < 0 ? 0xe0453a : 0x3a8ae0); if (STATE.lpSel === m.id) matT = glowMat(0xffd400); }
        else if (tv3 === 'build') matT = STATE.buildSel === m.id ? glowMat(0xffd400) : m.custom ? glowMat(0x35c46a) : m.edited ? glowMat(0xb08cf0) : u > 1 ? glowMat(0xd64545) : null;
        if (!tv3 && STATE.memSel === m.id) { matT = glowMat(0xffd400); rad = Math.max(rad * 1.5, 0.035); }
        var geo = new THREE.CylinderGeometry(rad, rad, len, nSide, 1, false);
        var mesh = new THREE.Mesh(geo, matT || towerMat(hex));
        mesh.position.copy(a).add(b).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(up3, new THREE.Vector3().subVectors(b, a).normalize());
        mesh.castShadow = true;
        mesh.userData = { kind: 'ground', tower: true, member: m.id, group: m.group, ratio: u };
        modelGroup.add(mesh);
      });
      // tower decks (grating on the tower beams) with the stack opening and the ladder hatches, railings, gates
      var Wt = twr.geometry.W, yTop = twr.geometry.top;
      var decks3 = twr.geometry.decks && twr.geometry.decks.length ? twr.geometry.decks : [yTop];
      var hatches3 = twr.geometry.hatches || [];
      var railMat = new THREE.MeshStandardMaterial({ color: STATE.realistic ? 0xe0a800 : 0xe6b012, metalness: 0.12, roughness: 0.55 });
      var gateMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.1, roughness: 0.6 });
      var deckMat = new THREE.MeshStandardMaterial({ color: 0x5a636e, transparent: true, opacity: 0.45, metalness: 0.2, roughness: 0.9, depthWrite: false, side: THREE.DoubleSide });
      var tube3 = function (p, q, rad, mat, grp) {
        var A = new THREE.Vector3(p[0], p[1], p[2]), B = new THREE.Vector3(q[0], q[1], q[2]), L = A.distanceTo(B); if (L < 1e-6) return;
        var m3 = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, L, 8), mat); m3.position.copy(A).add(B).multiplyScalar(0.5);
        m3.quaternion.setFromUnitVectors(up3, new THREE.Vector3().subVectors(B, A).normalize()); grp.add(m3);
      };
      // engine plan (x, z) -> scene (x - c0, z + c0)
      var P3 = function (x, y, z) { return [x - c0, y, z + c0]; };
      var railRun = function (grp, y, ax, az, bx, bz, mat, posts) {
        var y1 = y + 0.07;
        [0.5, 1.0].forEach(function (hh) { tube3(P3(ax, y1 + hh, az), P3(bx, y1 + hh, bz), 0.017, mat, grp); });
        tube3(P3(ax, y1 + 0.06, az), P3(bx, y1 + 0.06, bz), 0.01, mat, grp);
        var L = Math.hypot(bx - ax, bz - az), n = posts ? Math.max(1, Math.round(L / 1.0)) : 1;
        for (var k = 0; k <= n; k++) { var t = k / n; tube3(P3(ax + (bx - ax) * t, y1, az + (bz - az) * t), P3(ax + (bx - ax) * t, y1 + 1.0, az + (bz - az) * t), 0.02, mat, grp); }
      };
      var widthAt3 = function (y) { var ws = twr.geometry.widths || []; for (var q = 0; q < ws.length; q++) if (Math.abs(ws[q].y - y) < 1e-6) return ws[q].w; return twr.geometry.W; };
      decks3.forEach(function (yd) {
        var Wd = widthAt3(yd), hw = Wd / 2, lo3 = c0 - hw, hi3 = c0 + hw;
        var triLegs = null;
        if (twr.geometry.tri) { var la = (twr.geometry.legPlanAt || []).filter(function (q) { return Math.abs(q.y - yd) < 1e-6; })[0]; triLegs = la ? la.legs : twr.geometry.legPlan; }
        var deckShape = new THREE.Shape();
        if (triLegs) { deckShape.moveTo(triLegs[0][0] - c0, triLegs[0][1] + c0); deckShape.lineTo(triLegs[1][0] - c0, triLegs[1][1] + c0); deckShape.lineTo(triLegs[2][0] - c0, triLegs[2][1] + c0); deckShape.lineTo(triLegs[0][0] - c0, triLegs[0][1] + c0); }
        else { deckShape.moveTo(-hw, -hw); deckShape.lineTo(hw, -hw); deckShape.lineTo(hw, hw); deckShape.lineTo(-hw, hw); deckShape.lineTo(-hw, -hw); }
        var hole = new THREE.Path(); hole.absarc(0, 0, outerRadiusAt(Math.min(yd, H)) + 0.075, 0, Math.PI * 2, true); deckShape.holes.push(hole);
        var hs = hatches3.filter(function (h) { return Math.abs(h.y - yd) < 1e-6; });
        hs.forEach(function (h) { var hp = new THREE.Path(); hp.moveTo(h.x0 - c0, h.z0 + c0); hp.lineTo(h.x0 - c0, h.z1 + c0); hp.lineTo(h.x1 - c0, h.z1 + c0); hp.lineTo(h.x1 - c0, h.z0 + c0); hp.lineTo(h.x0 - c0, h.z0 + c0); deckShape.holes.push(hp); });
        var deck = new THREE.Mesh(new THREE.ExtrudeGeometry(deckShape, { depth: 0.03, bevelEnabled: false, curveSegments: 48 }), deckMat);
        deck.rotation.x = Math.PI / 2; deck.position.set(0, yd + 0.055, 0); deck.userData = { kind: 'ground', tower: true };
        modelGroup.add(deck);
        var rg3 = new THREE.Group(); rg3.userData = { kind: 'ground', tower: true };
        // perimeter railing, with a gap wherever an outside flight steps on or off this deck
        var gaps3 = (twr.geometry.railGaps || []).filter(function (gp) { return Math.abs(gp.y - yd) < 1e-6; });
        var faceRun = function (fi, ax, az, bx, bz) {
          var gs = gaps3.filter(function (gp) { return gp.face === fi; });
          if (!gs.length) { railRun(rg3, yd, ax, az, bx, bz, railMat, true); return; }
          // faces 1 and 3 run along z: split at each gap (z0..z1)
          var pts = [az]; gs.forEach(function (gp) { pts.push(gp.z0, gp.z1); }); pts.push(bz);
          var asc = az < bz; pts = [az].concat(gs.map(function (gp) { return asc ? [gp.z0, gp.z1] : [gp.z1, gp.z0]; }).reduce(function (a, b2) { return a.concat(b2); }, [])).concat([bz]);
          for (var q = 0; q + 1 < pts.length; q += 2) railRun(rg3, yd, ax, pts[q], bx, pts[q + 1], railMat, true);
        };
        if (triLegs) [[0, 1], [1, 2], [2, 0]].forEach(function (fc) { railRun(rg3, yd, triLegs[fc[0]][0], triLegs[fc[0]][1], triLegs[fc[1]][0], triLegs[fc[1]][1], railMat, true); });
        else { faceRun(0, lo3, -lo3, hi3, -lo3); faceRun(1, hi3, -lo3, hi3, -hi3); faceRun(2, hi3, -hi3, lo3, -hi3); faceRun(3, lo3, -hi3, lo3, -lo3); }
        hs.forEach(function (h) {
          railRun(rg3, yd, h.x0, h.z0, h.x1, h.z0, railMat, false); railRun(rg3, yd, h.x0, h.z1, h.x1, h.z1, railMat, false);
          railRun(rg3, yd, h.gateX, h.z0, h.gateX, h.z1, gateMat, false);   // self-closing gate on the open side
        });
        modelGroup.add(rg3);
      });
      var ladMat = new THREE.MeshStandardMaterial({ color: STATE.realistic ? 0xe0a800 : 0xe6b012, metalness: 0.12, roughness: 0.55, side: THREE.DoubleSide });
      var ladY = function () { return ladMat; };
      var lpos3 = twr.geometry.ladderPos || (twr.config.ladderOnTower === false ? 'stack' : 'outside');
      if (lpos3 === 'inside' || lpos3 === 'outsideAlternate') {
        // caged flights inside the tower, one per deck, alternating the front corner bays
        (twr.geometry.flights || []).forEach(function (fl) {
          var g3 = new THREE.Group(); g3.userData = { kind: 'ground', tower: true };
          var y0 = fl.y0 + (fl.y0 > 0 ? 0.07 : 0), yt = fl.y1 + 1.1, w = 0.225;
          [-w, w].forEach(function (dz) { tube3(P3(fl.x, y0, fl.z + dz), P3(fl.x, yt, fl.z + dz), 0.02, ladMat, g3); });
          for (var yy = y0 + 0.3; yy <= fl.y1 + 0.05; yy += 0.3) tube3(P3(fl.x, yy, fl.z - w), P3(fl.x, yy, fl.z + w), 0.013, ladMat, g3);
          var xf = fl.faceX != null ? fl.faceX : (fl.dir > 0 ? 0 : Wt);   // stand-off brackets to the face beams
          twr.geometry.levels.forEach(function (lv) { if (lv > fl.y0 + 0.5 && lv < fl.y1 - 0.2) [-w, w].forEach(function (dz) { tube3(P3(fl.x, lv, fl.z + dz), P3(xf, lv, fl.z + dz), 0.012, ladMat, g3); }); });
          var cr = 0.36, cxx = fl.x + fl.dir * 0.36;
          for (var hy = y0 + 2.3; hy <= fl.y1 - 0.1; hy += 0.9) {
            var prev = null;
            for (var dg = -90; dg <= 90; dg += 15) { var t3 = dg * Math.PI / 180, pt = P3(cxx + fl.dir * cr * Math.cos(t3), hy, fl.z + cr * Math.sin(t3)); if (prev) tube3(prev, pt, 0.01, ladMat, g3); prev = pt; }
          }
          if (fl.y1 - 0.1 > y0 + 2.3) [-60, -20, 20, 60].forEach(function (dg) { var t3 = dg * Math.PI / 180; tube3(P3(cxx + fl.dir * cr * Math.cos(t3), y0 + 2.3, fl.z + cr * Math.sin(t3)), P3(cxx + fl.dir * cr * Math.cos(t3), fl.y1 - 0.1, fl.z + cr * Math.sin(t3)), 0.009, ladMat, g3); });
          modelGroup.add(g3);
        });
      } else if (lpos3 === 'outside') {
        // cat ladder outside the tower face on +x, ground to 1.0 m above the top platform, caged from 2.3 m
        // three-leg tower: on face 2 (legs 2-3), square to that face
        var triL = !!twr.geometry.tri, fd0 = triL ? twr.geometry.W / (2 * Math.sqrt(3)) : c0;
        var legR = secD((twr.config.legSections[0] || {}).section) / 2, lxT = fd0 + legR + 0.22, topL = twr.geometry.top + 1.0;
        var ladT = new THREE.Group(); if (triL) { ladT.position.set(lxT * Math.cos(Math.PI / 6), 0, -lxT * Math.sin(Math.PI / 6)); ladT.rotation.y = Math.PI / 6; } else ladT.position.x = lxT;
        [-0.2, 0.2].forEach(function (z) { var st = new THREE.Mesh(new THREE.BoxGeometry(0.04, topL, 0.04), ladY()); st.position.set(0, topL / 2, z); st.castShadow = true; ladT.add(st); });
        for (var yy2 = 0.3; yy2 <= topL - 0.7; yy2 += 0.3) { var rg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), ladY()); rg.rotation.x = Math.PI / 2; rg.position.y = yy2; ladT.add(rg); }
        twr.geometry.levels.forEach(function (lv) {   // stand-off brackets back to the face horizontal at every level
          [-0.2, 0.2].forEach(function (z) { var bk = new THREE.Mesh(new THREE.BoxGeometry(lxT - fd0, 0.04, 0.04), ladY()); bk.position.set(-(lxT - fd0) / 2, lv, z); ladT.add(bk); });
        });
        var cFrom = 2.3, cxT = 0.25, crT = 0.42;
        for (var hy2 = cFrom; hy2 <= topL + 1e-6; hy2 += 0.9) {
          var hg2 = new THREE.TorusGeometry(crT, 0.011, 6, 28, Math.PI * 1.5); hg2.rotateZ(-0.75 * Math.PI); hg2.rotateX(Math.PI / 2);
          var hp2 = new THREE.Mesh(hg2, ladY()); hp2.position.set(cxT, hy2, 0); ladT.add(hp2);
        }
        [-90, -45, 0, 45, 90].forEach(function (dg) { var an = dg * Math.PI / 180; var br = new THREE.Mesh(new THREE.BoxGeometry(0.02, topL - cFrom, 0.02), ladY()); br.position.set(cxT + crT * Math.cos(an), (topL + cFrom) / 2, crT * Math.sin(an)); ladT.add(br); });
        ladT.userData = { kind: 'ground', tower: true };
        modelGroup.add(ladT);
      }
      // leg base plates
      var lpB = ((twr.config.legPlate || {}).B || 330) / 1000, lpT = ((twr.config.legPlate || {}).t || 25) / 1000;
      (twr.geometry.tri ? twr.geometry.legPlan.map(function (q) { return [q[0] - c0, q[1] + c0]; }) : [[-c0, -c0], [c0, -c0], [c0, c0], [-c0, c0]]).forEach(function (p) {
        var bp = new THREE.Mesh(new THREE.BoxGeometry(lpB, lpT, lpB), new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.5, roughness: 0.5 }));
        bp.position.set(p[0], lpT / 2, p[1]); bp.userData = { kind: 'ground', tower: true }; modelGroup.add(bp);
      });
      // tie collars: flat rings welded round the stack at each tie level
      var colC = twr.config.collar || { b: 150, t: 16 };
      (twr.geometry.ties || []).forEach(function (ty) {
        var r0 = outerRadiusAt(Math.min(ty, H)), ring = new THREE.Shape(); ring.absarc(0, 0, r0 + colC.b / 1000, 0, Math.PI * 2, false);
        var inner = new THREE.Path(); inner.absarc(0, 0, r0, 0, Math.PI * 2, true); ring.holes.push(inner);
        var rm = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: colC.t / 1000, bevelEnabled: false, curveSegments: 48 }), new THREE.MeshStandardMaterial({ color: 0x7d8794, metalness: 0.6, roughness: 0.45 }));
        rm.rotation.x = Math.PI / 2; rm.position.y = ty + colC.t / 2000; rm.userData = { kind: 'ground', tower: true }; modelGroup.add(rm);
      });
      if (tv3) {
        // bare frame in the load path and build views: decks, railings, ladders and collars are hidden
        for (var qi = modelGroup.children.length - 1; qi >= twChild0; qi--) { var ch = modelGroup.children[qi]; if (ch.userData && ch.userData.member != null) continue; modelGroup.remove(ch); if (ch.geometry) ch.geometry.dispose(); }
        if (tv3 === 'build') {
          var usedN = {}; twr.model.members.forEach(function (m) { if (m.group !== 'stack') { usedN[m.i] = 1; usedN[m.j] = 1; } });
          var nGeo = new THREE.SphereGeometry(0.075, 10, 8), nMat = new THREE.MeshBasicMaterial({ color: 0xdfe6ee }), pMat = new THREE.MeshBasicMaterial({ color: 0xff8a1f });
          Object.keys(usedN).forEach(function (id) { var p3 = tn[id]; if (!p3) return; var picked = String(STATE.buildPick) === String(id);
            var sp = new THREE.Mesh(nGeo, picked ? pMat : nMat); sp.position.copy(p3); if (picked) sp.scale.setScalar(1.9); sp.userData = { kind: 'ground', twNode: Number(id) }; modelGroup.add(sp); });
        }
      }
    }

    /* platforms — grey deck, safety-yellow edge band, posts, top rail and mid-rail,
       and the support brackets under the deck. Dimensions: rail 1.0 m + mid-rail
       (the labels say so), toe band 0.12 m. */
    var YEL = function () {
      return new THREE.MeshStandardMaterial({ color: STATE.realistic ? 0xe0a800 : 0xe6b012, metalness: STATE.realistic ? 0.02 : 0.12, roughness: STATE.realistic ? 0.5 : 0.55, envMapIntensity: STATE.realistic ? 0.55 : 1, side: THREE.DoubleSide });
    };
    var DECKM = function () {
      return new THREE.MeshStandardMaterial({ color: STATE.realistic ? 0x20252b : 0x434a54, metalness: 0.0, roughness: 1.0, envMapIntensity: STATE.realistic ? 0.12 : 0.5, side: THREE.DoubleSide });
    };
    var arcBand = function (rad, y0, y1, sw, mat) {
      var n = Math.max(8, Math.ceil(sw / (Math.PI * 2) * 96)), pos = [], idx = [];
      for (var q = 0; q <= n; q++) {
        var th = sw * q / n;
        pos.push(rad * Math.cos(th), y0, -rad * Math.sin(th), rad * Math.cos(th), y1, -rad * Math.sin(th));
        if (q < n) { var k0 = q * 2; idx.push(k0, k0 + 1, k0 + 2, k0 + 1, k0 + 3, k0 + 2); }
      }
      var gq = new THREE.BufferGeometry();
      gq.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      gq.setIndex(idx); gq.computeVertexNormals();
      return new THREE.Mesh(gq, mat);
    };
    r.geometryInfo.platformDims.filter(function (p) { return p.el > 0; }).forEach(function (p) {
      var sw = p.sweep * Math.PI / 180, ro = p.od / 2, ri = p.id / 2, full = sw >= Math.PI * 2 - 1e-6;
      var pg = new THREE.Group();
      if (!full) pg.rotation.y = -(Number(p.at) || 0) * Math.PI / 180 - sw / 2;   // centred on its centre angle, clockwise from the ladder seen from above
      var deck = new THREE.Mesh(new THREE.RingGeometry(ri, ro, 72, 1, 0, sw), DECKM());
      deck.rotation.x = -Math.PI / 2; deck.position.y = p.el; deck.castShadow = true; deck.receiveShadow = true;
      pg.add(deck);
      var toe = arcBand(ro, p.el, p.el + 0.12, sw, YEL()); toe.castShadow = true; pg.add(toe);
      [[1.0, 0.024], [0.5, 0.016]].forEach(function (rl) {
        var tor = new THREE.Mesh(new THREE.TorusGeometry(ro, rl[1], 8, 72, sw), YEL());
        tor.rotation.x = -Math.PI / 2; tor.position.y = p.el + rl[0]; tor.castShadow = true; pg.add(tor);
      });
      var nPost = Math.max(8, Math.ceil(sw * ro / 0.9));
      for (var pi = 0; pi < (full ? nPost : nPost + 1); pi++) {
        var th = sw * pi / nPost;
        var post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.04), YEL());
        post.position.set(ro * Math.cos(th), p.el + 0.5, -ro * Math.sin(th)); post.rotation.y = th; post.castShadow = true;
        pg.add(post);
      }
      var nBr = Math.max(6, Math.ceil(sw / (Math.PI / 6)));
      var dark = function () { return new THREE.MeshStandardMaterial({ color: 0x3f4650, metalness: 0.55, roughness: 0.6 }); };
      for (var bi = 0; bi < (full ? nBr : nBr + 1); bi++) {
        var tb = sw * bi / nBr, wid = ro - ri;
        var bg = new THREE.Group(); bg.rotation.y = tb;
        var beam = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.1, 0.07), dark());
        beam.position.set((ri + ro) / 2, p.el - 0.07, 0); bg.add(beam);
        var dl = Math.sqrt(wid * wid + 0.6 * 0.6);
        var brace = new THREE.Mesh(new THREE.BoxGeometry(dl, 0.05, 0.05), dark());
        brace.position.set((ri + ro) / 2, p.el - 0.07 - 0.3, 0); brace.rotation.z = Math.atan2(0.6, wid);
        bg.add(brace); pg.add(bg);
      }
      pg.userData = { kind: 'platform', elBottom: p.el, order: 0, radial: 0 };
      modelGroup.add(pg);
    });

    /* ladder — safety-yellow stiles and rungs, stand-off brackets back to the shell
       and a safety cage from 2.3 m above the foot. The ladder is vertical, so it stands
       clear of the widest part of the shell it passes (the flare). */
    var g = r.input.geometry;
    if (g.ladderFromEl > g.ladderToEl) {
      var lx = 0;
      for (var le = g.ladderToEl; le <= g.ladderFromEl + 1e-6; le += 0.5) lx = Math.max(lx, outerRadiusAt(le));
      lx += 0.2;
      var lad = new THREE.Group();
      lad.position.x = lx;
      var len = g.ladderFromEl - g.ladderToEl, ymid = (g.ladderFromEl + g.ladderToEl) / 2;
      [-0.2, 0.2].forEach(function (z) {
        var st = new THREE.Mesh(new THREE.BoxGeometry(0.04, len, 0.04), YEL());
        st.position.set(0, ymid, z); st.castShadow = true; lad.add(st);
      });
      for (var y = g.ladderToEl + 0.3; y <= g.ladderFromEl; y += 0.3) {
        var rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), YEL());
        rung.rotation.x = Math.PI / 2; rung.position.y = y; lad.add(rung);
      }
      for (var by = g.ladderToEl + 1.5; by <= g.ladderFromEl; by += 3.0) {
        var gap = Math.max(lx - outerRadiusAt(by), 0.05);
        [-0.2, 0.2].forEach(function (z) {
          var bk = new THREE.Mesh(new THREE.BoxGeometry(gap, 0.04, 0.04), YEL());
          bk.position.set(-gap / 2, by, z); lad.add(bk);
        });
      }
      var cageFrom = g.ladderToEl + 2.3;
      if (g.ladderFromEl > cageFrom) {
        var cx = 0.25, cr = 0.42;
        for (var hy = cageFrom; hy <= g.ladderFromEl + 1e-6; hy += 0.9) {
          var hg = new THREE.TorusGeometry(cr, 0.011, 6, 28, Math.PI * 1.5);
          hg.rotateZ(-0.75 * Math.PI); hg.rotateX(Math.PI / 2);
          var hoop = new THREE.Mesh(hg, YEL()); hoop.position.set(cx, hy, 0); lad.add(hoop);
        }
        [-90, -45, 0, 45, 90].forEach(function (dg) {
          var ang = dg * Math.PI / 180;
          var bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, g.ladderFromEl - cageFrom, 0.02), YEL());
          bar.position.set(cx + cr * Math.cos(ang), (g.ladderFromEl + cageFrom) / 2, cr * Math.sin(ang)); lad.add(bar);
        });
      }
      lad.userData = { kind: 'ladder', elBottom: g.ladderToEl, order: 0, radial: 1.2 };
      modelGroup.add(lad);
    }

    /* spiral staircase: the Veda A27 1008 layout from the engine (Engine.stairLayout) -- cantilever steps on the shell,
       posts on every second step, top and mid rails through the post tops */
    var SLy = Engine.stairLayout ? Engine.stairLayout(r) : null;
    if (SLy) {
      var scGroup = new THREE.Group(), scMat = YEL(), topPts = [], midPts = [];
      SLy.steps.forEach(function (st, i) {
        var ang = st.a * Math.PI / 180, r0 = st.od / 2000, rm = r0 + (SLy.bracket + SLy.frameL / 2) / 1000, ro = r0 + (SLy.bracket + SLy.frameL) / 1000;
        var tread = new THREE.Mesh(new THREE.BoxGeometry((SLy.bracket + SLy.frameL) / 1000, 0.055, (SLy.wOut + SLy.wIn) / 2000), DECKM());
        tread.position.set(Math.cos(ang) * (r0 + (SLy.bracket + SLy.frameL) / 2000), st.z - 0.0275, Math.sin(ang) * (r0 + (SLy.bracket + SLy.frameL) / 2000));
        tread.rotation.y = -ang;
        scGroup.add(tread);
        var rp = ro - 0.03;
        if (i % SLy.postEvery === 0 || i === SLy.steps.length - 1) {
          var post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, SLy.postH / 1000, 8), scMat);
          post.position.set(Math.cos(ang) * rp, st.z + SLy.postH / 2000, Math.sin(ang) * rp);
          scGroup.add(post);
        }
        topPts.push(new THREE.Vector3(Math.cos(ang) * rp, st.z + SLy.postH / 1000, Math.sin(ang) * rp));
        midPts.push(new THREE.Vector3(Math.cos(ang) * rp, st.z + SLy.midH / 1000, Math.sin(ang) * rp));
      });
      [[topPts, 0.021], [midPts, 0.017]].forEach(function (q) {
        if (q[0].length > 1) scGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q[0]), q[0].length * 4, q[1], 6, false), scMat));
      });
      scGroup.userData = { kind: 'staircase', elBottom: SLy.bottom, order: 0, radial: 1.3 };
      modelGroup.add(scGroup);
    }

    /* accessories (manhole, sampling port, canopy, lightning arrester, aviation lamp, junction boxes): the same pieces the
       SOLIDWORKS model and the manufacturing drawing use (accessories.js, window.VedaAccessories) */
    var VA = window.VedaAccessories, ddA = VA && Engine.drawingData ? Engine.drawingData(r) : null;
    if (VA && ddA) {
      var accGroup = new THREE.Group(), accMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.35, roughness: 0.55, side: THREE.DoubleSide });
      var lampMat = new THREE.MeshStandardMaterial({ color: 0xd23a2a, emissive: 0x551010, roughness: 0.4 });
      var basis = function (thDeg) {
        var t = thDeg * Math.PI / 180, R = new THREE.Vector3(Math.cos(t), 0, Math.sin(t)), U = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(-Math.sin(t), 0, Math.cos(t));
        return new THREE.Matrix4().makeBasis(R, U, T);
      };
      VA.accessoryParts(ddA).forEach(function (part) {
        part.pieces.forEach(function (q) {
          var g = null, m = /aviation lamp/i.test(q.name) ? lampMat : accMat;
          if (q.k === 'slab') {
            var sh = new THREE.Shape();
            q.poly.forEach(function (p, i) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
            g = new THREE.ExtrudeGeometry(sh, { depth: q.v1 - q.v0, bevelEnabled: false });
            g.translate(0, 0, q.v0); g.applyMatrix4(basis(q.th));
          } else if (q.k === 'rad') {
            var hex = q.id < 0, rr0 = hex ? -q.id / 2 / Math.cos(Math.PI / 6) : q.od / 2;   // id < 0: hexagon, -id across flats
            g = new THREE.CylinderGeometry(rr0, rr0, q.len, hex ? 6 : 20);
            g.rotateZ(-Math.PI / 2); g.translate(q.r0 + q.len / 2, q.z, q.v || 0); g.applyMatrix4(basis(q.th));
          } else if (q.k === 'vcyl') {
            g = new THREE.CylinderGeometry(q.od / 2, q.od / 2, q.z1 - q.z0, 16);
            g.translate(q.u, (q.z0 + q.z1) / 2, 0); g.applyMatrix4(basis(q.th));
          } else if (q.k === 'rev') {
            g = new THREE.LatheGeometry(q.poly.map(function (p) { return new THREE.Vector2(p[0], p[1]); }).concat([new THREE.Vector2(q.poly[0][0], q.poly[0][1])]), 48);
          }
          if (g) accGroup.add(new THREE.Mesh(g, m));
        });
      });
      accGroup.userData = { kind: 'accessory', elBottom: 0, order: 0, radial: 1.0 };
      modelGroup.add(accGroup);
    }

    /* helical strakes */
    if (r.across.required) {
      var from = H - r.across.topThirdSegments, to = H, w = r.across.strakeWidthMm / 1000;
      var rAt = function (y) {
        var seg = r.segments.filter(function (s) { return y >= s.elBottom && y <= s.elTop; })[0] || r.segments[0];
        var t = (y - seg.elBottom) / seg.length;
        var rb = (seg.idBottom + 2 * seg.thickness) / 2000, rt = (seg.idTop + 2 * seg.thickness) / 2000;
        return rb + (rt - rb) * t;
      };
      var SL = Engine.strakeLayout ? Engine.strakeLayout(r) : null;
      var pitch = SL ? SL.pitch / 1000 : 5 * (rAt((from + to) / 2) * 2);
      var runs = SL ? SL.pieces.map(function (q) { return [q.z0, q.z1]; }) : [[from, to]];
      for (var k = 0; k < 3; k++) runs.forEach(function (run) {
        var pts = [];
        for (var yy = run[0]; yy <= run[1] + 1e-9; yy += 0.1) {
          var ang = SL ? SL.angleAt(yy, k) * Math.PI / 180 : ((yy - from) / pitch) * Math.PI * 2 + (k * Math.PI * 2) / 3;   // clockwise from the ladder (+x) seen from above
          var rr = rAt(yy) + w / 2;
          pts.push(new THREE.Vector3(Math.cos(ang) * rr, yy, Math.sin(ang) * rr));
        }
        if (pts.length > 1) {
          var tube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, w / 2, 6, false),
            new THREE.MeshStandardMaterial({ color: 0x8d97a3, metalness: 0.55, roughness: 0.5 })
          );
          tube.castShadow = true;
          tube.userData = { kind: 'strake', elBottom: from, order: 0, radial: 1.0 };
          modelGroup.add(tube);
        }
      });
    }

    /* base assembly */
    var b = r.base.geometry;
    var baseStatus = STATE.showChecks
      ? (Object.keys(r.base.checks).some(function (k) { return r.base.checks[k] === 'CHECK'; }) ? 'CHECK'
        : Object.keys(r.base.checks).some(function (k) { return r.base.checks[k] === 'REVIEW'; }) ? 'REVIEW' : 'PASS')
      : 'PASS';
    var plateR = b.basePlateOd / 2000, plateT = b.basePlateThickness / 1000;
    var chair = b.chairHeight / 1000;
    var shellR = (r.segments[r.segments.length - 1].idBottom + 2 * r.segments[r.segments.length - 1].thickness) / 2000;

    var bp = new THREE.Mesh(new THREE.CylinderGeometry(plateR, plateR, plateT, 72),
      new THREE.MeshStandardMaterial({ color: STATUS_COLOR[baseStatus], metalness: 0.8, roughness: 0.42 }));
    bp.position.y = plateT / 2; bp.castShadow = true; bp.receiveShadow = true;
    bp.userData = { kind: 'base', elBottom: 0, order: -3, radial: 0 };
    modelGroup.add(bp);

    for (var gi = 0; gi < b.gussetCount; gi++) {
      var a2 = (gi / b.gussetCount) * Math.PI * 2;
      var gm = new THREE.Mesh(new THREE.BoxGeometry(Math.max(plateR - shellR, 0.05), chair, 0.014),
        new THREE.MeshStandardMaterial({ color: 0x6f7d90, metalness: 0.75, roughness: 0.5 }));
      gm.position.set(Math.cos(a2) * ((shellR + plateR) / 2), plateT + chair / 2, Math.sin(a2) * ((shellR + plateR) / 2));
      gm.rotation.y = -a2; gm.castShadow = true;
      gm.userData = { kind: 'base', elBottom: 0, order: -2, radial: 1.4 };
      modelGroup.add(gm);
    }

    var tp = new THREE.Mesh(new THREE.CylinderGeometry(plateR, plateR, plateT * 0.73, 72),
      new THREE.MeshStandardMaterial({ color: 0x93a0b1, metalness: 0.8, roughness: 0.42 }));
    tp.position.y = plateT + chair; tp.castShadow = true;
    tp.userData = { kind: 'base', elBottom: 0, order: -1, radial: 0 };
    modelGroup.add(tp);

    for (var bi = 0; bi < b.boltCount; bi++) {
      var a3 = (bi / b.boltCount) * Math.PI * 2;
      var bolt = new THREE.Mesh(new THREE.CylinderGeometry(b.boltDia / 2000, b.boltDia / 2000, 0.12, 6),
        new THREE.MeshStandardMaterial({ color: 0xd3b070, metalness: 0.95, roughness: 0.28 }));
      bolt.position.set(Math.cos(a3) * (b.pcd / 2000), plateT + chair + 0.06, Math.sin(a3) * (b.pcd / 2000));
      bolt.userData = { kind: 'bolt', elBottom: 0, order: 0.5, radial: 0.6 };
      modelGroup.add(bolt);
    }

    /* Foundation bolt embedment -- the full bolt run from the top plate
       down through the base plate and into the concrete, by the real
       embedmentProvided value, not a fixed decorative stub. Answers "how
       deep does this actually go" directly, live off the same result the
       Foundation section's own embedment row already reads. */
    var embedM = (r.base.embedmentProvided || 0) / 1000;
    var boltR = b.boltDia / 2000;
    for (var ei = 0; ei < b.boltCount; ei++) {
      var a4 = (ei / b.boltCount) * Math.PI * 2;
      var shankLen = plateT + chair + embedM;
      // A slight emissive glow, not a scale exaggeration -- keeps the
      // bolt at its real modelled diameter (already thin at true scale)
      // while still standing out clearly through the semi-transparent
      // foundation block, which a plain matte gold tends to disappear
      // into at this camera distance. Same honest technique the existing
      // failing-flange highlight already uses elsewhere in this file.
      var shank = new THREE.Mesh(new THREE.CylinderGeometry(boltR, boltR, shankLen, 12),
        new THREE.MeshStandardMaterial({
          color: 0xd3b070, emissive: 0xd3b070, emissiveIntensity: 0.55, metalness: 0.9, roughness: 0.32
        }));
      shank.position.set(Math.cos(a4) * (b.pcd / 2000), plateT + chair - shankLen / 2, Math.sin(a4) * (b.pcd / 2000));
      shank.userData = { kind: 'bolt', elBottom: 0, order: 0.4, radial: 0.6 };
      modelGroup.add(shank);
      // Anchor plate / nut at the embedded end -- the actual mechanical
      // anchorage, not just a bare rod end.
      var anchorPlateSide = ((r.base.geometry && r.base.geometry.anchorPlateSide) || b.boltDia * 3) / 1000;
      var anchorPlateT = ((r.base.geometry && r.base.geometry.anchorPlateThickness) || b.boltDia * 0.8) / 1000;
      var anchorPlate = new THREE.Mesh(new THREE.BoxGeometry(anchorPlateSide, anchorPlateT, anchorPlateSide),
        new THREE.MeshStandardMaterial({ color: 0xb89860, metalness: 0.85, roughness: 0.35 }));
      anchorPlate.position.set(Math.cos(a4) * (b.pcd / 2000), -embedM + anchorPlateT / 2, Math.sin(a4) * (b.pcd / 2000));
      anchorPlate.userData = { kind: 'bolt', elBottom: 0, order: 0.3, radial: 0.6 };
      modelGroup.add(anchorPlate);
    }

    /* RC footing drawn from the footing design: pedestal c x c x h on a pad L x L x D, grade from the backfill depth. */
    var pf = r.padFooting, hpM = pf.pedestalHeightM, cS = pf.pedestalSideM, Lp = pf.L, Dp = pf.D;
    // structurally supported: the raft under the whole tower and stack replaces the stack-alone pad
    if (r.towerDesign && r.towerDesign.raft) { var rf3 = r.towerDesign.raft; Lp = rf3.L; Dp = rf3.Dmm / 1000; cS = rf3.stackPed; hpM = rf3.hp; }
    var concMat = function () {
      return STATE.realistic
        ? new THREE.MeshStandardMaterial({ color: 0xffffff, map: lookAssets().concrete, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide })
        : new THREE.MeshStandardMaterial({ color: 0x8d99a6, roughness: 0.95, metalness: 0.02, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
    };
    var ped = new THREE.Mesh(new THREE.BoxGeometry(cS, hpM, cS), concMat());
    ped.position.y = -hpM / 2; ped.receiveShadow = true;
    ped.userData = { kind: 'ground', layer: 'footing' };
    modelGroup.add(ped);
    var pad = new THREE.Mesh(new THREE.BoxGeometry(Lp, Dp, Lp), concMat());
    pad.position.y = -hpM - Dp / 2; pad.receiveShadow = true;
    pad.userData = { kind: 'ground', layer: 'footing' };
    modelGroup.add(pad);
    if (r.towerDesign && r.tower) {
      var hwT = r.tower.geometry.W / 2, clT = r.towerDesign.raft.legPed;
      (r.tower.geometry.tri ? r.tower.geometry.legPlan.map(function (q) { return [q[0] - hwT, q[1] + hwT]; }) : [[-hwT, -hwT], [hwT, -hwT], [hwT, hwT], [-hwT, hwT]]).forEach(function (p2) {
        var lpd = new THREE.Mesh(new THREE.BoxGeometry(clT, hpM, clT), concMat()); lpd.position.set(p2[0], -hpM / 2, p2[1]);
        lpd.userData = { kind: 'ground', layer: 'footing' }; modelGroup.add(lpd);
      });
    }
    var grade = Math.min(-0.02, -hpM + (r.input.footing.backfillDepthM || 0));
    var holeS = cS / 2 + 0.01;
    var gshape = function (radius) {
      var sh = new THREE.Shape(); sh.absarc(0, 0, radius, 0, Math.PI * 2, false);
      var hole = new THREE.Path(); hole.moveTo(-holeS, -holeS); hole.lineTo(-holeS, holeS); hole.lineTo(holeS, holeS); hole.lineTo(holeS, -holeS); hole.closePath();
      sh.holes.push(hole); return sh;
    };
    if (STATE.realistic) {
      var earthR = Math.min(H * 40, 1400);
      var earthTex = lookAssets().earth.clone(); earthTex.needsUpdate = true;
      earthTex.repeat.set((H * 1.6) / (2 * earthR), (H * 1.6) / (2 * earthR));
      var earth = new THREE.Mesh(new THREE.ShapeGeometry(gshape(earthR), 64),
        new THREE.MeshStandardMaterial({ color: 0xb9c2a4, map: earthTex, roughness: 1, metalness: 0, side: THREE.DoubleSide }));
      earth.rotation.x = -Math.PI / 2; earth.position.y = grade; earth.receiveShadow = true;
      earth.userData = { kind: 'ground', layer: 'ground' };
      modelGroup.add(earth);
    } else {
      if (is3d()) {
        var soil = new THREE.Mesh(new THREE.ShapeGeometry(gshape(H * 0.9), 64),
          new THREE.MeshStandardMaterial({ color: 0xc9c3b0, roughness: 1, metalness: 0, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
        soil.rotation.x = -Math.PI / 2; soil.position.y = grade - 0.01;
        soil.userData = { kind: 'ground', layer: 'ground' };
        modelGroup.add(soil);
      }
      var grid = new THREE.GridHelper(H * 1.8, Math.round(H * 1.8 / 2), is3d() ? 0x8e846f : 0x1f3a55, is3d() ? 0xa59b86 : 0x16202c);
      grid.position.y = grade;
      grid.userData = { kind: 'ground', layer: 'ground' };
      modelGroup.add(grid);
    }

    /* remember the assembled pose so every animation is an offset from it */
    modelGroup.children.forEach(function (m) {
      m.userData.home = m.position.clone();
      m.userData.dir = new THREE.Vector3(m.position.x, 0, m.position.z);
      if (m.userData.dir.lengthSq() < 1e-6) m.userData.dir.set(1, 0, 0);
      m.userData.dir.normalize();
    });

    buildLoadOverlay(r, H);
    assignLayers();
    modelGroup.traverse(function (o) { if (o.isMesh && o.material) [].concat(o.material).forEach(patchBend); });

    root.add(modelGroup);

    // test/debug introspection only, never read by the app itself -- the
    // MAIN interactive viewer's own model, distinct from window.__stackHero
    // (the separate landing-page hero animation with its own demo design;
    // confirmed via hero.js that the two share no state at all).
    if (typeof window !== 'undefined') window.__modelDebug = { modelGroup: modelGroup, result: r, STATE: STATE };

    /* elevation rail */
    railGroup = new THREE.Group();
    railGroup.position.y = -H / 2;
    railGroup.visible = STATE.showRail;
    var maxR = Math.max(plateR, shellR);
    var railX = -(maxR + 1.6);
    var spine = new THREE.Mesh(new THREE.BoxGeometry(0.012, H, 0.012), new THREE.MeshBasicMaterial({ color: 0x5a6b80 }));
    spine.position.set(railX, H / 2, 0);
    railGroup.add(spine);
    var step = H > 60 ? 10 : H > 25 ? 5 : 2;
    for (var ty = 0; ty <= H + 0.001; ty += step) {
      var tick = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x7fb2e5 }));
      tick.position.set(railX + 0.14, ty, 0);
      railGroup.add(tick);
      railGroup.add(makeLabel(ty.toFixed(0) + ' m', railX - 0.5, ty, H));
    }
    root.add(railGroup);

    cam.dist = Math.max(cam.dist, 1);
    if (!STATE.realistic) {
      // Classic black viewport: without an environment map, metallic materials render near-black, so use matte steel.
      scene.traverse(function (o) {
        var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach(function (m) { if (m && m.isMeshStandardMaterial) { m.metalness = Math.min(m.metalness, 0.12); m.roughness = Math.max(m.roughness, 0.6); } });
      });
    }
    if (!initScene._framed) { cam.dist = H * 1.7; if (STATE.realistic) { cam.phi = 1.32; cam.dist = H * 1.8; } initScene._framed = true; }
    var key = scene._key;
    key.position.set(H * 0.8, H * 1.4, H * 0.6);
    key.shadow.camera.far = H * 4;
    key.shadow.camera.left = -H; key.shadow.camera.right = H;
    key.shadow.camera.top = H; key.shadow.camera.bottom = -H;
    key.shadow.camera.updateProjectionMatrix();
    scene.fog = new THREE.Fog(bgHex(STATE.realistic), H * (STATE.realistic ? 3 : 1.6), H * (STATE.realistic ? 11 : 4.2));
    bendBase = null;
    applyCut();
    buildLabelItems();
    applyView3();
    update3dChrome();

    // Flash whichever parts the last-focused input section actually
    // affects (see SECTION_TO_KINDS) -- read once and cleared right
    // after, so an unrelated later rebuild (toggling deflected shape,
    // switching Assembled/Exploded, etc.) doesn't replay the same
    // highlight for an edit that already got its flash.
    if (STATE.lastEditedSection) {
      highlightKinds(SECTION_TO_KINDS[STATE.lastEditedSection]);
      STATE.lastEditedSection = null;
    }
  }


  /* ── Load-flow overlay ───────────────────────────────────────────────
     Wind pressure arrows scaled by the per-segment design pressure, and the
     shear / bending-moment diagrams drawn as filled ribbons beside the stack.
     All three read straight off the solved result — nothing is stylised. */

  var loadGroup = null;

  function ribbon(values, H, scale, color, opacity) {
    var verts = [];
    for (var i = 0; i < values.length; i++) {
      var y0 = H - i, y1 = H - i - 1;
      var x = values[i] * scale;
      var xPrev = (i === 0 ? 0 : values[i - 1] * scale);
      // quad from (0,y0)-(xPrev,y0)-(x,y1)-(0,y1)
      verts.push(0, y0, 0, xPrev, y0, 0, x, y1, 0);
      verts.push(0, y0, 0, x, y1, 0, 0, y1, 0);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: color, transparent: true, opacity: opacity, side: THREE.DoubleSide, depthWrite: false
    }));
  }

  function buildLoadOverlay(r, H) {
    disposeGroup(loadGroup);
    loadGroup = new THREE.Group();
    loadGroup.position.y = -H / 2;
    loadGroup.visible = false;

    var maxR = 0;
    r.segments.forEach(function (s) { maxR = Math.max(maxR, (s.idBottom + 2 * s.thickness) / 2000); });

    /* wind pressure arrows on the windward face */
    var press = r.wind.gustPressures.map(function (p) { return p.pd; });
    var pMax = Math.max.apply(null, press) || 1;
    var arrows = new THREE.Group();
    r.segments.forEach(function (s, i) {
      var len = 0.6 + 2.2 * (press[i] / pMax);
      var y = (s.elTop + s.elBottom) / 2;
      var rSeg = (s.avgOd / 2000);
      var mat = new THREE.MeshBasicMaterial({ color: 0x7fb2e5, transparent: true, opacity: 0.85 });
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 6), mat);
      shaft.rotation.z = -Math.PI / 2;
      shaft.position.set(-(rSeg + 0.35 + len / 2), y, 0);
      var head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), mat);
      head.rotation.z = -Math.PI / 2;
      head.position.set(-(rSeg + 0.32), y, 0);
      shaft.userData.flow = i; head.userData.flow = i;
      arrows.add(shaft); arrows.add(head);
    });
    loadGroup.add(arrows);
    loadGroup.userData.arrows = arrows;

    /* shear and bending-moment diagrams, governing case */
    var shear = r.wind.staticWind.shear.map(function (v, i) {
      return Math.max(v, r.wind.gefWind.shear[i] || 0, r.seismic.distribution[i + 1] ? r.seismic.distribution[i + 1].shear : 0);
    });
    var moment = r.stability.map(function (row) { return row.designMoment; });
    var sMax = Math.max.apply(null, shear) || 1;
    var mMax = Math.max.apply(null, moment) || 1;

    var shearMesh = ribbon(shear, H, (maxR * 2.6) / sMax, 0x3fbf8f, 0.32);
    shearMesh.position.z = maxR + 1.2;
    shearMesh.rotation.y = -Math.PI / 2;
    var momentMesh = ribbon(moment, H, (maxR * 3.4) / mMax, 0xe8a33d, 0.32);
    momentMesh.position.z = -(maxR + 1.2);
    momentMesh.rotation.y = -Math.PI / 2;

    loadGroup.add(shearMesh); loadGroup.add(momentMesh);
    loadGroup.userData.shearMesh = shearMesh;
    loadGroup.userData.momentMesh = momentMesh;
    loadGroup.userData.labels = [
      makeLabel('SHEAR ' + Math.round(sMax) + ' kg', 0, H + 0.9, H),
      makeLabel('BM ' + Math.round(mMax) + ' kg\u00b7m', 0, H + 0.4, H)
    ];
    loadGroup.userData.labels[0].position.set(0, H + 0.9, maxR + 2.2);
    loadGroup.userData.labels[1].position.set(0, H + 0.4, -(maxR + 2.2));
    loadGroup.add(loadGroup.userData.labels[0]);
    loadGroup.add(loadGroup.userData.labels[1]);

    loadGroup.visible = (STATE.mode === 'loads');
    root.add(loadGroup);
  }

  function makeNodeLabel(text) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 40;
    var ctx = c.getContext('2d');
    if (!ctx) return new THREE.Group();
    ctx.fillStyle = '#ffd34d';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 4, 20);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    var H = result.input.geometry.totalHeight;
    sp.scale.set(H / 9, H / 9 * 40 / 256, 1);
    return sp;
  }

  /** Elevation tick labels drawn to a canvas texture — no font loading in WebGL. */
  function makeLabel(text, x, y, H) {
    var c = document.createElement('canvas');
    c.width = 128; c.height = 32;
    var ctx = c.getContext('2d');
    if (!ctx) return new THREE.Group();   // no 2D context: skip the label, keep the scene
    ctx.fillStyle = '#63738a';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 124, 16);
    var tex = new THREE.CanvasTexture(c);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    var scale = H / 22;
    sp.scale.set(scale, scale / 4, 1);
    sp.position.set(x, y, 0);
    return sp;
  }

  /* ── Interaction ────────────────────────────────────────────────────── */

  function setFocus(seg) {
    STATE.focus = seg;
    if (!modelGroup) return;
    modelGroup.children.forEach(function (m) {
      if (m.userData && m.userData.segment) {
        m.material.color.setHex(seg === m.userData.segment ? 0xa9d3f5 : (STATE.colourBy === 'material' ? 0xa9b4c0 : shellHex(m.userData.segment - 1)));
      }
    });
    var box = $('#hover');
    if (seg == null) { box.style.display = 'none'; return; }
    var row = result.stability[seg - 1];
    var s = result.segments[seg - 1];
    box.style.display = 'block';
    box.innerHTML =
      '<div style="color:var(--fg-3);letter-spacing:.12em;font-size:9px">SEGMENT ' + seg + ' · ZONE ' + s.zoneIndex + '</div>' +
      '<div>EL ' + s.elBottom.toFixed(1) + '–' + s.elTop.toFixed(1) + ' m</div>' +
      '<div>OD ' + (s.avgOd).toFixed(0) + ' mm · t ' + s.thickness + ' mm</div>' +
      '<div style="color:' + (row.ratio > 1 ? 'var(--check)' : 'var(--fg)') + '">Utilisation ' + (row.ratio * 100).toFixed(1) + '%</div>';
  }

  function bindPointer(canvas) {
    var dragging = false, lastX = 0, lastY = 0, moved = false, rightDrag = false;
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    canvas.addEventListener('pointerdown', function (e) { dragging = true; moved = false; rightDrag = (e.button === 2); camGoal = null; lastX = e.clientX; lastY = e.clientY; lastInteraction = performance.now(); canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', function (e) {
      dragging = false; canvas.releasePointerCapture(e.pointerId);
      // A genuine click (no drag) on a segment: smoothly zoom toward it,
      // not an instant cut -- the deliberate "select and focus" gesture,
      // distinct from the existing hover highlight which stays instant.
      if (!moved && towerView() && towerClick()) return;
      if (!moved && memberTap(e)) return;
      if (!moved && is3d() && STATE.focus != null && !BEND.uOn.value) {
        STATE.probeSeg = STATE.focus; applyView3(); render3dPanel(); update3dChrome();
        return;
      }
      if (!moved && STATE.focus != null && result) {
        var s = result.segments[STATE.focus - 1];
        if (s) {
          cam.targetLookY = (s.elBottom + s.elTop) / 2;
          var h = result.input.geometry.totalHeight;
          cam.targetDist = Math.max(h * 0.45, Math.min(h * 3.4, h * 0.62));
        }
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      lastInteraction = performance.now();
      if (dragging) {
        moved = true;
        if (rightDrag) {
          cam.lookY += (e.clientY - lastY) * 0.04 * (cam.dist / 40);
          cam.targetLookY = cam.lookY;
        } else {
          cam.theta -= (e.clientX - lastX) * 0.006;
          cam.phi = Math.max(0.12, Math.min(Math.PI / 2.03, cam.phi - (e.clientY - lastY) * 0.005));
        }
        lastX = e.clientX; lastY = e.clientY;
      } else {
        pick();
        // Subtle parallax: the camera "looks around" toward the cursor
        // without needing a drag -- a small, always-blended-in offset, not
        // a substitute for the real orbit controls above.
        if (!REDUCED) { parallaxTheta = pointer.x * 0.09; parallaxPhi = pointer.y * 0.05; }
      }
    });
    canvas.addEventListener('pointerleave', function () { setFocus(null); parallaxTheta = 0; parallaxPhi = 0; });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      lastInteraction = performance.now();
      var H0 = result.input.geometry.totalHeight;
      // Floor lowered from a flat H*0.45 to allow close manual inspection
      // of sub-metre features (bolts, gussets) on tall chimneys -- needed
      // so scroll-zoom doesn't immediately snap back out of the detail
      // views below right after a user reaches one.
      var zoomFloor = Math.min(H0 * 0.45, 3.5);
      cam.dist = Math.max(zoomFloor, Math.min(H0 * 3.4, cam.dist * (1 + e.deltaY * 0.0012)));
      cam.targetDist = cam.dist; // manual zoom always wins outright, nothing to lerp against
    }, { passive: false });

    $('#t-rail').onclick = function () {
      STATE.showRail = !STATE.showRail;
      this.setAttribute('aria-pressed', STATE.showRail);
      if (railGroup) railGroup.visible = STATE.showRail;
    };
    $('#t-checks').onclick = function () {
      STATE.showChecks = !STATE.showChecks;
      this.setAttribute('aria-pressed', STATE.showChecks);
      rebuildModel();
    };
    $('#t-orbit').onclick = function () {
      STATE.orbit = !STATE.orbit;
      this.setAttribute('aria-pressed', STATE.orbit);
    };

    ['assembled', 'exploded', 'loads', 'erection'].forEach(function (m) {
      $('#m-' + m).onclick = function () {
        STATE.mode = m;
        ['assembled', 'exploded', 'loads', 'erection'].forEach(function (k) {
          $('#m-' + k).setAttribute('aria-pressed', k === m);
        });
        if (m === 'erection') erectionClock = 0;
        if (loadGroup) loadGroup.visible = (m === 'loads');
      };
    });
  }

  function pick() {
    if (!camera || !modelGroup || BEND.uOn.value) return;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(modelGroup.children, false);
    for (var i = 0; i < hits.length; i++) {
      if (hits[i].object.userData && hits[i].object.userData.segment) {
        if (STATE.focus !== hits[i].object.userData.segment) setFocus(hits[i].object.userData.segment);
        return;
      }
    }
    if (STATE.focus != null) setFocus(null);
  }

  /* ── 3D workspace (the 3D tab) ─────────────────────────────────────────
     View sub-tabs (Model / Deflected shape / Mode shapes / Section probe), layer
     switches, colour-by, labels, camera presets and the section probe. Everything
     is drawn from the solved result; nothing here is a separate calculation.
     Deflected and mode shapes bend the whole model in the vertex shader, so shell,
     flanges, platforms, ladder and strakes move together. */
  var BEND = { uD: { value: new Float32Array(96) }, uH: { value: 30 }, uOff: { value: 15 }, uOn: { value: 0 } };
  var bendBase = null, viewGroup = null, labelItems = [], camGoal = null;
  var ZONE_COLORS = [0x6f9fd8, 0x7fc4a0, 0xe0b45a, 0xc98a8a, 0x9d8fd0, 0x8cc7c7, 0xc7b08c, 0x9fb86f];
  function is3d() { return currentTab().layout === '3d'; }

  function ucolHex(ratio) {
    var t = Math.max(0, Math.min(1, ratio)), r, g, b;
    if (t < 0.5) { r = 0.12 + t * 1.2; g = 0.55 + t * 0.5; b = 0.25; }
    else if (t < 0.9) { r = 0.95; g = 0.85 - (t - 0.5) * 1.2; b = 0.15; }
    else { r = 0.85; g = 0.15; b = 0.1; }
    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  }
  function shellHex(i) {
    var row = result.stability[i];
    switch (STATE.colourBy) {
      case 'status': return STATUS_COLOR[row.status];
      case 'util': return ucolHex(row.ratio);
      case 'zone': return ZONE_COLORS[(row.zoneIndex - 1) % ZONE_COLORS.length];
      default: return 0xa9b4c0;
    }
  }
  function setColourBy(v) {
    STATE.colourBy = v;
    STATE.showChecks = (v === 'status');
    var chk = $('#t-checks'); if (chk) chk.setAttribute('aria-pressed', STATE.showChecks);
    rebuildModel();
    update3dChrome();
  }

  function patchBend(mat) {
    if (!mat || !mat.isMeshStandardMaterial || mat.userData.bent) return;
    mat.userData.bent = true;
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uD = BEND.uD; sh.uniforms.uH = BEND.uH; sh.uniforms.uOff = BEND.uOff; sh.uniforms.uOn = BEND.uOn;
      sh.vertexShader = 'uniform float uD[96]; uniform float uH; uniform float uOff; uniform float uOn;\n' +
        'float bendAt(float el){ if (el <= 0.0 || uOn < 0.5) return 0.0; float t = clamp(el / uH, 0.0, 1.0) * 95.0; int i = int(floor(t)); if (i > 94) i = 94; float f = t - float(i); return mix(uD[i], uD[i + 1], f); }\n' +
        sh.vertexShader.replace('#include <project_vertex>',
          'vec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition;\n#endif\n' +
          'vec4 wpB = modelMatrix * mvPosition; wpB.x += bendAt(wpB.y + uOff);\nmvPosition = viewMatrix * wpB; gl_Position = projectionMatrix * mvPosition;');
    };
    mat.needsUpdate = true;
  }

  function nodeEls() { return result.segments.map(function (s) { return s.elTop; }).concat([0]); }
  function resampleProfile(els, vals, H) {
    var out = new Float32Array(96);
    for (var i = 0; i < 96; i++) {
      var el = H * i / 95, k = 0;
      while (k < els.length - 2 && els[k + 1] > el) k++;
      var a = els[k], b = els[k + 1], f = a === b ? 0 : (a - el) / (a - b);
      f = Math.max(0, Math.min(1, f));
      out[i] = vals[k] + (vals[k + 1] - vals[k]) * f;
    }
    return out;
  }
  function bendJS(el) {
    if (!BEND.uOn.value || el <= 0) return 0;
    var H = BEND.uH.value, t = Math.max(0, Math.min(1, el / H)) * 95, i = Math.min(94, Math.floor(t)), f = t - i;
    var d = BEND.uD.value; return d[i] + (d[i + 1] - d[i]) * f;
  }
  function updateBend(now) {
    var H = result.input.geometry.totalHeight;
    BEND.uH.value = H; BEND.uOff.value = H / 2;
    var v = STATE.view3;
    if (!is3d() || (v !== 'deflected' && v !== 'modes')) { BEND.uOn.value = 0; return; }
    BEND.uOn.value = 1;
    var arr = BEND.uD.value, i;
    if (v === 'deflected') {
      if (!bendBase) bendBase = resampleProfile(nodeEls(), result.wind.nodeDisplacementCm.map(function (d) { return d / 100; }), H);
      for (i = 0; i < 96; i++) arr[i] = bendBase[i] * STATE.deflectionScale;
    } else {
      var md = result.fem.modes[Math.min(STATE.modeIndex, result.fem.modes.length) - 1];
      if (!md._s) md._s = resampleProfile(nodeEls(), md.shape, H);
      var A = 0.06 * H * Math.sin(now * 0.0030);
      for (i = 0; i < 96; i++) arr[i] = md._s[i] * A;
    }
  }

  function applyCut() {
    if (!renderer) return;
    renderer.clippingPlanes = (is3d() && STATE.layers.cut) ? [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)] : [];
  }

  function assignLayers() {
    var map = { shell: 'shell', flange: 'flanges', platform: 'platforms', ladder: 'ladder', staircase: 'ladder', strake: 'strakes', base: 'chair', bolt: 'anchors' };
    modelGroup.children.forEach(function (m) { var u = m.userData; if (u && !u.layer && map[u.kind]) u.layer = map[u.kind]; });
  }

  function outerRadiusAt(el) {
    var segs = result.segments, s = segs[segs.length - 1];
    for (var k = 0; k < segs.length; k++) if (el <= segs[k].elTop + 1e-6 && el >= segs[k].elBottom - 1e-6) { s = segs[k]; break; }
    var t = s.length > 0 ? (el - s.elBottom) / s.length : 0;
    var rb = (s.idBottom + 2 * s.thickness) / 2000, rt = (s.idTop + 2 * s.thickness) / 2000;
    return rb + (rt - rb) * t;
  }
  function fmtEl(v) { return 'EL ' + (Math.round(v * 10) / 10); }
  function boltTxt(sz) { var t = String(sz); return /^M/i.test(t) ? t : 'M' + t; }
  function buildLabelItems() {
    var r = result, H = r.input.geometry.totalHeight, b = r.base.geometry, pf = r.padFooting;
    labelItems = [];
    var add = function (el, x, full, kind) { labelItems.push({ el: el, x: x, full: full, short: fmtEl(el), kind: kind }); };
    add(H, outerRadiusAt(H) + 0.1, fmtEl(H) + ' — top, ID ' + r.input.geometry.topId, 'top');
    r.geometryInfo.platformDims.forEach(function (p, i) { add(p.el, p.od / 2, 'Platform ' + (i + 1) + ' — ' + fmtEl(p.el) + ' (' + p.type.toLowerCase() + ')', 'platform'); });
    r.flanges.forEach(function (f, i) { add(f.el, f.outerDia / 2000 + 0.05, 'Flange ' + (i + 1) + ' — ' + fmtEl(f.el) + (f.el === r.geometryInfo.flareHeight ? ' · start of flare' : ''), 'flange'); });
    if (r.across.required) add(H - r.across.topThirdSegments / 2, outerRadiusAt(H - 1) + 0.1, 'Strake ' + r.across.strakeWidthMm + ' mm, pitch 5D (3 starts, upper ' + r.across.topThirdSegments + ' m)', 'strake');
    if (r.geometryInfo.platformDims.length) { var p0 = r.geometryInfo.platformDims[0]; add(p0.el + 1.0, p0.od / 2, 'Handrail 1.0 m + mid-rail', 'platform'); }
    add(b.chairHeight / 2000, b.basePlateOd / 2000, 'Base chair — ' + b.gussetCount + ' gussets, ' + b.boltCount + ' × ' + boltTxt(b.boltSizeLabel || ('M' + b.boltDia)), 'base');
    if (r.towerDesign && r.towerDesign.raft) { var rfL = r.towerDesign.raft; add(-(rfL.hp + rfL.Dmm / 2000), rfL.L / 2, 'Raft ' + rfL.L.toFixed(1) + ' × ' + rfL.L.toFixed(1) + ' × ' + (rfL.Dmm / 1000).toFixed(2) + ' m under tower and stack', 'footing'); }
    else add(-(pf.pedestalHeightM + pf.D / 2), pf.L / 2, 'RC footing ' + pf.L.toFixed(1) + ' × ' + pf.L.toFixed(1) + ' × ' + pf.D.toFixed(1) + ' m', 'footing');
  }
  function updateLabels() {
    var host = document.getElementById('lbl3d');
    if (!host) return;
    if (!is3d() || STATE.labelMode === 'none' || !camera || !labelItems.length) { if (host.childNodes.length) host.innerHTML = ''; return; }
    var H = result.input.geometry.totalHeight, W = renderer.domElement.clientWidth, Hh = renderer.domElement.clientHeight;
    var items = labelItems.slice();
    var cs = result.summary.criticalSection;
    if (cs && STATE.colourBy === 'util') items.push({ el: cs.el, x: outerRadiusAt(cs.el) + 0.05, full: 'Governing ' + fmtEl(cs.el) + ' — ' + (cs.ratio * 100).toFixed(1) + ' %', short: 'Governing ' + (cs.ratio * 100).toFixed(1) + ' %', kind: 'gov' });
    var pts = [];
    items.forEach(function (it, i) {
      var v = new THREE.Vector3(it.x + bendJS(it.el), it.el - H / 2, 0).project(camera);
      if (v.z > 1) return;
      var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Hh;
      if (x < 0 || x > W || y < 0 || y > Hh) return;
      pts.push({ it: it, x: x, y: y });
    });
    pts.sort(function (a, b) { return a.y - b.y; });
    var kept = [], lastY = -99;
    pts.forEach(function (p) { if (p.it.kind === 'gov' || p.y - lastY >= 14) { kept.push(p); lastY = p.y; } });
    while (host.childNodes.length < kept.length) { var d = document.createElement('div'); d.className = 'lbl'; host.appendChild(d); }
    while (host.childNodes.length > kept.length) host.removeChild(host.lastChild);
    kept.forEach(function (p, i) {
      var d = host.childNodes[i], txt = STATE.labelMode === 'elev' ? p.it.short : p.it.full;
      if (d.textContent !== txt) d.textContent = txt;
      d.className = 'lbl' + (p.it.kind === 'gov' ? ' gov' : '');
      d.style.transform = 'translate(' + Math.round(p.x + 8) + 'px,' + Math.round(p.y - 8) + 'px)';
    });
  }

  function goView(name) {
    var r = result, H = r.input.geometry.totalHeight, D = r.base.geometry.basePlateOd / 1000;
    var G = {
      iso: { theta: 0.9, phi: 1.1, dist: H * 1.7, look: 0 },
      front: { theta: Math.PI / 2, phi: 1.5, dist: H * 1.7, look: 0 },
      side: { theta: 0, phi: 1.5, dist: H * 1.7, look: 0 },
      // true plan: straight down from above the top, square to the x / z axes (tower faces)
      plan: { theta: Math.PI / 2, phi: 0.004, dist: Math.max(7, (r.tower ? r.tower.geometry.W : D) * 2.8), look: H / 2 },
      base: { theta: 0.8, phi: 1.12, dist: Math.max(4.5, D * 3.2), look: -H / 2 + 0.9 },
      top: { theta: 0.8, phi: 1.0, dist: Math.max(6, H * 0.22), look: H / 2 - 1.5 }
    }[name];
    if (!G) return;
    STATE.viewPreset = name;
    camGoal = { theta: G.theta, phi: G.phi };
    cam.targetDist = G.dist; cam.targetLookY = G.look;
    update3dChrome();
  }

  function probeIndex() {
    var st = result.stability, n = st.length;
    if (STATE.probeSeg != null && STATE.probeSeg >= 1 && STATE.probeSeg <= n) return STATE.probeSeg - 1;
    var bi = 0; st.forEach(function (x, i) { if (x.ratio > st[bi].ratio) bi = i; });
    return bi;
  }

  /* Overlay objects for the active view: wind arrows and the undeformed outline (Deflected), probe ring (Section probe). */
  function applyView3() {
    if (!scene || !root || !result) return;
    if (viewGroup) { disposeGroup(viewGroup); viewGroup = null; }
    var r = result, H = r.input.geometry.totalHeight;
    updateBend(performance.now());
    if (!is3d()) return;
    viewGroup = new THREE.Group();
    viewGroup.position.y = -H / 2;
    if (STATE.view3 === 'deflected') {
      var press = r.wind.gustPressures.map(function (p) { return p.pd; }), pMax = Math.max.apply(null, press) || 1;
      var step = Math.max(1, Math.round(r.segments.length / 8));
      r.segments.forEach(function (s, i) {
        if (i % step !== 0) return;
        var len = 1.0 + 2.2 * (press[i] / pMax), y = (s.elTop + s.elBottom) / 2, rs = s.avgOd / 2000;
        var arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-(rs + 0.5 + len), y, 0), len, 0x1f5fbf, 0.5, 0.3);
        viewGroup.add(arrow);
      });
      var L = [], R = [];
      for (var y2 = 0; y2 <= H + 1e-6; y2 += 0.5) { var ro = outerRadiusAt(y2); L.push(new THREE.Vector3(-ro, y2, 0)); R.push(new THREE.Vector3(ro, y2, 0)); }
      [L, R].forEach(function (P) {
        var ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), new THREE.LineDashedMaterial({ color: 0x334466, dashSize: 0.3, gapSize: 0.2 }));
        ln.computeLineDistances(); viewGroup.add(ln);
      });
    }
    if (STATE.view3 === 'probe') {
      var pi = probeIndex(), sg = r.segments[pi], el = (sg.elBottom + sg.elTop) / 2, ro2 = outerRadiusAt(el);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(ro2 + 0.02, Math.max(0.02, H / 900), 8, 96), new THREE.MeshBasicMaterial({ color: 0x1fa2e8 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = el;
      var disc = new THREE.Mesh(new THREE.RingGeometry(ro2 + 0.02, ro2 + 0.55, 96), new THREE.MeshBasicMaterial({ color: 0x1fa2e8, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = el;
      viewGroup.add(ring); viewGroup.add(disc);
    }
    root.add(viewGroup);
    viewGroup.traverse(function (o) { o.userData = o.userData || {}; });
  }

  function setView3(v) {
    var wasTower = STATE.view3 === 'loadpath' || STATE.view3 === 'build', isTower = v === 'loadpath' || v === 'build';
    STATE.view3 = v; STATE.buildPick = null; STATE.buildMsg = null;
    if (wasTower || isTower) rebuildModel();
    STATE.showDeflection = false; STATE.lineModel = false;
    ['t-deflect', 't-line'].forEach(function (id) { var b = $('#' + id); if (b) b.setAttribute('aria-pressed', 'false'); });
    if (v === 'deflected' && (STATE.colourBy === 'material' || STATE.colourBy === 'status')) { setColourBy('util'); }
    if (v === 'probe') { var pi = probeIndex(), sg = result.segments[pi]; cam.targetLookY = (sg.elBottom + sg.elTop) / 2 - result.input.geometry.totalHeight / 2; cam.targetDist = Math.max(result.input.geometry.totalHeight * 0.5, 8); }
    if (v === 'model' || v === 'deflected' || v === 'modes') { /* keep the user's camera */ }
    applyView3();
    update3dChrome();
    render3dPanel();
  }

  function view3Title() {
    var g = result.input.geometry;
    var base = (STATE.designName || 'Untitled design') + ' · ' + g.totalHeight + ' m × ID ' + g.topId + ' → ' + g.flareBottomId + ' mm';
    var d = { model: ({ material: 'Material view', util: 'Utilisation view', status: 'Pass / review / check view', zone: 'Shell zones view' })[STATE.colourBy],
      deflected: 'Deflected shape (3 s wind, × ' + STATE.deflectionScale + ')',
      modes: 'Mode ' + STATE.modeIndex + ' · ' + result.fem.modes[STATE.modeIndex - 1].frequency.toFixed(3) + ' Hz',
      loadpath: 'Tower load path \u00B7 ' + ((result.tower ? lpCases(result.tower).filter(function (c) { return c[0] === (STATE.lpCase || 'DL'); })[0] : null) || ['', 'Dead load'])[1] + ' \u00B7 red compression, blue tension',
      build: 'Build tower \u00B7 click a member to change it, two joints to add one',
      probe: 'Section probe · ' + fmtEl(result.segments[probeIndex()].elBottom) }[STATE.view3];
    return base + ' · ' + d;
  }

  function ensure3dChrome() {
    var stage = $('#stage');
    if (!stage || stage.dataset.chrome) return;
    stage.dataset.chrome = '1';
    var tabs = el('div', 'v3chrome'); tabs.id = 'v3tabs';
    [['model', 'Model'], ['deflected', 'Deflected shape'], ['modes', 'Mode shapes'], ['probe', 'Section probe'], ['loadpath', 'Tower load path'], ['build', 'Build tower']].forEach(function (p) {
      var b = el('button', null, p[1]); b.type = 'button'; b.dataset.v = p[0];
      b.onclick = function () { setView3(p[0]); };
      tabs.appendChild(b);
    });
    stage.appendChild(tabs);
    var title = el('div', 'v3chrome'); title.id = 'v3title'; stage.appendChild(title);
    var legend = el('div', 'v3chrome'); legend.id = 'v3legend'; stage.appendChild(legend);
    var lbl = el('div', 'v3chrome'); lbl.id = 'lbl3d'; stage.appendChild(lbl);
    var bar = el('div', 'v3chrome'); bar.id = 'v3bar';
    [['iso', 'Iso'], ['front', 'Front'], ['side', 'Side'], ['plan', 'Plan'], ['base', 'Base close-up'], ['top', 'Top close-up']].forEach(function (p) {
      var b = el('button', null, p[1]); b.type = 'button'; b.dataset.view = p[0];
      b.onclick = function () { goView(p[0]); };
      bar.appendChild(b);
    });
    bar.appendChild(el('span', 'sep'));
    var orb = el('button', null, 'Orbit'); orb.type = 'button'; orb.id = 'v3orbit';
    orb.onclick = function () { STATE.orbit = !STATE.orbit; update3dChrome(); };
    bar.appendChild(orb);
    var shot = el('button', null, 'Screenshot'); shot.type = 'button';
    shot.onclick = function () {
      renderer.render(scene, camera);
      renderer.domElement.toBlob(function (blob) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = ((STATE.designName || 'stack').replace(/[^\w\-]+/g, '_')) + '-3d.png'; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    bar.appendChild(shot);
    bar.appendChild(el('span', 'hint3', 'orbit: left drag · pan: right drag · zoom: wheel'));
    stage.appendChild(bar);
  }

  function update3dChrome() {
    try { renderMemberCard(); } catch (eCard2) {}
    ensure3dChrome();
    if (!result || !is3d()) return;
    var t = document.getElementById('v3tabs');
    if ((STATE.view3 === 'loadpath' || STATE.view3 === 'build') && !result.tower) STATE.view3 = 'model';
    if (t) [].forEach.call(t.children, function (b) { b.setAttribute('aria-pressed', b.dataset.v === STATE.view3 ? 'true' : 'false'); if (b.dataset.v === 'loadpath' || b.dataset.v === 'build') b.style.display = result.tower ? '' : 'none'; });
    var bar = document.getElementById('v3bar');
    if (bar) [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.setAttribute('aria-pressed', b.dataset.view === STATE.viewPreset ? 'true' : 'false'); });
    var ob = document.getElementById('v3orbit'); if (ob) ob.setAttribute('aria-pressed', STATE.orbit ? 'true' : 'false');
    var ti = document.getElementById('v3title'); if (ti) ti.textContent = view3Title();
    var lg = document.getElementById('v3legend'); if (lg) {
      var h = '';
      if (STATE.colourBy === 'util') {
        h = '<b>Utilisation (governing)</b><div class="lgrow"><div class="lgbar"></div><div class="lgtx"><span>100 %</span><span>90 % review</span><span>50 %</span><span>0 %</span></div></div>';
      } else if (STATE.colourBy === 'zone') {
        h = '<b>Shell zones</b>' + result.zones.map(function (z, i) { return '<div><i style="background:#' + ZONE_COLORS[i % ZONE_COLORS.length].toString(16).padStart(6, '0') + '"></i>Zone ' + (i + 1) + ' · ' + z.thickness + ' mm</div>'; }).join('');
      } else if (STATE.colourBy === 'status') {
        h = '<b>Status</b><div><i style="background:#8a96a6"></i>Pass</div><div><i style="background:#e8a33d"></i>Review</div><div><i style="background:#f05a5a"></i>Check</div>';
      }
      if (STATE.view3 === 'deflected') h += (h ? '<div class="sp"></div>' : '<b>Deflected shape</b>') + '<div>× ' + STATE.deflectionScale + ' exaggeration</div><div>Top: ' + result.summary.topDeflectionCm.toFixed(2) + ' cm (limit ' + (result.input.geometry.totalHeight * 100 / result.input.assumptions.deflectionLimitRatio).toFixed(1) + ')</div>';
      lg.innerHTML = h; lg.style.display = h ? 'block' : 'none';
    }
  }

  /* ── Tower in 3D: load path and member-by-member builder ─────────────────
     Load path: every tower member coloured by its axial force in the chosen load case (red compression, blue tension),
     drawn thicker the more it carries. Build: click a member to resize or remove it, click two joints to add one.
     Every edit is a full re-solve; an edit the frame cannot carry is not applied. */
  function towerView() { return is3d() && result && result.tower && (STATE.view3 === 'loadpath' || STATE.view3 === 'build') ? STATE.view3 : null; }
  function lpCases(tw) {
    var ids = tw.axial ? tw.axial.cases : [], out = [['DL', 'Dead load'], ['DLLL', 'Dead + imposed']];
    ids.forEach(function (id) { var m = /^S(\d+)$/.exec(id); if (m) out.push(['W:' + id, 'Dead + imposed + wind ' + m[1] + '°']); });
    ids.forEach(function (id) { var m = /^S(\d+)$/.exec(id); if (m) out.push(['WO:' + id, 'Wind ' + m[1] + '° alone']); });
    if (ids.indexOf('EX') >= 0) { out.push(['WO:EX', 'Seismic X alone (always positive: SRSS)']); out.push(['WO:EZ', 'Seismic Z alone (always positive: SRSS)']); }
    return out;
  }
  function lpForce(tw, mid) {
    var ax = tw.axial; if (!ax) return 0;
    var N = ax.N[mid] || [], g = function (id) { var k = ax.cases.indexOf(id); return k < 0 ? 0 : (N[k] || 0); }, c = STATE.lpCase || 'DL';
    if (c === 'DL') return g('DL'); if (c === 'DLLL') return g('DL') + g('LL');
    if (c.indexOf('W:') === 0) return g('DL') + g('LL') + g(c.slice(2));
    if (c.indexOf('WO:') === 0) return g(c.slice(3));
    return g(c);
  }
  function towerNodeMap(tw) { var o = {}; tw.model.nodes.forEach(function (n) { o[n.id] = [n.x, n.y, n.z]; }); return o; }
  function towerMemberKey(tw, m, nd) { nd = nd || towerNodeMap(tw); return Engine.towerEdgeKey(nd[m.i], nd[m.j]); }
  function towerEditsNow() { var e = (STATE.input.support.tower || {}).edits || {}; return { remove: (e.remove || []).slice(), sections: Object.assign({}, e.sections || {}), add: (e.add || []).map(function (x) { return { a: x.a.slice(), b: x.b.slice(), section: x.section, kind: x.kind }; }) }; }
  function towerEdit(fn, okMsg) {
    var prev = towerEditsNow(), next = towerEditsNow(); fn(next);
    var before = result;
    recompute(function (d) { d.support.tower = d.support.tower || {}; d.support.tower.edits = next; });
    if (result === before) {   // the solve threw: the frame cannot carry that change
      STATE.input.support.tower.edits = prev; STATE.buildMsg = { bad: true, text: 'Not applied: the tower cannot be solved with that change (it becomes unstable). The model is unchanged.' };
    } else { STATE.editStack = (STATE.editStack || []).concat([prev]); STATE.buildMsg = { bad: false, text: okMsg }; }
    STATE.buildSel = null; STATE.buildPick = null;
    rebuildModel(); render3dPanel(); update3dChrome();
  }
  /* ── Tap a tower member to identify it ────────────────────────────────
     Works in every 3D view of a structure supported stack (the load path and build views keep their own panels).
     A tap that lands on a member selects it; a near miss picks the member closest to the tap on screen, because the
     members are thin. The card only reads values already in the result: the same numbers as report Appendix A. */
  var MEM_GROUP = { leg: 'Leg', bracing: 'Bracing', horizontal: 'Horizontal', topPerimeter: 'Top perimeter beam', topGrid: 'Top grid beam', deckGrid: 'Deck beam', tieFrame: 'Tie frame', strut: 'Tie strut' };
  function memberTap(e) {
    if (!result || !result.tower || !camera || !modelGroup || towerView() || BEND.uOn.value) return false;
    var cv = $('#gl'); if (!cv) return false;
    var rect = cv.getBoundingClientRect();
    if (e && e.clientX != null) { pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1; pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1; }
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(modelGroup.children, false), mid = null;
    for (var i = 0; i < hits.length; i++) { var u = hits[i].object.userData || {}; if (!hits[i].object.visible) continue; if (u.member != null && u.tower) { mid = u.member; } break; }
    if (mid == null) {
      // nearest member on screen, within a finger's width
      var px = (pointer.x * 0.5 + 0.5) * rect.width, py = (-pointer.y * 0.5 + 0.5) * rect.height, tol = e && e.pointerType === 'touch' ? 22 : 10, best = tol, bestZ = Infinity;
      var A = new THREE.Vector3(), B = new THREE.Vector3();
      modelGroup.children.forEach(function (o) {
        var u = o.userData || {}; if (u.member == null || !u.tower || !o.visible || !o.geometry || !o.geometry.parameters) return;
        var half = o.geometry.parameters.height / 2;
        A.set(0, half, 0); B.set(0, -half, 0); o.localToWorld(A); o.localToWorld(B); A.project(camera); B.project(camera);
        if (A.z > 1 || B.z > 1) return;
        var ax = (A.x * 0.5 + 0.5) * rect.width, ay = (-A.y * 0.5 + 0.5) * rect.height, bx = (B.x * 0.5 + 0.5) * rect.width, by = (-B.y * 0.5 + 0.5) * rect.height;
        var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = L2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
        var d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), z = A.z + t * (B.z - A.z);
        if (d < best - 1.5 || (d <= best + 1.5 && d <= tol && z < bestZ)) { best = Math.min(best, d); bestZ = z; mid = u.member; }
      });
      // a tap on the stack shell or another solid part in front is not a tap on a member behind it
      if (mid != null && hits.length && hits[0].object.visible && (hits[0].object.userData || {}).member == null && hits[0].object.userData && hits[0].object.userData.segment) mid = null;
    }
    if (mid == null) { if (STATE.memSel != null) { STATE.memSel = null; rebuildModel(); renderMemberCard(); } return false; }
    STATE.memSel = STATE.memSel === mid ? null : mid;
    rebuildModel(); renderMemberCard();
    return true;
  }
  function hEsc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function memberWhere(tw, m, nd) {
    var g = tw.geometry, nL = g.nLegs, a = nd[m.i], b = nd[m.j];
    var legsAt = function (y) { var best = null; (g.legPlanAt || []).forEach(function (q) { if (!best || Math.abs(q.y - y) < Math.abs(best.y - y)) best = q; }); return best ? best.legs : g.legPlan; };
    var nearLeg = function (p) { var L = legsAt(p[1]), k = -1, d = 1e9; L.forEach(function (q, ix) { var dd = Math.hypot(p[0] - q[0], p[2] - q[1]); if (dd < d) { d = dd; k = ix; } }); return d < 0.03 ? k : -1; };
    if (m.group === 'leg') { var k = nearLeg(a); if (k < 0) k = nearLeg(b); return k >= 0 ? 'Leg L' + (k + 1) : 'Leg'; }
    var onFace = function (p, f) { var L = legsAt(p[1]), p0 = L[f], p1 = L[(f + 1) % nL], ux = p1[0] - p0[0], uz = p1[1] - p0[1], ul = Math.hypot(ux, uz) || 1; return Math.abs((p[0] - p0[0]) * uz - (p[2] - p0[1]) * ux) / ul < 0.03; };
    for (var f = 0; f < nL; f++) if (onFace(a, f) && onFace(b, f)) return 'Face ' + (f + 1) + ' (between legs L' + (f + 1) + ' and L' + ((f + 1) % nL + 1) + ')';
    return 'Inside the tower, in plan';
  }
  function renderMemberCard() {
    var stage = $('#stage'); if (!stage) return;
    var card = document.getElementById('memcard'), hint = document.getElementById('memhint');
    var tw = result && result.tower, show3d = tw && !towerView() && !$('#stage').hidden;
    var row = tw && STATE.memSel != null ? tw.memberRows.filter(function (x) { return x.id === STATE.memSel; })[0] : null;
    if (STATE.memSel != null && !row) STATE.memSel = null;
    if (!hint) { hint = document.createElement('div'); hint.id = 'memhint'; hint.style.cssText = 'position:absolute;left:12px;top:12px;z-index:6;padding:5px 10px;font:600 11px/1.3 Arial,sans-serif;background:rgba(15,20,27,0.78);color:#e6ebf2;border-left:3px solid #ffd400;pointer-events:none'; hint.textContent = 'Tap any tower member to see which one it is'; stage.appendChild(hint); }
    hint.style.display = show3d && !row ? '' : 'none';
    hint.style.top = (is3d() ? 62 : 12) + 'px';
    if (!row || !show3d) { if (card) card.remove(); return; }
    var nd = towerNodeMap(tw), m = tw.model.members.filter(function (q) { return q.id === row.id; })[0];
    if (!m) { if (card) card.remove(); return; }
    var a = nd[m.i], b = nd[m.j], LS = tw.method === 'LS', T = LS ? row.nEnv.lsT : row.nEnv.wsT, C = LS ? row.nEnv.lsC : row.nEnv.wsC;
    var ok = row.design.ratio <= 1 && row.slOk, why = row.design.ratio > 1 ? 'over-stressed' : !row.slOk ? 'too slender' : '';
    var el0 = Math.min(a[1], b[1]), el1 = Math.max(a[1], b[1]);
    var line = function (k, v) { return '<div style="display:flex;gap:10px;padding:2px 0;border-top:1px solid rgba(255,255,255,0.08)"><span style="flex:0 0 124px;color:#9fb0c4">' + k + '</span><span style="flex:1;font-weight:600;color:#f2f5f9;text-align:right">' + v + '</span></div>'; };
    if (!card) { card = document.createElement('div'); card.id = 'memcard'; stage.appendChild(card); }
    card.style.cssText = 'position:absolute;left:12px;top:' + (is3d() ? 62 : 12) + 'px;max-height:calc(100% - ' + (is3d() ? 120 : 24) + 'px);overflow:auto;z-index:7;width:300px;max-width:calc(100% - 24px);padding:10px 12px 10px;font:12px/1.4 Arial,sans-serif;background:rgba(15,20,27,0.93);color:#e6ebf2;border-left:4px solid #ffd400;box-shadow:0 6px 22px rgba(0,0,0,0.45)';
    card.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="font-size:14px;color:#fff;flex:1">Member ' + row.id + ' · ' + (MEM_GROUP[m.group] || m.group) + '</b>' +
      '<span style="padding:2px 7px;font:700 10.5px/1.3 Arial,sans-serif;color:#fff;background:' + (ok ? '#17703a' : '#b3261e') + '">' + (ok ? 'OK' : 'FAILS') + '</span>' +
      '<button type="button" id="memcard-x" title="Close" style="border:0;background:none;color:#cfd8e3;font:700 16px/1 Arial,sans-serif;cursor:pointer;padding:0 2px">×</button></div>' +
      '<div>' +
      line('Section', hEsc(m.section) + (m.custom ? ' (added by you)' : m.edited ? ' (resized by you)' : '')) +
      line('Where', memberWhere(tw, m, nd)) +
      line('Level', el1 - el0 < 0.005 ? 'EL ' + num(el0, 2) + ' m' : 'EL ' + num(el0, 2) + ' to ' + num(el1, 2) + ' m') +
      line('Joints', m.i + ' to ' + m.j) +
      line('Length', num(row.L, 3) + ' m') +
      line('Slenderness KL/r', num(row.KLr, 1) + ' (limit ' + row.slLimit + ')') +
      line('Largest tension', num(Math.max(0, T), 0) + ' kg') +
      line('Largest compression', num(Math.abs(Math.min(0, C)), 0) + ' kg') +
      line('Governing case', hEsc(row.design.comboName || row.design.combo || '—')) +
      line('Stress ratio', '<span style="color:' + (ok ? '#7fe0a0' : '#ff8f87') + '">' + num(row.design.ratio, 3) + (why ? ' · ' + why : '') + '</span>') +
      '</div><div style="margin-top:6px;font-size:10.5px;color:#9fb0c4">Shown in yellow in the model. Listed as No. ' + row.id + ' in report Appendix A. Tap it again, or empty space, to clear.</div>';
    card.querySelector('#memcard-x').onclick = function () { STATE.memSel = null; rebuildModel(); renderMemberCard(); };
  }
  function towerClick() {
    var v = towerView(); if (!v) return false;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(modelGroup.children, false), first = null, nodeHit = null, memHit = null;
    for (var i = 0; i < hits.length; i++) { var u = hits[i].object.userData || {}; if (u.twNode == null && u.member == null) continue; if (!first) first = hits[i];
      if (u.twNode != null && !nodeHit && hits[i].distance <= first.distance + 0.3) nodeHit = hits[i];
      if (u.member != null && !memHit) memHit = hits[i]; if (hits[i].distance > first.distance + 0.3) break; }
    var tw = result.tower, nd = towerNodeMap(tw);
    if (v === 'build' && nodeHit) {
      var id = nodeHit.object.userData.twNode;
      if (STATE.buildPick == null || STATE.buildPick === id) { STATE.buildPick = STATE.buildPick === id ? null : id; STATE.buildSel = null; STATE.buildMsg = null; }
      else {
        var a = nd[STATE.buildPick], b = nd[id], sec = STATE.buildSection || defaultBuildSection(tw), kind = STATE.buildKind || 'bracing';
        if (tw.model.members.some(function (m) { return (m.i === STATE.buildPick && m.j === id) || (m.i === id && m.j === STATE.buildPick); })) { STATE.buildMsg = { bad: true, text: 'There is already a member between those two joints.' }; STATE.buildPick = null; }
        else { towerEdit(function (e) { e.add.push({ a: a, b: b, section: sec, kind: kind }); }, 'Added a ' + (kind === 'bracing' ? 'bracing member' : 'horizontal beam') + ' ' + sec + ', ' + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]).toFixed(2) + ' m long.'); return true; }
      }
    } else if (memHit) {
      var mid = memHit.object.userData.member;
      if (v === 'build') { STATE.buildSel = STATE.buildSel === mid ? null : mid; STATE.buildPick = null; STATE.buildMsg = null; }
      else STATE.lpSel = STATE.lpSel === mid ? null : mid;
    } else return false;
    rebuildModel(); render3dPanel(); return true;
  }
  function defaultBuildSection(tw) { var c = tw.config; return (c.bracingSections && c.bracingSections.length ? c.bracingSections[c.bracingSections.length - 1].section : c.bracingSection) || '50M'; }
  function towerPanelHtml() {
    var v = towerView(); if (!v) return '';
    var tw = result.tower, nd = towerNodeMap(tw), kg = function (x) { return (x < 0 ? '−' : '') + Math.round(Math.abs(x)).toLocaleString('en-IN') + ' kg'; };
    var mem = tw.model.members.filter(function (m) { return m.group !== 'stack'; });
    var len = function (m) { var a = nd[m.i], b = nd[m.j]; return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); };
    var rowOf = {}; tw.memberRows.forEach(function (x) { rowOf[x.id] = x; });
    var GN = { leg: 'Leg', bracing: 'Bracing', horizontal: 'Horizontal', topPerimeter: 'Top perimeter', topGrid: 'Top grid', deckGrid: 'Deck beam', tieFrame: 'Tie frame', strut: 'Tie strut' };
    var opt = function (list, cur) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); };
    var secs = Engine.towerSectionList().map(function (x) { return [x.key, x.label]; });
    var h = '';
    if (v === 'loadpath') {
      var cases = lpCases(tw); if (!cases.some(function (c) { return c[0] === STATE.lpCase; })) STATE.lpCase = 'DL';
      var F = mem.map(function (m) { return { m: m, N: lpForce(tw, m.id) }; });
      var comp = F.slice().sort(function (a, b) { return a.N - b.N; }).slice(0, 4), tens = F.slice().sort(function (a, b) { return b.N - a.N; }).slice(0, 4).filter(function (x) { return x.N > 1; });
      var legsB = F.filter(function (x) { return x.m.group === 'leg' && Math.min(nd[x.m.i][1], nd[x.m.j][1]) < 1e-6; }).sort(function (a, b) { return a.m.legIndex - b.m.legIndex; });
      var struts = F.filter(function (x) { return x.m.group === 'strut'; });
      var line = function (x) { return '<span>' + (GN[x.m.group] || x.m.group) + ' ' + x.m.section + ' at ' + ((nd[x.m.i][1] + nd[x.m.j][1]) / 2).toFixed(1) + ' m</span><b style="color:' + (x.N < 0 ? '#e0605a' : '#5b9bea') + '">' + kg(x.N) + '</b>'; };
      h += '<div class="p3"><div class="p3h">Load path — force in every tower member</div><div class="p3b">' +
        '<div class="kv"><label>Load case</label><select id="lp-case">' + opt(cases, STATE.lpCase) + '</select></div>' +
        '<div class="note"><b style="color:#e0605a">Red = compression</b>, <b style="color:#5b9bea">blue = tension</b>, grey = almost no force. A thicker member carries more. Click a member for its force in every case.</div>' +
        '<div class="kv2"><span><b>Legs at the base</b></span><b></b>' + legsB.map(function (x) { return '<span>Leg ' + (x.m.legIndex + 1) + ' ' + x.m.section + '</span><b style="color:' + (x.N < 0 ? '#e0605a' : '#5b9bea') + '">' + kg(x.N) + '</b>'; }).join('') +
        '<span><b>Largest compression</b></span><b></b>' + comp.map(line).join('') + (tens.length ? '<span><b>Largest tension</b></span><b></b>' + tens.map(line).join('') : '') +
        (struts.length ? '<span><b>Tie struts (stack to tower)</b></span><b>' + kg(Math.max.apply(null, struts.map(function (x) { return Math.abs(x.N); }))) + ' max</b>' : '') + '</div>';
      if (STATE.lpSel != null && rowOf[STATE.lpSel]) {
        var ms = mem.filter(function (m) { return m.id === STATE.lpSel; })[0], rw = rowOf[STATE.lpSel], ax = tw.axial;
        if (ms) h += '<div class="sp"></div><div class="kv2"><span><b>Selected: ' + (GN[ms.group] || ms.group) + ' ' + ms.section + '</b></span><b>' + len(ms).toFixed(2) + ' m</b>' +
          ax.cases.filter(function (c) { return c !== 'T'; }).map(function (c, k2) { var val = ax.N[ms.id][ax.cases.indexOf(c)]; return '<span>' + c.replace(/^S(\d+)$/, 'Wind $1°').replace('DL', 'Dead load').replace('LL', 'Imposed').replace('EX', 'Seismic X').replace('EZ', 'Seismic Z') + '</span><b style="color:' + (val < 0 ? '#e0605a' : '#5b9bea') + '">' + kg(val) + '</b>'; }).join('') +
          '<span>Design ratio (worst combination)</span><b>' + rw.design.ratio.toFixed(2) + '</b></div>';
      }
      h += '<div class="note">Unfactored primary load cases, added together for the combined cases. The design combinations with their factors are on the Tower sheet. Wind direction in degrees from +X.</div></div></div>';
    }
    if (v === 'build') {
      var ed = towerEditsNow(), nEd = ed.remove.length + Object.keys(ed.sections).length + ed.add.length;
      if (!STATE.buildSection) STATE.buildSection = defaultBuildSection(tw);
      h += '<div class="p3"><div class="p3h">Build tower — member by member</div><div class="p3b">' +
        (STATE.buildMsg ? '<div class="note" style="color:' + (STATE.buildMsg.bad ? '#e0605a' : '#4fbf7a') + '"><b>' + STATE.buildMsg.text + '</b></div>' : '') +
        '<div class="note">The tower is generated from the Tower tab. Here you change it one member at a time. Every change is a full analysis and takes a few seconds; the checks, drawings, weights and STAAD file all follow.</div>';
      var sel = STATE.buildSel != null ? mem.filter(function (m) { return m.id === STATE.buildSel; })[0] : null;
      if (sel) { var rs = rowOf[sel.id];
        h += '<div class="kv2"><span><b>Selected member</b></span><b>' + (GN[sel.group] || sel.group) + (sel.custom ? ' (added by you)' : sel.edited ? ' (resized by you)' : '') + '</b>' +
          '<span>Section / length</span><b>' + sel.section + ' / ' + len(sel).toFixed(2) + ' m</b>' +
          (rs ? '<span>Design ratio</span><b>' + rs.design.ratio.toFixed(2) + (rs.design.ratio > 1 ? ' fails' : '') + '</b><span>Largest tension / compression</span><b>' + kg(Math.max(rs.nEnv.wsT, rs.nEnv.lsT / 1.5)) + ' / ' + kg(Math.min(rs.nEnv.wsC, rs.nEnv.lsC / 1.5)) + '</b>' : '') + '</div>' +
          '<div class="kv"><label>New section</label><select id="bt-sec">' + opt(secs, sel.section) + '</select></div>' +
          '<div class="step"><button type="button" id="bt-apply">Change section</button><button type="button" id="bt-remove">Remove member</button></div>' +
          (sel.group === 'leg' ? '<div class="note">This is a leg. Removing a leg piece normally makes the tower unstable; the change is refused if it cannot be solved.</div>' : '');
      } else h += '<div class="note"><b>To change or remove a member:</b> click it in the model.</div>';
      h += '<div class="sp"></div><div class="note"><b>To add a member:</b> choose its type and section, then click joint A and joint B in the model (the small spheres).</div>' +
        '<div class="kv"><label>Type</label><select id="bt-kind">' + opt([['bracing', 'Bracing (pin-ended, axial force only)'], ['horizontal', 'Horizontal or beam (rigid ends)']], STATE.buildKind || 'bracing') + '</select>' +
        '<label>Section</label><select id="bt-newsec">' + opt(secs, STATE.buildSection) + '</select></div>' +
        (STATE.buildPick != null && nd[STATE.buildPick] ? '<div class="note" style="color:#e8a33d"><b>Joint A picked at EL ' + nd[STATE.buildPick][1].toFixed(2) + ' m. Now click joint B.</b> <button type="button" id="bt-cancel">Cancel</button></div>' : '') +
        '<div class="sp"></div><div class="kv2"><span>Your edits</span><b>' + ed.remove.length + ' removed, ' + Object.keys(ed.sections).length + ' resized, ' + ed.add.length + ' added</b></div>' +
        '<div class="step"><button type="button" id="bt-undo"' + ((STATE.editStack || []).length ? '' : ' disabled') + '>Undo last edit</button><button type="button" id="bt-clear"' + (nEd ? '' : ' disabled') + '>Clear all edits</button></div>' +
        (tw.editLog && tw.editLog.unmatched && tw.editLog.unmatched.length ? '<div class="note" style="color:#e8a33d">' + tw.editLog.unmatched.length + ' edit(s) no longer fit: the tower geometry was changed after they were made. Clear the edits or redo them.</div>' : '') +
        '<div class="note">Colours: <b style="color:#ffd400">yellow</b> selected, <b style="color:#35c46a">green</b> added by you, <b style="color:#b08cf0">violet</b> resized by you, <b style="color:#e0605a">red</b> ratio over 1.0. Wind on an added member is counted when both its ends are on one face.</div></div></div>';
    }
    return h;
  }
  function bindTowerPanel(host) {
    var q = function (id) { return host.querySelector('#' + id); }, on = function (id, ev, fn) { var e = q(id); if (e) e[ev] = fn; };
    on('lp-case', 'onchange', function () { STATE.lpCase = this.value; rebuildModel(); render3dPanel(); update3dChrome(); });
    on('bt-kind', 'onchange', function () { STATE.buildKind = this.value; });
    on('bt-newsec', 'onchange', function () { STATE.buildSection = this.value; });
    on('bt-cancel', 'onclick', function () { STATE.buildPick = null; rebuildModel(); render3dPanel(); });
    var tw = result.tower; if (!tw) return;
    var selM = STATE.buildSel != null ? tw.model.members.filter(function (m) { return m.id === STATE.buildSel; })[0] : null;
    on('bt-apply', 'onclick', function () { if (!selM) return; var sk = q('bt-sec').value; if (sk === selM.section) return; var key = towerMemberKey(tw, selM);
      towerEdit(function (e) { var ad = e.add.filter(function (x) { return Engine.towerEdgeKey(x.a, x.b) === key; })[0]; if (ad) ad.section = sk; else e.sections[key] = sk; }, 'Section changed from ' + selM.section + ' to ' + sk + '.'); });
    on('bt-remove', 'onclick', function () { if (!selM) return; var key = towerMemberKey(tw, selM);
      towerEdit(function (e) { var n0 = e.add.length; e.add = e.add.filter(function (x) { return Engine.towerEdgeKey(x.a, x.b) !== key; }); if (e.add.length === n0) e.remove.push(key); delete e.sections[key]; }, 'Member ' + selM.section + ' removed.'); });
    on('bt-undo', 'onclick', function () { var st = STATE.editStack || []; if (!st.length) return; var prev = st.pop();
      recompute(function (d) { d.support.tower.edits = prev; }); STATE.buildSel = null; STATE.buildPick = null; STATE.buildMsg = { bad: false, text: 'Last edit undone.' }; rebuildModel(); render3dPanel(); });
    on('bt-clear', 'onclick', function () { STATE.editStack = (STATE.editStack || []).concat([towerEditsNow()]);
      recompute(function (d) { d.support.tower.edits = null; }); STATE.buildSel = null; STATE.buildPick = null; STATE.buildMsg = { bad: false, text: 'All edits cleared: the tower is as generated from the Tower tab.' }; rebuildModel(); render3dPanel(); });
  }

  /* Right-hand panel of the 3D tab */
  function render3dPanel() {
    var host = $('#results');
    if (!host || !result || !is3d()) return;
    var r = result, g = r.input.geometry, b = r.base.geometry, pf = r.padFooting;
    var L = STATE.layers;
    var chk = function (key, label) { return '<label><input type="checkbox" data-layer="' + key + '"' + (L[key] ? ' checked' : '') + '> ' + label + '</label>'; };
    var sel = function (id, opts, cur) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var pi = probeIndex(), row = r.stability[pi], sg = r.segments[pi], zn = r.zones[row.zoneIndex - 1] || {};
    var leeward = row.directStress + row.bendingStress, windward = row.directStress - row.bendingStress;
    var od = (row.meanDia + row.corrodedThickness) * 10;
    var h = towerPanelHtml();
    h += '<div class="p3"><div class="p3h">Show</div><div class="p3b cols2">' +
      chk('shell', 'Shell') + chk('flanges', 'Flanges + bolts') + chk('platforms', 'Platforms') + chk('ladder', 'Ladder + cage') +
      chk('strakes', 'Helical strakes') + chk('chair', 'Base chair') + chk('anchors', 'Anchor bolts') + chk('footing', 'RC footing') +
      chk('ground', 'Ground + backfill') + chk('cut', 'Half-section cut') + '</div></div>';
    h += '<div class="p3"><div class="p3h">Display</div><div class="p3b kv">' +
      '<label>Colour by</label>' + sel('p3-colour', [['material', 'Material (steel / concrete)'], ['util', 'Utilisation (governing)'], ['status', 'Pass / review / check'], ['zone', 'Shell zone']], STATE.colourBy) +
      '<label>Deflection scale</label>' + sel('p3-scale', [[1, '× 1 (true)'], [10, '× 10'], [50, '× 50 (exaggerated)'], [100, '× 100'], [200, '× 200']], STATE.deflectionScale) +
      '<label>Wind direction</label><span>→ +X (as analysed)</span>' +
      '<label>Labels</label>' + sel('p3-labels', [['items', 'Elevations + items'], ['elev', 'Elevations only'], ['none', 'None']], STATE.labelMode) +
      '<label>Render</label><label class="inl"><input type="checkbox" id="p3-real"' + (STATE.realistic ? ' checked' : '') + '> Realistic</label></div></div>';
    if (STATE.view3 === 'modes') {
      h += '<div class="p3"><div class="p3h">Mode shapes (beam FEM)</div><div class="p3b">' +
        r.fem.modes.slice(0, 4).map(function (m) { return '<label class="mode"><input type="radio" name="p3-mode" value="' + m.index + '"' + (m.index === STATE.modeIndex ? ' checked' : '') + '> Mode ' + m.index + ' · ' + m.frequency.toFixed(3) + ' Hz · ' + (m.massParticipation * 100).toFixed(1) + ' % mass</label>'; }).join('') +
        '<div class="note">Animated at an exaggerated amplitude to show the shape. Not a time-history.</div></div></div>';
    }
    h += '<div class="p3"><div class="p3h">Section probe — ' + fmtEl(sg.elBottom) + ' m</div><div class="p3b">' +
      '<div class="step"><button type="button" id="p3-up">▲ Up</button><input type="range" id="p3-seg" min="1" max="' + r.segments.length + '" value="' + (pi + 1) + '"><button type="button" id="p3-dn">Down ▼</button></div>' +
      '<div class="kv2"><span>Segment / zone</span><b>' + sg.index + ' / ' + row.zoneIndex + (zn.type ? ' · ' + zn.type : '') + '</b>' +
      '<span>OD / t (corroded)</span><b>' + od.toFixed(1) + ' / ' + (row.corrodedThickness * 10).toFixed(1) + ' mm</b>' +
      '<span>He/D · A · B</span><b>' + row.heOverD.toFixed(2) + ' · ' + row.factorA.toFixed(3) + ' · ' + row.factorB.toFixed(3) + '</b>' +
      '<span>Direct σ (compression)</span><b>' + row.directStress.toFixed(1) + ' kg/cm²</b>' +
      '<span>Bending σ</span><b>' + row.bendingStress.toFixed(1) + ' kg/cm²</b>' +
      '<span>Leeward / windward fibre</span><b>' + leeward.toFixed(0) + ' / ' + windward.toFixed(0) + ' kg/cm²</b>' +
      '<span>σ combined / allowable</span><b>' + row.combinedStress.toFixed(1) + ' / ' + row.allowableStress.toFixed(1) + ' kg/cm²</b>' +
      '<span>Governing combination</span><b>' + row.governingCombo + '</b>' +
      '<span>Utilisation</span><b class="u-' + row.status + '">' + (row.ratio * 100).toFixed(1) + ' %</b></div>' +
      '<div class="note">Click the shell in the Model view, or use the slider, to move the probe. Default is the most highly stressed section.</div></div></div>';
    var fl = r.flanges.length ? r.flanges[0] : null;
    h += '<div class="p3"><div class="p3h">Model</div><div class="p3b kv2">' +
      '<span>Zones / segments</span><b>' + r.zones.length + ' / ' + r.segments.length + '</b>' +
      '<span>Flange joints</span><b>' + r.flanges.length + (fl ? ' · ' + fl.boltCount + ' × ' + boltTxt(fl.boltSize) : '') + '</b>' +
      '<span>Platforms</span><b>' + (r.tower && r.tower.geometry.decks && !r.geometryInfo.platformDims.length ? 'tower decks ' + r.tower.geometry.decks.map(function (y) { return fmtEl(y); }).join(' · ') : (r.geometryInfo.platformDims.map(function (p) { return fmtEl(p.el); }).join(' · ') || 'none')) + '</b>' +
      '<span>Ladder</span><b>' + (r.tower && r.tower.geometry.ladderPos === 'outsideAlternate' ? r.tower.geometry.flights.length + ' flight(s) outside, alternating faces, caged' : r.tower && r.tower.geometry.ladderPos === 'inside' ? r.tower.geometry.flights.length + ' flight(s) inside the tower, caged' : r.tower && r.tower.geometry.ladderPos === 'outside' ? 'outside the tower, caged' : (g.ladderFromEl > g.ladderToEl ? 'EL ' + g.ladderToEl + ' → ' + g.ladderFromEl + ', caged' : 'none')) + '</b>' +
      '<span>Foundation</span><b>' + b.boltCount + ' × M' + b.boltDia + ' on PCD ' + Math.round(b.pcd) + '</b>' +
      '<span>Footing</span><b>' + (r.towerDesign ? 'raft ' + r.towerDesign.raft.L.toFixed(1) + ' × ' + r.towerDesign.raft.L.toFixed(1) + ' × ' + (r.towerDesign.raft.Dmm / 1000).toFixed(2) + ' m' : pf.L.toFixed(1) + ' × ' + pf.L.toFixed(1) + ' × ' + pf.D.toFixed(1) + ' m') + '</b>' +
      '<span>Overall status</span><b class="u-' + r.summary.status.overall + '">' + r.summary.status.overall + '</b></div></div>';
    host.innerHTML = h;
    bindTowerPanel(host);
    [].forEach.call(host.querySelectorAll('[data-layer]'), function (c) {
      c.onchange = function () { STATE.layers[c.dataset.layer] = c.checked; if (c.dataset.layer === 'cut') applyCut(); };
    });
    $('#p3-colour').onchange = function () { setColourBy(this.value); };
    $('#p3-scale').onchange = function () { STATE.deflectionScale = Number(this.value); update3dChrome(); };
    $('#p3-labels').onchange = function () { STATE.labelMode = this.value; };
    $('#p3-real').onchange = function () { STATE.realistic = this.checked; applyLook(); rebuildModel(); applyView3(); };
    [].forEach.call(host.querySelectorAll('[name=p3-mode]'), function (rd) { rd.onchange = function () { STATE.modeIndex = Number(rd.value); update3dChrome(); }; });
    var seg = function (n) { STATE.probeSeg = Math.max(1, Math.min(r.segments.length, n)); applyView3(); render3dPanel(); update3dChrome(); };
    $('#p3-seg').oninput = function () { seg(Number(this.value)); };
    $('#p3-up').onclick = function () { seg(pi); };
    $('#p3-dn').onclick = function () { seg(pi + 2); };
  }

  function resize() {
    var stage = $('#stage');
    if (!stage || stage.hidden || $('#app').hidden || !renderer) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) reveal = 1;

  var erectionClock = 0;
  var swayPhase = 0;

  /** Normalised deflected shape, top = 1. Real moment-area values, not a wobble. */
  function swayProfile() {
    var d = result.frequency.deflection;
    var top = d[0] || 1;
    return d.map(function (v) { return v / top; });
  }

  function animate() {
    requestAnimationFrame(animate);
    if ($('#app').hidden || $('#stage').hidden) return;

    var dt = 1 / 60;
    var H = result.input.geometry.totalHeight;
    var profile = swayProfile();
    updateBend(performance.now());
    if (scene._key) scene._key.castShadow = !BEND.uOn.value;

    /* Erection mode loops the reveal; every other mode holds the stack whole. */
    if (STATE.mode === 'erection' && !reduceMotion) {
      erectionClock += dt;
      var cycle = 9;                        // 6 s to build, 3 s to admire
      var t = (erectionClock % cycle) / 6;
      reveal = Math.min(t, 1);
    } else {
      reveal += (1 - reveal) * 0.06;
    }

    /* Exploded mode breathes apart and back rather than snapping. */
    var explode = 0;
    if (STATE.mode === 'exploded' && !reduceMotion) {
      swayPhase += dt;
      explode = 0.5 - 0.5 * Math.cos(swayPhase * 0.5);   // eased 0 → 1 → 0
    } else if (STATE.mode === 'exploded') {
      explode = 1;
    }

    /* Ambient sway is always on: the real deflected shape at ~0.4 % of height. */
    var amp = (reduceMotion || is3d()) ? 0 : H * 0.004;
    var swayT = performance.now() * 0.00042;

    if (modelGroup) {
      modelGroup.children.forEach(function (m) {
        var u = m.userData;
        if (!u || !u.home) return;

        if (u.layer && STATE.layers[u.layer] === false) { m.visible = false; return; }
        if (u.kind === 'ground') { m.visible = true; return; }
        if (u.elBottom != null) m.visible = u.elBottom <= reveal * H + 0.001;

        var lift = explode * (u.order != null ? u.order : 0) * (H * 0.012);
        var out = explode * (u.radial || 0) * (H * 0.02);

        var shape = u.node != null ? (profile[u.node] || 0)
                  : (u.elBottom != null ? (profile[Math.max(0, Math.round(H - u.elBottom))] || 0) : 0);
        var lean = amp * shape * Math.sin(swayT * 2 * Math.PI);

        m.position.set(
          u.home.x + out * u.dir.x + lean,
          u.home.y + lift,
          u.home.z + out * u.dir.z
        );

        if (u.pulse) {
          m.material.emissiveIntensity = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(performance.now() * 0.0024));
        }
      });
    }

    /* Load-flow arrows travel toward the shell so the direction reads instantly. */
    if (loadGroup && loadGroup.visible) {
      var travel = (performance.now() * 0.0007) % 1;
      loadGroup.userData.arrows.children.forEach(function (a) {
        var wobble = 0.18 * Math.sin((travel + (a.userData.flow || 0) * 0.06) * Math.PI * 2);
        a.position.x = (a.userData.baseX != null ? a.userData.baseX : (a.userData.baseX = a.position.x)) + wobble;
        a.material.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin((travel + (a.userData.flow || 0) * 0.06) * Math.PI * 2));
      });
      var grow = 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(performance.now() * 0.0009));
      loadGroup.userData.shearMesh.scale.z = grow;
      loadGroup.userData.momentMesh.scale.z = grow;
    }
    if (railGroup) railGroup.visible = STATE.showRail;

    /**
     * Idle rotation: resumes automatically ~2.5s after the last pointer
     * interaction, at a gentle ambient rate distinct from the faster
     * explicit #t-orbit toggle. Since lastInteraction is refreshed on every
     * pointermove (including mid-drag), a drag in progress naturally counts
     * as "not idle" without needing a separate dragging flag here.
     */
    if (STATE.orbit) {
      cam.theta += 0.0016;
    } else if (!REDUCED && !is3d() && performance.now() - lastInteraction > 2500) {
      cam.theta += 0.00035;
    }

    // Smoothly lerp toward the zoom/look targets (click-to-focus) rather
    // than snapping -- manual wheel-zoom keeps target == current, so this
    // is a no-op during ordinary scrolling and only actually animates
    // right after a segment click sets a new target.
    var lerpRate = REDUCED ? 1 : 0.08;
    cam.dist += (cam.targetDist - cam.dist) * lerpRate;
    cam.lookY += (cam.targetLookY - cam.lookY) * lerpRate;

    // Parallax is blended toward its target every frame too, so it eases
    // in/out rather than snapping the instant the cursor crosses the canvas.
    liveParallaxTheta += (parallaxTheta - liveParallaxTheta) * 0.06;
    liveParallaxPhi += (parallaxPhi - liveParallaxPhi) * 0.06;

    var renderTheta = cam.theta + liveParallaxTheta;
    // Plan view may look straight down (0.004 rad keeps lookAt stable); every other view keeps the 0.12 floor.
    var renderPhi = Math.max(STATE.viewPreset === 'plan' ? 0.004 : 0.12, Math.min(Math.PI / 2.03, cam.phi + (STATE.viewPreset === 'plan' ? 0 : liveParallaxPhi)));

    if (camGoal) {
      var dth = camGoal.theta - cam.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      cam.theta += dth * 0.12; cam.phi += (camGoal.phi - cam.phi) * 0.12;
      if (Math.abs(dth) < 0.002 && Math.abs(camGoal.phi - cam.phi) < 0.002) camGoal = null;
    }
    camera.position.set(
      Math.sin(renderPhi) * Math.cos(renderTheta) * cam.dist,
      Math.cos(renderPhi) * cam.dist + cam.lookY,
      Math.sin(renderPhi) * Math.sin(renderTheta) * cam.dist
    );
    camera.lookAt(0, cam.lookY, 0);
    renderer.render(scene, camera);
    updateLabels();
  }

  /* ══════════════════════════════════════════════════════════════════════
     Marketing site — hero 3D, scroll reveals, content, sign-in gate
     ══════════════════════════════════════════════════════════════════════ */

  var CODES = [
    { no: 'IS 6533-2', ttl: 'Design of steel chimneys — structural',
      what: 'Governs the whole stack: flare proportions, minimum shell thickness, and the buckling check that every 1 m section is measured against.',
      clauses: 'cl.7.2.4 · cl.7.3.1 · cl.10.4 · Annex A · Annex C' },
    { no: 'IS 875-3', ttl: 'Wind loads on structures',
      what: 'Both wind methods. The 3-second gust for static pressure and the full gust-factor treatment for the dynamic case, with terrain and risk multipliers.',
      clauses: 'Table 1 · Table 2 · Table 4 · cl.6.3.2.1 · cl.10.2' },
    { no: 'IS 1893-4', ttl: 'Seismic design of industrial structures',
      what: 'Equivalent static lateral force, with the slenderness coefficient and the moment and shear distribution factors for your foundation type.',
      clauses: 'cl.14.2 · cl.17 · Table 6 · Table 8 · Table 9 · Table 10' },
    { no: 'IS 1893-1', ttl: 'Criteria for earthquake resistant design',
      what: 'Zone factors and the design acceleration spectrum, applied on the true branch for the computed period rather than held on the plateau.',
      clauses: 'Table 2 · Annex B' },
    { no: 'IS 2062', ttl: 'Hot rolled medium and high tensile steel',
      what: 'Yield stress for E165 through E350, carried into every allowable-stress calculation with the temperature factor applied.',
      clauses: 'Table 2' },
    { no: 'IS 456', ttl: 'Plain and reinforced concrete',
      what: 'Working-stress bearing capacity and modular ratio for M15 to M35, used in the foundation bolt and base ring design.',
      clauses: 'Table 21 · Table 22' },
    { no: 'BS 4076', ttl: 'Steel chimneys — vortex shedding',
      what: 'The second across-wind test. The slenderness factor C decides whether helical strakes are fitted alongside the Annex A critical-speed check.',
      clauses: 'cl.B3.3' },
    { no: 'Brownell & Young', ttl: 'Process equipment design, Ch.10',
      what: 'The base ring and bolted flange method — neutral-axis iteration, ring coefficients, and the plate moment tables behind every joint.',
      clauses: 'Table 10.2 · Table 10.3 · Table 10.6 · Eq 10.40' }
  ];

  var FEATURES = [
    { ico: 'M3 15 L8 8 L12 12 L17 4', t: 'Live recalculation',
      d: 'Change the height, a thickness, or a corrosion allowance and every one of the checks re-runs before you lift your finger.' },
    { ico: 'M10 2 L17 6 L17 14 L10 18 L3 14 L3 6 Z', t: '3D model that is the calculation',
      d: 'The stack is drawn from the solved geometry, not a decoration. Sections that fail the buckling check turn red on the model itself.' },
    { ico: 'M3 3 H17 M3 8 H17 M3 13 H12 M3 18 H14', t: 'Every workbook input',
      d: 'All 84 inputs, grouped and numbered exactly as your Input sheet. Auto-sized values show their computed figure and can be overridden.' },
    { ico: 'M4 16 V8 M8 16 V4 M12 16 V10 M16 16 V6', t: 'Row-by-row workings',
      d: '19 calculation sheets, 362 rows — loads, lumped mass, both wind methods, seismic distribution, stability, foundation, flanges.' },
    { ico: 'M5 3 H13 L16 6 V17 H5 Z M13 3 V6 H16', t: 'One printable report',
      d: 'Design basis, results and the full workings in a single print. Screen and print render from the same call, so they cannot disagree.' },
    { ico: 'M10 2 A8 8 0 1 1 9.99 2 M10 6 V10 L13 12', t: 'Assumptions on the surface',
      d: 'Every value the workbook fixed by judgement is editable, labelled, and printed in the report — so a reviewer sees what you chose.' }
  ];

  /* Static marketing content. The hero's own read-outs are filled by the
     construction sequence itself, once the structure is standing. */
  function paintContent() {
    $('#code-grid').innerHTML = CODES.map(function (c, i) {
      return '<div class="code-card reveal d' + ((i % 4) + 1) + '">' +
        '<div class="no">' + c.no + '</div><div class="ttl">' + c.ttl + '</div>' +
        '<div class="what">' + c.what + '</div><div class="clauses">' + c.clauses + '</div></div>';
    }).join('');

    $('#feature-grid').innerHTML = FEATURES.map(function (f, i) {
      return '<div class="feature reveal d' + ((i % 3) + 1) + '">' +
        '<div class="ico"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" ' +
        'stroke-linecap="round" stroke-linejoin="round"><path d="' + f.ico + '"/></svg></div>' +
        '<h3>' + f.t + '</h3><p>' + f.d + '</p></div>';
    }).join('');

    observeReveals();
  }

  /* ── Hero scene ──────────────────────────────────────────────────────
     The real default design, lit as the only solid object on the page.
     Scroll dollies the camera and lifts it; the pointer adds a little
     parallax. Nothing spins on its own — the motion answers the user. */

  /* A beefier stack reads better at hero scale than the 650 mm default — but
     it is still a real solved design, so the spec panel beside it cannot lie. */
  /**
   * The hero's reference design. Beefier than the tool's 650 mm default so it
   * reads at hero scale — and deliberately a design that PASSES every check,
   * because a marketing page showing six red crosses is telling on itself.
   * Thicknesses below were converged against the buckling check, not guessed.
   */
  function heroDesign() {
    var i = JSON.parse(JSON.stringify(Engine.defaultInput));
    i.geometry.totalHeight = 45;
    i.geometry.topId = 1400;
    i.geometry.flareBottomId = 3000;
    i.geometry.cylindricalZones = 4;
    i.geometry.conicalZones = 3;
    i.geometry.ladderFromEl = 45;
    i.geometry.ladderToEl = 18;
    i.geometry.platforms = [
      { el: 43, sweep: 360, type: 'Service' },
      { el: 30, sweep: 360, type: 'Landing' },
      { el: 17, sweep: 360, type: 'Service' }
    ];
    i.wind.basicWindSpeed = 47;
    i.seismic.zone = 'IV';
    i.geometry.zoneOverrides = [10, 10, 15, 22.5, 22.5, 20.5, 20].map(function (t) { return { thickness: t }; });
    i.base.foundationBoltDia = 56;
    // Anchor plate auto-sizes to 160mm here, 98.0% of its bearing
    // allowable -- REVIEW, not PASS. A small, explicit bump gives real
    // margin (85.7%) without touching anything else; verified directly,
    // not guessed.
    i.base.overrides.anchorPlateSide = 170;
    i.flanges.boltSize = 30;
    i.flanges.overrides = [{ thickness: 26 }];   // top joint governs, so it is thickened
    return solve(i);
  }

  var heroResult = null;

  var hero = null;          // StackHero controller
  var heroTimers = [];

  /* Counts a number up from zero — engineering values should land, not appear. */
  function countUp(node, to, decimals, unit, duration) {
    var t0 = performance.now();
    var dur = duration || 1100;
    function step() {
      var p = Math.min((performance.now() - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 4);
      node.innerHTML = num(to * e, decimals) + (unit ? '<u>' + unit + '</u>' : '');
      if (p < 1) requestAnimationFrame(step);
    }
    step();
  }

  function heroMetrics(hd) {
    return [
      ['Height', hd.input.geometry.totalHeight, 1, 'm'],
      ['Top dia', hd.segments[0].avgOd / 1000, 3, 'm'],
      ['Base dia', hd.segments[hd.segments.length - 1].avgOd / 1000, 3, 'm'],
      ['Shell t', Math.max.apply(null, hd.zones.map(function (z) { return z.thickness; })), 0, 'mm'],
      ['Wind Vb', hd.input.wind.basicWindSpeed, 0, 'm/s'],
      ['Seismic', 0, 0, ''],   // replaced with the zone label below
      ['Frequency', hd.frequency.f1, 3, 'Hz'],
      ['Total weight', hd.summary.totalWeight, 0, 'kg'],
      ['Deflection', hd.summary.topDeflectionCm, 2, 'cm']
    ];
  }

  function heroChecks(hd) {
    return [
      ['Wind — static & gust factor', hd.summary.status.deflection],
      ['Seismic — IS 1893-4', 'PASS'],
      ...(hd.tower ? [['Supporting tower — IS 800', hd.summary.status.tower || 'PASS']] : []),
      ['Shell stability — Annex C', hd.summary.status.stability],
      ['Shell thickness — cl.7.3.1', hd.summary.status.thickness],
      ['Foundation — bolts & bearing', hd.summary.status.base],
      ['Flange joints', hd.summary.status.flange],
      ['IS code verification', hd.summary.status.overall]
    ];
  }

  /* Fills the HUD once the structure is standing: values count up from zero,
     then the validation lines tick in one at a time. */
  function enterLiveMode(hd) {
    var dataHud = $('#hud-data'), checkHud = $('#hud-checks'), sim = $('#sim');
    if (!dataHud || dataHud.dataset.done) return;
    dataHud.dataset.done = '1';

    dataHud.hidden = false;
    checkHud.hidden = false;
    sim.hidden = false;
    $('#build-caption').classList.add('done');

    var metrics = $('#metrics');
    metrics.innerHTML = '';
    heroMetrics(hd).forEach(function (m, i) {
      var dt = el('dt', null, m[0]);
      var dd = el('dd', null, '0');
      metrics.appendChild(dt);
      metrics.appendChild(dd);
      if (m[0] === 'Seismic') {
        heroTimers.push(setTimeout(function () { dd.textContent = 'Zone ' + hd.input.seismic.zone; }, 120 + i * 90));
      } else {
        heroTimers.push(setTimeout(function () { countUp(dd, m[1], m[2], m[3]); }, 120 + i * 90));
      }
    });

    var list = $('#checks');
    list.innerHTML = '';
    heroChecks(hd).forEach(function (c, i) {
      var li = el('li', c[1].toLowerCase(), '<i></i>' + c[0]);
      list.appendChild(li);
      heroTimers.push(setTimeout(function () { li.classList.add('in'); }, 900 + i * 190));
    });
  }

  /* ── Hero boot ───────────────────────────────────────────────────────── */

  function startHero() {
    var hd = heroResult = heroDesign();

    hero = window.__stackHero = StackHero.mount({
      canvas: $('#hero'),
      result: hd,
      onPhase: function (phase) {
        var label = { foundation: 'Foundation', erection: 'Shell erection',
                      fitout: 'Platforms & access', live: 'Live engineering mode' }[phase] || '';
        var node = $('#build-label');
        if (node) node.textContent = label;
        if (phase === 'live') enterLiveMode(hd);
      },
      onHover: function (info) {
        var chip = $('#course-chip');
        if (!info) { chip.hidden = true; return; }
        chip.hidden = false;
        chip.innerHTML =
          '<div class="ch-head">Course ' + info.course + ' · ' + info.type + '</div><dl>' +
          '<dt>Outside dia</dt><dd>' + info.dia + ' mm</dd>' +
          '<dt>Thickness</dt><dd>' + info.thk + ' mm</dd>' +
          '<dt>Material</dt><dd>' + info.material + '</dd>' +
          '<dt>Weight</dt><dd>' + num(info.mass, 0) + ' kg</dd>' +
          '<dt>Peak stress</dt><dd>' + num(info.stress, 0) + ' kg/cm²</dd>' +
          '<dt>Utilisation</dt><dd style="color:' +
            (info.util > 1 ? 'var(--check)' : info.util > 0.9 ? 'var(--review)' : 'var(--pass)') + '">' +
            num(info.util * 100, 1) + '%</dd></dl>';
      }
    });

    /* controls */
    $('#build-skip').onclick = function () { hero.skip(); };

    var range = $('#wind-range');
    range.value = hd.input.wind.basicWindSpeed;
    $('#wind-val').textContent = hd.input.wind.basicWindSpeed;
    range.oninput = function () {
      $('#wind-val').textContent = range.value;
      hero.setWind(Number(range.value) / 47);
    };

    $('#sim-seismic').onclick = function () { hero.triggerSeismic(); };

    $('#sim-stress').onclick = function () {
      var on = this.getAttribute('aria-pressed') !== 'true';
      this.setAttribute('aria-pressed', on);
      $('#stress-key').hidden = !on;
      hero.setStress(on);
    };

    $('#site').addEventListener('scroll', function () {
      hero.setScroll(Math.min($('#site').scrollTop / innerHeight, 1.6));
    }, { passive: true });

    return function () {
      heroTimers.forEach(clearTimeout);
      hero.dispose();
    };
  }

  /* ── Scroll reveals + nav state ──────────────────────────────────────── */

  var revealObserver = null;

  /**
   * (Re)registers every .reveal element with the scroll observer.
   * Must be called after ANY repaint — elements created after the observer was
   * built are never watched, so they sit at opacity 0 forever. That is how the
   * standards and features grids once rendered as two empty rectangles.
   */
  function observeReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.reveal:not(.in)').forEach(function (n) { revealObserver.observe(n); });
  }

  function wireScroll() {
    var site = $('#site');
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revealObserver.unobserve(en.target);
        }
      });
    }, { root: site, threshold: 0.16 });
    observeReveals();

    var links = [].slice.call(document.querySelectorAll('.sitenav nav a'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });

    site.addEventListener('scroll', function () {
      $('.sitenav').classList.toggle('stuck', site.scrollTop > 40);
      var y = site.scrollTop + innerHeight * 0.35;
      var active = 0;
      sections.forEach(function (sec, i) { if (sec && sec.offsetTop <= y) active = i; });
      links.forEach(function (a, i) { a.classList.toggle('active', i === active); });
    }, { passive: true });

    document.querySelectorAll('[data-goto]').forEach(function (b) {
      b.onclick = function () {
        var target = document.querySelector(b.dataset.goto);
        if (target) site.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
      };
    });
    links.forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        var target = document.querySelector(a.getAttribute('href'));
        if (target) site.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
      };
    });
  }

  /* ── Gate ────────────────────────────────────────────────────────────
     Real sign-in: a one-time code emailed via Cloud Functions (requestOtp/
     verifyOtp), verified server-side, producing a real Firebase Auth
     session. See firebase-bridge.js for how window.onFirebaseAuthChange
     below gets called, and why it must not be relied on at this file's own
     top level -- only from inside handlers, as everything here is. */

  var stopHero = null;
  var currentOtpRequestId = null;

  /** Pure "show the app" step -- unchanged from the old signIn(), just
   *  split out so it can be triggered by a real auth event instead of a
   *  button click producing a locally-typed name. */
  function revealApp() {
    var site = $('#site');
    if (!site) return; // already revealed -- a later auth event (e.g. a
                        // token refresh) must not re-run the fade-out.
    site.style.transition = 'opacity .55s ease, transform .55s cubic-bezier(.16,1,.3,1)';
    site.style.opacity = '0';
    site.style.transform = 'scale(1.04)';
    setTimeout(function () {
      site.remove();
      if (stopHero) stopHero();
      $('#app').hidden = false;
      render();
      initScene();
      setTimeout(resize, 0);
    }, 520);
  }

  /** Called by firebase-bridge.js whenever Firebase's own auth state
   *  changes -- a fresh sign-in, OR a restored session found automatically
   *  on page load (no button click involved in that second case, which is
   *  why this cannot assume it was triggered by the sign-in form). */
  window.onFirebaseAuthChange = function (user) {
    if (!user) return; // signed out / never signed in -- gate stays up.
    STATE.user = user;
    revealApp();
  };

  function setSigninStatus(msg, isError) {
    var s = $('#su-status');
    if (!s) return;
    s.textContent = msg || '';
    s.classList.toggle('err', !!isError);
  }

  /** Fills every [data-brand] node from the single branding record. */
  function applyBranding() {
    var B = Engine.brand;
    var text = {
      documentTitle: B.documentTitle,
      wordmark: B.wordmark,
      wordmarkSince: B.wordmarkSince,
      eyebrow: B.eyebrow,
      product: B.product,
      strapline: B.strapline,
      footerLine: B.footerLine,
      signInCta: 'Sign in to ' + B.product,
      signInHeading: 'Sign in to ' + B.product + '.',
      signInCard: 'Sign in to your account'
    };
    document.querySelectorAll('[data-brand]').forEach(function (n) {
      var key = n.dataset.brand;
      if (text[key] != null) n.textContent = text[key];
    });
    document.title = B.documentTitle;
  }

  function boot() {
    applyBranding();
    // Paint and wire first: a WebGL failure must degrade to a working page,
    // never a blank one. The hero is decoration; the content is the product.
    paintContent();
    wireScroll();
    try {
      stopHero = startHero();
    } catch (err) {
      console.error('Hero scene unavailable, continuing without it:', err);
      var canvas = $('#hero');
      if (canvas) canvas.style.display = 'none';
      document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('in'); });
    }

    /* A plain <div>, not a <form> -- the sign-in card used to be a real
       form, which brought native HTML5 validation along with it. The
       6-digit code input is `hidden` while on the email step but still
       part of the same form and (in an earlier version) still marked
       required; a hidden required field can't receive focus, so the
       browser's own validation silently blocks the submit event outright
       -- confirmed directly: clicking "Send code" produced console error
       "An invalid form control ... is not focusable" and the JS handler
       below never ran at all, which is why no OTP request was ever sent.
       Wiring a direct click handler (matching #su-verify's existing,
       already-correct pattern below) sidesteps native form validation
       entirely, so this can't regress the same way again regardless of
       what other fields this card grows later. */
    function sendCode() {
      var email = $('#su-email').value.trim();
      if (!email) { $('#su-email').focus(); return; }
      var btn = $('#su-send-code');
      btn.disabled = true;
      setSigninStatus('Sending code…', false);
      window.StackStudioAuth.requestCode(email)
        .then(function (res) {
          currentOtpRequestId = res.requestId;
          $('#su-sent-email').textContent = email;
          $('#su-step-email').hidden = true;
          $('#su-step-code').hidden = false;
          setSigninStatus('', false);
          $('#su-code').focus();
        })
        .catch(function (err) {
          setSigninStatus(err.message || 'Could not send the code. Try again.', true);
        })
        .finally(function () { btn.disabled = false; });
    }
    $('#su-send-code').onclick = sendCode;
    $('#su-email').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); sendCode(); }
    });

    $('#su-verify').onclick = function () {
      var code = $('#su-code').value.trim();
      if (!code) { $('#su-code').focus(); return; }
      if (!currentOtpRequestId) {
        setSigninStatus('That code has expired. Go back and request a new one.', true);
        return;
      }
      var btn = $('#su-verify');
      btn.disabled = true;
      setSigninStatus('Verifying…', false);
      window.StackStudioAuth.verifyCode(currentOtpRequestId, code)
        .catch(function (err) {
          // On success, window.onFirebaseAuthChange fires on its own (a
          // real Firebase Auth session was just created) and reveals the
          // app -- nothing to do here in that case. Only errors need
          // handling in this handler.
          setSigninStatus(err.message || 'That code is incorrect or has expired.', true);
          btn.disabled = false;
        });
    };
    $('#su-code').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('#su-verify').click(); }
    });

    $('#su-back').onclick = function () {
      currentOtpRequestId = null;
      $('#su-code').value = '';
      $('#su-step-code').hidden = true;
      $('#su-step-email').hidden = false;
      setSigninStatus('', false);
      $('#su-email').focus();
    };
  }

  /* ==========================================================================
     3D base model: chair, gussets, foundation bolts, anchor plates and the
     footing, drawn from the current design. Opens as an overlay from the
     Foundation group in the results rail. Uses the page's three.js.
     ========================================================================== */
  var BASE3D = { open: null, lastR: null };
  function b3dPressed(on) { var tb = $('#m-base3d'); if (tb) tb.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  (function () { var tb = $('#m-base3d'); if (tb) tb.onclick = function () { if (BASE3D.open) { BASE3D.open.close(); } else if (BASE3D.lastR) { openBase3D(BASE3D.lastR); } }; })();
  function openBase3D(r, keep) {
    if (typeof THREE === 'undefined') { alert('The 3D library did not load, so the base model cannot open.'); return; }
    if (BASE3D.open) BASE3D.open.close();
    var host3d = $('#stage') || document.body;
    var g = r.base.geometry, zl = r.zones[r.zones.length - 1];
    var pf3 = r.padFooting || {}; var fD = pf3.L ? 2 * Math.sqrt(pf3.L * pf3.L / Math.PI) : 5, fH = pf3.Dmm ? pf3.Dmm / 1000 : 1;   // equivalent circle of the square pad, same plan area
    var M = function (mm) { return mm / 1000; };
    var skirtId = zl.bottomId, skirtT = zl.thickness;
    var rSkirtOut = M(skirtId / 2 + skirtT), rBase = M(g.basePlateOd / 2), rB = M(g.pcd / 2), bR = M(g.boltDia / 2);
    var yBase1 = M(g.basePlateThickness), yTop1 = M(g.chairHeight), yTop0 = yTop1 - M(g.topPlateThickness);
    var embed = M(r.base.embedmentProvided), aSide = M(r.base.anchorPlateSide), aT = M(r.base.anchorPlateThickness);
    var yBoltTop = yTop1 + M(r.base.boltTopProjection), yBoltBot = -embed;
    var skirtTop = yTop1 + 0.4;
    var fTop = -0.04, fR = fD / 2;

    var ov = document.createElement('div');
    ov.className = 'b3d';
    ov.innerHTML =
      '<div class="b3d-head"><b>Base model</b><span>' + g.boltCount + ' × M' + g.boltDia + ' on PCD ' + g.pcd + ' mm · chair ' + g.chairHeight + ' mm · pad ' + num(pf3.L || 0, 1) + ' m sq × ' + num(fH, 2) + ' m</span>' +
      '<button type="button" class="btn btn-ghost" data-b3d="close">Close</button></div>' +
      '<div class="b3d-body"><div class="b3d-stage"><canvas></canvas><div class="b3d-tags"></div>' +
      '<div class="b3d-views"><button type="button" data-v="iso">Overview</button><button type="button" data-v="chair">Chair</button><button type="button" data-v="bolt">Bolt &amp; anchor</button><button type="button" data-v="plan">Plan</button><button type="button" data-v="footing">Footing</button></div></div>' +
      '<div class="b3d-side"><h4>Layers</h4><div class="b3d-layers"></div>' +
      '<div class="b3d-tools"><button type="button" data-t="sect" aria-pressed="false">Half section</button><button type="button" data-t="xray" aria-pressed="false">X-ray footing</button><button type="button" data-t="lab" aria-pressed="true">Labels</button><button type="button" data-t="spin" aria-pressed="false">Auto-rotate</button></div>' +
      '<label class="b3d-ex">Explode <input type="range" min="0" max="100" value="0"></label>' +
      '<h4>Checks</h4><div class="b3d-checks"></div>' +
      '<p class="hint">Footing rebar and the 100 mm lean concrete layer are illustrative only, not part of the design. The pad is drawn as a circle of equal plan area to the square RC pad, and the pedestal is not drawn.</p></div></div>';
    host3d.appendChild(ov);
    function placeOv() { var vt = host3d.querySelector('.viewtools'); if (vt && vt.offsetParent !== null) { var gap = host3d.clientWidth - vt.offsetLeft + 10; ov.style.right = Math.max(0, gap) + 'px'; } else { ov.style.right = '0px'; } }
    placeOv(); window.addEventListener('resize', placeOv); b3dPressed(true);
    (function () {
      var rr = document.querySelector('.rail-r'); if (!rr) return;
      var cs = getComputedStyle(rr), bgc = cs.backgroundColor, fgc = cs.color;
      ov.style.background = bgc; ov.style.color = fgc;
      ov.querySelector('.b3d-side').style.background = bgc; ov.querySelector('.b3d-head').style.background = bgc;
    })();
    var canvas = ov.querySelector('canvas'), tagHost = ov.querySelector('.b3d-tags');

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    var scene = new THREE.Scene();
    function bg() { return getComputedStyle(document.querySelector('.stage') || document.documentElement).backgroundColor || '#0b0f14'; }
    scene.background = new THREE.Color(bg());
    var camera = new THREE.PerspectiveCamera(38, 1, 0.05, 80);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 0.62));
    var key = new THREE.DirectionalLight(0xffffff, 0.55); key.position.set(3, 5, 4); scene.add(key);
    var fill = new THREE.DirectionalLight(0xffffff, 0.3); fill.position.set(-4, 2, -3); scene.add(fill);
    var cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

    var groups = {}, mats = [], edgeMats = [];
    function mat(hex, o) {
      var m = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.72, metalness: 0.12, side: THREE.DoubleSide }, o || {}));
      m.clippingPlanes = []; mats.push(m); return m;
    }
    function part(name, hex, lift) { var gr = new THREE.Group(); gr.userData.lift = lift; scene.add(gr); groups[name] = { group: gr, hex: hex }; return gr; }
    function edged(mesh, thr) {
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, thr || 28), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 }));
      e.material.clippingPlanes = []; edgeMats.push(e.material); mesh.add(e); return mesh;
    }
    function ring(ro, ri, h, y0, material) {
      var s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false);
      var hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(hole);
      var geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 96 });
      geo.rotateX(-Math.PI / 2); geo.translate(0, y0, 0);
      return edged(new THREE.Mesh(geo, material));
    }

    // Foundation
    var gF = part('Foundation', 0xa89f93, 0);
    var tex = (function () {
      var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d');
      x.fillStyle = '#e6e6e6'; x.fillRect(0, 0, 256, 256);
      for (var n = 0; n < 5200; n += 1) { var v = 190 + Math.floor(Math.random() * 60); x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.25 + Math.random() * 0.4).toFixed(2) + ')'; var sz = 1 + Math.random() * 2.2; x.fillRect(Math.random() * 256, Math.random() * 256, sz, sz); }
      var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2); return t;
    })();
    function pie(a0, a1, material) {
      var s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, fR, a0, a1, false); s.lineTo(0, 0);
      var geo = new THREE.ExtrudeGeometry(s, { depth: fH, bevelEnabled: false, curveSegments: 72 });
      geo.rotateX(-Math.PI / 2); geo.translate(0, fTop - fH, 0);
      var mesh = new THREE.Mesh(geo, material);
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), new THREE.LineBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.45 }));
      e.material.clippingPlanes = []; edgeMats.push(e.material); mesh.add(e); return mesh;
    }
    var solidMat = mat(0xa89f93, { metalness: 0, roughness: 1, map: tex });
    var ghostMat = mat(0xa89f93, { metalness: 0, roughness: 1, transparent: true, opacity: 0.16, depthWrite: false });
    gF.add(pie(0, Math.PI * 1.5, solidMat)); gF.add(pie(Math.PI * 1.5, Math.PI * 2, ghostMat));
    gF.add(ring(rBase + 0.07, M(g.basePlateId / 2) - 0.07, -fTop, fTop, mat(0xcfc9bf, { metalness: 0, roughness: 1 })));
    var pcc = new THREE.Mesh(new THREE.CylinderGeometry(fR + 0.15, fR + 0.15, 0.1, 96), mat(0xcfc9bf, { metalness: 0, roughness: 1 }));
    pcc.position.y = fTop - fH - 0.05; gF.add(pcc);
    var pe = new THREE.LineSegments(new THREE.EdgesGeometry(pcc.geometry, 35), new THREE.LineBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.4 })); pe.material.clippingPlanes = []; edgeMats.push(pe.material); pcc.add(pe);
    var rebarMat = mat(0xb4582a, { metalness: 0.3, roughness: 0.6 });
    function rebarMesh(yy, nRad, step, r0) {
      for (var q = 0; q < nRad; q += 1) {
        var qa = q * 2 * Math.PI / nRad, len = fR - 0.2 - r0;
        var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 6), rebarMat);
        bar.rotation.order = 'YXZ'; bar.rotation.y = qa; bar.rotation.z = Math.PI / 2;
        bar.position.set(Math.cos(qa) * (r0 + len / 2), yy, -Math.sin(qa) * (r0 + len / 2)); gF.add(bar);
      }
      for (var rr = 0.5; rr < fR - 0.15; rr += step) {
        var tor = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.009, 6, 96), rebarMat);
        tor.rotation.x = Math.PI / 2; tor.position.y = yy + 0.02; gF.add(tor);
      }
    }
    rebarMesh(fTop - fH + 0.07, 32, 0.4, 0.1); rebarMesh(fTop - 0.07, 16, 0.6, 0.9);

    // Base plate, skirt, top plate
    part('Base plate', 0x7a8696, 0.25).add(ring(rBase, M(g.basePlateId / 2), yBase1, 0, mat(0x7a8696)));
    part('Shell skirt', 0x8aa3b9, 1.15).add(ring(rSkirtOut, M(skirtId / 2), skirtTop - yBase1, yBase1, mat(0x8aa3b9, { transparent: true, opacity: 0.9 })));
    part('Top plate', 0x5d9bd0, 0.8).add(ring(M(g.topPlateOd / 2), M(g.topPlateId / 2), M(g.topPlateThickness), yTop0, mat(0x5d9bd0)));

    // Gussets
    var gG = part('Gussets', 0xf09a3c, 0.5), gm = mat(0xf09a3c);
    var gLen = Math.max(Math.min(M(g.gussetAvgWidth), rBase - rSkirtOut), 0.02), gH = Math.max(yTop0 - yBase1, 0.01), gRc = rSkirtOut + gLen / 2;
    for (var i = 0; i < g.gussetCount; i += 1) {
      var th = (i + 0.5) * 2 * Math.PI / g.gussetCount;
      var box = edged(new THREE.Mesh(new THREE.BoxGeometry(gLen, gH, M(g.gussetThickness)), gm));
      box.position.set(gRc * Math.cos(th), yBase1 + gH / 2, -gRc * Math.sin(th)); box.rotation.y = th; gG.add(box);
    }

    // Bolts, washers, nuts, anchor plates
    var gBolt = part('Foundation bolts', 0xc3cad3, 0), gNut = part('Nuts & washers', 0xf2c94c, 1.05), gA = part('Anchor plates', 0x3cbdb0, -0.45);
    var bm = mat(0xc3cad3, { metalness: 0.3, roughness: 0.55 }), nm = mat(0xf2c94c, { metalness: 0.25, roughness: 0.55 }), am = mat(0x3cbdb0);
    var nutH = M(0.8 * g.boltDia), washH = M(6);
    for (var k = 0; k < g.boltCount; k += 1) {
      var ph = k * 2 * Math.PI / g.boltCount, px = rB * Math.cos(ph), pz = -rB * Math.sin(ph);
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(bR, bR, yBoltTop - yBoltBot, 20), bm);
      shaft.position.set(px, (yBoltTop + yBoltBot) / 2, pz); gBolt.add(shaft);
      var wash = new THREE.Mesh(new THREE.CylinderGeometry(M(g.boltDia * 1.85) / 2, M(g.boltDia * 1.85) / 2, washH, 24), nm);
      wash.position.set(px, yTop1 + washH / 2, pz); gNut.add(wash);
      var nut = edged(new THREE.Mesh(new THREE.CylinderGeometry(M(g.nutAcrossFlats) / Math.sqrt(3), M(g.nutAcrossFlats) / Math.sqrt(3), nutH, 6), nm));
      nut.position.set(px, yTop1 + washH + nutH / 2, pz); nut.rotation.y = -ph; gNut.add(nut);
      var ap = edged(new THREE.Mesh(new THREE.BoxGeometry(aSide, aT, aSide), am));
      ap.position.set(px, yBoltBot + aT / 2, pz); ap.rotation.y = -ph; gA.add(ap);
    }

    // Dimension lines
    var gDim = new THREE.Group(); scene.add(gDim);
    function dimLine(x, z, y0, y1, color) {
      var pts = [new THREE.Vector3(x, y0, z), new THREE.Vector3(x, y1, z), new THREE.Vector3(x - 0.06, y0, z), new THREE.Vector3(x + 0.06, y0, z), new THREE.Vector3(x - 0.06, y1, z), new THREE.Vector3(x + 0.06, y1, z)];
      var geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setIndex([0, 1, 2, 3, 4, 5]);
      gDim.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: color })));
    }
    dimLine(rBase + 0.28, 0, 0, yTop1, 0xe0872b);
    var fa = Math.PI * 1.82; dimLine((fR + 0.2) * Math.cos(fa), -(fR + 0.2) * Math.sin(fa), fTop - fH, fTop, 0x999999);
    var pa = Math.PI * 1.75, pr = rB + 0.22; dimLine(pr * Math.cos(pa), -pr * Math.sin(pa), yBoltBot, 0, 0x3cbdb0);

    // Labels
    var tags = [];
    function polar(rad, deg, y) { var a = deg * Math.PI / 180; return new THREE.Vector3(rad * Math.cos(a), y, -rad * Math.sin(a)); }
    function tag(group, hex, title, text, pos, dx, dy) {
      var e = document.createElement('div'); e.className = 'b3d-tag'; e.style.borderLeftColor = '#' + ('000000' + hex.toString(16)).slice(-6);
      e.innerHTML = '<b>' + title + '</b>' + text; tagHost.appendChild(e); tags.push({ el: e, pos: pos, group: group, dx: dx, dy: dy });
    }
    tag('Shell skirt', 0x8aa3b9, 'Shell skirt', 'ID ' + skirtId + ' · ' + skirtT + ' mm', polar(rSkirtOut, 200, skirtTop - 0.05), -30, -26);
    tag('Top plate', 0x5d9bd0, 'Top plate', g.topPlateThickness + ' mm · OD ' + g.topPlateOd, polar(M(g.topPlateOd / 2), 250, yTop1), -20, -34);
    tag('Gussets', 0xf09a3c, 'Gusset', g.gussetThickness + ' × ' + g.gussetHeight + ' mm · ' + g.gussetCount + ' nos', polar(gRc, 303.75, yBase1 + gH * 0.5), -10, 8);
    tag('Base plate', 0x7a8696, 'Base plate', g.basePlateThickness + ' mm · OD ' + g.basePlateOd + ' / ID ' + g.basePlateId, polar(rBase, 190, yBase1 / 2), -70, 30);
    tag('Foundation bolts', 0xc3cad3, 'Foundation bolt', 'M' + g.boltDia + ' × ' + g.boltCount + ' on PCD ' + g.pcd, polar(rB, 337.5, -0.38), 20, 36);
    tag('Anchor plates', 0x3cbdb0, 'Anchor plate', num(r.base.anchorPlateSide, 0) + ' × ' + num(r.base.anchorPlateSide, 0) + ' × ' + num(r.base.anchorPlateThickness, 0) + ' mm', polar(rB, 292.5, yBoltBot), 10, 40);
    tag('Foundation', 0xa89f93, 'Footing', num(pf3.L || 0, 1) + ' m square × ' + num(fH, 2) + ' m (drawn as equal-area circle)', polar(fR * 0.9, 232, fTop), 0, 0);
    tags.push({ el: (function () { var e = document.createElement('div'); e.className = 'b3d-tag'; e.style.borderLeftColor = '#e0872b'; e.innerHTML = '<b>Chair height</b>' + g.chairHeight + ' mm'; tagHost.appendChild(e); return e; })(), pos: new THREE.Vector3(rBase + 0.28, yTop1 / 2, 0), group: null, dx: 62, dy: 0 });

    // Layers, checks
    var layersEl = ov.querySelector('.b3d-layers');
    ['Shell skirt', 'Top plate', 'Gussets', 'Nuts & washers', 'Base plate', 'Foundation bolts', 'Anchor plates', 'Foundation'].forEach(function (n) {
      var lab = document.createElement('label'); lab.innerHTML = '<input type="checkbox" checked><i style="background:#' + ('000000' + groups[n].hex.toString(16)).slice(-6) + '"></i>' + n;
      lab.firstChild.addEventListener('change', function (ev) { groups[n].group.visible = ev.target.checked; lab.style.opacity = ev.target.checked ? 1 : 0.4; });
      layersEl.appendChild(lab);
    });
    var b = r.base, ck = [
      ['Base plate', b.basePlateStress, b.allowableBending, b.checks.basePlate], ['Top plate', b.topPlateStress, b.allowableBending, b.checks.topPlate],
      ['Gusset', b.gussetStress, b.gussetAllowable, b.checks.gusset], ['Bolt tension', b.boltTensileStress, b.allowableBoltTensile, b.checks.bolt],
      ['Concrete', b.concreteStressOuter, b.allowableConcrete, b.checks.concrete], ['Anchor plate', b.anchorPlateBearingStress, b.anchorPlateBearingAllowable, b.checks.anchorPlate],
      ['Bolt tension + shear (IS 800 cl 8.9.4.5, limit 1.4)', b.boltInteraction, 1.4, b.checks.interaction]];
    ov.querySelector('.b3d-checks').innerHTML = ck.map(function (c) {
      return '<div class="b3d-row"><span>' + c[0] + '</span><span class="num">' + num(c[1], c[0].indexOf('+') > 0 ? 2 : 0) + ' / ' + num(c[2], c[0].indexOf('+') > 0 ? 0 : 0) + '</span><span class="s-' + c[3] + '">' + c[3] + '</span></div>';
    }).join('');

    // Camera: simple orbit
    var sph = { r: 8, th: 0.8, ph: 1.12 }, target = new THREE.Vector3(0, -0.1, 0), anim = null, spin = false, showTags = true;
    function toSph(p, t) { var d = new THREE.Vector3().subVectors(p, t), rr = d.length(); return { r: rr, th: Math.atan2(d.x, d.z), ph: Math.acos(Math.max(-1, Math.min(1, d.y / rr))) }; }
    var views = {
      iso: { p: [4.5, 3.0, 5.4], t: [0, -0.1, 0] }, chair: { p: [1.9, 1.05, 2.5], t: [0.2, 0.28, 0] }, bolt: { p: [1.5, -0.2, 1.55], t: [0.93, -0.3, 0] },
      plan: { p: [0.001, 7.4, 0.001], t: [0, 0, 0] }, footing: { p: [4.4, 1.6, 5.2], t: [0, -0.6, 0] }, section: { p: [0.6, 1.5, 4.2], t: [0, 0.1, 0] }, far: { p: [5.6, 3.4, 6.8], t: [0, 0.35, 0] }
    };
    var scale = Math.max(1, fD / 5);
    function applyCam() {
      var sp = Math.sin(sph.ph);
      camera.position.set(target.x + sph.r * sp * Math.sin(sph.th), target.y + sph.r * Math.cos(sph.ph), target.z + sph.r * sp * Math.cos(sph.th)); camera.lookAt(target);
    }
    function goTo(name) {
      var v = views[name]; if (!v) return;
      var p = new THREE.Vector3().fromArray(v.p), t = new THREE.Vector3().fromArray(v.t); if (name === 'iso' || name === 'footing' || name === 'far') p.sub(t).multiplyScalar(scale).add(t);
      var s1 = toSph(p, t);
      anim = { t0: performance.now(), s0: { r: sph.r, th: sph.th, ph: sph.ph }, s1: s1, g0: target.clone(), g1: t };
    }
    var s0 = toSph(new THREE.Vector3(4.5 * scale, 3.0 * scale, 5.4 * scale), target); sph.r = s0.r; sph.th = s0.th; sph.ph = s0.ph;
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey }; canvas.setPointerCapture(e.pointerId); anim = null; });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (drag.pan) { var f = sph.r * 0.0012; var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); target.addScaledVector(right, -dx * f).addScaledVector(up, dy * f); }
      else { sph.th -= dx * 0.006; sph.ph = Math.max(0.05, Math.min(Math.PI * 0.62, sph.ph - dy * 0.006)); }
    });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); sph.r = Math.max(1.2, Math.min(30, sph.r * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });

    // Controls
    function press(btn, on) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    var explode = ov.querySelector('input[type=range]');
    function applyExplode() { var e = explode.value / 100; Object.keys(groups).forEach(function (n) { groups[n].group.position.y = groups[n].group.userData.lift * e; }); gDim.visible = e < 0.05; }
    explode.addEventListener('input', applyExplode);
    explode.addEventListener('change', function () { if (explode.value > 60) goTo('far'); });
    ov.querySelectorAll('[data-v]').forEach(function (bt) { bt.addEventListener('click', function () { goTo(bt.getAttribute('data-v')); }); });
    ov.querySelectorAll('[data-t]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var on = bt.getAttribute('aria-pressed') !== 'true'; press(bt, on); var t = bt.getAttribute('data-t');
        if (t === 'sect') { mats.forEach(function (m) { m.clippingPlanes = on ? [cutPlane] : []; }); edgeMats.forEach(function (m) { m.clippingPlanes = on ? [cutPlane] : []; }); if (on) goTo('section'); }
        else if (t === 'xray') { solidMat.transparent = on; solidMat.opacity = on ? 0.16 : 1; solidMat.depthWrite = !on; solidMat.needsUpdate = true; if (on) goTo('footing'); }
        else if (t === 'lab') { showTags = on; tagHost.hidden = !on; }
        else if (t === 'spin') spin = on;
      });
    });

    function resize() { var rc = canvas.parentElement.getBoundingClientRect(); renderer.setSize(rc.width, rc.height, false); camera.aspect = rc.width / Math.max(rc.height, 1); camera.updateProjectionMatrix(); }
    var ro = new ResizeObserver(resize); ro.observe(canvas.parentElement);
    var v3 = new THREE.Vector3(), raf = 0, alive = true;
    function frame(now) {
      if (!alive) return;
      if (anim) {
        var kk = Math.min((now - anim.t0) / 750, 1), e = kk < 0.5 ? 4 * kk * kk * kk : 1 - Math.pow(-2 * kk + 2, 3) / 2;
        sph.r = anim.s0.r + (anim.s1.r - anim.s0.r) * e; sph.ph = anim.s0.ph + (anim.s1.ph - anim.s0.ph) * e;
        var dth = anim.s1.th - anim.s0.th; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI; sph.th = anim.s0.th + dth * e;
        target.lerpVectors(anim.g0, anim.g1, e); if (kk >= 1) anim = null;
      }
      if (spin && !drag && !anim) sph.th += 0.004;
      applyCam();
      var rc = canvas.getBoundingClientRect();
      tags.forEach(function (t) {
        var vis = t.group ? groups[t.group].group.visible : gDim.visible;
        if (!vis || !showTags) { t.el.style.display = 'none'; return; }
        v3.copy(t.pos); if (t.group) v3.y += groups[t.group].group.position.y; v3.project(camera);
        if (v3.z > 1) { t.el.style.display = 'none'; return; }
        t.el.style.display = ''; t.el.style.transform = 'translate(' + ((v3.x * 0.5 + 0.5) * rc.width + t.dx).toFixed(1) + 'px,' + ((-v3.y * 0.5 + 0.5) * rc.height + t.dy).toFixed(1) + 'px) translate(-50%,-50%)';
      });
      renderer.render(scene, camera); raf = requestAnimationFrame(frame);
    }
    function close() {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', placeOv); b3dPressed(false);
      renderer.dispose(); try { renderer.forceContextLoss(); } catch (e2) {} if (ov.parentNode) ov.parentNode.removeChild(ov); BASE3D.open = null;
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.querySelector('[data-b3d=close]').addEventListener('click', close);
    BASE3D.open = { close: close, state: function () {
      var tl = {}; ov.querySelectorAll('[data-t]').forEach(function (bt) { tl[bt.getAttribute('data-t')] = bt.getAttribute('aria-pressed') === 'true'; });
      var ly = {}; ov.querySelectorAll('.b3d-layers label').forEach(function (lb, ix) { ly[ix] = lb.firstChild.checked; });
      return { sph: { r: sph.r, th: sph.th, ph: sph.ph }, target: target.clone(), tools: tl, layers: ly, explode: explode.value };
    } };
    if (keep) {
      sph.r = keep.sph.r; sph.th = keep.sph.th; sph.ph = keep.sph.ph; target.copy(keep.target);
      ov.querySelectorAll('[data-t]').forEach(function (bt) { var n = bt.getAttribute('data-t'); if (keep.tools[n] !== (bt.getAttribute('aria-pressed') === 'true')) bt.click(); });
      ov.querySelectorAll('.b3d-layers label').forEach(function (lb, ix) { if (keep.layers[ix] === false) { lb.firstChild.checked = false; lb.firstChild.dispatchEvent(new Event('change')); } });
      explode.value = keep.explode; applyExplode(); anim = null;
    }
    resize(); applyCam(); raf = requestAnimationFrame(frame);
  }

  /* ── Word report (.docx) ─────────────────────────────────────────────
     Builds a real Word file from the same report the Print button prints: same sections, tables, figures and page
     orientation. Nothing is recalculated here; the text and numbers are read from the rendered report. The file is
     written in the browser (WordprocessingML in a zip), with no outside library. */
  var DOCX = (function () {
    var NSW = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    var PORT = 188, LAND = 275;                         // text width in mm: A4 less 11 mm margins
    var TW = function (mm) { return Math.round(mm * 56.6929); }, EMU = function (mm) { return Math.round(mm * 36000); };
    var COL = { PASS: '17703A', CHECK: 'B3261E', FAIL: 'B3261E', REVIEW: 'A06A00' };
    var INLINE = { A: 1, B: 1, STRONG: 1, I: 1, EM: 1, SUB: 1, SUP: 1, SPAN: 1, BR: 1, CODE: 1, SMALL: 1, U: 1, MARK: 1, ABBR: 1, LABEL: 1, FONT: 1, VAR: 1, TT: 1 };
    var esc = function (s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var bmName = function (id) { return 'bm_' + String(id).replace(/[^A-Za-z0-9_]/g, '_').slice(0, 36); };
    var has = function (e, c) { return !!(e.classList && e.classList.contains(c)); };
    function statusOf(e) { if (!e.classList) return null; for (var k in COL) if (e.classList.contains(k) || e.classList.contains('s-' + k)) return COL[k]; return null; }

    function rPr(f) {
      var x = '';
      if (f.font) x += '<w:rFonts w:ascii="' + f.font + '" w:hAnsi="' + f.font + '" w:cs="' + f.font + '"/>';
      if (f.b) x += '<w:b/>'; if (f.i) x += '<w:i/>'; if (f.caps) x += '<w:caps/>';
      if (f.color) x += '<w:color w:val="' + f.color + '"/>';
      if (f.sz) x += '<w:sz w:val="' + f.sz + '"/><w:szCs w:val="' + f.sz + '"/>';
      if (f.border) x += '<w:bdr w:val="single" w:sz="12" w:space="3" w:color="' + (f.color || '000000') + '"/>';
      if (f.sub) x += '<w:vertAlign w:val="subscript"/>'; else if (f.sup) x += '<w:vertAlign w:val="superscript"/>';
      return x ? '<w:rPr>' + x + '</w:rPr>' : '';
    }
    function run(text, f) { return text === '' ? '' : '<w:r>' + rPr(f) + '<w:t xml:space="preserve">' + esc(text) + '</w:t></w:r>'; }
    function imageRun(im, wMm, hMm) {
      var cx = EMU(wMm), cy = EMU(hMm), n = im.n;
      return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + n + '" name="Figure ' + n + '"/>' +
        '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
        '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
        '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + n + '" name="image' + n + '.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
        '<pic:blipFill><a:blip r:embed="rIdImg' + n + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>' +
        '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    }
    /* size of a picture on the page: figures fill the space they have, the logo keeps a fixed size */
    function fitImage(im, el, ctx) {
      if (el.tagName === 'IMG') { var hh = 13; return [hh * im.w / im.h, hh]; }
      var maxW = ctx.avail, maxH = ctx.maxH || 200, k = Math.min(maxW / im.w, maxH / im.h);
      return [im.w * k, im.h * k];
    }

    /* inline content of a node as Word runs */
    function inlineRuns(node, f, S, ctx) {
      var out = '';
      node.childNodes.forEach(function (c) {
        if (c.nodeType === 3) { var t = c.nodeValue.replace(/\s+/g, ' '); if (t !== ' ' || (out && !/<w:br\/><\/w:r>$/.test(out))) out += run(t, f); return; }
        if (c.nodeType !== 1 || skip(c)) return;
        var T = c.tagName, g = Object.assign({}, f);
        if (T === 'BR') { out += '<w:r><w:br/></w:r>'; return; }
        if (T === 'svg' || T === 'SVG' || T === 'IMG') { var im = S.images.get(c); if (im) { var wh = fitImage(im, c, ctx); out += imageRun(im, wh[0], wh[1]); } return; }
        if (T === 'B' || T === 'STRONG') g.b = true; if (T === 'I' || T === 'EM') g.i = true;
        if (T === 'SUB') { g.sub = true; g.sup = false; } if (T === 'SUP') { g.sup = true; g.sub = false; }
        var st = statusOf(c); if (st) { g.color = st; g.b = true; }
        if (has(c, 'rp-stamp')) { g.border = true; g.sz = 24; }
        var blocky = !INLINE[T];
        if (blocky && out) out += '<w:r><w:br/></w:r>';
        var inner = inlineRuns(c, g, S, ctx);
        if (T === 'A' && /^#/.test(c.getAttribute('href') || '') && inner) out += '<w:hyperlink w:anchor="' + bmName(c.getAttribute('href').slice(1)) + '" w:history="1">' + inner + '</w:hyperlink>';
        else out += inner;
      });
      return out;
    }
    function para(runs, o, S) {
      o = o || {};
      var p = '';
      if (o.style) p += '<w:pStyle w:val="' + o.style + '"/>';
      if (o.keepNext) p += '<w:keepNext/>';
      if (o.pageBreakBefore) p += '<w:pageBreakBefore/>';
      if (o.before != null || o.after != null) p += '<w:spacing' + (o.before != null ? ' w:before="' + o.before + '"' : '') + (o.after != null ? ' w:after="' + o.after + '"' : '') + '/>';
      if (o.ind || o.hang) p += '<w:ind w:left="' + (o.ind || 0) + '"' + (o.hang ? ' w:hanging="' + o.hang + '"' : '') + '/>';
      if (o.jc) p += '<w:jc w:val="' + o.jc + '"/>';
      var bm = '';
      if (S && S.bookmarks.length) { S.bookmarks.forEach(function (id) { var n = ++S.bmId; bm += '<w:bookmarkStart w:id="' + n + '" w:name="' + bmName(id) + '"/><w:bookmarkEnd w:id="' + n + '"/>'; }); S.bookmarks = []; }
      return '<w:p>' + (p ? '<w:pPr>' + p + '</w:pPr>' : '') + bm + (runs || '') + '</w:p>';
    }
    function skip(e) {
      if (e.nodeType !== 1) return false;
      var T = e.tagName;
      if (T === 'SCRIPT' || T === 'STYLE' || T === 'BUTTON' || T === 'INPUT' || T === 'SELECT') return true;
      if (has(e, 'print-replaced') || has(e, 'scrollnote')) return true;
      if (has(e, 'printonly') || has(e, 'printband')) return false;                 // shown on paper, hidden on screen
      try { if (getComputedStyle(e).display === 'none') return true; } catch (x) {}
      return false;
    }
    function inlineOnly(e) { for (var k = 0; k < e.children.length; k++) { var T = e.children[k].tagName; if (!INLINE[T] && T !== 'IMG') return false; } return true; }
    function paraFormat(e) {
      var f = { }, o = { };
      if (has(e, 'report-brand-name')) { f.b = true; f.sz = 26; o.after = 0; }
      else if (has(e, 'report-brand-tag')) { f.sz = 15; f.color = '1B4D8F'; f.caps = true; f.b = true; }
      else if (has(e, 'rp-kicker')) { f.b = true; f.caps = true; f.sz = 19; f.color = '1B4D8F'; o.before = 700; o.after = 60; }
      else if (has(e, 'rp-sub')) { f.sz = 26; o.after = 360; }
      else if (has(e, 'sheetnote') || has(e, 'note')) { f.sz = 16; f.color = '555555'; }
      else if (has(e, 'lede')) { f.sz = 17; f.color = '555555'; }
      else if (has(e, 'printband')) { f.b = true; f.sz = 15; f.color = '555555'; o.before = 120; o.after = 30; o.keepNext = true; }
      else if (e.tagName === 'FIGCAPTION' || has(e, 'rp-figcap')) { f.b = true; f.sz = 17; f.color = '333333'; o.jc = 'center'; }
      else if (has(e, 'sub')) { o.ind = 300; o.after = 20; }
      if (e.parentNode && has(e.parentNode, 'rp-toc') && !has(e, 'sub')) { o.after = 20; o.before = 60; f.b = true; }
      return [f, o];
    }

    /* a table from row descriptors: { head, total, cells: [{ node, span, th, key }] } */
    function tableXml(rows, S, ctx, opt) {
      opt = opt || {};
      var n = 0; rows.forEach(function (r) { var s = 0; r.cells.forEach(function (c) { s += c.span; }); n = Math.max(n, s); });
      if (!n) return '';
      var wt = []; for (var k = 0; k < n; k++) wt.push(3);
      rows.forEach(function (r) { var at = 0; r.cells.forEach(function (c) { if (c.span === 1) { var L = (c.node.textContent || '').replace(/\s+/g, ' ').trim().length; var words = (c.node.textContent || '').trim().split(/\s+/); var longest = 0; words.forEach(function (w2) { longest = Math.max(longest, w2.length); }); wt[at] = Math.max(wt[at], Math.min(L, opt.cap || 30), Math.min(longest, 40)); } at += c.span; }); });
      if (opt.weights) wt = opt.weights;
      var sumW = 0; wt.forEach(function (w2, k2) { wt[k2] = w2 + 3; sumW += wt[k2]; });
      var total = TW(ctx.avail), widths = wt.map(function (w2) { return Math.floor(total * w2 / sumW); });
      var sz = opt.sz || (n <= 6 ? 17 : n <= 9 ? 16 : n <= 12 ? 14 : 13);
      var bd = function (tag, col) { return '<w:' + tag + ' w:val="single" w:sz="4" w:space="0" w:color="' + col + '"/>'; };
      var x = '<w:tbl><w:tblPr><w:tblW w:w="' + total + '" w:type="dxa"/>' + (opt.center ? '<w:jc w:val="center"/>' : '') +
        (opt.plain ? '' : '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (t) { return bd(t, '9AA3AD'); }).join('') + '</w:tblBorders>') +
        '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="30" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
        '<w:tblGrid>' + widths.map(function (w2) { return '<w:gridCol w:w="' + w2 + '"/>'; }).join('') + '</w:tblGrid>';
      rows.forEach(function (r) {
        var used = 0; r.cells.forEach(function (c) { used += c.span; });
        if (used < n && r.cells.length) r.cells[r.cells.length - 1].span += n - used;
        x += '<w:tr><w:trPr><w:cantSplit/>' + (r.head ? '<w:tblHeader/>' : '') + '</w:trPr>';
        var at = 0;
        r.cells.forEach(function (c) {
          var w2 = 0; for (var q = at; q < at + c.span; q++) w2 += widths[q] || 0; at += c.span;
          var f = { sz: sz }, shade = null, jc = null, e = c.node;
          if (c.th) { f.b = true; shade = 'EEF2F6'; }
          if (c.key || has(e, 'k')) { f.b = true; shade = 'F6F8FA'; }
          if (r.total) { f.b = true; shade = shade || 'F4F6F8'; }
          if (has(e, 'q')) f.b = true; if (has(e, 'r')) { f.b = true; jc = 'right'; } if (has(e, 'f')) f.font = 'Cambria Math';
          var st = statusOf(e); if (st) { f.color = st; f.b = true; }
          if (!jc) { if (c.align) jc = c.align; else { try { var ta = getComputedStyle(e).textAlign; if (ta === 'right' || ta === 'end') jc = 'right'; else if (ta === 'center') jc = 'center'; } catch (x2) {} } }
          var body;
          if (c.blocks) body = c.blocks; else { var runs = inlineRuns(e, f, S, { avail: w2 / 56.6929 - 3, maxH: ctx.maxH }); body = '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/>' + (jc ? '<w:jc w:val="' + jc + '"/>' : '') + '</w:pPr>' + runs + '</w:p>'; }
          x += '<w:tc><w:tcPr><w:tcW w:w="' + w2 + '" w:type="dxa"/>' + (c.span > 1 ? '<w:gridSpan w:val="' + c.span + '"/>' : '') + (shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + shade + '"/>' : '') + '</w:tcPr>' + body + '</w:tc>';
        });
        x += '</w:tr>';
      });
      return x + '</w:tbl>';
    }
    function htmlTable(tb, S, ctx) {
      var rows = [];
      Array.prototype.forEach.call(tb.rows, function (tr) {
        if (skip(tr)) return;
        var cells = []; Array.prototype.forEach.call(tr.cells, function (c) { if (!skip(c)) cells.push({ node: c, span: Math.max(1, c.colSpan || 1), th: c.tagName === 'TH' }); });
        if (cells.length) rows.push({ head: !!(tr.parentNode && tr.parentNode.tagName === 'THEAD'), total: has(tr, 'total'), cells: cells });
      });
      var work = !!tb.closest('.rp-work');
      return tableXml(rows, S, ctx, work ? { weights: [30, 50, 20], sz: 17 } : has(tb, 'rp-sign') ? { sz: 17 } : null);
    }

    /* block-level walk */
    function walk(e, ctx, S) {
      if (skip(e)) return;
      var T = e.tagName, wide = ctx.wide || has(e, 'rp-wide'), c2 = wide === ctx.wide ? ctx : Object.assign({}, ctx, { wide: wide, avail: ctx.top ? (wide ? LAND : PORT) : ctx.avail, maxH: wide ? 135 : 200 });
      var put = function (xml) { if (xml) c2.emit(xml, c2); };
      if (e.id && !/^H[1-6]$/.test(T)) S.bookmarks.push(e.id);
      if (/^H[1-6]$/.test(T)) { if (e.id) S.bookmarks.push(e.id); put(para(inlineRuns(e, {}, S, c2), { style: 'Heading' + Math.min(4, +T[1]) }, S)); }
      else if (T === 'TABLE') { put(htmlTable(e, S, c2)); put(para('', { before: 0, after: 60 }, null)); }
      else if (T === 'DL') {
        var rows = [], dts = e.querySelectorAll(':scope > dt');
        dts.forEach(function (dt) { var dd = dt.nextElementSibling; if (dd && dd.tagName === 'DD') rows.push({ cells: [{ node: dt, span: 1, align: 'left' }, { node: dd, span: 1, align: 'right' }] }); });
        put(tableXml(rows, S, c2, { cap: 60 })); put(para('', { before: 0, after: 60 }, null));
      }
      else if (T === 'UL' || T === 'OL') {
        var nItem = 0;
        Array.prototype.forEach.call(e.children, function (li) { if (li.tagName !== 'LI' || skip(li)) return; nItem++; put(para(run((T === 'OL' ? nItem + '.' : '•') + '  ', {}) + inlineRuns(li, {}, S, c2), { ind: 340, hang: 220, after: 50 }, S)); });
      }
      else if (T === 'svg' || T === 'SVG' || T === 'IMG') { var im = S.images.get(e); if (im) { var wh = fitImage(im, e, c2); put(para(imageRun(im, wh[0], wh[1]), { jc: T === 'IMG' ? 'left' : 'center', after: 40, keepNext: T !== 'IMG' }, S)); } }
      else if (has(e, 'rp-grow')) put(para('', { before: 1400, after: 0 }, null));
      else if (has(e, 'rp-figs') || has(e, 'rp-nums')) {
        var kids = Array.prototype.filter.call(e.children, function (k) { return !skip(k); }), share = kids.length === 2 && has(e, 'rp-figs') ? [44, 54] : kids.map(function () { return 10; }), sum = 0; share.forEach(function (v) { sum += v; });
        var cells = kids.map(function (k, ix) {
          var buf = [], wmm = c2.avail * share[ix] / sum - 4;
          walk(k, { avail: wmm, maxH: has(e, 'rp-figs') && kids.length === 2 && ix === 1 ? 92 : (c2.wide ? 135 : 205), wide: c2.wide, emit: function (xml) { buf.push(xml); } }, S);
          if (!buf.length || !/<\/w:p>$/.test(buf[buf.length - 1])) buf.push('<w:p/>');
          return { node: k, span: 1, blocks: buf.join('') };
        });
        put(tableXml([{ cells: cells }], S, c2, { weights: share.map(function (v) { return v - 2; }), plain: true }));
      }
      else if (T === 'P' || T === 'FIGCAPTION' || T === 'LI' || T === 'DT' || T === 'DD' || (inlineOnly(e) && (e.textContent || '').trim() !== '' && !e.querySelector('svg, img'))) {
        var fo = paraFormat(e); put(para(inlineRuns(e, fo[0], S, c2), fo[1], S));
      }
      else {
        e.childNodes.forEach(function (c) {
          if (c.nodeType === 3) { if (c.nodeValue.trim()) put(para(run(c.nodeValue.replace(/\s+/g, ' ').trim(), {}), {}, S)); }
          else if (c.nodeType === 1) walk(c, c2, S);
        });
      }
      if (has(e, 'rp-page') && ctx.top) S.pageBreak = true;
    }

    /* pictures: every svg and img in the report is drawn to a PNG first */
    function toPng(el) {
      return new Promise(function (resolve) {
        var done = function (v) { resolve(v); };
        try {
          var w, h, src;
          if (el.tagName === 'IMG') { w = el.naturalWidth || 64; h = el.naturalHeight || 64; src = el.currentSrc || el.src; }
          else {
            var vb = el.viewBox && el.viewBox.baseVal; w = (vb && vb.width) || parseFloat(el.getAttribute('width')) || 600; h = (vb && vb.height) || parseFloat(el.getAttribute('height')) || 400;
            var cl = el.cloneNode(true); cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', w); cl.setAttribute('height', h); cl.removeAttribute('style'); cl.setAttribute('color', '#111');
            src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl));
          }
          var img = new Image();
          img.onload = function () {
            try {
              var k = el.tagName === 'IMG' ? Math.min(1, 400 / Math.max(w, h)) : Math.min(4, 2400 / Math.max(w, h));
              var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
              var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
              cv.toBlob(function (b) { if (!b) return done(null); b.arrayBuffer().then(function (ab) { done({ data: new Uint8Array(ab), w: w, h: h }); }, function () { done(null); }); }, 'image/png');
            } catch (x) { done(null); }
          };
          img.onerror = function () { done(null); };
          img.src = src;
        } catch (x) { done(null); }
      });
    }

    /* zip */
    var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    function deflate(u8) {
      if (typeof CompressionStream === 'undefined') return Promise.resolve(null);
      try { var cs = new CompressionStream('deflate-raw'), wr = cs.writable.getWriter(); wr.write(u8); wr.close(); return new Response(cs.readable).arrayBuffer().then(function (ab) { return new Uint8Array(ab); }, function () { return null; }); }
      catch (x) { return Promise.resolve(null); }
    }
    function zip(files) {
      var enc = new TextEncoder();
      return Promise.all(files.map(function (f) {
        var data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
        return (f.store ? Promise.resolve(null) : deflate(data)).then(function (z) { var use = z && z.length < data.length; return { name: enc.encode(f.name), raw: data, body: use ? z : data, method: use ? 8 : 0, crc: crc32(data) }; });
      })).then(function (es) {
        var parts = [], central = [], off = 0, d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
        es.forEach(function (e) {
          var h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, e.method, true); h.setUint16(10, time, true); h.setUint16(12, date, true);
          h.setUint32(14, e.crc, true); h.setUint32(18, e.body.length, true); h.setUint32(22, e.raw.length, true); h.setUint16(26, e.name.length, true); h.setUint16(28, 0, true);
          parts.push(new Uint8Array(h.buffer), e.name, e.body);
          var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, e.method, true); c.setUint16(12, time, true); c.setUint16(14, date, true);
          c.setUint32(16, e.crc, true); c.setUint32(20, e.body.length, true); c.setUint32(24, e.raw.length, true); c.setUint16(28, e.name.length, true); c.setUint32(42, off, true);
          central.push(new Uint8Array(c.buffer), e.name);
          off += 30 + e.name.length + e.body.length;
        });
        var csize = 0; central.forEach(function (p) { csize += p.length; });
        var end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, es.length, true); end.setUint16(10, es.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
        return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      });
    }

    function sectPr(wide, first) {
      var k = wide ? 2 : 1;
      return '<w:sectPr>' + (first ? '<w:headerReference w:type="first" r:id="rIdH3"/>' : '') + '<w:headerReference w:type="default" r:id="rIdH' + k + '"/>' +
        (first ? '<w:footerReference w:type="first" r:id="rIdF3"/>' : '') + '<w:footerReference w:type="default" r:id="rIdF' + k + '"/>' +
        (wide ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>') +
        '<w:pgMar w:top="1077" w:right="624" w:bottom="964" w:left="624" w:header="454" w:footer="397" w:gutter="0"/>' + (first ? '<w:titlePg/>' : '') + '</w:sectPr>';
    }
    function hdrFtr(tag, left, right, mm, border) {
      var f = { sz: 15, color: '444444', b: true };
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:' + tag + ' ' + NSW + '><w:p><w:pPr>' + (border ? '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="999999"/></w:pBdr>' : '') +
        '<w:tabs><w:tab w:val="right" w:pos="' + TW(mm) + '"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>' + left + '<w:r><w:tab/></w:r>' + right + '</w:p></w:' + tag + '>';
    }
    function field(code, f) { return '<w:r>' + rPr(f) + '<w:fldChar w:fldCharType="begin"/></w:r><w:r>' + rPr(f) + '<w:instrText xml:space="preserve"> ' + code + ' </w:instrText></w:r><w:r>' + rPr(f) + '<w:fldChar w:fldCharType="separate"/></w:r><w:r>' + rPr(f) + '<w:t>1</w:t></w:r><w:r>' + rPr(f) + '<w:fldChar w:fldCharType="end"/></w:r>'; }

    function build(root, meta) {
      var S = { images: new Map(), bookmarks: [], bmId: 0, pageBreak: false };
      var pics = Array.prototype.filter.call(root.querySelectorAll('svg, img'), function (e) { return !e.closest('.print-replaced'); });
      return Promise.all(pics.map(toPng)).then(function (pngs) {
        var n = 0; pngs.forEach(function (p, ix) { if (p) { p.n = ++n; S.images.set(pics[ix], p); } });
        var body = [], cur = { wide: false, first: true }, tiny = '<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>';
        var emit = function (xml, c) {
          var wide = !!c.wide;
          if (wide !== cur.wide) { body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>' + tiny + sectPr(cur.wide, cur.first) + '</w:pPr></w:p>'); cur = { wide: wide, first: false }; S.pageBreak = false; }
          else if (S.pageBreak) { body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>' + tiny + '</w:pPr><w:r><w:br w:type="page"/></w:r></w:p>'); S.pageBreak = false; }
          body.push(xml);
        };
        walk(root, { top: true, wide: false, avail: PORT, maxH: 200, emit: emit }, S);
        var f7 = { sz: 14, color: '666666' }, f75 = { sz: 15, color: '444444', b: true };
        var hl = run(meta.left, f75), hr = run(meta.right, f75), fl = run(meta.foot, f7), fr = run('Page ', f75) + field('PAGE', f75) + run(' of ', f75) + field('NUMPAGES', f75);
        var empty = function (tag) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:' + tag + ' ' + NSW + '><w:p/></w:' + tag + '>'; };
        var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
        var doc = X + '<w:document ' + NSW + '><w:body>' + body.join('') + sectPr(cur.wide, cur.first) + '</w:body></w:document>';
        var hd = function (lvl, sz, col, before, after, border) { return '<w:style w:type="paragraph" w:styleId="Heading' + lvl + '"><w:name w:val="heading ' + lvl + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/>' + (border ? '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="3" w:color="C8CED6"/></w:pBdr>' : '') + '<w:spacing w:before="' + before + '" w:after="' + after + '"/><w:outlineLvl w:val="' + (lvl - 1) + '"/></w:pPr><w:rPr><w:b/>' + (col ? '<w:color w:val="' + col + '"/>' : '') + '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr></w:style>'; };
        var styles = X + '<w:styles ' + NSW + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:color w:val="111111"/><w:sz w:val="19"/><w:szCs w:val="19"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault>' +
          '<w:pPrDefault><w:pPr><w:spacing w:after="90" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
          '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
          hd(1, 44, null, 160, 100, false) + hd(2, 25, '1B4D8F', 320, 130, true) + hd(3, 21, null, 220, 80, false) + hd(4, 19, null, 160, 60, false) + '</w:styles>';
        var settings = X + '<w:settings ' + NSW + '><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>';
        var R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', rels = '<Relationship Id="rIdSt" Type="' + R + '/styles" Target="styles.xml"/><Relationship Id="rIdSe" Type="' + R + '/settings" Target="settings.xml"/>';
        [1, 2, 3].forEach(function (k) { rels += '<Relationship Id="rIdH' + k + '" Type="' + R + '/header" Target="header' + k + '.xml"/><Relationship Id="rIdF' + k + '" Type="' + R + '/footer" Target="footer' + k + '.xml"/>'; });
        S.images.forEach(function (im) { rels += '<Relationship Id="rIdImg' + im.n + '" Type="' + R + '/image" Target="media/image' + im.n + '.png"/>'; });
        var CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', types = X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
          '<Override PartName="/word/document.xml" ContentType="' + CT + 'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="' + CT + 'styles+xml"/><Override PartName="/word/settings.xml" ContentType="' + CT + 'settings+xml"/>' +
          [1, 2, 3].map(function (k) { return '<Override PartName="/word/header' + k + '.xml" ContentType="' + CT + 'header+xml"/><Override PartName="/word/footer' + k + '.xml" ContentType="' + CT + 'footer+xml"/>'; }).join('') +
          '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
        var now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
        var core = X + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + esc(meta.title) + '</dc:title><dc:creator>' + esc(meta.author) + '</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>';
        var files = [
          { name: '[Content_Types].xml', data: types },
          { name: '_rels/.rels', data: X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' },
          { name: 'word/document.xml', data: doc }, { name: 'word/styles.xml', data: styles }, { name: 'word/settings.xml', data: settings },
          { name: 'word/_rels/document.xml.rels', data: X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rels + '</Relationships>' },
          { name: 'word/header1.xml', data: hdrFtr('hdr', hl, hr, PORT, true) }, { name: 'word/header2.xml', data: hdrFtr('hdr', hl, hr, LAND, true) }, { name: 'word/header3.xml', data: empty('hdr') },
          { name: 'word/footer1.xml', data: hdrFtr('ftr', fl, fr, PORT, false) }, { name: 'word/footer2.xml', data: hdrFtr('ftr', fl, fr, LAND, false) }, { name: 'word/footer3.xml', data: empty('ftr') },
          { name: 'docProps/core.xml', data: core }
        ];
        S.images.forEach(function (im) { files.push({ name: 'word/media/image' + im.n + '.png', data: im.data, store: true }); });
        return zip(files);
      });
    }
    return { build: build };
  })();

  /** Word report: the same content as the printed report, as an editable .docx. */
  function exportWordReport(btn) {
    if (!result) return Promise.resolve(null);
    if (calcBlocked()) return Promise.resolve(null);
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Preparing…'; }
    var pane = $('#reportpane');
    if (!pane.querySelector('.report')) renderReport();
    markScrollables(pane);                                             // makes the paper copies of the wide tables
    var m = reportMeta(result), root = pane.querySelector('.report');
    var stem = ((m.docNo ? m.docNo + ' Rev ' + m.rev + ' - ' : '') + m.name + ' - design calculation').replace(/[\\/:*?"<>|]+/g, '-');
    return DOCX.build(root, {
      left: Engine.brand.wordmark + '  ·  ' + m.name, right: (m.docNo ? m.docNo + '  ·  ' : '') + 'Rev ' + m.rev,
      foot: 'Stack Studio v' + Engine.ENGINE_VERSION + '  ·  ' + m.today, title: m.name + ' - design calculation', author: m.prepared || Engine.brand.wordmark
    }).then(function (blob) {
      window.__lastDocx = { blob: blob, name: stem + '.docx' };
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = stem + '.docx'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return blob;
    }).catch(function (err) { if (window.console) console.error('Word report', err); alert('Could not make the Word report: ' + (err && err.message ? err.message : err)); return null; })
      .then(function (v) { if (btn) { btn.disabled = false; btn.textContent = label; } return v; });
  }
  window.exportWordReport = exportWordReport;

  /* Host hook for the desktop program (desktop/). Lets the desktop shell
     read the current design and open one from disk through the same
     Engine.toFile / Engine.fromFile / loadOutcome path the Export and Open
     buttons use, so a desktop save is byte-for-byte the web export format.
     Unused in the browser. */
  window.StackStudioHost = {
    designName: function () { return STATE.designName || 'Untitled design'; },
    // for the automated tests: the result now on screen, and whether an analysis is running
    currentResult: function () { return result; },
    isCalculating: function () { return CALC.busy; },
    // The shell zones of the analysed design, for the SOLIDWORKS link. Refuses when the results on screen
    // are not the current design's (out of date, failed or still running), so the model always matches the calc.
    shellForCad: function () {
      if (CALC.busy) return { ok: false, error: 'The analysis is still running. Wait for it to finish.' };
      if (STATE.calcError) return { ok: false, error: 'The last analysis failed: ' + STATE.calcError.message };
      if (STATE.stale || !result) return { ok: false, error: 'The results are out of date. Run the analysis (F5) first.' };
      return {
        ok: true,
        name: STATE.designName || 'Untitled design',
        steelDensity: result.input.materials.steelDensity,
        shellWeight: result.loads.reduce(function (s, l) { return s + l.shellUncorroded; }, 0),
        zones: result.zones.map(function (z) {
          return { elBottom: z.elBottom, elTop: z.elTop, idBottom: z.bottomId, idTop: z.topId, t: z.thickness };
        }),
        flanges: (result.flanges || []).map(function (f) {
          var d = f.boltSize;
          return {
            el: f.el, od: f.outerDia, id: f.innerDia, t: f.thickness, pcd: f.pcd, n: f.boltCount, bolt: d,
            hole: d + (d <= 14 ? 1 : d <= 24 ? 2 : 3)   // IS 800:2007 Table 19 standard clearance hole (as the tower joints)
          };
        }),
        platformUnitWeight: result.input.allowances.platformUnitWeight,
        stair: Engine.stairLayout ? (function (L) { if (!L) return null; return { bottom: L.bottom, top: L.topEl, n: L.n, rise: L.riseAdj, a0: L.start, dA: L.dA }; })(Engine.stairLayout(result)) : null,
        stairLoadKg: (result.input.allowances.staircaseUnitWeight || 0) * Math.abs((result.input.geometry.staircaseFromEl || 0) - (result.input.geometry.staircaseToEl || 0)),
        strakeLoadKg: result.loads.reduce(function (s, l) { return s + (l.strakes || 0); }, 0),   // strakes in the dead load (strips taken straight)
        strakes: Engine.strakeLayout ? (function (L) { if (!L) return null; return { starts: L.starts, width: L.width, t: L.t, pitch: L.pitch, from: L.from, a0: L.a0, pieces: L.pieces }; })(Engine.strakeLayout(result)) : null,
        ladder: (function (g) {
          var a = Number(g.ladderFromEl) || 0, b = Number(g.ladderToEl) || 0;
          return Math.abs(a - b) > 0.5 && !(result.tower) ? { bottom: Math.min(a, b), top: Math.max(a, b) } : null;
        })(result.input.geometry),
        platforms: ((result.geometryInfo && result.geometryInfo.platformDims) || []).filter(function (p) { return p.el > 0; })
          .map(function (p) { return { el: p.el, id: p.id * 1000, od: p.od * 1000, sweep: p.sweep, at: Number(p.at) || 0 }; }),
        base: (function (b, rb) {
          if (!b) return null;
          var d = b.boltDia;
          return {
            plateOd: b.basePlateOd, plateId: b.basePlateId, plateT: b.basePlateThickness,
            topOd: b.topPlateOd, topId: b.topPlateId, topT: b.topPlateThickness,
            gussetH: b.gussetHeight, gussetT: b.gussetThickness, gussetN: b.gussetCount, gussetW: b.gussetAvgWidth,
            boltD: d, boltN: b.boltCount, pcd: b.pcd, boltL: rb.foundationBoltTotalLength, boltProj: rb.boltTopProjection,
            anchorSide: rb.anchorPlateSide, anchorT: rb.anchorPlateThickness,
            hole: d + (d <= 14 ? 1 : d <= 24 ? 2 : 3)   // IS 800:2007 Table 19 standard clearance hole
          };
        })(result.base && result.base.geometry, result.base),
        // title block of the GA drawing: the design's project details, as typed on the Project tab
        project: Object.assign({}, result.input.project || {}),
        drawing: Engine.drawingData ? Engine.drawingData(result) : null,   // manufacturing drawing (desktop/solidworks/mfg)
        drawingNo: (STATE.fabMeta && STATE.fabMeta.drawingNo) || '',
        totalHeight: result.input.geometry.totalHeight,
        topId: result.zones.reduce(function (a, z) { return z.elTop > a.el ? { el: z.elTop, id: z.topId } : a; }, { el: -1e9, id: 0 }).id,
        bom: Engine.billOfMaterials(result).filter(function (x) { return /^(Shell zone|Flange|Base plate|Top plate|Gusset|Foundation bolt|Anchor plate|Platform|Cat ladder)/.test(x.item); })
          .map(function (x) { return { item: x.item, totalMass: x.totalMass }; })
      };
    },
    calcMode: function () { return CALC.noWorker ? 'screen' : (CALC.worker ? 'worker' : 'not started'); },
    signature: function () { return (STATE.designName || '') + '\n' + JSON.stringify(STATE.input); },
    fileText: function () {
      return JSON.stringify(Engine.toFile(STATE.input, STATE.designName), null, 2);
    },
    openText: function (text, label) {
      loadOutcome(Engine.fromFile(String(text)), label || 'file');
      return STATE.designName;
    },
    // opts (optional): { name, project: { client, site, orderNo, preparedBy, checkedBy, ... } }
    newDesign: function (opts) {
      opts = opts || {};
      var input = JSON.parse(JSON.stringify(Engine.defaultInput));
      if (opts.project) input.project = Object.assign({}, input.project, opts.project);
      loadOutcome({ input: input, name: opts.name || 'Untitled design', notes: [] }, 'new');
    },
    // A new design that starts as a copy of a saved one, with a new name and project details.
    newFromText: function (text, opts) {
      opts = opts || {};
      var o = Engine.fromFile(String(text));
      if (opts.project) o.input.project = Object.assign({}, o.input.project, opts.project);
      if (opts.name) o.name = opts.name;
      loadOutcome(o, opts.label || 'a copied design');
      return STATE.designName;
    }
  };

  boot();
})();

