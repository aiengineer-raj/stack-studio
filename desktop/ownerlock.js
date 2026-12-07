/*
 * Owner-only lock for Stack Studio: machine-bound licence key + one owner account.
 * Same design as vedafem's desktop/ownerlock.py, with Stack Studio's own secret (lock-secret.js).
 *
 *   Machine ID   SHA-256 of "Windows MachineGuid | system disk serial", shown as XXXX-XXXX-XXXX.
 *   Licence key  base64url("user|machine_id|expiry") + "." + HMAC-SHA256(secret, "KEY|"+payload)[:24], expiry YYYY-MM-DD or NEVER.
 *   Owner        one account only (the user in the licence); password PBKDF2-SHA256, 250 000 rounds, random salt.
 *                Creating it / resetting the password needs the setup code HMAC(secret, "RESET|machine|today")[:12].
 *   Windows user the account that activated; any other account gets "Access denied" (licence file + ProgramData binding).
 *   Lockout      5 wrong passwords (or setup codes) lock for 5 minutes.
 *   Files        %APPDATA%\Stack Studio\licence.json, users.json - HMAC-sealed with a key made from the secret AND the
 *                Machine ID, so an edited file or one copied from another PC is invalid. A new licence key wipes the owner.
 * The owner's generator is tools/make_licence.py in the repository; it is never packed into the program.
 * Test overrides (OWNERLOCK_TEST_*) are honoured only when `testing` is true (never in the installed program).
 */
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ITERATIONS = 250000;
const MAX_FAILS = 5;
const LOCK_SECONDS = 300;
const MIN_PASSWORD = 8;
const DISK_PS = "$d=(Get-Partition -DriveLetter ($env:SystemDrive.Substring(0,1)) -ErrorAction SilentlyContinue | " +
  'Get-Disk -ErrorAction SilentlyContinue).SerialNumber; if(-not $d){$d=(Get-CimInstance Win32_DiskDrive ' +
  '-ErrorAction SilentlyContinue | Sort-Object Index | Select-Object -First 1).SerialNumber}; ' +
  'if($d){([string]$d).Trim()}';

const hmacHex = (key, text) => crypto.createHmac('sha256', key).update(text, 'utf8').digest('hex');
const b64e = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
const dash4 = (h) => h.match(/.{4}/g).join('-');
const nowSec = () => Date.now() / 1000;
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
// Same canonical form as Python json.dumps(sort_keys=True, separators=(",", ":"), ensure_ascii=True)
function canon(v) {
  if (v === null || typeof v !== 'object') {
    if (typeof v === 'number' && Number.isInteger(v)) return String(v);
    return JSON.stringify(v).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  }
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  return '{' + Object.keys(v).sort().map((k) => canon(k) + ':' + canon(v[k])).join(',') + '}';
}

function keySignature(secret, payloadB64) { return hmacHex(secret, 'KEY|' + payloadB64).slice(0, 24).toUpperCase(); }
function setupCodeFor(secret, machine, day) { return dash4(hmacHex(secret, `RESET|${machine}|${day}`).slice(0, 12).toUpperCase()); }
function machineIdFromRaw(raw) { return dash4(crypto.createHash('sha256').update('ownerlock|' + raw).digest('hex').slice(0, 12).toUpperCase()); }

