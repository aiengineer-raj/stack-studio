/*
 * The owner sign-in window in the real program (Electron), source folder:
 * activate -> setup -> wrong password -> sign in -> main Stack Studio window; then another Windows user -> denied.
 * Run (Linux, no screen): xvfb-run -a node test-lock-ui.js
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/npm-tools/node_modules/playwright'); }
const { _electron: electron } = playwright;
const PY = process.platform === 'win32' ? 'python' : 'python3';
const tool = (...a) => execFileSync(PY, [path.join(__dirname, '..', 'tools', 'make_licence.py'), ...a], { encoding: 'utf8' }).trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sslockui-'));
const shots = path.join(__dirname, 'test-out'); fs.mkdirSync(shots, { recursive: true });
const results = [];
const check = (n, ok, d) => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  (' + d + ')' : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function launch(user) {
  return electron.launch({
    executablePath: require('electron'),
    args: [__dirname, '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    env: Object.assign({}, process.env, { APPDATA: path.join(tmp, user), OWNERLOCK_TEST_HW: 'guid-ui-test|DISK123',
      OWNERLOCK_TEST_USER: user, OWNERLOCK_TEST_SHARED: path.join(tmp, 'shared') })
  });
}
(async () => {
  let app = await launch('raj');
  let w = await app.firstWindow();
  await w.waitForSelector('#activate:not([hidden])');
  check('starts on the activate page (no main window)', app.windows().length === 1 && /owner sign-in/.test(await w.title()));
  const mid = (await w.textContent('#activate [data-machine]')).trim();
  check('Machine ID shown', /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(mid), mid);
  await w.screenshot({ path: path.join(shots, 'lock-1-activate.png') });
  await w.fill('#key', 'not-a-key'); await w.click('#activateBtn'); await sleep(300);
  check('wrong key shows an error', /not valid/.test(await w.textContent('#msg')), await w.textContent('#msg'));
  await w.fill('#key', tool('Raj Patil', mid, 'NEVER')); await w.click('#activateBtn');
  await w.waitForSelector('#setup:not([hidden])');
  check('setup page: owner read-only', (await w.inputValue('#owner')) === 'Raj Patil' && await w.getAttribute('#owner', 'readonly') !== null);
  await w.screenshot({ path: path.join(shots, 'lock-2-setup.png') });
  await w.fill('#code', tool('--reset', mid)); await w.fill('#pw1', 'Secret#2026'); await w.fill('#pw2', 'Secret#2026');
  await w.click('#setupBtn');
  await w.waitForSelector('#login:not([hidden])');
  check('owner made -> login page', true);
  await w.fill('#pw', 'wrong-one'); await w.click('#loginBtn'); await sleep(800);
  check('wrong password refused, attempts shown', /4 attempt/.test(await w.textContent('#msg')), await w.textContent('#msg'));
  check('still only the sign-in window', app.windows().length === 1);
  await w.screenshot({ path: path.join(shots, 'lock-3-login.png') });
  await w.fill('#pw', 'Secret#2026'); await w.click('#loginBtn');
  let main = null;
  for (let i = 0; i < 60 && !main; i++) { await sleep(250); main = app.windows().find((x) => !/owner sign-in/.test(x.url()) && x.url().startsWith('app://stack-studio/')); }
  check('right password -> main Stack Studio window opens', !!main, main && main.url());
  await sleep(1500);
  check('sign-in window closed', app.windows().length === 1);
  await app.close();

  app = await launch('guest');
  w = await app.firstWindow();
  await w.waitForSelector('#denied:not([hidden])');
  check('other Windows user -> Access denied page', /Access denied/.test(await w.textContent('#deniedText')));
  await w.screenshot({ path: path.join(shots, 'lock-4-denied.png') });
  const closed = await Promise.race([app.waitForEvent('close').then(() => true), sleep(12000).then(() => false)]);
  check('Access denied closes the program by itself', closed);
  if (!closed) await app.close();
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} checks passed`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
