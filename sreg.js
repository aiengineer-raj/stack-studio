// structural regression: key numbers for Ankleshwar (validated layout) and the default structural design
const E=require('./eng.js')(process.argv[2]||'_blk1.js');
const fs=require('fs');
const ank=JSON.parse(fs.readFileSync('ank.json','utf8')); const ai=ank.input||ank;
function defStruct(){const inp=JSON.parse(JSON.stringify(E.defaultInput));inp.support={type:'structural',tower:JSON.parse(JSON.stringify(E.defaultTower))};
 const T=inp.support.tower,H=inp.geometry.totalHeight,top=Math.max(...T.levels);
 if(top>H-1.5){const k=(H-1.5)/top,r2=v=>Math.round(v*k*20)/20;T.levels=T.levels.map(r2);T.tieLevels=T.tieLevels.map(r2);T.legSections=T.legSections.map(x=>({toEl:x.toEl>500?x.toEl:r2(x.toEl),section:x.section}));}
 return inp;}
const out={};
for(const [name,inp] of [['ank',ai],['def',defStruct()]]){const t0=Date.now();const r=E.solve(JSON.parse(JSON.stringify(inp)));const tw=r.tower;
 out[name]={ms:Date.now()-t0,overall:r.summary.status.overall,members:tw.members,steelKg:+tw.steelKg.toFixed(1),comp:+tw.designEnvelope.compression.v.toFixed(1),upl:+tw.designEnvelope.uplift.v.toFixed(1),worst:+(tw.method==='LS'?tw.worstLS.ls.ratio:tw.worstWS.ws.ratio).toFixed(4),f1:+tw.modes[0].frequency.toFixed(4),topDefl:+tw.topDeflectionCm.toFixed(3),stackBaseM:+Math.max(...tw.fieldS.moment).toFixed(1),totalW:+r.summary.totalWeight.toFixed(1),access:tw.access?{decks:tw.access.decks,clashes:tw.access.clashes.length,head:tw.access.headroom.map(h=>[h.deck,+(h.clear??0).toFixed(2),h.ok]),entry:tw.access.entry&&[+tw.access.entry.clear.toFixed(2),tw.access.entry.ok],miss:tw.access.deckMiss}:null};}
console.log(JSON.stringify(out,null,1));
