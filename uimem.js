const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'t@vedaengg.com'}));
p.on('dialog',d=>d.dismiss());await p.setInputFiles('#f-file',process.argv[2]);await p.waitForFunction(()=>[...document.querySelectorAll('.wbtab')].some(b=>/^Tower$/i.test((b.title||b.textContent).trim())),null,{timeout:60000});await p.waitForTimeout(4000);
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^3D$/i.test((b.title||b.textContent).trim())).click()});await p.waitForTimeout(4000);
console.log('hint:',await p.evaluate(()=>{const h=document.getElementById('memhint');return h?h.style.display+'|'+h.textContent:'none'}));
const box=await p.$eval('#gl',c=>{const r=c.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
// scan a grid of taps until a member card appears
let got=null;
for(const fy of [0.55,0.6,0.5,0.65,0.45,0.7]){for(let fx=0.3;fx<=0.7;fx+=0.02){await p.mouse.click(box.x+box.w*fx,box.y+box.h*fy);await p.waitForTimeout(250);
 const t=await p.evaluate(()=>{const c=document.getElementById('memcard');return c?c.innerText:null});if(t){got={fx,fy,t};break;}}if(got)break;}
console.log('tap at',got&&[got.fx.toFixed(2),got.fy],'\n',got&&got.t);
await p.waitForTimeout(1200);await p.screenshot({path:process.argv[3]});
// compare with the result data
console.log('check:',await p.evaluate(()=>{const t=document.getElementById('memcard').innerText;const id=+t.match(/Member (\d+)/)[1];return 'card member '+id}));
// tap same spot again clears
await p.mouse.click(box.x+box.w*got.fx,box.y+box.h*got.fy);await p.waitForTimeout(600);console.log('after second tap card present:',await p.evaluate(()=>!!document.getElementById('memcard')));
// other tab: card/hint hidden on report
await p.evaluate(()=>{[...document.querySelectorAll('.wbtab')].find(b=>/^Tower$/i.test((b.title||b.textContent).trim())).click()});await p.waitForTimeout(2500);
await p.mouse.click(box.x+box.w*got.fx,box.y+box.h*got.fy);await p.waitForTimeout(600);console.log('tower tab tap -> card:',await p.evaluate(()=>{const c=document.getElementById('memcard');return c?c.innerText.split('\n')[0]:null}));
console.log('errors',errs.length?errs:'none');await b.close()})();
