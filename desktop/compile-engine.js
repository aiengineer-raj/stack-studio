/* Compile the Stack Studio calculation engine to V8 bytecode.
 *
 * The engine lives as readable JavaScript in _blk1.js (script block #1 of stack-studio.html). Shipping it as
 * readable source means anyone who unpacks the app can read the whole engine - or paste it into an LLM and have
 * it rebuilt. This turns that source into a .jsc bytecode file: it is NOT readable JavaScript and cannot be turned
 * back into the original source, and an LLM handed it gets binary, not code.
 *
 *   node compile-engine.js            # ../_blk1.js  ->  build/engine.jsc
 *   node compile-engine.js <in> <out>
 *
 * The engine is `var Engine = (()=>{...})()`, so we wrap it as a CommonJS module that exports Engine, then compile
 * that. require('engine.jsc') then returns the Engine object, identical in behaviour to the source.
 */
const fs = require('fs');
const path = require('path');
const bytenode = require('bytenode');

const ROOT = path.resolve(__dirname, '..');
const inFile = process.argv[2] || path.join(ROOT, '_blk1.js');
const outFile = process.argv[3] || path.join(__dirname, 'build', 'engine.jsc');

const src = fs.readFileSync(inFile, 'utf8');
// Wrap so the bundled IIFE's Engine becomes the module export. Keep "use strict" semantics the engine already sets.
const moduleSrc = src + '\n;module.exports = Engine;\n';

const tmp = path.join(__dirname, 'build', '_engine.module.js');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(tmp, moduleSrc);

bytenode.compileFile({ filename: tmp, output: outFile, compileAsModule: true });

// Remove the readable wrapped source; keep only the bytecode.
fs.unlinkSync(tmp);

const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
console.log('compiled engine -> ' + path.relative(ROOT, outFile) + ' (' + kb + ' KB bytecode)');
