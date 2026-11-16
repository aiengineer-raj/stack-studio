// Ankleshwar with step-2 features switched off must equal the validated baseline
const E=require('./eng.js')('_blk1.js');const fs=require('fs');
const ank=JSON.parse(fs.readFileSync('ank.json','utf8'));const ai=JSON.parse(JSON.stringify(ank.input||ank));ai.support.tower.secondOrder=false;ai.strakesOverride='No';
const r=E.solve(ai);const tw=r.tower;
const now={steelKg:+tw.steelKg.toFixed(1),comp:+tw.designEnvelope.compression.v.toFixed(1),upl:+tw.designEnvelope.uplift.v.toFixed(1),worst:+tw.worstWS.ws.ratio.toFixed(4),f1:+tw.modes[0].frequency.toFixed(4),topDefl:+tw.topDeflectionCm.toFixed(3),stackBaseM:+Math.max(...tw.fieldS.moment).toFixed(1)};
const b=JSON.parse(fs.readFileSync('sreg.base.json','utf8')).ank;const diff=Object.keys(now).filter(k=>now[k]!==b[k]).map(k=>k+' '+b[k]+' -> '+now[k]);
console.log(diff.length?diff.join('\n'):'Ankleshwar (first order) identical to validated baseline');
const r2=E.solve(JSON.parse(JSON.stringify(ank.input||ank)));console.log('with P-delta:',JSON.stringify(r2.tower.pDelta&&{s:r2.tower.pDelta.ampStackTop.toFixed(4),t:r2.tower.pDelta.ampTowerTop.toFixed(4),l:r2.tower.pDelta.ampLegReaction.toFixed(4)}),'worst',r2.tower.worstWS.ws.ratio.toFixed(4),'comp',r2.tower.designEnvelope.compression.v.toFixed(0));
