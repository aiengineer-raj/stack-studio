const fs=require('fs'),vm=require('vm');
const code=fs.readFileSync('_blk1.js','utf8')+'\n;globalThis.__E=Engine;';
const ctx={console,Math,Date,JSON,globalThis:null};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
const E=ctx.__E;module.exports=E;
if(require.main===module){console.log(Object.keys(E).join(', '));}
