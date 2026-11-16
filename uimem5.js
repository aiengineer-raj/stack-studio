const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'t@vedaengg.com'}));
p.on('dialog',d=>d.dismiss());await p.setInputFiles('#f-file',process.argv[2]);
const hasTower=process.argv[3]!=='self';
if(hasTower)await p.waitForFunction(()=>[...document.querySelectorAll('.wbtab')].some(b=>/^Tower$/i.test((b.title||b.textContent).trim())),null,{timeout:60000});await p.waitForTimeout(5000);
const tab=async(re)=>{await p.evaluate((re)=>{[...document.querySelectorAll('.wbtab')].find(b=>new RegExp(re,'i').test((b.title||b.textContent).trim())).click()},re);await p.waitForTimeout(3000)};
const scan=async()=>{const box=await p.$eval('#gl',c=>{const r=c.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
 for(const fy of [0.5,0.6,0.4,0.7,0.3]){for(let fx=0.25;fx<=0.75;fx+=0.02){await p.mouse.click(box.x+box.w*fx,box.y+box.h*fy);await p.waitForTimeout(350);
  const t=await p.evaluate(()=>{const c=document.getElementById('memcard');return c?c.innerText.replace(/\n+/g,' | '):null});if(t)return t;}}return null;};
for(const t of (hasTower?['^Tower$','^Geometry$','^3D$']:['^3D$'])){await tab(t);const r=await scan();console.log(t,'->',r?r.slice(0,150):'no card','| hint:',await p.evaluate(()=>{const h=document.getElementById('memhint');return h?h.style.display||'shown':'absent'}));
 if(r){ // close with the x
  await p.click('#memcard-x');await p.waitForTimeout(500);console.log('   closed:',await p.evaluate(()=>!document.getElementById('memcard')));}}
if(hasTower){await tab('^3D$');
 // load path view keeps its own panel: card must not show
 await p.evaluate(()=>{[...document.querySelectorAll('button')].find(b=>/Tower load path/.test(b.textContent)).click()});await p.waitForTimeout(2500);
 console.log('load path view: hint',await p.evaluate(()=>document.getElementById('memhint').style.display),'card',await p.evaluate(()=>!!document.getElementById('memcard')));}
console.log('errors',errs.length?errs:'none');await b.close()})();
