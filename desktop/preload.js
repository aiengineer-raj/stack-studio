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
