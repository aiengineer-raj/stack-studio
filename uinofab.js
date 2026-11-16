const {chromium}=require('playwright');
const files=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const f of files){const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));await p.route(/firebase|googleapis|gstatic/,r=>r.abort());
await p.goto('file://'+__dirname+'/stack-studio.html');await p.waitForTimeout(1500);
await p.evaluate(()=>window.onFirebaseAuthChange&&window.onFirebaseAuthChange({email:'t@vedaengg.com'}));
await p.setInputFiles('#f-file',f);await p.waitForTimeout(8000);
const tabs=await p.evaluate(()=>[...document.querySelectorAll('.wbtab')].map(b=>(b.title||b.textContent).trim()));
console.log(f.split('/').pop(),'| version',await p.evaluate(()=>Engine.ENGINE_VERSION),'| tabs:',tabs.join(', '),'| Fabrication present:',tabs.some(t=>/fabrication/i.test(t)),'| errors:',errs.length?errs:'none');
if(f===files[0])await p.screenshot({path:__dirname+'/out/app-tabs-no-fabrication.png'});await p.close();}
await b.close();})();
