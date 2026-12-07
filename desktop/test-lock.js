/*
 * Attack-path test of Stack Studio's owner lock (ownerlock.js), with keys made by the owner tool
 * (tools/make_licence.py), two simulated PCs and two Windows users.      node test-lock.js
 * Also checks that the installer build cannot contain the owner tool.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const ownerlock = require('./ownerlock');

const results = [];
function check(name, ok, detail) {
  results.push(!!ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}
const PY = process.platform === 'win32' ? 'python' : 'python3';
const tool = (...a) => execFileSync(PY, [path.join(__dirname, '..', 'tools', 'make_licence.py'), ...a], { encoding: 'utf8' }).trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sslock-'));
const PC1 = '8d0c1a52-4b7e-4f0e-9a5b-111111111111|S4EVNX0R123456';
const PC2 = '77aa0b10-9c2d-4e11-8f00-222222222222|WD-WX12A3456789';
const secret = require('./lock-secret');
function on(pc, user, appdata) {
  Object.assign(process.env, { OWNERLOCK_TEST_HW: pc, OWNERLOCK_TEST_USER: user, APPDATA: path.join(tmp, appdata),
    OWNERLOCK_TEST_SHARED: path.join(tmp, 'shared-' + pc.slice(0, 4)) });
  return ownerlock.create({ app: 'Stack Studio', secret, testing: true });
}
const read = (f) => fs.readFileSync(f, 'utf8');
const edit = (f, fn) => { const j = JSON.parse(read(f)); fn(j); fs.writeFileSync(f, JSON.stringify(j)); };

let L = on(PC1, 'raj', 'raj1');
const mid = L.machineId();
check('Machine ID format XXXX-XXXX-XXXX', /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(mid), mid);
check('Machine ID same as vedafem for the same PC (same formula)', mid === ownerlock.machineIdFromRaw(PC1));
check('no licence -> activate page', L.state().page === 'activate');
check('wrong key (garbage) refused', !L.activate('hello.world').ok);
const good = tool('Raj Patil', mid, 'NEVER');
check('wrong key (bad signature) refused', !L.activate(good.slice(0, -3) + (good.endsWith('AAA') ? 'BBB' : 'AAA')).ok);
const mid2 = on(PC2, 'raj', 'raj2').machineId();
L = on(PC1, 'raj', 'raj1');
let r = L.activate(tool('Raj Patil', mid2, 'NEVER'));
check('key from another PC refused', !r.ok && /another computer/.test(r.reason), r.reason);
let vedafemKey = '';
try {
  vedafemKey = execFileSync(PY, [path.join(__dirname, '..', '..', 'vedafem', 'tools', 'make_licence.py'), 'Raj Patil', mid], { encoding: 'utf8' }).trim();
} catch { /* vedafem repo not next to this one */ }
if (vedafemKey) check("vedafem's licence key refused (different secret)", !L.activate(vedafemKey).ok);
r = L.activate(tool('Raj Patil', mid, '2020-01-01'));
check('expired key refused', !r.ok && /expired/.test(r.reason), r.reason);
check('right key accepted -> setup page', L.activate(good).ok && L.state().page === 'setup');
check('setup page shows the owner from the licence', L.state().owner === 'Raj Patil');
check('wrong setup code refused', !L.setup('0000-0000-0000', 'Secret#2026', 'Secret#2026').ok);
check("other day's setup code refused", !L.setup(tool('--reset', mid, '--day', '2020-01-01'), 'Secret#2026', 'Secret#2026').ok);
check("another PC's setup code refused", !L.setup(tool('--reset', mid2), 'Secret#2026', 'Secret#2026').ok);
check('short password refused', !L.setup(tool('--reset', mid), 'abc', 'abc').ok);
r = L.setup(tool('--reset', mid), 'Secret#2026', 'Secret#2026');
check("today's setup code creates the owner -> login", r.ok && L.state().page === 'login');
const u0 = JSON.parse(read(L.files.users));
check('password stored as PBKDF2-SHA256, >=200k rounds, random salt, no plain text',
  u0.algo === 'pbkdf2-sha256' && u0.iterations >= 200000 && u0.salt.length === 32 && !read(L.files.users).includes('Secret#2026'));
