/*
 * Build the Windows installer with the owner lock hardened:
 *   1. bake the real secret (STACK_LOCK_SECRET) into lock-secret.js, scattered   (bake-secret.js)
 *   2. obfuscate the lock source                                                 (harden-lock.js)
 *   3. package, flipping Electron's security fuses + asar integrity              (electron-builder; package.json)
 *   4. restore the readable, dev-secret source from git                          (always, even on failure)
 * Run: node build-win.js   (needs STACK_LOCK_SECRET set; CI passes it from the GitHub Actions secret).
 */
'use strict';
const { execFileSync } = require('child_process');
const here = __dirname;
const run = (cmd, args) => execFileSync(cmd, args, { cwd: here, stdio: 'inherit', shell: process.platform === 'win32' });
const LOCK_FILES = ['lock-secret.js', 'ownerlock.js', 'lock-preload.js'];

run('node', ['harden-lock.js', '--check']);
run('node', ['bake-secret.js']);                 // real secret -> lock-secret.js (fails if STACK_LOCK_SECRET unset)
run('node', ['harden-lock.js']);                 // obfuscate the three lock files in place
try {
  run('npx', ['electron-builder', '--win', 'nsis', '--x64', '--publish', 'never']);
} finally {
  run('git', ['checkout', '--', ...LOCK_FILES]);  // back to the committed dev-secret source
}
console.log('build-win: installer built from baked + obfuscated lock source');
