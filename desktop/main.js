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
  app, BrowserWindow, Menu, dialog, ipcMain, protocol, net, session, shell, clipboard
} = require('electron');

// Startup log FIRST (before any other require can throw), so a load failure is always captured. Writes to
// %APPDATA%\Stack Studio directly (app.getPath can throw before 'ready'), with a temp-dir fallback.
function startupLog(msg) {
  const line = `${new Date().toISOString()}  ${msg}\n`;
  const targets = [];
  if (process.env.APPDATA) targets.push(path.join(process.env.APPDATA, 'Stack Studio', 'startup.log'));
  targets.push(path.join(require('os').tmpdir(), 'stackstudio-startup.log'));
  for (const f of targets) {
    try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, line); return; } catch { /* next */ }
  }
}
process.on('uncaughtException', (e) => { startupLog('uncaughtException: ' + (e && e.stack || e)); });
startupLog('main start');

let ownerlock;
try {
  ownerlock = require('./ownerlock');
  startupLog('ownerlock loaded');
} catch (e) {
  startupLog('ownerlock require FAILED: ' + (e && e.stack || e));
  throw e;
}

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
let lockWin = null;               // owner sign-in window (shown before anything else)
let unlocked = false;             // true only after the owner signed in (or in the source-folder test run)
let LOCK = null;
const blockedRequests = [];       // anything that tried to reach the internet (kept for the test)

// Some workstation GPUs/drivers paint an all-black Electron window (compositing fails) while the page has loaded fine.
// Turning off GPU compositing fixes that, with no real downside for this UI. Set STACK_FORCE_GPU=1 to keep the GPU on.
if (process.env.STACK_FORCE_GPU !== '1') {
  app.disableHardwareAcceleration();
}
app.on('gpu-process-crashed', (_e, killed) => startupLog('gpu-process-crashed killed=' + killed));
app.on('child-process-gone', (_e, d) => startupLog('child-process-gone ' + JSON.stringify(d)));
app.on('render-process-gone', (_e, _wc, d) => startupLog('render-process-gone ' + JSON.stringify(d)));
startupLog('hwaccel=' + (process.env.STACK_FORCE_GPU === '1' ? 'on' : 'off'));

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

/* ---------- SOLIDWORKS link ----------
 * Sends the analysed shell (zones and flange joints) to solidworks/stack-to-solidworks.ps1, which drives SOLIDWORKS
 * through its own API (installed with SOLIDWORKS) and builds one weldment part per shell section with its flange
 * rings and bolt holes, plus an assembly. Nothing in the calculation changes. The page refuses when its results
 * are out of date, so the model always matches the calculation.
 */
let swBusy = false;
function solidWorksScript() {
  const dir = app.isPackaged ? path.join(process.resourcesPath, 'solidworks') : path.join(__dirname, 'solidworks');
  return path.join(dir, 'stack-to-solidworks.ps1');
}

/* Exact steel volume of the zones (m3) with the plate thickness square to the plate: the same rule the SOLIDWORKS
 * model uses (a cone course of thickness t is t / cos(alpha) thick horizontally). */
function zonesVolume(zones) {
  const frustum = (h, a, b) => Math.PI * h / 3 * (a * a + a * b + b * b);
  return zones.reduce((v, z) => {
    const h = z.elTop - z.elBottom, rb = z.idBottom / 2000, rt = z.idTop / 2000;
    const t = z.t / 1000 * Math.sqrt(1 + ((rb - rt) / h) ** 2);
    return v + frustum(h, rb + t, rt + t) - frustum(h, rb, rt);
  }, 0);
}

const SW_MATERIAL = 'IS 2062 E250 (Stack Studio)';
/* SOLIDWORKS material library with one material: the design's steel. Density from the design; E and Poisson's
 * ratio IS 800:2007 cl 2.2.4.1; yield / tensile IS 2062:2011 Table 2, grade E250 (t <= 20 mm). */
function solidWorksMaterialDb(densityGcc) {
  const file = path.join(app.getPath('userData'), 'Stack Studio materials.sldmat');
  const rho = (densityGcc * 1000).toFixed(6);
  const xml = '<?xml version="1.0" encoding="UTF-16"?>\r\n' +
    '<mstns:materials xmlns:mstns="http://www.solidworks.com/sldmaterials" xmlns:msdata="urn:schemas-microsoft-com:xml-msdata" ' +
    'xmlns:sldcolorswatch="http://www.solidworks.com/sldcolorswatch" version="2008.03">\r\n' +
    '  <curves id="curve0">\r\n    <point x="1.0" y="1.0" />\r\n    <point x="2.0" y="1.0" />\r\n    <point x="3.0" y="1.0" />\r\n  </curves>\r\n' +
    '  <classification name="Steel">\r\n' +
    `    <material name="${SW_MATERIAL}" matid="1" description="Structural steel IS 2062 grade E250, density as in the Stack Studio design">\r\n` +
    '      <shaders>\r\n        <pwshader2 name="carbon steel" isNewShader="1" path="\\metal\\steel\\carbon steel.p2m" />\r\n      </shaders>\r\n' +
    '      <swatchcolor RGB="c0c0c0" />\r\n' +
    '      <xhatch name="ANSI32 (Steel)" angle="0.0" scale="1.0" />\r\n' +
    '      <physicalproperties>\r\n' +
    '        <EX displayname="Elastic Modulus" value="2.0E+11" />\r\n' +
    '        <NUXY displayname="Poisson\'s Ratio" value="0.3" />\r\n' +
    `        <DENS displayname="Density" value="${rho}" />\r\n` +
    '        <SIGXT displayname="Tensile Strength" value="4.10E+8" />\r\n' +
    '        <SIGYLD displayname="Yield Strength" value="2.50E+8" />\r\n' +
    '      </physicalproperties>\r\n    </material>\r\n  </classification>\r\n</mstns:materials>\r\n';
  fs.writeFileSync(file, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]));
  return file;
}

