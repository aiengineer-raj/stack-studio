const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5,acceptDownloads:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
const tab=async(re)=>{await p.evaluate((re)=>{[...document.querySelectorAll('.wbtab')].find(b=>new RegExp(re,'i').test(b.title||b.textContent)).click()},re);await p.waitForTimeout(2500);};
await tab('Fabrication');console.log('self-supported: GA button present =',await p.evaluate(()=>!!document.querySelector('#fab-generate-ga')));
for (const [file,nm] of [[__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json','Chakan-30m-600'],[__dirname+'/jobs/Ankleshwar-36m-700-structurally-supported.stack.json','Ankleshwar-36m-700']]) {
 await p.setInputFiles('#f-file',file);await p.waitForTimeout(8000);await tab('Fabrication');
 await p.click('#fab-generate-ga');await p.waitForSelector('#fab-download-ga',{timeout:20000});
 console.log(nm,'summary:',await p.evaluate(()=>document.querySelector('.fabgen-summary p').textContent));
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#fab-download-ga')]);const dest=__dirname+'/out/'+nm+'_tower_GA.dxf';await dl.saveAs(dest);
 const t=fs.readFileSync(dest,'utf8');console.log('  saved',dl.suggestedFilename(),'->',dest,t.length,'bytes; LINE',(t.match(/\nLINE\r?\n/g)||[]).length,'TEXT',(t.match(/\nTEXT\r?\n/g)||[]).length,'CIRCLE',(t.match(/\nCIRCLE\r?\n/g)||[]).length,'ends EOF:',/EOF\s*$/.test(t));
 if(nm.startsWith('Chakan')){await p.evaluate(()=>document.querySelector('.fabgen-summary').scrollIntoView({block:'start'}));await p.waitForTimeout(600);await p.screenshot({path:__dirname+'/out/app-fabrication-tower-ga.png'});}
}
console.log('errs',errs);await b.close();})();
