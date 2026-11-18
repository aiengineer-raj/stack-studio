/*
 * Stack Studio desktop program (Electron main process).
 *
 * Shows the same Stack Studio page as the website, from files packed inside
 * the program, with no internet. Adds what a desktop program is expected to
 * have: File > New / Open / Save / Save As, recent files, double-click to
 * open a .stack file, a prompt before closing with unsaved changes, and
 * Windows Save dialogs for the Word report, DXF and STAAD downloads.
 *
 * The calculation engine is not touched here. Saved files are written by the
 * page's own Engine.toFile, the same as the web Export button.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const {
  app, BrowserWindow, Menu, dialog, ipcMain, protocol, net, session, shell
} = require('electron');

const APP_DIR = path.join(__dirname, 'app');
const SCHEME = 'app';
const START_URL = `${SCHEME}://stack-studio/index.html`;
const DESIGN_EXT = ['stack', 'json'];
const MAX_RECENT = 8;

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

let win = null;
let pageReady = false;
let pendingOpen = null;           // file given on the command line before the page was ready
let currentPath = null;           // file the design was last opened from or saved to
let savedSig = null;              // design signature at last open/save
let currentSig = null;
let designName = 'Untitled design';
let allowClose = false;
const blockedRequests = [];       // anything that tried to reach the internet (kept for the test)

/* ---------- small helpers ---------- */

function userFile(name) { return path.join(app.getPath('userData'), name); }

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function settings() { return readJson(userFile('settings.json'), {}); }
function saveSettings(s) {
  try { fs.writeFileSync(userFile('settings.json'), JSON.stringify(s, null, 2)); } catch { /* not critical */ }
}
function lastDir() {
  const d = settings().lastDir;
  return d && fs.existsSync(d) ? d : app.getPath('documents');
}
function rememberDir(file) { const s = settings(); s.lastDir = path.dirname(file); saveSettings(s); }

function recentFiles() { return (settings().recent || []).filter((f) => fs.existsSync(f)); }
function addRecent(file) {
  const s = settings();
  s.recent = [file, ...(s.recent || []).filter((f) => f !== file)].slice(0, MAX_RECENT);
  saveSettings(s);
  app.addRecentDocument(file);
  buildMenu();
}

function isDirty() { return savedSig !== null && currentSig !== null && currentSig !== savedSig; }

function updateTitle() {
  if (!win) return;
  const where = currentPath ? path.basename(currentPath) : 'not saved yet';
  win.setTitle(`${designName}${isDirty() ? ' *' : ''} (${where}) - Stack Studio`);
  win.setDocumentEdited(isDirty());
}

/* Ask the page for something and wait for its answer. */
let nextId = 1;
const waiting = new Map();
function askPage(cmd, extra) {
  return new Promise((resolve, reject) => {
    if (!win || !pageReady) { reject(new Error('Stack Studio has not finished loading.')); return; }
    const id = nextId++;
    waiting.set(id, { resolve, reject });
    const arg = extra === undefined ? id : Object.assign({ id }, extra);
    win.webContents.send('page-command', cmd, arg);
    setTimeout(() => {
      if (waiting.has(id)) { waiting.delete(id); reject(new Error('Stack Studio did not respond.')); }
    }, 30000);
  });
}

function writeAtomic(file, text) {
  const tmp = file + '.saving';
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file);
}

function showError(title, err) {
  dialog.showMessageBox(win, {
    type: 'error', title: 'Stack Studio', message: title,
    detail: String((err && err.message) || err || '')
  });
}

/* ---------- File commands ---------- */

async function confirmDiscard() {
  if (!isDirty()) return true;
  const r = await dialog.showMessageBox(win, {
    type: 'warning',
    title: 'Stack Studio',
    message: `Save changes to "${designName}"?`,
    detail: 'Your changes will be lost if you do not save them.',
    buttons: ['Save', "Don't save", 'Cancel'],
    defaultId: 0,
    cancelId: 2,
    noLink: true
  });
  if (r.response === 2) return false;
  if (r.response === 1) return true;
  return saveDesign(false);
}

/* File > New design: the New design window (name, type, folder) on the start screen. */
async function newDesign() {
  if (!(await confirmDiscard())) return;
  if (await resetToBlank()) sendPage('show-start', { newDesign: true });
}

