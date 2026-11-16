const { chromium } = require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1600,height:900}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
 await p.route('**/three.min.js',r=>r.fulfill({path:process.env.THREE_JS||'/tmp/t3/node_modules/three/build/three.min.js',contentType:'text/javascript'}));
 await p.route('**/firebase-bridge.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto('file://'+require('path').resolve(process.argv[2]||'stack-studio.html'));
 await p.waitForTimeout(1500);
 await p.evaluate(()=>window.onFirebaseAuthChange({uid:'x',email:'a@b.c'}));
 await p.waitForTimeout(4000);
 const tab=async t=>{await p.getByRole('button',{name:t,exact:true}).first().click();await p.waitForTimeout(900)};
 const dm=async()=>{await tab('Foundation');return p.evaluate(()=>{const m=/Design moment \(kg·m\)\s+M\s+([\d.]+)/.exec(document.body.innerText);return m&&m[1]})};
 await tab('Inputs');
 console.log('H=',await p.locator('input[data-was-invalid]').first().inputValue(),'M=',await dm());
 await tab('Inputs');
 const h=p.locator('input[data-was-invalid]').first(); await h.fill('36'); await h.press('Tab'); await p.waitForTimeout(2000);
 console.log('H=36 M=',await dm());
 await p.getByRole('button',{name:'Undo',exact:true}).first().click(); await p.waitForTimeout(2000);
 await tab('Inputs'); console.log('undo H=',await p.locator('input[data-was-invalid]').first().inputValue(),'M=',await dm());
 // seismic method toggle via UI
 await tab('Seismic');
 const sm=p.locator('input').filter({has:p.locator('xpath=.')}); 
 const row=p.locator('text=Seismic method (0 = IS 1893 static').first();
 const box=row.locator('xpath=ancestor::*[self::tr or self::div][1]').locator('input').first();
 console.log('method before',await box.inputValue());
 await box.fill('0'); await box.press('Tab'); await p.waitForTimeout(2000);
 console.log('method after',await p.evaluate(()=>(document.body.innerText.match(/Seismic method\t?[^\n]*/g)||[]).slice(0,3).join('|')));
 // report
 await tab('Report');
 console.log('report prepared by:',await p.evaluate(()=>(/prepared by [^\n]*/.exec(document.body.innerText)||[''])[0]));
 console.log('ERR',errs);
 await b.close();
})();
