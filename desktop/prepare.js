/*
 * Builds desktop/app/ from the web build (../stack-studio.html) so the
 * desktop program runs with no internet:
 *   - three.js from the bundled ../three.min.js instead of the CDN
 *   - Archivo and IBM Plex Mono from the bundled font files instead of Google Fonts
 *   - the Firebase sign-in bridge removed (the desktop program has no sign-in)
 *   - desktop-host.js added, which connects the page to the File menu
 * The calculation engine and screens are copied unchanged.
 * The build stops with an error if anything would still load from the internet.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const out = path.join(__dirname, 'app');
const fontOut = path.join(out, 'fonts');

function fail(msg) { console.error('prepare: ' + msg); process.exit(1); }
function replaceOnce(text, from, to, what) {
  const n = text.split(from).length - 1;
  if (n !== 1) fail(`expected exactly one ${what}, found ${n}`);
  return text.replace(from, to);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(fontOut, { recursive: true });

let html = fs.readFileSync(path.join(root, 'stack-studio.html'), 'utf8');

// The engine version is declared inside the engine block, which we strip below - capture it first.
const engineVer = (html.match(/ENGINE_VERSION = "([^"]+)"/) || [])[1];

// 1. three.js from the bundled copy
html = replaceOnce(html,
  '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
  '<script src="three.min.js"></script>', 'three.js CDN tag');
fs.copyFileSync(path.join(root, 'three.min.js'), path.join(out, 'three.min.js'));

// 2. Fonts from the bundled files
html = html.replace(/<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\s*/g, '');
html = replaceOnce(html,
  /<link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]*" rel="stylesheet" \/>/.exec(html)?.[0] || '__missing_font_link__',
  '<link href="fonts/fonts.css" rel="stylesheet" />', 'Google Fonts link');

const fonts = [
  ['Archivo', '@fontsource/archivo', 'archivo', [400, 500, 600, 700]],
  ['IBM Plex Mono', '@fontsource/ibm-plex-mono', 'ibm-plex-mono', [400, 500, 600]]
];
let css = '/* Bundled copies of the fonts the web version loads from Google Fonts. */\n';
for (const [family, pkg, stem, weights] of fonts) {
  const base = path.dirname(require.resolve(pkg + '/package.json'));
  for (const w of weights) {
    // The package's own CSS gives each subset's character range.
    const pkgCss = fs.readFileSync(path.join(base, `${w}.css`), 'utf8');
    for (const subset of ['latin', 'latin-ext']) {
      const file = `${stem}-${subset}-${w}-normal.woff2`;
      const src = path.join(base, 'files', file);
      if (!fs.existsSync(src)) fail('font file missing: ' + file);
      const block = pkgCss.split('@font-face').find((b) => b.includes(`/${file}`));
      const range = block && (block.match(/unicode-range:\s*([^;]+);/) || [])[1];
      if (!range) fail('no unicode-range for ' + file);
      fs.copyFileSync(src, path.join(fontOut, file));
      css += `@font-face{font-family:'${family}';font-style:normal;font-weight:${w};font-display:swap;` +
             `src:url(${file}) format('woff2');unicode-range:${range};}\n`;
    }
  }
}
fs.writeFileSync(path.join(fontOut, 'fonts.css'), css);

// 3. No Firebase sign-in in the desktop program; connect the File menu instead
html = replaceOnce(html,
  '<script type="module" src="./firebase-bridge.js"></script>',
  '<script src="desktop-host.js"></script><script src="start-screen.js"></script>', 'firebase-bridge tag');
fs.copyFileSync(path.join(__dirname, 'desktop-host.js'), path.join(out, 'desktop-host.js'));
fs.copyFileSync(path.join(__dirname, 'start-screen.js'), path.join(out, 'start-screen.js'));

// 4. Move the calculation engine to compiled bytecode.
//    The engine is script block #1 (a self-contained `var Engine = (()=>{...})()`). Shipping it as readable source
//    lets anyone unpack the app and read - or clone with an LLM - the whole engine. Instead: extract it, compile it
//    to V8 bytecode (app/engine.jsc, loaded by the main process), and replace the inline source with nothing. The
//    page gets `Engine` from the preload bridge instead (see preload.js / engine-host.js), so the UI is unchanged.
{
  const at = html.indexOf('var Engine = (() =>');
  if (at < 0) fail('engine block not found in stack-studio.html');
  if (html.split('var Engine = (() =>').length - 1 !== 1) fail('expected exactly one engine block');
  const open = html.lastIndexOf('<script', at);
  const openEnd = html.indexOf('>', open) + 1;
  const close = html.indexOf('</script>', at);
  if (open < 0 || close < 0) fail('engine <script> boundaries not found');
  const engineSrc = html.slice(openEnd, close);                       // exactly what was inline, byte for byte
  const srcFile = path.join(__dirname, 'build', '_engine.extracted.js');
  fs.mkdirSync(path.dirname(srcFile), { recursive: true });
  fs.writeFileSync(srcFile, engineSrc);
  // Compile the engine to bytecode inside a hidden Electron renderer (build-engine.js), because the app loads it in a
  // renderer and V8 cached data is not portable between renderer and node-mode V8. The same step also verifies the
  // compiled engine computes identically to the source across every reference design, and fails the build if not.
  // (Needs a display: the CI runner has one; on a headless Linux box run `xvfb-run node prepare.js`.)
  const electronBin = require('electron');
  execFileSync(electronBin, ['--no-sandbox', path.join(__dirname, 'build-engine.js'), srcFile, path.join(out, 'engine.jsc'), root],
    { stdio: 'inherit', env: Object.assign({}, process.env, { ELECTRON_DISABLE_SANDBOX: '1' }) });
  fs.unlinkSync(srcFile);
  // the background analysis thread loads engine.jsc from next to itself
  fs.copyFileSync(path.join(__dirname, 'engine-worker.js'), path.join(out, 'engine-worker.js'));
  html = html.slice(0, openEnd) +
    '/* engine runs in the main process as compiled bytecode (app/engine.jsc); the page gets Engine from preload */' +
    html.slice(close);
}

// 5. Nothing may still load from the internet
const external = [];
const re = /<(script|link|img|iframe)\b[^>]*\b(src|href)="(https?:)?\/\/[^"]+"/gi;
let m;
while ((m = re.exec(html))) external.push(m[0]);
const cssUrls = html.match(/url\((['"]?)https?:\/\/[^)]+\)/gi) || [];
external.push(...cssUrls);
if (external.length) fail('still loads from the internet:\n  ' + external.join('\n  '));

fs.writeFileSync(path.join(out, 'index.html'), html);

const ver = engineVer;
const pkg = require('./package.json');
if (ver !== pkg.version) {
  fail(`engine version ${ver} does not match desktop/package.json version ${pkg.version}; update package.json`);
}
if (/var Engine = \(\(\) =>/.test(fs.readFileSync(path.join(out, 'index.html'), 'utf8')))
  fail('engine source still present in app/index.html after strip');
if (!fs.existsSync(path.join(out, 'engine.jsc'))) fail('app/engine.jsc was not produced');
console.log(`prepare: app/ ready (engine ${ver} as bytecode, ${fs.readdirSync(fontOut).length - 1} font files, offline)`);