/* File > Close design: back to the start screen. */
async function closeDesign() {
  if (!(await confirmDiscard())) return;
  if (await resetToBlank()) sendPage('show-start', {});
}

async function resetToBlank() {
  try {
    const r = await askPage('new');
    if (!r.ok) throw new Error(r.error);
    currentPath = null;
    designName = r.name;
    savedSig = currentSig = r.sig;
    updateTitle();
    return true;
  } catch (err) { showError('Could not close the design.', err); return false; }
}

function sendPage(cmd, arg) { if (win && pageReady) win.webContents.send('page-command', cmd, arg === undefined ? 0 : arg); }

/* Folder of the open design, else the last folder used. */
function workDir() {
  if (currentPath && fs.existsSync(path.dirname(currentPath))) return path.dirname(currentPath);
  return lastDir();
}

async function openFile(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (err) { showError(`Could not read ${file}.`, err); return false; }
  try {
    const r = await askPage('open-text', { text, label: path.basename(file) });
    if (!r.ok) throw new Error(r.error);
    currentPath = file;
    designName = r.name;
    savedSig = currentSig = r.sig;
    rememberDir(file);
    addRecent(file);
    updateTitle();
    sendPage('hide-start');
    return true;
  } catch (err) { showError(`Could not open ${path.basename(file)}.`, err); return false; }
}

async function openDialog() {
  if (!(await confirmDiscard())) return false;
  const r = await dialog.showOpenDialog(win, {
    title: 'Open design',
    defaultPath: lastDir(),
    properties: ['openFile'],
    filters: [
      { name: 'Stack Studio design', extensions: DESIGN_EXT },
      { name: 'All files', extensions: ['*'] }
    ]
  });
  if (r.canceled || !r.filePaths.length) return false;
  return openFile(r.filePaths[0]);
}

async function openRecent(file) {
  if (!(await confirmDiscard())) return;
  await openFile(file);
}

function safeFileStem(name) {
  return String(name || 'Untitled design').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-').trim() || 'Untitled design';
}

/* Returns true when the design was written to disk. */
async function saveDesign(forceAsk) {
  let file = forceAsk ? null : currentPath;
  if (file && !/\.(stack|json)$/i.test(file)) file = null;
  if (!file) {
    const r = await dialog.showSaveDialog(win, {
      title: 'Save design',
      defaultPath: path.join(workDir(), safeFileStem(designName) + '.stack'),
      filters: [
        { name: 'Stack Studio design', extensions: ['stack'] },
        { name: 'Stack Studio design (web format name)', extensions: ['json'] }
      ]
    });
    if (r.canceled || !r.filePath) return false;
    file = r.filePath;
  }
  try {
    const r = await askPage('get-file');
    if (!r.ok) throw new Error(r.error);
    writeAtomic(file, r.text);
    currentPath = file;
    designName = r.name;
    savedSig = currentSig = r.sig;
    rememberDir(file);
    addRecent(file);
    updateTitle();
    return true;
  } catch (err) {
    showError(`Could not save ${path.basename(file)}.`, err);
    return false;
  }
}

async function about() {
  let engine = '';
  try { engine = (await askPage('engine-version')).version; } catch { /* page not ready */ }
  dialog.showMessageBox(win, {
    type: 'info',
    title: 'About Stack Studio',
    message: `Stack Studio ${app.getVersion()}`,
    detail: [
      'IS 6533 steel chimney design.',
      'Veda Engineering Pvt. Ltd. For internal use.',
      '',
      `Calculation engine: ${engine || 'unknown'}`,
      `Desktop shell: Electron ${process.versions.electron}, Chromium ${process.versions.chrome}`,
      '',
      'Works without internet. Designs are saved as .stack files where you choose.'
    ].join('\n'),
    noLink: true
  });
}

/* ---------- Start screen requests (start-screen.js) ---------- */

function recentInfo() {
  return (settings().recent || []).slice(0, MAX_RECENT).map((f) => {
    const row = { path: f, exists: false };
    try {
      const st = fs.statSync(f);
      row.exists = st.isFile();
      row.mtime = st.mtimeMs;
      if (st.size < 5e6) {
        const j = JSON.parse(fs.readFileSync(f, 'utf8'));
        row.name = j.name || '';
        row.engineVersion = j.engineVersion || '';
      }
    } catch { /* missing or not readable: shown as not found */ }
    return row;
  });
}

