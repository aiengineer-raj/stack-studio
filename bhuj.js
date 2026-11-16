const E=require('./harness.js');
const i=JSON.parse(JSON.stringify(E.defaultInput));
Object.assign(i.project,{name:'HLL Bhuj 18m x 400',site:'Bhuj'});
Object.assign(i.geometry,{totalHeight:18,baseElevation:0,topId:400,flareBottomId:690,cylindricalZones:2,conicalZones:2,ladderFromEl:12,ladderToEl:0,staircaseFromEl:0,staircaseToEl:0,
 zoneOverrides:[{length:4,thickness:6},{length:4,thickness:6},{length:5,thickness:8},{length:5,thickness:8}],
 platforms:[{el:12,sweep:270,type:'Service',id:0.424,od:2.024}]});
Object.assign(i.wind,{basicWindSpeed:50,designLife:25,terrainCategory:3,upwindSlopeDeg:0,cyclonic:false,interferenceNearby:false});
Object.assign(i.seismic,{zone:'Custom',customZ:0.4,soil:'Medium',codeEdition:'IS 1893:1984',soilFoundationBeta:1.5,performanceK:1});
Object.assign(i.materials,{shellDesignTemp:250,corrosionInternal:1.5,corrosionExternal:0,basePlateCA:1.5,topPlateCA:1.5,gussetCA:1.5,foundationBoltGrade:'4.6',foundationBoltCA:1.5,flangeCA:1.5,steelDensity:8.0});
Object.assign(i.allowances,{miscAllowance:650,ladderUnitWeight:40,platformUnitWeight:160,liveLoadService:300});
i.base={foundationBoltDia:36,concreteGrade:'M20',overrides:{pcd:950,boltCount:10,basePlateOd:1190,basePlateId:590,basePlateThickness:36,topPlateOd:1190,topPlateId:697.7,topPlateThickness:22,chairHeight:292,gussetAvgWidth:242,gussetThickness:8,gussetCount:10}};
Object.assign(i.assumptions,{importanceFactorI:1.5,bs4076K:3.5,elasticModulus:1860000});
i.dynamics.dampingBeta=0.02;i.seismic.dampingPct=2;
Object.assign(i.assumptions.shapeFactors,{platformArea:1.0});
module.exports={E,i};
if(require.main===module){
 const r=E.solve(i);
 const L=(a,v,rep)=>console.log(a.padEnd(30),String(typeof v==='number'?v.toFixed(2):v).padStart(10),String(rep).padStart(10), typeof v==='number'&&rep?((v/rep-1)*100).toFixed(1)+'%':'');
 console.log(Object.keys(r));
 console.log('freq',JSON.stringify(r.frequency).slice(0,300));
 console.log('weights', JSON.stringify(r.summary).slice(0,1200));
}
