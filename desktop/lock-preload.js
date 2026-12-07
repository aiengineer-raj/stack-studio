/*
 * Bridge for the owner sign-in window only (lock/lock.html). The page can ask for the lock state, activate a
 * licence key, create the owner account, sign in, copy the Machine ID or close the program - nothing else.
 */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ownerLock', {
  call: (name, body) => ipcRenderer.invoke('lock-call', String(name), body && typeof body === 'object' ? body : {}),
  copy: (text) => ipcRenderer.invoke('lock-copy', String(text)),
  quit: () => ipcRenderer.send('lock-quit')
});
