const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{if(!/^Opened/.test(d.message()))errs.push('dialog: '+d.message().slice(0,200));d.dismiss()});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'raj.patil@vedaengg.com'}));await p.waitForTimeout(800);
await p.setInputFiles('#f-file',__dirname+'/jobs/Chakan-30m-600-structurally-supported.stack.json');await p.waitForTimeout(12000);
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^3D$/i.test(b.title||b.textContent.trim())||/3D/.test(b.textContent)).click()});await p.waitForTimeout(4000);
const vt=(t)=>p.evaluate((t)=>{const x=[...document.querySelectorAll('#v3tabs button')].find(b=>b.textContent===t);x.click();},t);
console.log('view tabs',await p.evaluate(()=>[...document.querySelectorAll('#v3tabs button')].map(b=>b.textContent+(b.style.display==='none'?'(hidden)':'')).join(' | ')));
await vt('Tower load path');await p.waitForTimeout(2500);
await p.selectOption('#lp-case','W:S0');await p.waitForTimeout(2500);
await p.screenshot({path:__dirname+'/out/app-3d-load-path.png'});
console.log('LP panel:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.replace(/\n+/g,' | ').slice(0,700)));
await vt('Build tower');await p.waitForTimeout(2500);
const box=await p.evaluate(()=>{const c=document.querySelector('#stage canvas').getBoundingClientRect();return {x:c.x,y:c.y,w:c.width,h:c.height}});
const selTxt=()=>p.evaluate(()=>{const t=document.querySelector('#results .p3').innerText;const m=t.match(/Selected member[\s\S]{0,160}/);return m?m[0].replace(/\n+/g,' | '):null});
let found=null;
outer: for(let fy=0.35;fy<=0.8;fy+=0.03)for(let fx=0.40;fx<=0.60;fx+=0.01){await p.mouse.move(box.x+box.w*fx,box.y+box.h*fy);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(120);const t=await selTxt();if(t&&/Bracing/.test(t)){found=[fx,fy,t];break outer;}if(t){await p.mouse.down();await p.mouse.up();await p.waitForTimeout(80);}}
console.log('selected',found);
await p.screenshot({path:__dirname+'/out/app-3d-build-tower.png'});
if(found){await p.evaluate(()=>{const s=document.querySelector('#bt-sec');s.value='2ISA75x6';});await p.evaluate(()=>setTimeout(()=>document.querySelector('#bt-apply').click(),0));await p.waitForTimeout(15000);
 console.log('after resize:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.replace(/\n+/g,' | ').slice(0,260)));
 // select again and remove
 await p.mouse.move(box.x+box.w*found[0],box.y+box.h*found[1]);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(400);console.log('reselect',await selTxt());
 await p.evaluate(()=>setTimeout(()=>{const x=document.querySelector('#bt-remove');if(x)x.click()},0));await p.waitForTimeout(15000);
 console.log('after remove:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.replace(/\n+/g,' | ').slice(0,200)),'| edits:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.match(/Your edits[\s\S]{0,60}/)[0].replace(/\n+/g,' ')));
 await p.evaluate(()=>setTimeout(()=>document.querySelector('#bt-undo').click(),0));await p.waitForTimeout(15000);console.log('after undo:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.match(/Your edits[\s\S]{0,60}/)[0].replace(/\n+/g,' ')));
 await p.evaluate(()=>setTimeout(()=>document.querySelector('#bt-clear').click(),0));await p.waitForTimeout(15000);console.log('after clear:',await p.evaluate(()=>document.querySelector('#results .p3').innerText.match(/Your edits[\s\S]{0,60}/)[0].replace(/\n+/g,' ')));}
console.log('errs',errs);await b.close();})();
