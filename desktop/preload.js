/*
 * The only bridge between the Stack Studio page and the desktop program.
 * The page gets a few named calls; it never gets file-system or Node access.
 */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stackDesktop', {
  ready: () => ipcRenderer.send('page-ready'),
  designChanged: (sig, name) => ipcRenderer.send('design-changed', String(sig), String(name)),
  reply: (id, payload) => ipcRenderer.send('page-reply', id, payload),
  // Start screen requests (folder browsing, recent list, saving a new design); see main.js hostCalls.
  call: (name, arg) => ipcRenderer.invoke('host-call', String(name), arg === undefined ? null : arg),
  onCommand: (fn) => ipcRenderer.on('page-command', (_e, cmd, arg) => fn(cmd, arg))
});

/*
 * Engine bridge. The calculation engine runs in the main process as compiled bytecode; the page used to carry it as
 * a readable inline <script> defining a global `Engine`. We rebuild that same global here: data exports (defaultInput,
 * presets, version...) are copied in by value, and every function becomes a synchronous call into the main process.
 * The page keeps calling `Engine.solve(...)` exactly as before - it just no longer holds the engine's source.
 */
const manifest = ipcRenderer.sendSync('engine-manifest') || {};
const Engine = {};
for (const key of Object.keys(manifest)) {
  const m = manifest[key];
  if (m.t === 'fn') {
    Engine[key] = (...args) => {
      const r = ipcRenderer.sendSync('engine-call', key, args);
      if (!r || !r.ok) throw new Error((r && r.error) || ('engine call failed: ' + key));
      return r.value;
    };
  } else {
    Engine[key] = m.v;   // data export, by value
  }
}
contextBridge.exposeInMainWorld('Engine', Engine);
