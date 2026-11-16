const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
await p.setInputFiles('#f-file',__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json');await p.waitForTimeout(8000);
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^Tower$/i.test(b.title||b.textContent)).click()});await p.waitForTimeout(2500);
await p.evaluate(()=>{[...document.querySelectorAll('#inputs .wbpt')].find(s=>s.textContent==='Geometry').click()});await p.waitForTimeout(400);
console.log('grid spacing shown:',await p.evaluate(()=>{const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Max spacing of top grid beams/.test(x.textContent));return f.querySelector('input').value}));
console.log('layout table:',await p.evaluate(()=>/Layout review/.test(document.querySelector('#sheets').innerHTML)));
await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheets *')].find(x=>/^Layout review/.test(x.textContent.trim())&&x.children.length===0);e.scrollIntoView({block:'start'});});await p.waitForTimeout(800);
await p.screenshot({path:__dirname+'/out/app-tower-layout-review.png'});
// make a real clash: tie frame half-size smaller than the stack radius -> error
await p.evaluate(()=>{const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Tie frame half-size/.test(x.textContent));const inp=f.querySelector('input');inp.value='0.25';inp.dispatchEvent(new Event('input'));inp.dispatchEvent(new Event('change'));});await p.waitForTimeout(9000);
console.log('clash finding:',await p.evaluate(()=>{const e=[...document.querySelectorAll('#results *')].find(x=>/Layout: clear gap/.test(x.textContent)&&x.children.length===0);return e?e.textContent:'none'}));
console.log('errs',errs);await b.close();})();
