/*
 * macOS: sign the packed app ad hoc (no Apple certificate) before the .dmg is made. Apple Silicon Macs refuse to run
 * unsigned code at all; an ad hoc signature lets the app run once the user allows it on first open (System Settings >
 * Privacy & Security > Open Anyway). Replace with a Developer ID signature and notarisation when Veda has an Apple
 * Developer account. Does nothing for the Windows build.
 */
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');
exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== 'darwin') return;
  const app = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app');
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', app], { stdio: 'inherit' });
  console.log('after-pack: ad hoc signed ' + app);
};