function solidWorksData(cad, asmFile, materialDb, ga) {
  const n = (x) => String(Number(x));
  const lines = [
    'name=' + String(cad.name).replace(/[\r\n]+/g, ' '),
    'materialdb=' + materialDb,
    'material=' + SW_MATERIAL,
    'density=' + n(cad.steelDensity * 1000),
    'asm=' + asmFile
  ];
  for (const z of cad.zones) lines.push('zone=' + [z.elBottom, z.elTop, z.idBottom, z.idTop, z.t].map(n).join(';'));
  for (const f of cad.flanges || []) lines.push('flange=' + [f.el, f.od, f.id, f.t, f.pcd, f.n, f.hole, f.bolt].map(n).join(';'));
  for (const p of cad.platforms || []) lines.push('platform=' + [p.el, p.id, p.od, p.sweep, p.at || 0].map(n).join(';'));
  if (cad.ladder) lines.push('ladder=' + [cad.ladder.bottom, cad.ladder.top].map(n).join(';'));
  if (cad.stair) lines.push('stair=' + [cad.stair.bottom, cad.stair.n, cad.stair.rise, cad.stair.a0, cad.stair.dA].map(n).join(';'));   // spiral staircase: bottom EL (m), steps, rise (mm), first step and step angle (deg from the ladder line, clockwise)
  // accessories (manhole, sampling port, canopy, lightning arrester, aviation lamp, junction boxes) as placed on the
  // manufacturing drawing (compose.js accessoryParts): one part each, built from slabs, tubes and revolved shapes
  if (cad.drawing) {
    try {
      const { accessoryParts } = require(path.join(path.dirname(solidWorksScript()), 'mfg', 'compose.js'));
      const tx = (t) => String(t).replace(/[;|\r\n]+/g, ' ');
      for (const a of accessoryParts(cad.drawing)) {
        lines.push('accpart=' + [tx(a.part), tx(a.desc), n(a.z0), n(a.z1)].join(';'));
        for (const q of a.pieces) {
          const head = [tx(a.part), tx(q.name), tx(q.desc)];
          const poly = (q.poly || []).map((p) => n(p[0]) + ',' + n(p[1])).join('|');
          if (q.k === 'slab') lines.push('accslab=' + head.concat([q.th, q.v0, q.v1].map(n), [poly]).join(';'));
          else if (q.k === 'rad' || q.k === 'cut') lines.push((q.k === 'cut' ? 'acccut=' : 'accrad=') + head.concat([q.th, q.z, q.r0, q.len, q.od, q.id || 0].concat(q.v ? [q.v] : []).map(n)).join(';'));
          else if (q.k === 'vcyl') lines.push('accvcyl=' + head.concat([q.th, q.u, q.z0, q.z1, q.od, q.id].map(n)).join(';'));
          else if (q.k === 'rev') lines.push('accrev=' + head.concat([poly]).join(';'));
        }
      }
    } catch (err) { lines.push('# accessories not sent: ' + String((err && err.message) || err).replace(/[\r\n]+/g, ' ')); }
  }
  if (cad.strakes) {   // helical strakes: rails, projection, thickness, pitch (mm), start EL (m), angle at the start (deg from the ladder, clockwise)
    lines.push('strakes=' + [cad.strakes.starts, cad.strakes.width, cad.strakes.t, cad.strakes.pitch, cad.strakes.from, cad.strakes.a0].map(n).join(';'));
    for (const q of cad.strakes.pieces) lines.push('strake=' + [q.z0, q.z1, q.od0, q.od1].map(n).join(';'));
  }
  const b = cad.base;
  if (b) lines.push('base=' + [b.plateOd, b.plateId, b.plateT, b.topOd, b.topId, b.topT, b.gussetH, b.gussetT, b.gussetN,
    b.boltD, b.boltN, b.pcd, b.boltL, b.boltProj, b.anchorSide, b.anchorT, b.hole].map(n).join(';'));
  if (ga) {
    lines.push('ga=' + ga.template, 'tbdir=' + ga.tbDir, 'tbspec=' + ga.tbSpec, 'tblogo=' + ga.tbLogo);
    for (const [k, v] of Object.entries(ga.props)) lines.push('gaprop=' + k + ';' + String(v).replace(/[\r\n]+/g, ' '));
  }
  if (ga && ga.mfg) {
    lines.push('mfg=' + ga.mfg.file, 'mfgtpl=' + ga.mfg.template);
    for (const [k, v] of Object.entries(ga.mfg.props)) lines.push('mfgprop=' + k + ';' + String(v).replace(/[\r\n]+/g, ' '));
  }
  return lines.join('\r\n') + '\r\n';
}

