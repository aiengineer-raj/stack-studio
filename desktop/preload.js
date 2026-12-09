/*
 * Preload for the main Stack Studio window. Context isolation is off for this window (see main.js), so this runs in
 * the page's own world and assigns the bridges directly onto window.
 *
 *   window.Engine      - the calculation engine, loaded live from compiled bytecode (engine.jsc). Running it in the
 *                        page keeps every synchronous UI call (unit formatting, defaults, drawings) instant, and the
 *                        shipped app still carries no readable engine source.
 *   window.stackEngine - a background analysis thread (worker_threads) so a full Run analysis does not freeze the
 *                        window; returns plain data the page rebuilds (reviveResult).
 *   window.stackDesktop - the File-menu / host bridge over IPC (unchanged behaviour).
 */
'use strict';
const path = require('path');
const { ipcRenderer } = require('electron');

// --- the engine, live in this window, from bytecode ---
require('bytenode');
const ENGINE_DIR = __dirname + path.sep + 'app';
window.Engine = require(path.join(ENGINE_DIR, 'engine.jsc'));

// --- background analysis thread ---
(function () {
  var worker = null, seq = 0, pending = {}, progressFn = null;
  function ensureWorker() {
    if (worker) return worker;
    try {
      var { Worker } = require('worker_threads');
      worker = new Worker(path.join(ENGINE_DIR, 'engine-worker.js'));
      worker.on('message', function (m) {
        if (!m) return;
        if (m.type === 'progress') { if (progressFn) progressFn(m); return; }
        var p = pending[m.id]; if (!p) return;
        delete pending[m.id];
        if (m.type === 'done') p.resolve({ result: m.result, resolution: m.resolution });
        else p.reject(new Error(m.message || 'solve failed'));
      });
      worker.on('error', function (e) {
        var ids = Object.keys(pending); worker = null;
        ids.forEach(function (id) { pending[id].reject(e); delete pending[id]; });
      });
    } catch (e) { worker = null; }
    return worker;
  }
  window.stackEngine = {
    available: function () { return !!ensureWorker(); },
    solveAsync: function (input) {
      return new Promise(function (resolve, reject) {
        var w = ensureWorker();
        if (!w) { reject(new Error('background engine unavailable')); return; }
        var id = ++seq; pending[id] = { resolve: resolve, reject: reject };
        w.postMessage({ type: 'solve', id: id, input: input });
      });
    },
    onProgress: function (fn) { progressFn = fn || null; }
  };
})();

// --- host / File-menu bridge (same calls as before) ---
window.stackDesktop = {
  ready: () => ipcRenderer.send('page-ready'),
  designChanged: (sig, name) => ipcRenderer.send('design-changed', String(sig), String(name)),
  reply: (id, payload) => ipcRenderer.send('page-reply', id, payload),
  call: (name, arg) => ipcRenderer.invoke('host-call', String(name), arg === undefined ? null : arg),
  onCommand: (fn) => ipcRenderer.on('page-command', (_e, cmd, arg) => fn(cmd, arg))
};
