const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'t@vedaengg.com'}));
p.on('dialog',d=>d.dismiss());await p.setInputFiles('#f-file',process.argv[2]);await p.waitForTimeout(8000);
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:120000}),p.click('#f-word')]);await dl.saveAs(process.argv[3]);
const cells=await p.evaluate(()=>[...document.querySelectorAll('#reportpane td, #reportpane th, #reportpane dt, #reportpane dd')].filter(c=>!c.closest('.print-replaced')&&!c.closest('.rp-figs')&&!c.closest('.rp-nums')).map(c=>c.textContent.replace(/\s+/g,' ').trim()));
fs.writeFileSync(process.argv[3]+'.cells.json',JSON.stringify(cells));console.log('report cells',cells.length);await b.close()})();
