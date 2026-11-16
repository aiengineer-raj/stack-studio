const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
await p.setInputFiles('#f-file',__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json');await p.waitForTimeout(8000);
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^Tower$/i.test(b.title||b.textContent)).click()});await p.waitForTimeout(2500);
const state=()=>p.evaluate(()=>({tabs:[...document.querySelectorAll('#inputs .wbpagetabs .wbpt')].map(s=>(s.classList.contains('on')?'*':'')+s.textContent),visible:[...document.querySelectorAll('#inputs details.group')].filter(g=>g.style.display!=='none').map(g=>g.querySelector('summary').textContent)}));
console.log('start',JSON.stringify(await state()));
await p.screenshot({path:__dirname+'/out/app-tower-subtabs-geometry.png'});
await p.evaluate(()=>{[...document.querySelectorAll('#inputs .wbpt')].find(s=>s.textContent==='Connections & ties').click()});await p.waitForTimeout(800);
console.log('after click',JSON.stringify(await state()));
await p.screenshot({path:__dirname+'/out/app-tower-subtabs-connections.png'});
// edit an input in this sub-tab; it must stay on this sub-tab after recompute
await p.evaluate(()=>{const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Erection temperature/.test(x.textContent));const inp=f.querySelector('input');inp.value='40';inp.dispatchEvent(new Event('input'));inp.dispatchEvent(new Event('change'));});await p.waitForTimeout(9000);
console.log('after edit',JSON.stringify(await state()));
// search shows everything
await p.evaluate(()=>{const s=document.querySelector('#inputs .railsearch input');s.value='bolt';s.dispatchEvent(new Event('input'));});await p.waitForTimeout(1500);
console.log('search visible groups',(await state()).visible.length);
// other tabs unchanged
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^Wind$/i.test(b.title||b.textContent)).click()});await p.waitForTimeout(2000);
console.log('wind',JSON.stringify(await state()));
console.log('errs',errs);await b.close();})();
