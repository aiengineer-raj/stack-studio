// Chakan 30 m x 600 ID stack supported in a 1.5 m square tower (Veda design 20/11/2025, STAAD 19/11/2025)
const E = require('./eng.js')('_blk1.js');
function chakan(over = {}) {
  const i = JSON.parse(JSON.stringify(E.defaultInput));
  i.project = { ...i.project, name: "30 m x 600 stack in structure", site: "Chakan", servedBy: "—" };
  Object.assign(i.geometry, { totalHeight: 30, baseElevation: 0.5, topId: 600, flareBottomId: 600, ladderFromEl: 0, ladderToEl: 0, cylindricalZones: 1, conicalZones: 0, zoneOverrides: [{ length: 30, thickness: 6 }], platforms: [{ el: 28.5, sweep: 360, type: "Service" }, { el: 15, sweep: 360, type: "Service" }] });
  Object.assign(i.materials, { shellGrade: "E250", shellDesignTemp: 250, corrosionInternal: 0, corrosionExternal: 0 });
  Object.assign(i.wind, { basicWindSpeed: 39, designLife: 25, terrainCategory: 3, k3: 1, cyclonic: false });
  Object.assign(i.seismic, { zone: "III", soil: "Medium", dampingPct: 5 });
  i.allowances = { ...i.allowances, liningDensity: 0, insulationDensity: 0, ladderUnitWeight: 45 };
  i.support = { type: "structural", tower: {
    baseWidth: 1.5, levels: [3, 6, 9, 12, 15, 18, 21, 24, 27, 28.5], tieLevels: [3, 9, 15, 21, 27], tieHalfSize: 0.426,
    legSections: [{ toEl: 6, section: "SHS150x6" }, { toEl: 12, section: "SHS125x6" }, { toEl: 18, section: "SHS100x5" }, { toEl: 999, section: "SHS75x4.9" }],
    bracingSections: [{ toEl: 9, section: "2ISA65x6" }, { toEl: 18, section: "2ISA50x6" }, { toEl: 999, section: "2ISA45x5" }], bracingSection: "2ISA45x5",
    horizontalSection: "ISA50x6", topPerimeterSection: "ISA50x6", topGridSection: "ISA50x6", tieFrameSection: "ISA50x6", strutSection: "ISA50x6",
    legSupport: "fixed", stackBase: "pinned", selfWeightFactor: 1.1, gratingDead: 45, gratingLive: 200, railingWeight: 16,
    E: 2.0e6, ladderPosition: "outsideAlternate", platformsOn: "tower", uniformDiameter: true,
    legBolts: { count: 4, dia: 36, grade: "4.6", pcd: 0.38 }, legPlate: { B: 410, t: 25, fyMpa: 250, fuMpa: 410, weld: 6 },
    duct: { el: 9, Fx: 0, Fy: 0, Fz: 100 }, responseReductionR: 2, ...over } };
  return i;
}
module.exports = { E, chakan };
