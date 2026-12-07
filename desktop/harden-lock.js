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
const FILES = ['ownerlock.js', 'lock-secret.js', 'lock-preload.js'];
const OPTS = {
  compact: true, controlFlowFlattening: true, controlFlowFlatteningThreshold: 0.75,
  deadCodeInjection: true, deadCodeInjectionThreshold: 0.4, numbersToExpressions: true,
  simplify: true, stringArray: true, stringArrayEncoding: ['rc4'], stringArrayThreshold: 1,
  stringArrayWrappersCount: 3, stringArrayWrappersType: 'function', splitStrings: true, splitStringsChunkLength: 4,
  identifierNamesGenerator: 'mangled', selfDefending: true, transformObjectKeys: true, target: 'node'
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
