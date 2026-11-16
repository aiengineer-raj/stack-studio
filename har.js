const E=require('./harness.js');
const i=JSON.parse(JSON.stringify(E.defaultInput));
Object.assign(i.project,{name:'Haridwar 41m x 650',site:'Haridwar'});
Object.assign(i.geometry,{totalHeight:41,baseElevation:0.4,topId:650,flareBottomId:2365,cylindricalZones:2,conicalZones:5,ladderFromEl:41,ladderToEl:0,staircaseFromEl:0,staircaseToEl:0,
 zoneOverrides:[[7,6],[6,10],[6,12],[6,12],[6,12],[6,12],[4,12]].map(([l,t])=>({length:l,thickness:t})),
 platforms:[{el:39.5,sweep:360,type:'Service',id:0.674,od:2.474},{el:25,sweep:360,type:'Service',id:0.858,od:2.658},{el:12,sweep:90,type:'Service',id:1.64,od:3.44}]});
Object.assign(i.wind,{basicWindSpeed:47,designLife:25,terrainCategory:3,upwindSlopeDeg:0,cyclonic:false,interferenceNearby:false});
Object.assign(i.seismic,{zone:'Custom',customZ:0.25,soil:'Medium',codeEdition:'IS 1893:1984',soilFoundationBeta:1.5,performanceK:1,dampingPct:5});
Object.assign(i.materials,{shellDesignTemp:250,corrosionInternal:3,corrosionExternal:0,basePlateCA:1.5,topPlateCA:1.5,gussetCA:1.5,foundationBoltGrade:'4.6',foundationBoltCA:3,flangeCA:1,flangeBoltCA:1,steelDensity:8.0});
Object.assign(i.allowances,{miscAllowance:1730,ladderUnitWeight:50,platformUnitWeight:160,liveLoadService:300});
i.base={foundationBoltDia:42,concreteGrade:'M20',overrides:{pcd:2650,boltCount:24,basePlateOd:2865,basePlateId:2265,basePlateThickness:32,topPlateOd:2865,topPlateId:2365,topPlateThickness:25,chairHeight:393,gussetAvgWidth:238,gussetThickness:10,gussetCount:24}};
Object.assign(i.assumptions,{importanceFactorI:1.5,bs4076K:3.0,elasticModulus:1860000,assumedBasePartsKg:1657});
i.dynamics.dampingBeta=0.022;
Object.assign(i.assumptions.shapeFactors,{platformArea:1.0});
module.exports={E,i};