async function hostCall(name, arg) {
  if (name === 'start-info') {
    const s = settings();
    return { recent: recentInfo(), lastDir: lastDir(), preparedBy: s.preparedBy || '', checkedBy: s.checkedBy || '', version: app.getVersion() };
  }
  if (name === 'browse-folder') {
    const r = await dialog.showOpenDialog(win, {
      title: 'Choose the folder to save the design in',
      defaultPath: arg && fs.existsSync(arg) ? arg : lastDir(),
      properties: ['openDirectory', 'createDirectory']
    });
    return r.canceled || !r.filePaths.length ? null : r.filePaths[0];
  }
  if (name === 'browse-design') {
    const r = await dialog.showOpenDialog(win, {
      title: 'Choose the design to copy',
      defaultPath: lastDir(),
      properties: ['openFile'],
      filters: [{ name: 'Stack Studio design', extensions: DESIGN_EXT }, { name: 'All files', extensions: ['*'] }]
    });
    if (r.canceled || !r.filePaths.length) return null;
    const f = r.filePaths[0];
    try {
      const text = fs.readFileSync(f, 'utf8');
      let nm = ''; try { nm = JSON.parse(text).name || ''; } catch { /* checked when copied */ }
      return { path: f, text, name: nm };
    } catch (err) { showError(`Could not read ${f}.`, err); return null; }
  }
  if (name === 'target') {
    const folder = String((arg && arg.folder) || '').trim();
    if (!folder) return { error: 'Choose the folder to save the design in.' };
    if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) {
      const r = await dialog.showMessageBox(win, {
        type: 'question', title: 'Stack Studio', message: 'This folder does not exist yet. Create it?',
        detail: folder, buttons: ['Create folder', 'Cancel'], defaultId: 0, cancelId: 1, noLink: true
      });
      if (r.response !== 0) return { cancel: true };
      try { fs.mkdirSync(folder, { recursive: true }); } catch (err) { return { error: 'Could not create the folder: ' + err.message }; }
    }
    const file = path.join(folder, safeFileStem(arg.name) + '.stack');
    if (fs.existsSync(file)) {
      const r = await dialog.showMessageBox(win, {
        type: 'warning', title: 'Stack Studio', message: `"${path.basename(file)}" already exists in this folder. Replace it?`,
        detail: file, buttons: ['Replace', 'Cancel'], defaultId: 1, cancelId: 1, noLink: true
      });
      if (r.response !== 0) return { cancel: true };
    }
    return { path: file };
  }
  if (name === 'save-new') {
    const file = arg && arg.path;
    try {
      const r = await askPage('get-file');
      if (!r.ok) throw new Error(r.error);
      writeAtomic(file, r.text);
      currentPath = file;
      designName = r.name;
      savedSig = currentSig = r.sig;
      const s = settings(); s.preparedBy = arg.preparedBy || ''; s.checkedBy = arg.checkedBy || ''; saveSettings(s);
      rememberDir(file);
      addRecent(file);
      updateTitle();
      return { ok: true };
    } catch (err) { return { ok: false, error: 'Could not save the design: ' + ((err && err.message) || err) }; }
  }
  if (name === 'open-path') return { ok: await openFile(arg) };
  if (name === 'open-dialog') return { ok: await openDialog() };
  return null;
}

/* ---------- Menu ---------- */

