const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1600,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(1000);
// open the Chakan file through the hidden file input
const inp=await p.$('input[type=file]');await inp.setInputFiles(__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json');await p.waitForTimeout(6000);
const tab=async(re)=>{await p.evaluate((re)=>{const t=[...document.querySelectorAll('.wbtab')].find(b=>new RegExp(re,'i').test(b.title||b.textContent));if(t)t.click()},re);await p.waitForTimeout(1500);};
await tab('^Tower$');console.log('zones UI',await p.evaluate(()=>/Legs 4 section/.test(document.body.innerText)),'bracing zones',await p.evaluate(()=>/Bracing 3 section/.test(document.body.innerText)));
await p.screenshot({path:'chk_tower.png'});
await tab('^3D$');await p.waitForTimeout(3000);
for(const v of ['Iso','Top close-up']){await p.evaluate((v)=>{const bt=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===v);if(bt)bt.click()},v);await p.waitForTimeout(4000);await p.screenshot({path:'chk3d_'+v.replace(/\W/g,'')+'.png'});}
console.log('title',await p.evaluate(()=>document.title),'status',await p.evaluate(()=>document.getElementById('overall')?.textContent));
console.log('errs',errs);await b.close();})();
