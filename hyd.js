const E=require('./harness.js');
const i=JSON.parse(JSON.stringify(E.defaultInput));
Object.assign(i.project,{name:'Hyderabad 30m x 1000 (A26 1065)',site:'Hyderabad'});
Object.assign(i.geometry,{totalHeight:30,baseElevation:0.5,topId:1000,flareBottomId:1600,cylindricalZones:4,conicalZones:2,ladderFromEl:30,ladderToEl:0,staircaseFromEl:0,staircaseToEl:0,
 zoneOverrides:[8,8,10,10,10,12].map(t=>({length:5,thickness:t})),
 platforms:[{el:28.5,sweep:360,type:'Service',id:1.012,od:3.012},{el:14,sweep:360,type:'Service',id:1.020,od:3.020}]});
Object.assign(i.wind,{basicWindSpeed:44,designLife:25,terrainCategory:2,upwindSlopeDeg:0,cyclonic:false,interferenceNearby:false});
Object.assign(i.seismic,{zone:'II',customZ:0.1,soil:'Soft',codeEdition:'IS 1893:2002',performanceK:1});
Object.assign(i.materials,{shellDesignTemp:280,corrosionInternal:3,corrosionExternal:0,basePlateCA:1,topPlateCA:1,gussetCA:1,foundationBoltGrade:'4.6',foundationBoltCA:3});
Object.assign(i.allowances,{miscAllowance:399});
i.base={foundationBoltDia:42,concreteGrade:'M20',overrides:{pcd:1860,boltCount:16,basePlateOd:2100,basePlateId:1500,basePlateThickness:32,topPlateOd:2100,topPlateId:1597.5,topPlateThickness:25,chairHeight:500,gussetAvgWidth:245.5,gussetThickness:10,gussetCount:16}};
Object.assign(i.assumptions,{ductLoadKg:140,ductLoadElevation:4,importanceFactorI:1.5,responseReductionR:2});
i.assumptions.shapeFactors.platformArea=1.2;
module.exports={E,i};
if(require.main===module){
 let r;try{r=E.solve(i);}catch(e){console.log('ERR',e.stack);process.exit()}
 console.log('frequency',JSON.stringify(r.frequency).slice(0,400));
 console.log('seismic',JSON.stringify(r.seismic).slice(0,500));
 console.log('gust',JSON.stringify(r.gust).slice(0,600));
 console.log('summary',JSON.stringify(r.summary).slice(0,1500));
 console.log('combos',JSON.stringify(r.combinations).slice(0,1800));
 console.log('zones',r.zones.map(z=>[z.index,z.thickness,z.topId,z.bottomId].join('/')).join(' | '));
}
