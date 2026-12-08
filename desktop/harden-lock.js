/*
 * Obfuscate the owner-lock source in place before packaging, so the lock logic and the (already baked-in) secret are
 * hard to read or edit in the shipped app. build-win.js calls this after bake-secret.js and restores the readable
 * source (via git) afterwards. Run with --check to self-test the obfuscator on the committed dev files.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const JO = require('javascript-obfuscator');

const DIR = __dirname;
// Obfuscate ONLY the secret module. ownerlock.js is the standard HMAC/PBKDF2 algorithm (public by design, not
// sensitive) and obfuscating it made require('./ownerlock') hang the Electron main process on launch. lock-preload.js
// is a tiny contextBridge. The secret itself lives in lock-secret.js (scattered + obfuscated here), which is what matters.
const FILES = ['lock-secret.js'];
// Safe-but-strong: hides the secret bytes, strings and identifier names (string-array + RC4 + rename), WITHOUT the
// transforms that break at runtime in Electron's main process (controlFlowFlattening, deadCodeInjection,
// selfDefending, transformObjectKeys all caused require('./ownerlock') to throw on launch).
const OPTS = {
  compact: true, simplify: true, numbersToExpressions: true,
  stringArray: true, stringArrayEncoding: ['rc4'], stringArrayThreshold: 1,
  stringArrayWrappersCount: 2, stringArrayWrappersType: 'variable', splitStrings: true, splitStringsChunkLength: 5,
  identifierNamesGenerator: 'mangled', target: 'node'
};
const obf = (file) => JO.obfuscate(fs.readFileSync(path.join(DIR, file), 'utf8'), OPTS).getObfuscatedCode();

if (process.argv[2] === '--check') {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'harden-'));
  const out = path.join(tmp, 'lock-secret.js');
  fs.writeFileSync(out, obf('lock-secret.js'));
  const plain = require('./lock-secret');
  const got = require(out);
  const ok = Buffer.isBuffer(got) && got.equals(plain);
  console.log(ok ? 'PASS  obfuscated lock-secret still returns the same bytes' : 'FAIL  obfuscation changed the secret');
  process.exit(ok ? 0 : 1);
}
for (const f of FILES) fs.writeFileSync(path.join(DIR, f), obf(f));
console.log('harden: obfuscated', FILES.join(', '));
