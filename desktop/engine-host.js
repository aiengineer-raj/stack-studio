/*
 * Loads the calculation engine as V8 bytecode in the MAIN process and bridges it to the page.
 *
 * The page (renderer) is sandboxed with no Node access, so it cannot load bytecode itself. Instead the main process
 * loads engine.jsc here and answers the page's calls over a synchronous IPC channel, so the page's existing
 * `Engine.solve(...)` / `Engine.defaultInput` calls keep working unchanged - they just run in the main process now,
 * against compiled bytecode the shipped app never carries as readable source.
 */
'use strict';
const path = require('path');
require('bytenode');   // installs the .jsc loader hook on require()

let Engine = null;
let manifest = null;   // { key: {t:'fn'} | {t:'data', v:<value>} } - lets the preload rebuild the Engine shape

function load(appDir) {
  Engine = require(path.join(appDir, 'engine.jsc'));
  manifest = {};
  for (const k of Object.keys(Engine)) {
    manifest[k] = (typeof Engine[k] === 'function') ? { t: 'fn' } : { t: 'data', v: Engine[k] };
  }
  return Engine;
}

// Register the synchronous channels the preload talks to. Must be called after load().
function register(ipcMain) {
  ipcMain.on('engine-manifest', (e) => { e.returnValue = manifest; });
  ipcMain.on('engine-call', (e, key, args) => {
    try {
      const fn = Engine && Engine[key];
      if (typeof fn !== 'function') throw new Error('engine: no function "' + key + '"');
      e.returnValue = { ok: true, value: fn.apply(Engine, args || []) };
    } catch (err) {
      e.returnValue = { ok: false, error: String((err && err.stack) || err) };
    }
  });
}

module.exports = { load, register, get Engine() { return Engine; } };
