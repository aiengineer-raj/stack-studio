/*
 * Automated test of the desktop program. Runs the real program (Electron)
 * and checks, in order:
 *   1. it opens straight to the workspace with no sign-in, three.js and the
 *      bundled fonts loaded, and nothing fetched from the internet
 *   2. File > Open loads a saved design
 *   3. an edit marks the title with * (unsaved)
 *   4. File > Save as writes a .stack file whose design data equals the original
 *   5. the saved file reopens to the same design
 *   6. File > Export Word report produces a .docx
 *   7. closing with unsaved changes asks first; Cancel keeps the window open
 *   8. the program loaded no address from the internet
 * Windows dialogs are answered by the test, not shown.
 *
 * Run (Linux, no screen): xvfb-run -a node test-desktop.js
 * Run (Windows):          node test-desktop.js
 */
'use strict';
const path = require('path');
const fs = require('fs');
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/npm-tools/node_modules/playwright'); }
const { _electron: electron } = playwright;

const here = __dirname;
const outDir = path.join(here, 'test-out');
const jobFile = path.join(here, '..', 'jobs', 'Chakan-30m-600-structurally-supported.stack.json');
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || '' });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const jobTextAtStart = fs.readFileSync(jobFile, 'utf8');

  const app = await electron.launch({
    // STACK_EXE = a packed program to test instead of the source folder
    executablePath: process.env.STACK_EXE || require('electron'),
    args: [...(process.env.STACK_EXE ? [] : [here]), '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    cwd: here,
    env: Object.assign({}, process.env, { ELECTRON_ENABLE_LOGGING: '0', STACK_DESKTOP_TEST_NO_LOCK: '1' })
  });
  const page = await app.firstWindow();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  const pageDialogs = [];
  page.on('dialog', (d) => { pageDialogs.push(d.message().split('\n')[0]); d.dismiss().catch(() => {}); });

  const state = () => app.evaluate(() => global.__stackDesktopTest.state());
  const clickMenu = (id) => app.evaluate(({ Menu }, id) => { Menu.getApplicationMenu().getMenuItemById(id).click(); }, id);
  const title = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle());
  async function waitFor(fn, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await fn()) return true; await sleep(250); }
    throw new Error('timed out waiting for ' + what);
  }

  // 1. Start-up
  await waitFor(async () => (await state()).pageReady, 30000, 'page ready');
  await sleep(1500);
  const boot = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      workspaceShown: !document.getElementById('app').hidden && !document.getElementById('site'),
      three: typeof window.THREE === 'object',
      archivo: document.fonts.check('600 14px Archivo'),
      plex: document.fonts.check('500 12px "IBM Plex Mono"'),
      signoutHidden: getComputedStyle(document.getElementById('f-signout')).display === 'none',
      pageMenuHidden: !document.getElementById('wbmenu') || getComputedStyle(document.getElementById('wbmenu')).display === 'none',
      toolbarTop: Math.round(document.querySelector('#design-name').getBoundingClientRect().top),
      engine: window.Engine && window.Engine.ENGINE_VERSION
    };
  });
  check('Opens straight to the workspace, no sign-in', boot.workspaceShown);
  check('3D library loaded from inside the program', boot.three);
  check('Bundled fonts loaded (Archivo, IBM Plex Mono)', boot.archivo && boot.plex);
  check('Sign out button hidden', boot.signoutHidden);
  check('Page menu row folded away (only the Windows menu shows)', boot.pageMenuHidden && boot.toolbarTop < 20, 'toolbar at ' + boot.toolbarTop + ' px');
  check('Engine version matches the program', boot.engine === require('./package.json').version, boot.engine);
  await page.screenshot({ path: path.join(outDir, '1-start.png') });

  // 1b. Start screen and New design window
  const shown = () => page.evaluate(() => window.__stackStart && window.__stackStart.isShown());
  check('Start screen shows when the program opens', await shown());
  const projDir = path.join(outDir, 'Projects', 'Z-27-099 Test chimney');   // does not exist yet
  await page.click('.ss-type[data-type="structural"]');
  await page.waitForSelector('#ss-name');
  await page.fill('#ss-name', 'Desktop test tower stack');
  await page.fill('#ss-job', 'Z-27-099');
  await page.fill('#ss-client', 'Test client');
  await page.fill('#ss-site', 'Pune');
  await page.fill('#ss-prep', 'R. Patil');
  await page.fill('#ss-chk', 'A. Checker');
  await page.fill('#ss-folder', projDir);
  await page.dispatchEvent('#ss-folder', 'input');
  const preview = await page.textContent('#ss-file');
  check('New design window shows where the file will be saved', preview.includes(path.join(projDir, 'Desktop test tower stack.stack')), preview);
  await page.screenshot({ path: path.join(outDir, '1b-new-design.png') });
  await app.evaluate(({ dialog }) => { global.__asked = []; dialog.showMessageBox = async (_w, o) => { global.__asked.push(o.message); return { response: 0 }; }; });
  await page.click('#ss-create');
  const newFile = path.join(projDir, 'Desktop test tower stack.stack');
  await waitFor(async () => fs.existsSync(newFile) && (await state()).currentPath === newFile, 120000, 'new design saved');
  await sleep(1500);
  const asked1 = await app.evaluate(() => global.__asked.slice());
  check('Missing folder: asks, then creates it', asked1.length === 1 && /does not exist/.test(asked1[0]) && fs.existsSync(projDir), asked1.join(' | '));
  const nf = JSON.parse(fs.readFileSync(newFile, 'utf8'));
  check('New design saved in the chosen folder straight away', nf.format === 'stack-studio-design' && nf.name === 'Desktop test tower stack');
  check('Job details written into the design', nf.input.project.orderNo === 'Z-27-099' && nf.input.project.client === 'Test client' &&
    nf.input.project.site === 'Pune' && nf.input.project.preparedBy === 'R. Patil' && nf.input.project.checkedBy === 'A. Checker');
  check('Chosen type applied with a tower fitted (structure supported)', nf.input.support.type === 'structural' && !!nf.input.support.tower);
  check('Start screen closes after creating', !(await shown()));
  await page.waitForFunction(() => !document.body.classList.contains('ss-stale') && !document.getElementById('run-busy'), null, { timeout: 180000 });
  check('New tower design: first analysis runs by itself', await page.evaluate(() => !document.body.classList.contains('ss-stale') && !!document.querySelector('.wbtab[title="Tower"], .wbtab')));
  check('Title shows the new file, not marked unsaved', /Desktop test tower stack\.stack\) - Stack Studio$/.test(await title()) && !(await state()).dirty, await title());
  await page.screenshot({ path: path.join(outDir, '1c-created.png') });

  // Same name again: asks before replacing; Cancel leaves the file alone
  const before = fs.statSync(newFile).mtimeMs;
  await clickMenu('new');
  await page.waitForSelector('#ss-name');
  check('File > New design opens the New design window', await shown());
  const remembered = await page.evaluate(() => [document.getElementById('ss-prep').value, document.getElementById('ss-chk').value, document.getElementById('ss-folder').value]);
  check('Prepared / checked by and folder remembered', remembered[0] === 'R. Patil' && remembered[1] === 'A. Checker' && remembered[2] === projDir, remembered.join(' | '));
  await page.fill('#ss-name', 'Desktop test tower stack');
  await app.evaluate(({ dialog }) => { global.__asked = []; dialog.showMessageBox = async (_w, o) => { global.__asked.push(o.message); return { response: 1 }; }; });
  await page.click('#ss-create');
  await sleep(1500);
  const asked2 = await app.evaluate(() => global.__asked.slice());
  check('Existing file: asks before replacing; Cancel keeps it', asked2.length === 1 && /already exists/.test(asked2[0]) && fs.statSync(newFile).mtimeMs === before, asked2.join(' | '));

  // Guyed type, and a copy of a saved design (the New design window is still open)
  await page.fill('#ss-name', 'Desktop test guyed');
  await page.check('input[name=ss-type][value=guyed]');
  await page.click('#ss-create');
  const guyFile = path.join(projDir, 'Desktop test guyed.stack');
  await waitFor(async () => fs.existsSync(guyFile) && (await state()).currentPath === guyFile, 120000, 'guyed design saved');
  const gf = JSON.parse(fs.readFileSync(guyFile, 'utf8'));
  check('Guyed type applied with guy levels fitted', gf.input.support.type === 'guyed' && !!(gf.input.support.guyed && gf.input.support.guyed.levels && gf.input.support.guyed.levels.length));
  await clickMenu('new');
  await page.waitForSelector('#ss-name');
  await page.check('input[name=ss-from][value=copy]');
  await app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); }, jobFile);
  await page.click('#ss-copyb');
  await waitFor(async () => (await page.inputValue('#ss-copy')) === jobFile, 10000, 'copy chosen');
  await page.fill('#ss-name', 'Chakan copy');
  await page.fill('#ss-job', 'Z-27-100');
  await page.click('#ss-create');
  const copyFile = path.join(projDir, 'Chakan copy.stack');
  await waitFor(async () => fs.existsSync(copyFile) && (await state()).currentPath === copyFile, 120000, 'copy saved');
  const cf = JSON.parse(fs.readFileSync(copyFile, 'utf8'));
  const chk = await page.evaluate((t) => window.Engine.fromFile(t).input, fs.readFileSync(jobFile, 'utf8'));
  const strip = (i) => { const c = JSON.parse(JSON.stringify(i)); delete c.project; return JSON.stringify(c); };
  check('Copy of a saved design: same design data, new name and job number', cf.name === 'Chakan copy' && cf.input.project.orderNo === 'Z-27-100' && strip(cf.input) === strip(chk));
  check('The copied-from file is not changed', fs.readFileSync(jobFile, 'utf8') === jobTextAtStart);

  // Close design returns to the start screen; recent list opens the design
  await page.evaluate(() => window.__stackStart.hide());
  await clickMenu('close');
  await waitFor(shown, 10000, 'start screen after close');
  check('File > Close design returns to the start screen', await shown());
  await page.waitForSelector('#ss-recent .ss-row');
  const recentText = await page.textContent('#ss-recent');
  check('Recent designs lists the new design with its folder', recentText.includes('Desktop test tower stack') && recentText.includes(projDir));
  await page.screenshot({ path: path.join(outDir, '1d-start-recent.png') });
  await page.click(`#ss-recent .ss-row[title="${newFile.replace(/\\/g, '\\\\')}"]`);
  await waitFor(async () => (await state()).currentPath === newFile && !(await shown()), 60000, 'open from recent');
  check('Clicking a recent design opens it', true);
  await sleep(1500);

  // 2. File > Open
  await app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); }, jobFile);
  await clickMenu('open');
  await waitFor(async () => (await state()).currentPath === jobFile, 20000, 'file opened');
  await sleep(4000);
  // Expected = what the web Open button produces from the same file
  // (Engine.fromFile fills settings added since the file was saved).
  const original = await page.evaluate((t) => window.Engine.fromFile(t), fs.readFileSync(jobFile, 'utf8'));
  const loaded = await page.evaluate(() => JSON.parse(window.StackStudioHost.fileText()));
  check('File > Open loads the design (same as the web Open button)', JSON.stringify(loaded.input) === JSON.stringify(original.input), loaded.name);
  check('Title shows the file name, not marked unsaved', /Chakan-30m-600-structurally-supported\.stack\.json\) - Stack Studio$/.test(await title()) && !(await state()).dirty, await title());
  await page.screenshot({ path: path.join(outDir, '2-opened.png') });

  // 3. Edit marks unsaved
  await page.fill('#design-name', 'Chakan desktop test');
  await page.dispatchEvent('#design-name', 'input');
  await page.dispatchEvent('#design-name', 'change');
  await waitFor(async () => (await state()).dirty, 5000, 'dirty flag');
  check('An edit marks the title with *', /\*/.test(await title()), await title());

  // 4. File > Save as
  const saved = path.join(outDir, 'Chakan desktop test.stack');
  await app.evaluate(({ dialog }, f) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: f }); }, saved);
  await clickMenu('save-as');
  await waitFor(async () => fs.existsSync(saved) && !(await state()).dirty, 10000, 'save');
  const savedJson = JSON.parse(fs.readFileSync(saved, 'utf8'));
  check('Save as writes a .stack file in the web export format', savedJson.format === 'stack-studio-design' && savedJson.engineVersion === require('./package.json').version, savedJson.engineVersion);
  check('Saved design data equals the original', JSON.stringify(savedJson.input) === JSON.stringify(original.input));
  check('Saved name is the edited name', savedJson.name === 'Chakan desktop test', savedJson.name);
  check('Title no longer marked unsaved after saving', !/\*/.test(await title()), await title());
  check('No temporary file left behind', !fs.existsSync(saved + '.saving'));

  // 5. Reopen the saved file
  await app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); }, saved);
  await page.fill('#design-name', 'something else');
  await page.dispatchEvent('#design-name', 'change');
  await waitFor(async () => (await state()).dirty, 5000, 'dirty before reopen');
  await app.evaluate(({ dialog }) => { dialog.showMessageBox = async () => ({ response: 1 }); }); // Don't save
  await clickMenu('open');
  await waitFor(async () => { const s = await state(); return s.currentPath === saved && !s.dirty; }, 15000, 'reopen');
  await sleep(3000);
  const reopened = await page.evaluate(() => JSON.parse(window.StackStudioHost.fileText()));
  check('Saved file reopens to the same design', JSON.stringify(reopened.input) === JSON.stringify(original.input) && reopened.name === 'Chakan desktop test');

  // 5b. Run analysis: an edit on a tower design marks results out of date and blocks the report; Analyze > Run analysis clears it
  await page.evaluate(() => { const t = [...document.querySelectorAll('.wbtab')].find((b) => /^Geometry$/i.test((b.title || b.textContent).trim())); if (t) t.click(); });
  await sleep(800);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.trim() === 'Base above ground');
    let row = lab.parentElement; for (let k = 0; k < 4 && row; k++) { const i = row.querySelector('input'); if (i) { i.value = '0.6'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); return; } row = row.parentElement; }
  });
  await sleep(800);
  check('Tower design edit: results marked out of date', await page.evaluate(() => document.body.classList.contains('ss-stale') && !!document.getElementById('stale-bar')));
  const nd = pageDialogs.length;
  await clickMenu('word');
  await sleep(800);
  check('Word report blocked while out of date', pageDialogs.length === nd + 1 && /out of date/.test(pageDialogs[pageDialogs.length - 1]), pageDialogs[pageDialogs.length - 1]);
  await clickMenu('run');
  await page.waitForFunction(() => !document.body.classList.contains('ss-stale') && !document.getElementById('run-busy'), null, { timeout: 180000 });
  check('Analyze > Run analysis brings the results up to date', await page.evaluate(() => !document.body.classList.contains('ss-stale')));
  check('The analysis ran in the background worker', (await page.evaluate(() => window.StackStudioHost.calcMode())) === 'worker', await page.evaluate(() => window.StackStudioHost.calcMode()));

  // 6. Word report
  const docx = path.join(outDir, 'report.docx');
  await app.evaluate(({ session }, f) => {
    session.defaultSession.on('will-download', (_e, item) => item.setSavePath(f));
  }, docx);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.wbtab')].find((x) => /^Report$/i.test((x.title || x.textContent).trim()));
    if (b) b.click();
  });
  await sleep(4000);
  await clickMenu('word');
  await waitFor(async () => fs.existsSync(docx) && fs.statSync(docx).size > 20000, 90000, 'Word report');
  await sleep(1000);
  const head = fs.readFileSync(docx).subarray(0, 2).toString('latin1');
  const prepared = await page.evaluate(() => {
    const cell = [...document.querySelectorAll('#reportpane td, #reportpane th')].find((x) => /^Prepared by$/i.test(x.textContent.trim()));
    return cell ? cell.parentElement.children[1].textContent.trim() : null;
  });
  check('Report "Prepared by" is not filled from the Windows login', prepared === '', JSON.stringify(prepared));
  check('Export Word report writes a .docx', head === 'PK', Math.round(fs.statSync(docx).size / 1024) + ' kB');
  await page.screenshot({ path: path.join(outDir, '3-report.png') });

  // 6b. SOLIDWORKS link: the page hands over the analysed shell and flanges; data file, material library and the
  //     expected masses are right (expected shell + rings + holes must equal the engine's own bill of materials)
  // Windows: the build and template items; elsewhere (Mac, Linux test machine): a note that SOLIDWORKS is Windows only
  const swItems = await app.evaluate(({ Menu }) => {
    const top = Menu.getApplicationMenu().items.find((i) => /Solid/.test(i.label));
    return top ? top.submenu.items.map((i) => i.label).join(' | ') : '';
  });
  if (process.platform === 'win32') {
    check('SolidWorks menu has "Build chimney model"', /Build chimney model/.test(swItems), swItems);
    check('SolidWorks menu has "Install Veda drawing templates"', /Veda drawing templates/.test(swItems), swItems);
  } else {
    check('SolidWorks menu says it runs on Windows only (this system: ' + process.platform + ')', /Windows only/.test(swItems) && !/Build chimney model/.test(swItems), swItems);
    check('SolidWorks menu explains how to build elsewhere', /How to build this design in SOLIDWORKS/.test(swItems), swItems);
  }
  const sw = await app.evaluate(async () => {
    const t = global.__stackDesktopTest;
    const cad = await t.askPage('shell-for-cad');
    if (!cad.ok) return { ok: false, error: cad.error };
    const db = t.solidWorksMaterialDb(cad.steelDensity);
    const raw = t.readUtf16(db);
    const exp = t.expectedSteel(cad);
    return { ok: true, n: cad.zones.length, nf: cad.flanges.length, sections: t.sectionCount(cad),
      text: t.solidWorksData(cad, 'C:\\x\\a.SLDASM', db), bom: cad.bom.filter((x) => /^(Shell zone|Flange)/.test(x.item)).reduce((s, x) => s + x.totalMass, 0), exp, base: cad.base,
      dbBom: raw.bom, dbText: raw.text, script: t.solidWorksFilesPresent(),
      gaText: t.solidWorksData(cad, 'C:\\x\\a.SLDASM', db, t.gaSettings(cad)),
      mfg: t.mfgSummary(cad) };
  });
  const pageR = await page.evaluate(() => { const r = window.StackStudioHost.currentResult(); return { z: r.zones.length, f: r.flanges.length }; });
  check('Shell zones and flanges handed to the SOLIDWORKS link', sw.ok && sw.n === pageR.z && sw.nf === pageR.f && sw.n > 0,
    sw.ok ? sw.n + ' zones, ' + sw.nf + ' flanges, ' + sw.sections + ' sections' : sw.error);
  check('SOLIDWORKS data file has one line per zone and per flange', sw.ok && /^name=/.test(sw.text) && /^asm=/m.test(sw.text) &&
    (sw.text.match(/^zone=/mg) || []).length === sw.n && (sw.text.match(/^flange=/mg) || []).length === sw.nf);
  check('Material library is UTF-16 with the design density', sw.ok && sw.dbBom && /DENS displayname="Density" value="7850\.000000"/.test(sw.dbText) && /IS 2062 E250/.test(sw.dbText));
  check('Model steel (shell + rings + holes) equals the bill of materials (within 0.05 %)', sw.ok && Math.abs(sw.exp.total + sw.exp.holes - sw.bom) / sw.bom < 0.0005,
    sw.ok ? (sw.exp.total + sw.exp.holes).toFixed(1) + ' kg vs ' + sw.bom.toFixed(1) + ' kg' : '');
  check('Base design handed to the SOLIDWORKS link', sw.ok && sw.base && sw.base.boltN > 0 && sw.base.plateOd > sw.base.plateId && /^base=/m.test(sw.text),
    sw.ok && sw.base ? sw.base.boltN + ' x M' + sw.base.boltD + ' on PCD ' + sw.base.pcd : '');
  check('SOLIDWORKS link files are present', sw.ok && sw.script);
  check('Manufacturing drawing has no missing numbers (NaN)', sw.ok && sw.mfg && !sw.mfg.bad, sw.ok && sw.mfg ? sw.mfg.bad || 'none' : '');
  check('Manufacturing drawing composed from the design (A0 sheet items, dimensions)', sw.ok && sw.mfg && sw.mfg.lines > 60 && sw.mfg.dims >= 6,
    sw.ok && sw.mfg ? sw.mfg.lines + ' items, ' + sw.mfg.dims + ' dimensions, elevation 1:' + sw.mfg.scale : 'no drawing data');
  check('GA drawing: Veda A1 template and title block fields handed to the SOLIDWORKS link', sw.ok && /^ga=.*Veda A1\.drwdot$/m.test(sw.gaText) &&
    /^gaprop=Title2;GENERAL ARRANGEMENT$/m.test(sw.gaText) && /^gaprop=Title;STEEL CHIMNEY \d+(\.\d+)? m HT x \d+ mm ID$/m.test(sw.gaText) && /^tbspec=.*veda-titleblock\.txt$/m.test(sw.gaText),
    sw.ok ? ((sw.gaText.match(/^gaprop=Title;.*$/m) || [''])[0]) : '');

  // 7. Close with unsaved changes: Cancel keeps it open
  await page.fill('#design-name', 'unsaved edit');
  await page.dispatchEvent('#design-name', 'change');
  await waitFor(async () => (await state()).dirty, 5000, 'dirty before close');
  let asked = 0;
  await app.evaluate(({ dialog }) => {
    global.__asked = 0;
    dialog.showMessageBox = async () => { global.__asked++; return { response: 2 }; }; // Cancel
  });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close());
  await sleep(1500);
  asked = await app.evaluate(() => global.__asked);
  const stillOpen = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length);
  check('Closing with unsaved changes asks first; Cancel keeps it open', asked === 1 && stillOpen === 1);

  // 8. Offline
  const blocked = await app.evaluate(() => global.__stackDesktopTest.blockedRequests.slice());
  check('Nothing loaded from the internet', blocked.length === 0, blocked.join(', '));
  check('No errors in the page', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

  // Close for real: Don't save
  await app.evaluate(({ dialog }) => { dialog.showMessageBox = async () => ({ response: 1 }); });
  await Promise.race([app.close(), sleep(8000)]);

  const failed = results.filter((r) => !r.ok).length;
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 2));
  console.log(`\n${results.length - failed} of ${results.length} checks pass`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error('TEST ERROR:', err); process.exit(2); });