function buildMenu() {
  const recent = recentFiles();
  const template = [
    {
      label: '&File',
      submenu: [
        { id: 'new', label: '&New design...', accelerator: 'CmdOrCtrl+N', click: newDesign },
        { id: 'open', label: '&Open...', accelerator: 'CmdOrCtrl+O', click: openDialog },
        {
          label: 'Open &recent',
          submenu: recent.length
            ? recent.map((f) => ({ label: f, click: () => openRecent(f) }))
            : [{ label: '(none yet)', enabled: false }]
        },
        { type: 'separator' },
        { id: 'close', label: '&Close design', accelerator: 'CmdOrCtrl+W', click: closeDesign },
        { type: 'separator' },
        { id: 'save', label: '&Save', accelerator: 'CmdOrCtrl+S', click: () => saveDesign(false) },
        { id: 'save-as', label: 'Save &as...', accelerator: 'CmdOrCtrl+Shift+S', click: () => saveDesign(true) },
        { type: 'separator' },
        { id: 'word', label: 'Export &Word report...', click: () => askPage('word').catch(() => {}) },
        { id: 'print', label: '&Print report...', accelerator: 'CmdOrCtrl+P', click: () => win && pageReady && win.webContents.send('page-command', 'print', 0) },
        { type: 'separator' },
        { label: 'E&xit', role: 'quit' }
      ]
    },
    { role: 'editMenu' },
    {
      label: '&Analyze',
      submenu: [
        // F5 itself is handled by the page (so it also works in the browser version)
        { id: 'run', label: 'Run analysis\tF5', click: () => sendPage('run') }
      ]
    },
    {
      label: '&View',
      submenu: [
        { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: '&Help',
      submenu: [
        { id: 'about', label: '&About Stack Studio', click: about },
        { type: 'separator' },
        { label: 'Developer tools (for troubleshooting)', accelerator: 'CmdOrCtrl+Shift+I', click: () => win && win.webContents.toggleDevTools() }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* ---------- Window ---------- */

function fileFromArgs(argv) {
  return argv.slice(1).find((a) => !a.startsWith('-') && /\.(stack|json)$/i.test(a) && fs.existsSync(a)) || null;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1500,
    height: 950,
    minWidth: 1100,
    minHeight: 700,
    show: false,
    backgroundColor: '#0d1117',
    icon: path.join(__dirname, 'build', 'icon.png'),
    title: 'Stack Studio',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false
    }
  });

  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('page-title-updated', (e) => { e.preventDefault(); updateTitle(); });

  win.on('close', async (e) => {
    if (allowClose || !isDirty()) return;
    e.preventDefault();
    if (await confirmDiscard()) { allowClose = true; win.close(); }
  });
  win.on('closed', () => { win = null; pageReady = false; });

  const wc = win.webContents;
  // Links to websites open in the normal browser, never inside the program.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e, url) => {
    if (!url.startsWith(`${SCHEME}://stack-studio/`)) {
      e.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  wc.loadURL(START_URL);
}

/* ---------- Start-up ---------- */

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_e, argv) => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
    const file = fileFromArgs(argv);
    if (file) openRecent(file);
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.vedaengg.stackstudio');

    // Serve the packed page. Only files inside app/ can be reached.
    protocol.handle(SCHEME, (req) => {
      const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '');
      const file = path.normalize(path.join(APP_DIR, rel));
      if (!file.startsWith(APP_DIR + path.sep)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });

    // Works offline by design: nothing is fetched from the internet.
    session.defaultSession.webRequest.onBeforeRequest(
      { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
      (details, cb) => { blockedRequests.push(details.url); cb({ cancel: true }); }
    );
    session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));

    // Word report, DXF, STAAD and the Export button: a normal Windows Save dialog.
    session.defaultSession.on('will-download', (_e, item) => {
      const name = item.getFilename();
      const ext = path.extname(name).replace('.', '') || '*';
      item.setSaveDialogOptions({
        title: 'Save file',
        defaultPath: path.join(workDir(), name),
        filters: [{ name: ext.toUpperCase() + ' file', extensions: [ext] }, { name: 'All files', extensions: ['*'] }]
      });
      item.once('done', (_ev, state) => {
        if (state === 'completed' && item.getSavePath()) rememberDir(item.getSavePath());
      });
    });

    ipcMain.on('page-ready', async () => {
      pageReady = true;
      try {
        const r = await askPage('get-file');
        designName = r.name;
        savedSig = currentSig = r.sig;
      } catch { /* leave as not dirty */ }
      updateTitle();
      if (pendingOpen) { const f = pendingOpen; pendingOpen = null; openFile(f); }
      else sendPage('show-start', {});
    });
    ipcMain.on('design-changed', (_e, sig, name) => {
      currentSig = sig;
      designName = name;
      if (savedSig === null) savedSig = sig;
      updateTitle();
    });
    ipcMain.handle('host-call', (_e, name, arg) => hostCall(name, arg));
    ipcMain.on('page-reply', (_e, id, payload) => {
      const w = waiting.get(id);
      if (w) { waiting.delete(id); w.resolve(payload); }
    });

    pendingOpen = fileFromArgs(process.argv);
    buildMenu();
    createWindow();
  });

  app.on('window-all-closed', () => app.quit());
}

// Read by the automated test only (desktop/test-desktop.js).
global.__stackDesktopTest = { blockedRequests, state: () => ({ currentPath, savedSig, currentSig, designName, pageReady, dirty: isDirty() }) };
