const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();
for(const [f,out] of [[process.argv[2],process.argv[3]]]){const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load/.test(m.text()))errs.push(m.text())});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'t@vedaengg.com'}));
p.on('dialog',d=>d.dismiss());await p.setInputFiles('#f-file',f);await p.waitForTimeout(8000);
console.log('button:',await p.evaluate(()=>{const x=document.querySelector('#f-word');return x?x.textContent+' visible='+(x.offsetParent!==null):'MISSING'}));
const t0=Date.now();const [dl]=await Promise.all([p.waitForEvent('download',{timeout:120000}),p.click('#f-word')]);
await dl.saveAs(out);console.log('saved',dl.suggestedFilename(),fs.statSync(out).size,'bytes in',Date.now()-t0,'ms','version',await p.evaluate(()=>Engine.ENGINE_VERSION),'errors',errs.length?errs:'none');
if(process.argv[4])await p.screenshot({path:process.argv[4]});await p.close();}
await b.close()})();
