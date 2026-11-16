const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(1000);
const tab=async(re)=>{await p.evaluate((re)=>{const t=[...document.querySelectorAll('.wbtab')].find(b=>new RegExp(re,'i').test(b.title||b.textContent));if(t)t.click()},re);await p.waitForTimeout(1500);};
const has=(re)=>p.evaluate((re)=>new RegExp(re).test(document.body.innerHTML),re);
await tab('^Wind$');
console.log('self: group',await has('Fatigue under vortex shedding'),'sheet',await has('Fatigue of details'),'modes table',await has('Vortex response of each mode'));
await p.screenshot({path:__dirname+'/ui_fat_self.png'});
const txt=await p.evaluate(()=>{const h=[...document.querySelectorAll('#inputs *')].find(e=>/IS 800:2007 cl 13.6\(a\)\(3\) asks/.test(e.textContent)&&e.children.length===0);return h?h.textContent:null});console.log('hint:',txt&&txt.slice(-120));
// change damping to 0.05 and see the status text update
await p.evaluate(()=>{const f=[...document.querySelectorAll('#inputs .field')].find(x=>/Structural damping δs/.test(x.textContent));const inp=f.querySelector('input');inp.value='0.05';inp.dispatchEvent(new Event('input'));inp.dispatchEvent(new Event('change'));});await p.waitForTimeout(2500);
const txt2=await p.evaluate(()=>{const h=[...document.querySelectorAll('#inputs *')].find(e=>/IS 800:2007 cl 13.6\(a\)\(3\) asks/.test(e.textContent)&&e.children.length===0);return h?h.textContent:null});console.log('after damping 0.05:',txt2&&txt2.slice(-90));
// structural
await tab('^Project$');await p.evaluate(()=>{const s=[...document.querySelectorAll('select')].find(e=>[...e.options].map(o=>o.value).join(',')==='self,structural');s.value='structural';s.dispatchEvent(new Event('change'))});await p.waitForTimeout(6000);
await tab('^Tower$');console.log('structural tower tab: sheet',await has('Fatigue of details'),'tower rows',await has('Tower joint bolts|Tower legs'));
await tab('^Report$');console.log('report has fatigue sheet',await has('Fatigue of details'),'rollup',await has('Fatigue under vortex shedding — IS 800 Section 13'));
await tab('^Wind$');await p.screenshot({path:__dirname+'/ui_fat_struct.png'});
console.log('errs',errs);await b.close();})();