/* GA drawing settings: the Veda A1 template (made first if it is not installed yet) and the title block values,
 * all from the design's Project tab. Nothing is made up: a field left blank there stays blank on the drawing. */
function gaSettings(cad) {
  const p = cad.project || {};
  const v = (x) => { const t = String(x == null ? '' : x).trim(); return t === '\u2014' ? '---' : t; };
  const d = new Date();
  const today = String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  const rev = v(p.revision) || '0';
  const swDir = path.dirname(solidWorksScript());
  return {
    template: path.join(vedaTemplatesDir(), 'Veda A1.drwdot'),
    tbDir: vedaTemplatesDir(),
    tbSpec: path.join(swDir, 'titleblock', 'veda-titleblock.txt'),
    tbLogo: path.join(swDir, 'titleblock', 'veda-logo.jpg'),
    props: {
      ProjectNo: v(p.orderNo), Client: v(p.client), Consultant: v(p.consultant), Unit: v(p.servedBy),
      Title: 'STEEL CHIMNEY ' + cad.totalHeight + ' m HT x ' + Math.round(cad.topId) + ' mm ID', Title2: 'GENERAL ARRANGEMENT',
      DrawnBy: v(p.preparedBy), DrawnDate: today, CheckedBy: v(p.checkedBy), ApprovedBy: v(p.approvedBy),
      DrawingNo: v(cad.drawingNo), AltNo: rev,
      AltNo1: rev, AltText1: v(p.revisionNote), AltDate1: today, AltBy1: v(p.preparedBy)
    }
  };
}

/* Manufacturing drawing (Veda A0 chimney drawing): composed here from the design (solidworks/mfg/compose.js), plotted in
 * SOLIDWORKS by VedaMfg.cs. Returns the settings for the data file, or null when the page sent no drawing data. */
function mfgSettings(cad, ga, dataFile) {
  if (!cad.drawing) return null;
  const { compose, toText } = require(path.join(path.dirname(solidWorksScript()), 'mfg', 'compose.js'));
  const doc = compose(cad.drawing);
  const file = dataFile.replace(/\.txt$/i, '') + '-mfg.txt';
  fs.writeFileSync(file, toText(doc), 'utf8');
  const top = cad.drawing.zones.reduce((a, z) => (z.elTop > a.elTop ? z : a));
  const props = Object.assign({}, ga.props, {
    Title: 'CHIMNEY DRAWING OF DIA', Title2: Math.round(top.idTop) + ' mm X ' + cad.totalHeight + ' mtr', SheetSize: 'A0'
  });
  return { file, template: path.join(vedaTemplatesDir(), 'Veda A0.drwdot'), props, report: doc.report };
}

/* What the model must weigh: shell zones + flange rings (two per joint) less the bolt holes. */
function expectedSteel(cad) {
  const rho = cad.steelDensity * 1000;
  const shell = zonesVolume(cad.zones) * rho;
  const rings = (cad.flanges || []).reduce((s, f) => s + 2 * Math.PI / 4 * (f.od ** 2 - f.id ** 2 - f.n * f.hole ** 2) * f.t / 1e9 * rho, 0);
  const holes = (cad.flanges || []).reduce((s, f) => s + 2 * Math.PI / 4 * f.n * f.hole ** 2 * f.t / 1e9 * rho, 0);
  return { shell, rings, holes, total: shell + rings };
}

/* Watchdog for a build: the link writes a build log as it goes. If the log has not moved for 15 minutes SOLIDWORKS has
   most likely frozen (it did once while splitting a part), so the user is told which step it stopped at and may end
   SOLIDWORKS from here instead of having the whole PC hang. Ending it is only ever done on the user's click. */
function watchSolidWorks(logFile) {
  const LIMIT = 15 * 60 * 1000;
  let last = Date.now(), lastSize = -1, asked = false;
  const lastStep = () => {
    try {
      const t = fs.readFileSync(logFile, 'utf8').trim().split(/\r?\n/);
      return t[t.length - 1].replace(/^\d\d:\d\d:\d\d\s+/, '').trim();
    } catch { return 'starting SOLIDWORKS'; }
  };
  const timer = setInterval(() => {
    let size = -1;
    try { size = fs.statSync(logFile).size; } catch { /* not written yet */ }
    if (size !== lastSize) { lastSize = size; last = Date.now(); asked = false; return; }
    if (asked || Date.now() - last < LIMIT) return;
    asked = true;
    dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['Keep waiting', 'End SOLIDWORKS'],
      defaultId: 0,
      cancelId: 0,
      noLink: true,
      title: 'Stack Studio',
      message: 'SOLIDWORKS has made no progress for 15 minutes.',
      detail: `Last step: ${lastStep()}\n\nIt has probably frozen. "End SOLIDWORKS" closes it at once: anything unsaved in SOLIDWORKS is lost, ` +
        'but the parts saved so far stay in the folder, and the build log next to the assembly shows where it stopped.',
    }).then((r) => {
      if (r.response === 1) {
        require('child_process').execFile('taskkill', ['/IM', 'SLDWORKS.exe', '/F'], { windowsHide: true }, () => {});
      } else {
        last = Date.now();   // ask again after another 15 minutes
        asked = false;
      }
    }).catch(() => {});
  }, 30 * 1000);
  return () => clearInterval(timer);
}

