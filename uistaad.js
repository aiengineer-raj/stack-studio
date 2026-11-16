const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5,acceptDownloads:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog: '+d.message());d.dismiss();});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
for (const [file,out] of [[__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json','Chakan'],[__dirname+'/jobs/Ankleshwar-36m-700-structurally-supported.stack.json','Ankleshwar']]) {
 await p.setInputFiles('#f-file',file);await p.waitForTimeout(8000);
 await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^Tower$/i.test(b.title||b.textContent)).click()});await p.waitForTimeout(2500);
 await p.evaluate(()=>{const s=[...document.querySelectorAll('#inputs .wbpt')].find(s=>s.textContent==='Geometry');if(s)s.click()});await p.waitForTimeout(500);
 const btns=await p.evaluate(()=>[...document.querySelectorAll('#inputs button')].filter(b=>/STAAD/.test(b.textContent)).map(b=>b.textContent));
 console.log(out,'buttons:',JSON.stringify(btns));
 for (const lab of btns){const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate((lab)=>{[...document.querySelectorAll('#inputs button')].find(b=>b.textContent===lab).click()},lab)]);
  const dest=__dirname+'/out/'+dl.suggestedFilename();await dl.saveAs(dest);const t=fs.readFileSync(dest,'utf8');console.log('  saved',dl.suggestedFilename(),t.split('\r\n').length,'lines, first:',t.split('\r\n')[0],'| last:',t.trim().split('\r\n').pop());}
 if(out==='Chakan')await p.screenshot({path:__dirname+'/out/app-tower-staad-export.png'});
}
console.log('errs',errs);await b.close();})();