check('right owner + password signs in', L.login('raj patil', 'Secret#2026').ok);
check('any other user name refused (single owner)', !L.login('admin', 'Secret#2026').ok);
L.login('Raj Patil', 'Secret#2026');
const licBackup = read(L.files.licence), usersBackup = read(L.files.users);

edit(L.files.licence, (j) => { j.key = tool('Someone Else', mid, 'NEVER'); });
let st = L.state();
check('edited licence file -> invalid (activate page)', st.page === 'activate' && /not valid/.test(st.reason), st.reason);
fs.writeFileSync(L.files.licence, licBackup);
edit(L.files.users, (j) => { j.owner = 'Intruder'; });
check('edited users file -> invalid, setup code needed', L.state().page === 'setup');
fs.writeFileSync(L.files.users, usersBackup);
check('original files restored -> login', L.state().page === 'login');

let L2 = on(PC2, 'raj', 'raj2');
fs.mkdirSync(path.dirname(L2.files.licence), { recursive: true });
fs.copyFileSync(L.files.licence, L2.files.licence); fs.copyFileSync(L.files.users, L2.files.users);
check('licence + users files copied to another PC -> invalid', L2.state().page === 'activate');
check('copied files cannot sign in on the other PC', !L2.login('Raj Patil', 'Secret#2026').ok);

L = on(PC1, 'raj', 'raj1');
fs.unlinkSync(L.files.users);
st = L.state();
check('deleted users file -> setup page (needs a fresh setup code)', st.page === 'setup', st.reason);
check('deleted users file: no owner without the code', !L.setup('', 'NewPass#1', 'NewPass#1').ok);
check('deleted users file: login refused', !L.login('Raj Patil', 'Secret#2026').ok);
fs.writeFileSync(L.files.users, usersBackup);

const LB = on(PC1, 'guest', 'guest1');
st = LB.state();
check('other Windows user -> Access denied', st.page === 'denied' && /Access denied/.test(st.reason), st.reason);
check("other Windows user cannot activate with the owner's key", !LB.activate(good).ok);
check('other Windows user cannot set up an owner', !LB.setup(tool('--reset', mid), 'Hack#12345', 'Hack#12345').ok);
check("other Windows user using the owner's files -> denied", on(PC1, 'guest', 'raj1').state().page === 'denied');

L = on(PC1, 'raj', 'raj1');
const rs = [1, 2, 3, 4, 5].map((i) => L.login('Raj Patil', 'wrong' + i));
check('wrong password x4 -> attempts counted down', /1 attempt/.test(rs[3].reason), rs[3].reason);
st = L.state();
check('5th wrong password -> locked for 5 minutes', st.locked_for > 290, st.locked_for + ' s');
r = L.login('Raj Patil', 'Secret#2026');
check('right password refused while locked', !r.ok && /Locked/.test(r.reason), r.reason);
edit(L.files.users, (j) => { j.locked_until = 0; });
check('editing the lock out of the users file -> invalid, setup code needed', L.state().page === 'setup');
fs.writeFileSync(L.files.users, usersBackup);
check('after the lock time the owner signs in again', L.login('Raj Patil', 'Secret#2026').ok);

r = L.activate(tool('Raj Patil', mid, '2099-12-31'));
check('installing a new licence key wipes the owner account', r.ok && !fs.existsSync(L.files.users) && L.state().page === 'setup');
fs.writeFileSync(L.files.users, usersBackup);
check('old users file put back after a new key -> not accepted', L.state().page === 'setup');

const lic = JSON.parse(read(L.files.licence));
L._seal(L.files.licence, { ...lic, key: tool('Raj Patil', mid, '2020-06-30') });
st = L.state();
check('expired licence -> denied page (renew box)', st.page === 'denied' && st.expired, st.reason);
check('renewed key -> setup', L.activate(tool('Raj Patil', mid, 'NEVER')).ok && L.state().page === 'setup');

const files = require('./package.json').build.files;
check('installer build does not pack the owner tool or tests', !files.some((f) => /tools|make_licence|test/.test(f)), files.join(', '));
check('main.js turns the lock off only for the unpacked test run', /!app\.isPackaged && process\.env\.STACK_DESKTOP_TEST_NO_LOCK/.test(read(path.join(__dirname, 'main.js'))));

const bad = results.filter((x) => !x).length;
console.log(`\n${results.length - bad}/${results.length} checks passed`);
process.exit(bad ? 1 : 0);