function runSolidWorksScript(dataFile, extraArgs) {
  // spawn, not execFile: when the script starts SOLIDWORKS itself, SOLIDWORKS inherits the output pipe and keeps it
  // open after the script ends, so waiting for the pipe to close would wait until SOLIDWORKS is shut. The script's
  // own exit is what counts.
  return new Promise((resolve) => {
    const { spawn } = require('child_process');
    const args = extraArgs || ['-DataFile', dataFile];
    let out = '', errText = '', done = false, timer = null, timer2 = null;
    const child = spawn('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', solidWorksScript(), ...args],
      { windowsHide: true });
    const finish = (why) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const lines = String(out).split(/\r?\n/).map((l) => l.trim()).filter((l) => /^(OK|ERROR|PART|ASM|FILE|DWG|GAERR|MFG|MFGERR|NOTE)\|/.test(l));
      if (lines.some((l) => /^(OK|ERROR)\|/.test(l))) resolve(lines);
      else resolve(['ERROR|' + (why || String(errText || 'No answer from the SOLIDWORKS link.').trim().slice(0, 600))]);
    };
    child.stdout.on('data', (b) => {
      out += b;
      // the result is complete once the OK or ERROR line is in: do not wait on the process after that
      if (/^(OK|ERROR)\|.*$/m.test(out) && !timer2) timer2 = setTimeout(() => { finish(); try { child.kill(); } catch { /* gone */ } }, 2000);
    });
    child.stderr.on('data', (b) => { errText += b; });
    child.on('error', (e) => finish(String((e && e.message) || e)));
    child.on('exit', () => setTimeout(() => finish(), 500));   // a moment for the last output to arrive
    timer = setTimeout(() => { try { child.kill(); } catch { /* gone */ } finish('SOLIDWORKS did not finish within 60 minutes.'); }, 60 * 60 * 1000);
  });
}

/* Section part files the link will write next to the assembly: <assembly name> - S1.SLDPRT, S2, ... */
function sectionCount(cad) {
  const top = Math.max(...cad.zones.map((z) => z.elTop)), bottom = Math.min(...cad.zones.map((z) => z.elBottom));
  return 1 + (cad.flanges || []).filter((f) => f.el > bottom + 1e-6 && f.el < top - 1e-6).length;
}

/* Veda drawing templates: the Veda title block (solidworks/titleblock, the approved layout) with the logo, as A3 and
 * A1 sheet formats and drawing templates in Documents\Stack Studio\SOLIDWORKS templates\Veda. That folder is added
 * to SOLIDWORKS' template and sheet-format locations, so "Veda A3" / "Veda A1" show in File > New. */
function vedaTemplatesDir() {
  return path.join(app.getPath('documents'), 'Stack Studio', 'SOLIDWORKS templates', 'Veda');
}

async function installVedaTemplates() {
  if (swBusy) return;
  if (process.platform !== 'win32') { showError('The SOLIDWORKS link works on Windows only.'); return; }
  const dir = vedaTemplatesDir();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (err) { showError('Could not make the folder ' + dir + '.', err); return; }
  swBusy = true;
  buildMenu();
  sendPage('busy-note', 'Making the Veda drawing templates in SOLIDWORKS... (SOLIDWORKS opens and draws two sheets; about a minute)');
  let lines;
  try { lines = await runSolidWorksScript('', ['-Templates', dir]); } finally {
    swBusy = false;
    buildMenu();
    sendPage('busy-note', '');
  }
  const err = lines.find((l) => l.startsWith('ERROR|'));
  if (err) { showError('SOLIDWORKS could not make the Veda templates.', err.slice(6)); return; }
  const files = lines.filter((l) => l.startsWith('FILE|')).map((l) => path.basename(l.slice(5)));
  await dialog.showMessageBox(win, {
    type: 'info',
    title: 'Veda drawing templates',
    message: 'The Veda drawing templates are ready in SOLIDWORKS.',
    detail: files.join('\n') + '\n\nFolder: ' + dir + '\n\nIn SOLIDWORKS: File > New > Advanced > "Veda" tab. ' +
      'The title block fields are the drawing\'s properties (File > Properties > Custom); the scale is the sheet scale.'
  });
}

