const fs=require('fs'),vm=require('vm');
module.exports=(file)=>{const code=fs.readFileSync(file||'_blk1.js','utf8')+'\n;globalThis.__E=Engine;';const ctx={console,Math,Date,JSON,globalThis:null};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);return ctx.__E;};
