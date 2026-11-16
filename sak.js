const E=require('./harness.js');
const i=JSON.parse(JSON.stringify(E.defaultInput));
Object.assign(i.project,{name:'Sakshi Agro 30m x 400',site:'Dharwad'});
Object.assign(i.geometry,{totalHeight:30,baseElevation:0,topId:400,flareBottomId:1170,cylindricalZones:2,conicalZones:5,ladderFromEl:30,ladderToEl:0,staircaseFromEl:0,staircaseToEl:0,
 zoneOverrides:[[5,6],[3,8],[5,12],[5,12],[5,12],[5,12],[2,12]].map(([l,t])=>({length:l,thickness:t})),
 platforms:[{el:28.5,sweep:360,type:'Service',id:0.424,od:2.224},{el:14,sweep:360,type:'Service',id:0.7,od:2.5}]});
Object.assign(i.wind,{basicWindSpeed:33,designLife:50,terrainCategory:3,upwindSlopeDeg:0,cyclonic:false,interferenceNearby:false});
Object.assign(i.seismic,{zone:'Custom',customZ:0.2,soil:'Medium',codeEdition:'IS 1893:1984',soilFoundationBeta:1.5,performanceK:1,dampingPct:5});
Object.assign(i.materials,{shellDesignTemp:250,corrosionInternal:3,corrosionExternal:0,basePlateCA:1.5,topPlateCA:1.5,gussetCA:1.5,foundationBoltGrade:'4.6',foundationBoltCA:3,flangeCA:1,flangeBoltCA:1,steelDensity:8.0});
Object.assign(i.allowances,{miscAllowance:2000,ladderUnitWeight:50,platformUnitWeight:160,liveLoadService:300});
i.base={foundationBoltDia:42,concreteGrade:'M20',overrides:{pcd:1450,boltCount:12,basePlateOd:1670,basePlateId:1070,basePlateThickness:30,topPlateOd:1670,topPlateId:1185.4,topPlateThickness:20,chairHeight:250,gussetAvgWidth:238,gussetThickness:8,gussetCount:12}};
Object.assign(i.assumptions,{importanceFactorI:1.5,bs4076K:3.5,elasticModulus:1860000,assumedBasePartsKg:733});
i.dynamics.dampingBeta=0.02;
Object.assign(i.assumptions.shapeFactors,{platformArea:1.1});
module.exports={E,i};
if(require.main===module){
const r=E.solve(i);
const sec=[25,22,17,12,7,2,0];
const j=sec.map(e=>r.segments.findIndex(s=>Math.abs(s.elBottom-e)<1e-6));
const m=r.cases.moment;
const row=(n,arr,rep)=>console.log(n.padEnd(8),arr.map(x=>x.toFixed(0).padStart(7)).join(''),' | rep',rep.map(x=>String(x).padStart(7)).join(''),' | %',arr.map((x,k)=>((x/rep[k]-1)*100).toFixed(0).padStart(4)).join(''));
row('WLS',j.map(k=>m.WLS[k]),[959,2378,5832,10654,16784,24157,27486]);
row('WLG',j.map(k=>m.WLG[k]),[1091,2699,6565,11863,18464,26265,29751]);
row('EQstat',j.map(k=>m.EQ[k]),[389,853,1687,2830,4434,6322,7107]);
const sum=(k)=>r.loads.reduce((a,l)=>a+(l[k]||0),0);
console.log('shell unc',sum('shellUncorroded').toFixed(0),'rep 5064 | ladder',sum('ladderStair').toFixed(0),'rep 1500 | plat',sum('platformSteel').toFixed(0),'rep 1309 | strakes',sum('strakes').toFixed(0),'rep 73 | misc',sum('misc').toFixed(0),'rep 2000');
console.log('total wt',r.summary.totalWeight.toFixed(0),'rep 10970 | imposed',r.summary.totalImposed.toFixed(0));
console.log('defl static',r.summary.topDeflectionCm.toFixed(2),'rep 13.82 | f1',r.frequency.f1.toFixed(4),'rep 0.8280 | G',r.gust.G.toFixed(3),'rep 2.992');
console.log('design M',r.summary.designMoment.toFixed(0),'rep 29751 | V',r.summary.designShear.toFixed(0),'rep 1799 | bolt load',r.base.boltLoad.toFixed(0),'rep 6230 | basePlate',r.base.basePlateStress.toFixed(0),'rep 1561 | gusset',r.base.gussetStress.toFixed(0),'rep 314');
console.log('status',JSON.stringify(r.summary.status));
console.log('shell total stress',j.map(k=>r.stability[k].combinedStress.toFixed(0)).join(' '),'rep 343 460 297 326 334 338 342');
i.assumptions.seismicMethod=1;const r2=E.solve(i);const sp=r2.seismic.spectrum;
console.log('RS modes',sp.modes.slice(0,3).map(x=>`T${x.period.toFixed(3)} Sa/g ${x.sa.toFixed(3)}`).join(' | '),'rep T1.208/.330/.121 Sa/g .089/.217/.204');
console.log('RS base V',sp.baseShear.toFixed(0),'rep 393 | M',sp.baseMoment.toFixed(0),'rep 7107 | static V',r2.seismic.staticBaseShear.toFixed(0),'M',r2.seismic.staticBaseMoment.toFixed(0));
}