async function buildSolidWorksModel() {
  if (swBusy) return;
  if (process.platform !== 'win32') { showError('The SOLIDWORKS link works on Windows only.'); return; }
  let cad;
  try { cad = await askPage('shell-for-cad'); } catch (err) { showError('Could not read the design.', err); return; }
  if (!cad.ok) { showError('Cannot build the SOLIDWORKS model yet.', cad.error); return; }
  if (!cad.zones || !cad.zones.length) { showError('The design has no shell zones.'); return; }
  const stem = currentPath ? path.basename(currentPath).replace(/\.(stack|json)$/i, '') : safeFileStem(cad.name);
  const pick = await dialog.showSaveDialog(win, {
    title: 'Save the SOLIDWORKS chimney assembly (the section parts are saved next to it)',
    defaultPath: path.join(workDir(), stem + ' - chimney.SLDASM'),
    filters: [{ name: 'SOLIDWORKS assembly', extensions: ['SLDASM'] }]
  });
  if (pick.canceled || !pick.filePath) return;
  const asmFile = /\.sldasm$/i.test(pick.filePath) ? pick.filePath : pick.filePath + '.SLDASM';
  const asmStem = path.join(path.dirname(asmFile), path.basename(asmFile).replace(/\.sldasm$/i, ''));
  const nSec = sectionCount(cad);
  // every part, sub-assembly and drawing this chimney writes is named "<assembly name> - ...": list those already there
  const existing = [];
  const stemBase = path.basename(asmStem).toLowerCase() + ' - ';
  try {
    for (const f of fs.readdirSync(path.dirname(asmFile)))
      if (f.toLowerCase().startsWith(stemBase) && /\.(sldprt|sldasm|slddrw)$/i.test(f)) existing.push(f);
  } catch (e) { /* folder unreadable: SOLIDWORKS reports it */ }
  if (fs.existsSync(asmFile)) existing.unshift(path.basename(asmFile));
  existing.sort();
  if (existing.length) {
    const r = await dialog.showMessageBox(win, {
      type: 'warning', title: 'Stack Studio', buttons: ['Replace', 'Cancel'], defaultId: 1, cancelId: 1,
      message: 'Files of this chimney already exist in that folder. Replace them?',
      detail: (existing.length > 25 ? existing.slice(0, 25).join('\n') + `\n... and ${existing.length - 25} more` : existing.join('\n')) + '\n\nAny change you made to these parts, sub-assemblies or drawings in SOLIDWORKS will be lost: save them under another name or pick another folder to keep them. Close them in SOLIDWORKS first if they are open.'
    });
    if (r.response !== 0) return;
  }
  const dataFile = path.join(app.getPath('temp'), `stack-studio-sw-${process.pid}-${Date.now()}.txt`);
  let mfgComposeError = '';
  swBusy = true;
  buildMenu();
  if (win) win.setProgressBar(2);   // Windows taskbar: busy
  sendPage('busy-note', `Building the chimney in SOLIDWORKS: ${nSec} section parts${cad.base ? ', the base' : ''}${(cad.platforms || []).length ? ', ' + cad.platforms.length + ' platform(s)' : ''}${cad.ladder ? ', the ladder' : ''}${cad.stair ? ', the spiral staircase' : ''}, the assembly and the GA drawing... (SOLIDWORKS opens if it is not running; a full chimney takes 10-20 minutes)`);
  let lines;
  try {
    const db = solidWorksMaterialDb(cad.steelDensity);
    const ga = gaSettings(cad);
    try { ga.mfg = mfgSettings(cad, ga, dataFile); } catch (err) { ga.mfg = null; mfgComposeError = String((err && err.message) || err); }
    fs.writeFileSync(dataFile, solidWorksData(cad, asmFile, db, ga), 'utf8');
    const stopWatch = watchSolidWorks(asmStem + ' - build log.txt');
    try { lines = await runSolidWorksScript(dataFile); } finally { stopWatch(); }
  } catch (err) {
    lines = ['ERROR|' + ((err && err.message) || err)];
  } finally {
    try { fs.unlinkSync(dataFile); } catch { /* already gone */ }
    try { fs.unlinkSync(dataFile.replace(/\.txt$/i, '') + '-mfg.txt'); } catch { /* none */ }
    swBusy = false;
    buildMenu();
    if (win) win.setProgressBar(-1);
    sendPage('busy-note', '');
  }
  const last = lines[lines.length - 1].split('|');
  if (last[0] !== 'OK') { showError('SOLIDWORKS could not build the chimney.', last.slice(1).join('|')); return; }
  const parts = lines.filter((l) => l.startsWith('PART|')).map((l) => {
    const p = l.split('|');
    return { file: p[1], mass: Number(p[2]), volume: Number(p[3]), expected: Number(p[4]), no: p[5], elB: p[6], elT: p[7] };
  });
  const asmLine = (lines.find((l) => l.startsWith('ASM|')) || 'ASM||0').split('|');
  const rho = cad.steelDensity * 1000;
  const kg = (v) => Math.round(v).toLocaleString('en-IN');
  const pct = (a, b) => (b > 0 ? (a - b) / b * 100 : NaN);
  const strPart = parts.find((p) => p.no === 'Strakes');   // swept along helices: SOLIDWORKS approximates the helix, so it is held to 0.5 % not 0.01 %
  const stPart = parts.find((p) => p.no === 'Staircase');   // rails wound on a tapered shell: held to 1 %
  const accParts = parts.filter((p) => /^Acc:/.test(p.no));   // accessories: not part of the calculation's steel
  const canPart = parts.find((p) => p.no === 'Acc:Canopy');   // lofted-bend cone (sheet metal that flattens): held to 0.5 %
  const worst = Math.max(...parts.filter((p) => p !== strPart && p !== stPart && p !== canPart).map((p) => Math.abs(pct(p.volume, p.expected))));
  const canOk = !canPart || Math.abs(pct(canPart.volume, canPart.expected)) < 0.5;
  const stOk = !stPart || Math.abs(pct(stPart.volume, stPart.expected)) < 1;
  const strOk = !strPart || Math.abs(pct(strPart.volume, strPart.expected)) < 0.5;
  const strExpKg = strPart ? strPart.expected * rho : 0;
  const exp = expectedSteel(cad);
  const shellBom = (cad.bom || []).filter((x) => /^(Shell zone|Flange)/.test(x.item));
  const baseBom = (cad.bom || []).filter((x) => /^(Base plate|Top plate|Gusset|Foundation bolt|Anchor plate)/.test(x.item));
  const platBom = (cad.bom || []).filter((x) => /^Platform/.test(x.item));
  const platParts = parts.filter((p) => /^P\d/.test(p.no));
  const platExpKg = platParts.reduce((s, p) => s + p.expected * rho, 0);
  const ladParts = parts.filter((p) => /^Ladder( \d+)?$/.test(p.no));   // one, or staggered flights 'Ladder 1', 'Ladder 2', ...
  const ladPart = ladParts[0];
  const ladExpKg = ladParts.reduce((s, p) => s + p.expected * rho, 0);
  const ladBom = (cad.bom || []).filter((x) => /^Cat ladder/.test(x.item));
  const bomKg = shellBom.reduce((s, x) => s + x.totalMass, 0);
  const baseBomKg = baseBom.reduce((s, x) => s + x.totalMass, 0);
  const basePart = parts.find((p) => p.no === 'Base');
  const baseExpKg = basePart ? basePart.expected * rho : 0;
  const asmKg = Number(asmLine[2]);
  const dwgLine = (lines.find((l) => l.startsWith('DWG|')) || '').split('|').filter(Boolean);
  const gaErr = lines.find((l) => l.startsWith('GAERR|'));
  const mfgLine = (lines.find((l) => l.startsWith('MFG|')) || '').split('|').filter(Boolean);
  const mfgErr = lines.find((l) => l.startsWith('MFGERR|'));
  const smNotes = lines.filter((l) => l.startsWith('NOTE|'));
  // the sections' own expected steel: shell, flanges and the flange joints' bolts, washers and nuts
  const secExpKg = parts.filter((p) => /^\d/.test(p.no)).reduce((s, p) => s + p.expected * rho, 0);
  const ok = worst < 0.01 && strOk && stOk && canOk && Math.abs(pct(asmKg - (strPart ? strPart.mass : 0) - (stPart ? stPart.mass : 0) - accParts.reduce((s, p) => s + p.mass, 0), secExpKg + baseExpKg + platExpKg + ladExpKg)) < 0.02;   // 0.02 %: the rolled shell plates leave a 0.2 mm seam
  dialog.showMessageBox(win, {
    type: ok ? 'info' : 'warning',
    title: 'Stack Studio',
    message: ok ? `The chimney is built in SOLIDWORKS (${parts.filter((p) => /^\d/.test(p.no)).length} sections${basePart ? ', the base' : ''}${platParts.length ? ', ' + platParts.length + ' platform(s)' : ''}${ladPart ? ', the ladder' : ''}${stPart ? ', the spiral staircase' : ''}${strPart ? ', the helical strakes' : ''}${accParts.length ? ', ' + accParts.map((p) => p.no.slice(4).toLowerCase()).join(', ') : ''}) and every part matches the design.`
      : 'The chimney is built in SOLIDWORKS, but some part masses do not match the design. Check the model.',
    detail: [
      `Assembly: ${asmLine[1]}`,
      'Every section, the base, each platform, the ladder, the staircase, the strakes and each accessory is a sub-assembly of separate parts (flat plates in sheet metal with flat patterns; sections, pipes and formed pieces as solid parts; identical pieces share one part file), each fixed in place.',
      ...smNotes.map((l) => l.slice(5)),
      `SOLIDWORKS: ${last[1] || ''}`,
      '',
      'Section   EL (m)            SOLIDWORKS kg   Expected kg   Difference',
      ...parts.map((p) => `${/^\d/.test(p.no) ? 'S' + p.no : p.no.replace(/^Acc:/, '')}        ${p.elB} - ${p.elT}    ${kg(p.mass)}    ${kg(p.expected * rho)}    ${pct(p.volume, p.expected).toFixed(4)} %`),
      '',
      `Assembly mass in SOLIDWORKS: ${kg(asmKg)} kg (${SW_MATERIAL}, ${cad.steelDensity} g/cc)`,
      `Shell ${kg(exp.shell)} kg + flange rings ${kg(exp.rings)} kg (after ${kg(exp.holes)} kg of bolt holes) = ${kg(exp.total)} kg`,
      `Stack Studio bill of materials, shell and flanges (holes not deducted): ${kg(bomKg)} kg`,
      ...(basePart ? [
        `Base ${kg(basePart.mass)} kg against ${kg(baseBomKg)} kg in the Stack Studio bill of materials. The model differs on purpose:`,
        `  plates have their bolt holes; gussets run from the shell to the plate edge; the top plate clears the shell (ID shell OD + 2 mm where the design ID ${cad.base.topId} mm would cut into it).`
      ] : []),
      ...(platParts.length ? [
        `Platforms ${kg(platParts.reduce((s, p) => s + p.mass, 0))} kg in the model (Veda standard A23 1067 members) against ${kg(platBom.reduce((s, x) => s + x.totalMass, 0))} kg allowed in the calculation (${(cad.platformUnitWeight || 160)} kg/m2). Knee braces with their pads and cleats (full platforms) and the ladder opening are modelled; the cleats' bolts are not.`
      ] : []),
      ...(dwgLine.length ? ['', `GA drawing: ${dwgLine[1]} (A1, Veda title block; elevation at 1:${dwgLine[2]}, bill of materials with ${dwgLine[3]} rows).`]
        : gaErr ? ['', 'The GA drawing could not be made: ' + gaErr.slice(6)] : []),
      ...(mfgLine.length ? [`Manufacturing drawing: ${mfgLine[1]} (A0, ${mfgLine[3]} dimensions, ${mfgLine[4]} notes; PDF copy next to it).`]
        : mfgErr ? ['The manufacturing drawing could not be made: ' + mfgErr.slice(7)] : mfgComposeError ? ['The manufacturing drawing could not be composed: ' + mfgComposeError] : []),
      ...(stPart ? [
        `Spiral staircase ${kg(stPart.mass)} kg in the model (Veda A27 1008: ${cad.stair.n} steps at ${Math.round(cad.stair.rise)} rise, posts, rails and toe flat) against ${kg(stPart.expected * rho)} kg expected. The calculation allows ${kg(cad.stairLoadKg || 0)} kg (staircase unit weight x height).`
      ] : []),
      ...(strPart ? [
        `Helical strakes ${kg(strPart.mass)} kg in the model (${cad.strakes.starts} rails ${cad.strakes.width} x ${cad.strakes.t}, pitch ${cad.strakes.pitch}, ${cad.strakes.pieces.length} piece(s) between flanges) against ${kg(strExpKg)} kg for the helical length. The calculation's dead load counts ${kg(cad.strakeLoadKg || 0)} kg (strips taken straight, over the whole top third).`
      ] : []),
      ...(ladPart ? [
        `Ladder ${kg(ladParts.reduce((s, p) => s + p.mass, 0))} kg in the model${ladParts.length > 1 ? " (" + ladParts.length + " staggered flights)" : ""} (Veda standard A23 1067 members) against ${kg(ladBom.reduce((s, x) => s + x.totalMass, 0))} kg allowed in the calculation.`
      ] : [])
    ].join('\n')
  });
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
  if (!unlocked) throw new Error('Stack Studio is locked');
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

const IS_MAC = process.platform === 'darwin';

function buildMenu() {
  if (!unlocked) { Menu.setApplicationMenu(null); return; }
  const recent = recentFiles();
  // SOLIDWORKS runs on Windows only: on a Mac the menu says so instead of offering a build that cannot run
  const swMenu = process.platform === 'win32'
    ? [
        { id: 'sw-model', label: 'Build chimney model in SOLIDWORKS...', enabled: !swBusy, click: buildSolidWorksModel },
        { id: 'sw-templates', label: 'Install Veda drawing templates in SOLIDWORKS...', enabled: !swBusy, click: installVedaTemplates }
      ]
    : [
        { label: 'SOLIDWORKS runs on Windows only', enabled: false },
        { label: 'How to build this design in SOLIDWORKS...', click: solidWorksElsewhere }
      ];
  const template = [
    // macOS: the first menu is the application menu (About, Hide, Quit)
    ...(IS_MAC ? [{
      label: app.name,
      submenu: [
        { label: 'About Stack Studio', click: about },
        { type: 'separator' },
        { role: 'services' }, { type: 'separator' },
        { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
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
        ...(IS_MAC ? [] : [{ type: 'separator' }, { label: 'E&xit', role: 'quit' }])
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
      label: 'Solid&Works',
      submenu: swMenu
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

// On a Mac: how a design made here gets its SOLIDWORKS model and drawings
function solidWorksElsewhere() {
  dialog.showMessageBox(win || undefined, {
    type: 'info',
    title: 'SOLIDWORKS',
    message: 'SOLIDWORKS runs on Windows only.',
    detail: 'Save this design (File > Save), then open the .stack.json file in Stack Studio on a Windows PC that has ' +
      'SOLIDWORKS and use SolidWorks > Build chimney model in SOLIDWORKS. The design, checks and reports are the same ' +
      'on both. Stack Studio for Windows can also run inside Windows on this Mac (for example under Parallels Desktop).'
  });
}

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
      // The calculation engine is compiled bytecode and must run inside this window (the UI calls it for every number
      // it formats), so the preload loads it into the page world. That needs context isolation and the sandbox off
      // for THIS window only. It only ever loads our own packaged pages (app:// scheme) and all network is blocked,
      // so there is no untrusted/remote content here. The owner-lock window (below) stays fully hardened.
      contextIsolation: false,
      sandbox: false,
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

/* ---------- Owner lock (ownerlock.js): nothing opens until the owner signs in ---------- */

function lockPage() {
  let logo = '';
  try { logo = fs.readFileSync(path.join(__dirname, 'build', 'icon.png')).toString('base64'); } catch { /* no logo */ }
  return fs.readFileSync(path.join(__dirname, 'lock', 'lock.html'), 'utf8')
    .replace(/APPNAME/g, 'Stack Studio').replace('LOGO', logo).replace('VERSION', app.getVersion());
}

function openLockWindow() {
  lockWin = new BrowserWindow({
    width: 540, height: 780, minWidth: 460, minHeight: 600, show: false, backgroundColor: '#eef1f4',
    icon: path.join(__dirname, 'build', 'icon.png'), title: 'Stack Studio - owner sign-in', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'lock-preload.js'), contextIsolation: true, sandbox: true,
      nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged }
  });
  lockWin.setMenu(null);
  lockWin.once('ready-to-show', () => { startupLog('lock ready-to-show'); lockWin.show(); });
  lockWin.webContents.on('did-finish-load', () => startupLog('lock did-finish-load'));
  lockWin.webContents.on('did-fail-load', (_e, code, desc, url) => startupLog(`lock did-fail-load ${code} ${desc} ${url}`));
  lockWin.on('closed', () => { lockWin = null; if (!unlocked) app.quit(); });
  lockWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  lockWin.webContents.on('will-navigate', (e) => e.preventDefault());
  startupLog('lock loadURL');
  lockWin.loadURL(`${SCHEME}://lock/index.html`);
  // Fallback: if the window hasn't shown shortly after load (some drivers never fire ready-to-show), show it anyway.
  setTimeout(() => { try { if (lockWin && !lockWin.isVisible()) { startupLog('lock force-show'); lockWin.show(); } } catch { /* window gone */ } }, 2500);
}

function unlock() {
  unlocked = true;
  buildMenu();
  createWindow();
  if (lockWin) { const w = lockWin; lockWin = null; w.close(); }
}

function lockCall(e, name, body) {
  if (!lockWin || e.sender !== lockWin.webContents) throw new Error('not the sign-in window');
  const b = body || {};
  if (name === 'state') return LOCK.state();
  if (name === 'activate') return LOCK.activate(String(b.key || ''));
  if (name === 'setup') return LOCK.setup(String(b.code || ''), String(b.password || ''), String(b.confirm || ''));
  if (name === 'login') {
    const r = LOCK.login(String(b.user || ''), String(b.password || ''));
    if (r.ok) setTimeout(unlock, 300);
    return r;
  }
  throw new Error('unknown lock call ' + name);
}

/* ---------- Start-up ---------- */

// macOS: a design double-clicked in Finder (or dropped on the Dock icon) comes as an event, not in argv
app.on('open-file', (e, file) => {
  e.preventDefault();
  if (win && pageReady) openRecent(file);
  else pendingOpen = file;
});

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
    startupLog('whenReady');
    app.setAppUserModelId('com.vedaengg.stackstudio');

    // Serve the packed page. Only files inside app/ can be reached (plus the sign-in page at app://lock/).
    protocol.handle(SCHEME, (req) => {
      if (new URL(req.url).host === 'lock') {
        return new Response(lockPage(), { headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
      if (!unlocked) return new Response('Locked', { status: 403 });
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

    pendingOpen = pendingOpen || fileFromArgs(process.argv);
    LOCK = ownerlock.create({ app: 'Stack Studio', secret: require('./lock-secret'), testing: !app.isPackaged });
    ipcMain.handle('lock-call', lockCall);
    ipcMain.handle('lock-copy', (e, text) => {
      if (lockWin && e.sender === lockWin.webContents) clipboard.writeText(String(text).slice(0, 64));
    });
    ipcMain.on('lock-quit', (e) => { if (lockWin && e.sender === lockWin.webContents) app.quit(); });
    // The automated test (test-desktop.js) runs the source folder with the lock off; the installed program never can.
    if (!app.isPackaged && process.env.STACK_DESKTOP_TEST_NO_LOCK === '1') { unlocked = true; buildMenu(); createWindow(); }
    else { buildMenu(); startupLog('opening lock window'); openLockWindow(); }
  }).catch((e) => startupLog('whenReady error: ' + (e && e.stack || e)));

  app.on('window-all-closed', () => app.quit());
}

// Read by the automated test only (desktop/test-desktop.js).
global.__stackDesktopTest = { blockedRequests, askPage, solidWorksData, gaSettings, mfgSettings,
  mfgSummary: (cad) => {
    const m = mfgSettings(cad, gaSettings(cad), path.join(app.getPath('temp'), 'ss-mfg-test.txt'));
    if (!m) return null;
    const rows = fs.readFileSync(m.file, 'utf8').split(/\r?\n/).filter(Boolean);
    if (process.env.SS_DUMP_DRAWING) fs.writeFileSync(process.env.SS_DUMP_DRAWING, JSON.stringify(cad.drawing));
    return { lines: rows.length, dims: rows.filter((l) => l.startsWith('D|')).length, scale: m.report.scales.elevation, bad: (m.report.badItems || []).join(' ') };
  }, zonesVolume, expectedSteel, solidWorksMaterialDb, sectionCount,
  readUtf16: (f) => { const b = fs.readFileSync(f); return { bom: b[0] === 0xff && b[1] === 0xfe, text: b.slice(2).toString('utf16le') }; },
  solidWorksFilesPresent: () => [solidWorksScript(), 'StackToSolidWorks.cs', 'VedaTitleBlock.cs', 'VedaGA.cs', 'VedaMfg.cs', 'mfg/compose.js', 'titleblock/veda-titleblock.txt', 'titleblock/veda-logo.jpg'].every((f) => fs.existsSync(path.resolve(path.dirname(solidWorksScript()), f))), state: () => ({ currentPath, savedSig, currentSig, designName, pageReady, dirty: isDirty() }) };
