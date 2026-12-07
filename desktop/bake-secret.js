/*
 * Write the real Stack Studio lock secret from the STACK_LOCK_SECRET environment variable into lock-secret.js,
 * scattered so the raw hex never appears. Run (CI and build-win.js) before harden-lock.js obfuscates it.
 * Fails loudly if the secret is missing, so a release can never ship the dev secret.   node bake-secret.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const hex = (process.env.STACK_LOCK_SECRET || '').trim();
if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
  console.error('bake-secret: set STACK_LOCK_SECRET to the 64-hex-character production secret (GitHub Actions secret).');
  process.exit(1);
}
const raw = Buffer.from(hex, 'hex');
const enc = Array.from(raw, (b, i) => b ^ ((i * 37 + 19) & 255));
fs.writeFileSync(path.join(__dirname, 'lock-secret.js'),
  "/* Stack Studio lock secret - REAL build (written by bake-secret.js from STACK_LOCK_SECRET; do not commit). */\n" +
  "'use strict';\n" +
  `const _E = [${enc.join(',')}];\n` +
  'module.exports = Buffer.from(_E.map((b, i) => b ^ ((i * 37 + 19) & 255)));\n');
console.log('bake-secret: real secret written into lock-secret.js');
