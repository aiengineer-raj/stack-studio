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

  const app = await electron.launch({
    // STACK_EXE = a packed program to test instead of the source folder
    executablePath: process.env.STACK_EXE || require('electron'),
    args: [...(process.env.STACK_EXE ? [] : [here]), '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    cwd: here,
    env: Object.assign({}, process.env, { ELECTRON_ENABLE_LOGGING: '0' })
  });
  const page = await app.firstWindow();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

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
  check('Engine version 4.11.1', boot.engine === '4.11.1', boot.engine);
  await page.screenshot({ path: path.join(outDir, '1-start.png') });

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
  check('Save as writes a .stack file in the web export format', savedJson.format === 'stack-studio-design' && savedJson.engineVersion === '4.11.1');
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
