const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{if(!/^Opened/.test(d.message()))errs.push('dialog: '+d.message().slice(0,200));d.dismiss()});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
await p.setInputFiles('#f-file',__dirname+'/jobs/Ankleshwar-36m-700-structurally-supported.stack.json');await p.waitForTimeout(12000);
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/Tower/.test(b.textContent)).click()});await p.waitForTimeout(2500);
await p.evaluate(()=>{[...document.querySelectorAll('#inputs .wbpt')].find(s=>s.textContent==='Design & seismic').click()});await p.waitForTimeout(1500);
console.log('inputs:',await p.evaluate(()=>[...document.querySelectorAll('#inputs .field')].map(f=>{const e=f.querySelector('input,select');return f.textContent.trim().slice(0,34)+'='+(e?e.value:'')}).filter(t=>/sway|Deck defl|Grating|exposed|Handrail/.test(t)).join(' | ')));
console.log('table:',await p.evaluate(()=>{const t=[...document.querySelectorAll('#sheets table')].find(t=>/Tower top sway/.test(t.textContent));return t?[...t.querySelectorAll('tbody tr')].map(r=>[...r.children].filter((c,i)=>i===0||i===1||i===5).map(c=>c.textContent).join(' | ')).join('\n'):'none'}));
await p.evaluate(()=>{const t=[...document.querySelectorAll('#sheets table')].find(t=>/Tower top sway/.test(t.textContent));t.scrollIntoView({block:'center'});const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Tower sway limit/.test(x.textContent));f.scrollIntoView({block:'start'});});await p.waitForTimeout(800);
await p.screenshot({path:__dirname+'/out/app-tower-serviceability.png'});
// set not restrained -> should fail for open sections? Ankleshwar is all tubes -> stays pass
await p.evaluate(()=>{const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Grating fixed/.test(x.textContent));const s=f.querySelector('select');s.value='no';s.dispatchEvent(new Event('change'));});await p.waitForTimeout(12000);
console.log('unrestrained row:',await p.evaluate(()=>{const t=[...document.querySelectorAll('#sheets table')].find(t=>/Tower top sway/.test(t.textContent));return [...t.querySelectorAll('tbody tr')].filter(r=>/lateral restraint/.test(r.textContent)).map(r=>[...r.children].filter((c,i)=>i===1||i===5).map(c=>c.textContent).join(' | ')).join('')}));
console.log('errs',errs);await b.close();})();