function create({ app, secret, testing = false, dataDir = null, sharedDir = null }) {
  const env = (n) => (testing ? process.env[n] : undefined);
  const run = (cmd, args) => {
    try { return execFileSync(cmd, args, { encoding: 'utf8', windowsHide: true, timeout: 30000, stdio: ['ignore', 'pipe', 'ignore'] }); }
    catch { return ''; }
  };

  function rawHardware() {
    if (env('OWNERLOCK_TEST_HW')) return env('OWNERLOCK_TEST_HW');
    let guid = '', disk = '';
    if (process.platform === 'win32') {
      const sysRoot = process.env.SystemRoot || 'C:\\Windows';
      const reg = path.join(sysRoot, 'System32', 'reg.exe');
      const m = run(reg, ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64']).match(/MachineGuid\s+REG_SZ\s+(\S+)/i);
      guid = m ? m[1] : '';
      disk = run(path.join(sysRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command', DISK_PS]);
    } else {
      for (const f of ['/etc/machine-id', '/var/lib/dbus/machine-id']) { try { guid = fs.readFileSync(f, 'utf8').trim(); break; } catch { /* next */ } }
    }
    return `${guid.trim().toLowerCase()}|${disk.replace(/\s+/g, '').toUpperCase()}`;
  }
  function windowsUser() {
    if (env('OWNERLOCK_TEST_USER')) return env('OWNERLOCK_TEST_USER').toLowerCase();
    return os.userInfo().username.toLowerCase();          // Windows: GetUserNameW (not the USERNAME variable)
  }
  function commonAppData() {
    if (env('OWNERLOCK_TEST_SHARED')) return env('OWNERLOCK_TEST_SHARED');
    if (process.platform === 'win32') {
      const reg = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'reg.exe');
      const m = run(reg, ['query', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Shell Folders', '/v', 'Common AppData'])
        .match(/Common AppData\s+REG_SZ\s+(.+)/i);
      return m ? m[1].trim() : 'C:\\ProgramData';
    }
    return process.env.XDG_STATE_HOME || path.join(os.homedir(), '.local', 'state');
  }

  const base = process.env.APPDATA || path.join(os.homedir(), '.config');
  const dir = dataDir || path.join(base, app);
  const shared = sharedDir || path.join(commonAppData(), app);
  const files = { licence: path.join(dir, 'licence.json'), users: path.join(dir, 'users.json'), binding: path.join(shared, 'owner.json') };
  let mid = null;
  const machineId = () => (mid = mid || machineIdFromRaw(rawHardware()));
  const fileKey = () => crypto.createHmac('sha256', secret).update('FILE|' + machineId()).digest();
  const kindOf = (file) => path.basename(file, '.json');

  function seal(file, obj) {
    const body = { ...obj }; delete body.sig;
    body.kind = kindOf(file);
    body.sig = hmacHex(fileKey(), canon(body));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(body, null, 1));
    fs.renameSync(tmp, file);
  }
  function open(file) {
    let obj;
    try { obj = JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (e) { return [null, e.code === 'ENOENT' ? 'missing' : 'invalid']; }
    if (!obj || typeof obj !== 'object' || obj.kind !== kindOf(file)) return [null, 'invalid'];
    const body = { ...obj }; delete body.sig;
    return same(obj.sig, hmacHex(fileKey(), canon(body))) ? [obj, ''] : [null, 'invalid'];
  }
  const licTag = (key) => crypto.createHash('sha256').update(key.replace(/\s+/g, '')).digest('hex').slice(0, 16);

  function checkKey(key) {
    const r = { ok: false, expired: false, user: '', machine: '', expiry: '', reason: '' };
    key = String(key || '').replace(/\s+/g, '');
    if (!key) return { ...r, reason: 'No licence key.' };
    let user, machine, expiry;
    try {
      const dot = key.indexOf('.');
      if (dot < 1) throw new Error();
      const payload = key.slice(0, dot), sig = key.slice(dot + 1);
      if (!same(sig.toUpperCase(), keySignature(secret, payload))) throw new Error();
      const parts = b64d(payload).split('|');
      if (parts.length < 3) throw new Error();
      expiry = parts.pop(); machine = parts.pop(); user = parts.join('|');
    } catch { return { ...r, reason: 'This licence key is not valid.' }; }
    Object.assign(r, { user, machine, expiry });
    if (machine !== machineId()) return { ...r, reason: 'This licence key is for another computer.' };
    if (expiry !== 'NEVER') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) return { ...r, reason: 'This licence key is not valid.' };
      if (expiry < today()) return { ...r, expired: true, reason: `The licence expired on ${expiry}.` };
    }
    return { ...r, ok: true };
  }
  const setupCode = (day) => setupCodeFor(secret, machineId(), day || today());
  function writeBinding(m, me) { try { seal(files.binding, { machine: m, win_user: me, app }); } catch { /* ProgramData not writable */ } }

  function state() {
    const s = { page: 'activate', reason: '', machine: '', owner: '', expiry: '', locked_for: 0, attempts_left: MAX_FAILS, expired: false };
    const denied = 'Access denied. This copy is locked to another Windows user account.';
    try {
      const m = s.machine = machineId();
      const me = windowsUser();
      const [b] = open(files.binding);
      if (b && (b.machine !== m || b.win_user !== me)) return { ...s, page: 'denied', reason: denied };
      const [lic, why] = open(files.licence);
      if (!lic) {
        if (why === 'invalid') s.reason = 'The licence file on this PC is not valid (edited, or copied from another computer). Enter your licence key.';
        return s;
      }
      if (lic.win_user !== me || lic.machine !== m) return { ...s, page: 'denied', reason: denied };
      const k = checkKey(lic.key);
      Object.assign(s, { owner: k.user, expiry: k.expiry });
      if (k.expired) return { ...s, page: 'denied', reason: k.reason, expired: true };
      if (!k.ok) return { ...s, reason: k.reason };
      if (!b) writeBinding(m, me);
      const left = Math.trunc((lic.setup_locked_until || 0) - nowSec());
      const [u, uwhy] = open(files.users);
      if (!u || u.lic !== licTag(lic.key) || u.owner !== k.user || u.machine !== m) {
        s.page = 'setup';
        if (u || uwhy === 'invalid') s.reason = 'The owner account file is not valid. Enter today\'s setup code to set the password again.';
        else if (lic.had_owner) s.reason = 'The owner account file is missing. Enter today\'s setup code to set the password again.';
        s.locked_for = Math.max(0, left);
        return s;
      }
      s.page = 'login';
      s.locked_for = Math.max(0, Math.trunc((u.locked_until || 0) - nowSec()), left > 0 ? left : 0);
      s.attempts_left = MAX_FAILS - (u.fails || 0);
      return s;
    } catch (e) {
      return { ...s, page: 'denied', reason: 'The licence check failed: ' + e.message };
    }
  }

  function activate(key) {
    const st = state();
    if (st.page === 'denied' && !st.expired) return { ok: false, reason: st.reason };
    const k = checkKey(key);
    if (!k.ok) return { ok: false, reason: k.reason };
    const m = machineId(), me = windowsUser();
    writeBinding(m, me);
    try { fs.unlinkSync(files.users); } catch { /* none */ }          // a new licence key wipes the old owner
    seal(files.licence, { key: String(key).replace(/\s+/g, ''), machine: m, win_user: me,
      activated: new Date().toISOString().slice(0, 19), had_owner: false });
    return { ok: true, owner: k.user, expiry: k.expiry };
  }

  function setup(code, password, confirm) {
    const st = state();
    if (st.page !== 'setup' && st.page !== 'login') return { ok: false, reason: st.reason || 'Activate the licence first.' };
    const [lic] = open(files.licence);
    if ((lic.setup_locked_until || 0) > nowSec()) {
      return { ok: false, reason: `Too many wrong setup codes. Try again in ${Math.trunc(lic.setup_locked_until - nowSec()) + 1} s.` };
    }
    const given = String(code || '').replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
    if (!same(given, setupCode().replace(/-/g, ''))) {
      const fails = (lic.setup_fails || 0) + 1;
      lic.setup_fails = fails >= MAX_FAILS ? 0 : fails;
      if (fails >= MAX_FAILS) lic.setup_locked_until = nowSec() + LOCK_SECONDS;
      seal(files.licence, lic);
      return { ok: false, reason: 'Wrong setup code (it works on this PC and only today).' + (fails >= MAX_FAILS ? ' Locked for 5 minutes.' : '') };
    }
    if (String(password || '').length < MIN_PASSWORD) return { ok: false, reason: `Use a password of at least ${MIN_PASSWORD} characters.` };
    if (password !== confirm) return { ok: false, reason: 'The two passwords are not the same.' };
    const salt = crypto.randomBytes(16);
    const hash = crypto.pbkdf2Sync(Buffer.from(password, 'utf8'), salt, ITERATIONS, 32, 'sha256');
    seal(files.users, { owner: st.owner, machine: machineId(), lic: licTag(lic.key), algo: 'pbkdf2-sha256', iterations: ITERATIONS,
      salt: salt.toString('hex'), hash: hash.toString('hex'), fails: 0, locked_until: 0, created: new Date().toISOString().slice(0, 19) });
    Object.assign(lic, { setup_fails: 0, setup_locked_until: 0, had_owner: true });
    seal(files.licence, lic);
    return { ok: true, owner: st.owner };
  }

  function login(name, password) {
    const st = state();
    if (st.page !== 'login') return { ok: false, reason: st.reason || 'Not ready to sign in.', page: st.page };
    if (st.locked_for > 0) return { ok: false, reason: `Too many wrong passwords. Locked for ${st.locked_for} s.`, locked_for: st.locked_for };
    const [u] = open(files.users);
    const h = crypto.pbkdf2Sync(Buffer.from(String(password || ''), 'utf8'), Buffer.from(u.salt, 'hex'), u.iterations, 32, 'sha256').toString('hex');
    const nameOk = String(name || '').trim().toLowerCase() === u.owner.toLowerCase();
    if (nameOk && same(h, u.hash)) {
      if (u.fails || u.locked_until) { u.fails = 0; u.locked_until = 0; seal(files.users, u); }
      return { ok: true, owner: u.owner };
    }
    const fails = (u.fails || 0) + 1;
    if (fails >= MAX_FAILS) {
      Object.assign(u, { fails: 0, locked_until: nowSec() + LOCK_SECONDS }); seal(files.users, u);
      return { ok: false, reason: 'Wrong user name or password. 5 wrong attempts: locked for 5 minutes.', locked_for: LOCK_SECONDS };
    }
    u.fails = fails; seal(files.users, u);
    return { ok: false, reason: `Wrong user name or password. ${MAX_FAILS - fails} attempt(s) left.` };
  }

  return { machineId, windowsUser, checkKey, setupCode, state, activate, setup, login, files, dir, _seal: seal };
}

module.exports = { create, keySignature, setupCodeFor, machineIdFromRaw, b64e, ITERATIONS };
