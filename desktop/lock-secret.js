/*
 * Stack Studio's lock secret.
 *
 * The REAL production secret is NEVER committed. It is kept in the STACK_LOCK_SECRET environment variable - a
 * GitHub Actions encrypted secret for the automatic build, and on the owner's phone for making keys. bake-secret.js
 * writes the real secret into this file (scattered, no plain hex) just before the build, and harden-lock.js then
 * obfuscates it into the shipped program, so the repo never carries the real secret.
 *
 * What is committed below is a DEV-ONLY secret for tests and local runs. It cannot sign a real licence key.
 */
'use strict';
// DEV-ONLY secret (not the production secret). bake-secret.js overwrites this file for the real build.
const _E = [189, 162, 58, 31, 209, 181, 234, 136, 123, 63, 85, 255, 210, 162, 23, 249,
  228, 51, 66, 86, 154, 114, 38, 82, 57, 241, 19, 125, 116, 56, 132, 218];
module.exports = Buffer.from(_E.map((b, i) => b ^ ((i * 37 + 19) & 255)));
