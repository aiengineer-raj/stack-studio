/*
 * Build-time compiler for the Stack Studio engine. Launches a hidden Electron renderer and, inside it (see
 * build-engine-renderer.js), compiles the engine source to V8 bytecode AND verifies it computes identically to the
 * source. The bytecode is produced in a renderer because the app loads it in a renderer, and V8 cached data is not
 * portable between renderer and node-mode V8.
 *
 *   electron build-engine.js <engine-source.js> <engine.jsc out> <repo root>   (needs a display; use xvfb on Linux)
 *
 * Exits non-zero if compilation fails or any number differs from the source engine.
 */
'use strict';
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Electron keeps switches like --no-sandbox in argv, which would shift positional indices; take the last three
// non-switch arguments (src, out, root) instead.
const positional = process.argv.filter((a) => !a.startsWith('-'));
const [srcFile, outFile, rootArg] = positional.slice(-3);
const rootDir = rootArg || path.resolve(__dirname, '..');

app.disableHardwareAcceleration();
app.commandLine.appendSwitch('no-sandbox');

let done = false;
function finish(code) { if (done) return; done = true; app.exit(code); }

ipcMain.on('build-engine-result', (_e, r) => {
  if (r.ok) {
    console.log(`engine compiled -> ${path.basename(outFile)}; verified identical to source (${r.checks} checks, ${r.jobCount} saved jobs)`);
    finish(0);
  } else {
    console.error('ENGINE BUILD FAILED: ' + (r.fails || []).join('; '));
    finish(1);
  }
});

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: true, contextIsolation: false, sandbox: false } });
  await win.loadURL('data:text/html,<meta charset=utf8>');
  await win.webContents.executeJavaScript(
    `global.__BUILD_ARGS = ${JSON.stringify({ srcFile, outFile, rootDir })};` +
    `require(${JSON.stringify(path.join(__dirname, 'build-engine-renderer.js'))});`
  );
  // the renderer replies via IPC; guard against a hang
  setTimeout(() => { console.error('ENGINE BUILD TIMED OUT'); finish(1); }, 120000);
}).catch((e) => { console.error('ENGINE BUILD LAUNCH ERROR: ' + (e && e.stack || e)); finish(1); });
