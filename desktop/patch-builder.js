/*
 * Building the Windows installer on Linux: electron-builder runs the installer under Wine once, to extract the
 * uninstaller. When Wine does not work on the build machine, electron-builder's own reader (used on macOS
 * Catalina) can extract it from the file instead. This switches that reader on when SS_NO_WINE=1.
 * Changes only the local build tool in node_modules; does nothing on Windows builds or when already applied.
 * Usage (Linux):  node patch-builder.js && SS_NO_WINE=1 npm run dist
 */
'use strict';
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, 'node_modules', 'app-builder-lib', 'out', 'targets', 'nsis', 'NsisTarget.js');
let s = fs.readFileSync(f, 'utf8');
const a = 'if ((0, macosVersion_1.isMacOsCatalina)()) {';
const b = "if ((0, macosVersion_1.isMacOsCatalina)() || process.env.SS_NO_WINE === '1') {";
if (s.includes(b)) console.log('patch-builder: already applied');
else if (s.includes(a)) { fs.writeFileSync(f, s.replace(a, b)); console.log('patch-builder: applied'); }
else { console.error('patch-builder: electron-builder has changed; check NsisTarget.js by hand'); process.exit(1); }
